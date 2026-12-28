// Weekly lesson-slot booking for the "Grab 8 guitar lessons" card.
//
// A buyer picks an open weekly time (30 minutes, or two back-to-back slots for a
// 1-hour adult lesson), the slot is held while they pay on Stripe Checkout, and
// once Stripe confirms the payment it is theirs. Everyone else sees it as taken.
//
// Tables:
//   lesson_blocks    slots Todd closes by hand (regular students, breaks)
//   lesson_bookings  one row per checkout: hold -> paid (or released/expired/done)
//   lesson_claims    slot_id is the primary key, so two buyers can never hold or
//                    own the same slot; a booking's claims go when it is released
//
// Env: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (both set in Render, never in git).
// Optional: STRIPE_LESSON_PRICE_ID (use an existing Stripe price instead of $320 inline),
// BASE_URL (defaults to https://www.toddbrannonmusic.com).

import crypto from 'crypto';
import express from 'express';
import Stripe from 'stripe';

// ── The teaching week shown on the site ─────────────────────────────────────
// Times are local studio time (Central). Edit here to change the grid.
export const SCHEDULE = [
  { key: 'mon', label: 'Monday', plural: 'Mondays', start: '09:00', end: '19:00' },
  { key: 'tue', label: 'Tuesday', plural: 'Tuesdays', start: '12:00', end: '19:00' },
];
const SLOT_MINUTES = 30;
const PRICE_CENTS = 32000;
const PRODUCT_NAME = '8 guitar lessons with Todd Brannon';
const LOCATION = 'Legacy Music Studio, Lewisville, TX';
// Stripe Checkout sessions must stay open at least 30 minutes. The hold runs a
// little longer than the session so a payment finishing at the last second
// never lands on a slot that was just released.
const SESSION_MINUTES = 31;
const HOLD_MINUTES = 34;

// Slots that were booked on the schedule Todd described on Dec 11, 2026. They're
// written once, the first time the tables are created; after that the admin
// page is the source of truth.
const SEED_BLOCKS = [
  ['mon-1600', 'Regular student'],
  ['mon-1730', 'Regular student'],
  ['mon-1830', 'Regular student (may move to Tuesday)'],
  ['tue-1400', 'Held for TEFA class'],
  ['tue-1430', 'Held for TEFA class'],
  ['tue-1530', 'TEFA student'],
];

const LENGTHS = {
  30: { slots: 1, label: 'Eight 30-minute lessons' },
  60: { slots: 2, label: 'Four 1-hour lessons (adults)' },
};

// ── Slot helpers ────────────────────────────────────────────────────────────
const toMin = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const pad = (n) => String(n).padStart(2, '0');

function clock(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${pad(m)} ${h < 12 ? 'a.m.' : 'p.m.'}`;
}

export function allSlots() {
  const out = [];
  for (const day of SCHEDULE) {
    for (let t = toMin(day.start); t + SLOT_MINUTES <= toMin(day.end); t += SLOT_MINUTES) {
      out.push({ id: `${day.key}-${pad(Math.floor(t / 60))}${pad(t % 60)}`, day: day.key, start: t });
    }
  }
  return out;
}

const SLOT_INDEX = new Map(allSlots().map((s, i) => [s.id, i]));

/** The slot ids a booking of `length` minutes starting at `slotId` needs, or null if it doesn't fit the day. */
export function slotsFor(slotId, length) {
  const spec = LENGTHS[length];
  const all = allSlots();
  const i = SLOT_INDEX.get(slotId);
  if (!spec || i === undefined) return null;
  const ids = [];
  for (let k = 0; k < spec.slots; k++) {
    const s = all[i + k];
    if (!s || s.day !== all[i].day || s.start !== all[i].start + k * SLOT_MINUTES) return null;
    ids.push(s.id);
  }
  return ids;
}

export function describe(slotIds) {
  const all = allSlots();
  const first = all[SLOT_INDEX.get(slotIds[0])];
  const day = SCHEDULE.find((d) => d.key === first.day);
  const end = first.start + slotIds.length * SLOT_MINUTES;
  return `${day.plural}, ${clock(first.start)}–${clock(end)}`;
}

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// ── Setup ───────────────────────────────────────────────────────────────────
export async function initLessons(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lesson_blocks (
      slot_id TEXT PRIMARY KEY,
      note TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS lesson_bookings (
      id SERIAL PRIMARY KEY,
      slot_ids TEXT[] NOT NULL,
      length_min INT NOT NULL,
      status TEXT NOT NULL DEFAULT 'hold',
      release_token TEXT NOT NULL,
      stripe_session_id TEXT UNIQUE,
      hold_expires_at TIMESTAMPTZ,
      buyer_name TEXT,
      buyer_email TEXT,
      buyer_phone TEXT,
      student_name TEXT,
      amount_cents INT,
      notified_at TIMESTAMPTZ,
      paid_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS lesson_claims (
      slot_id TEXT PRIMARY KEY,
      booking_id INT NOT NULL REFERENCES lesson_bookings(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS lesson_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  const seeded = await pool.query(`SELECT 1 FROM lesson_settings WHERE key = 'seeded'`);
  if (seeded.rowCount === 0) {
    for (const [slot, note] of SEED_BLOCKS) {
      await pool.query(`INSERT INTO lesson_blocks (slot_id, note) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [
        slot,
        note,
      ]);
    }
    await pool.query(`INSERT INTO lesson_settings (key, value) VALUES ('seeded', NOW()::text)`);
  }
}

/** Frees the slots of holds whose time ran out without a payment. */
async function sweepExpired(db) {
  await db.query(`
    WITH gone AS (
      UPDATE lesson_bookings SET status = 'expired'
      WHERE status = 'hold' AND hold_expires_at < NOW()
      RETURNING id
    )
    DELETE FROM lesson_claims WHERE booking_id IN (SELECT id FROM gone)
  `);
}

async function takenSlots(pool) {
  await sweepExpired(pool);
  const blocks = await pool.query('SELECT slot_id FROM lesson_blocks');
  const claims = await pool.query('SELECT slot_id FROM lesson_claims');
  return new Set([...blocks.rows, ...claims.rows].map((r) => r.slot_id));
}

// ── Routes ──────────────────────────────────────────────────────────────────
export function registerLessonRoutes(app, { pool, resend, requireAuth, contactEmail }) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripe = stripeKey
    ? new Stripe(stripeKey, {
        // Lets the test suite point the client at a local stand-in for Stripe.
        ...(process.env.STRIPE_API_HOST
          ? { host: process.env.STRIPE_API_HOST, port: process.env.STRIPE_API_PORT, protocol: 'http' }
          : {}),
      })
    : null;
  const enabled = Boolean(stripe && webhookSecret);
  const baseUrl = (process.env.BASE_URL || 'https://www.toddbrannonmusic.com').replace(/\/$/, '');

  // ── Confirm a paid booking (webhook and success page both call this) ──
  async function finalize(session) {
    if (session.payment_status !== 'paid') return null;
    const bookingId = Number(session.metadata?.booking_id || session.client_reference_id);
    if (!bookingId) return null;

    const studentField = (session.custom_fields || []).find((f) => f.key === 'student');
    const student = studentField?.text?.value || '';
    const details = session.customer_details || {};

    const client = await pool.connect();
    let booking;
    let conflict = false;
    try {
      await client.query('BEGIN');
      const res = await client.query('SELECT * FROM lesson_bookings WHERE id = $1 FOR UPDATE', [bookingId]);
      booking = res.rows[0];
      if (!booking) {
        await client.query('ROLLBACK');
        return null;
      }
      if (booking.status !== 'paid') {
        // If the hold had lapsed, try to win the slots back; if someone else has
        // them, keep the payment on record and tell Todd to sort it out.
        if (booking.status !== 'hold') {
          for (const slot of booking.slot_ids) {
            const ins = await client.query(
              `INSERT INTO lesson_claims (slot_id, booking_id) VALUES ($1, $2) ON CONFLICT (slot_id) DO NOTHING`,
              [slot, booking.id],
            );
            if (ins.rowCount === 0) conflict = true;
          }
        }
        const upd = await client.query(
          `UPDATE lesson_bookings
             SET status = $2, paid_at = NOW(), hold_expires_at = NULL, stripe_session_id = $3,
                 buyer_name = $4, buyer_email = $5, buyer_phone = $6, student_name = $7, amount_cents = $8
           WHERE id = $1 RETURNING *`,
          [
            booking.id,
            conflict ? 'paid_conflict' : 'paid',
            session.id,
            details.name || '',
            details.email || '',
            details.phone || '',
            student,
            session.amount_total ?? null,
          ],
        );
        booking = upd.rows[0];
      }
      // Claim the right to send the emails exactly once.
      const note = await client.query(
        `UPDATE lesson_bookings SET notified_at = NOW() WHERE id = $1 AND notified_at IS NULL RETURNING id`,
        [booking.id],
      );
      await client.query('COMMIT');
      if (note.rowCount) await notify(booking).catch((e) => console.error('Lesson email failed:', e));
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
    return booking;
  }

  async function notify(b) {
    const when = describe(b.slot_ids);
    const pack = LENGTHS[b.length_min].label;
    const who = b.student_name ? `${esc(b.student_name)} (bought by ${esc(b.buyer_name)})` : esc(b.buyer_name);
    const conflictLine =
      b.status === 'paid_conflict'
        ? `<p style="color:#b00020"><b>Heads up:</b> this payment arrived after the hold ran out and the time had been taken. Contact the buyer to pick another time.</p>`
        : '';
    const sent = await resend.emails.send({
      from: 'Todd Brannon Music <noreply@contact.toddbrannonmusic.com>',
      to: contactEmail,
      replyTo: b.buyer_email || undefined,
      subject: `New lesson booking: ${when}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">
        <h2 style="margin:0 0 12px">New 8-lesson booking</h2>${conflictLine}
        <p><b>Time:</b> ${esc(when)}<br><b>Pack:</b> ${esc(pack)}<br><b>Student:</b> ${who}<br>
        <b>Email:</b> ${esc(b.buyer_email)}<br><b>Phone:</b> ${esc(b.buyer_phone) || 'not given'}<br>
        <b>Paid:</b> $${((b.amount_cents ?? PRICE_CENTS) / 100).toFixed(2)}</p>
        <p>Manage times at ${esc(baseUrl)}/admin/lessons</p></div>`,
    });
    if (sent?.error) console.error('Lesson email to Todd failed:', sent.error);
    if (b.buyer_email && b.status === 'paid') {
      const toBuyer = await resend.emails.send({
        from: 'Todd Brannon Music <noreply@contact.toddbrannonmusic.com>',
        to: b.buyer_email,
        replyTo: contactEmail,
        subject: `You're booked: ${when}`,
        html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">
          <h2 style="margin:0 0 12px">You're booked!</h2>
          <p>Thanks${b.buyer_name ? `, ${esc(b.buyer_name.split(' ')[0])}` : ''}. Your weekly time is reserved:</p>
          <p style="font-size:18px"><b>${esc(when)}</b><br>${esc(pack)}<br>${esc(LOCATION)}</p>
          <p>I'll be in touch within a day to confirm your first lesson date. Lessons missed without 24 hours' notice count as used.</p>
          <p>Questions? Just reply to this email.</p><p>Todd</p></div>`,
      });
      if (toBuyer?.error) console.error('Lesson email to buyer failed:', toBuyer.error);
    }
  }

  async function release(bookingId) {
    await pool.query(
      `WITH b AS (UPDATE lesson_bookings SET status = 'released' WHERE id = $1 AND status = 'hold' RETURNING id)
       DELETE FROM lesson_claims WHERE booking_id IN (SELECT id FROM b)`,
      [bookingId],
    );
  }

  // ── Stripe webhook: must read the raw body, so it's registered with its own parser ──
  app.post('/api/stripe/webhook', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
    if (!enabled) return res.status(503).send('Booking is not configured');
    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], webhookSecret);
    } catch (err) {
      return res.status(400).send(`Webhook signature check failed: ${err.message}`);
    }
    try {
      const session = event.data.object;
      if (session?.metadata?.kind === 'lesson-slot') {
        if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
          await finalize(session);
        } else if (event.type === 'checkout.session.expired') {
          await release(Number(session.metadata.booking_id));
        }
      }
      res.json({ received: true });
    } catch (err) {
      console.error('Lesson webhook error:', err);
      res.status(500).send('Webhook handler failed');
    }
  });

  // ── Public API ──
  app.get('/api/lessons/slots', async (req, res) => {
    try {
      if (!enabled) return res.json({ enabled: false });
      const taken = await takenSlots(pool);
      const days = SCHEDULE.map((d) => ({
        key: d.key,
        label: d.label,
        plural: d.plural,
        slots: allSlots()
          .filter((s) => s.day === d.key)
          .map((s) => ({ id: s.id, time: clock(s.start), open: !taken.has(s.id) })),
      }));
      res.set('Cache-Control', 'no-store');
      res.json({ enabled: true, priceCents: PRICE_CENTS, location: LOCATION, days });
    } catch (err) {
      console.error('Lesson slots error:', err);
      res.status(500).json({ error: 'Could not load times.' });
    }
  });

  app.post('/api/lessons/checkout', async (req, res) => {
    if (!enabled) return res.status(503).json({ error: 'Online booking is not available right now.' });
    const length = Number(req.body?.length);
    const ids = slotsFor(String(req.body?.slotId || ''), length);
    if (!ids) return res.status(400).json({ error: 'That time isn’t available for this lesson length.' });

    const client = await pool.connect();
    let booking;
    try {
      await client.query('BEGIN');
      await sweepExpired(client);
      const blocked = await client.query('SELECT 1 FROM lesson_blocks WHERE slot_id = ANY($1)', [ids]);
      if (blocked.rowCount) {
        await client.query('ROLLBACK');
        return res.status(409).json({ error: 'Sorry, that time was just taken. Please pick another.' });
      }
      const ins = await client.query(
        `INSERT INTO lesson_bookings (slot_ids, length_min, release_token, hold_expires_at)
         VALUES ($1, $2, $3, NOW() + ($4 || ' minutes')::interval) RETURNING *`,
        [ids, length, crypto.randomBytes(16).toString('hex'), String(HOLD_MINUTES)],
      );
      booking = ins.rows[0];
      for (const slot of ids) {
        await client.query('INSERT INTO lesson_claims (slot_id, booking_id) VALUES ($1, $2)', [slot, booking.id]);
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      client.release();
      if (err.code === '23505') {
        return res.status(409).json({ error: 'Sorry, that time was just taken. Please pick another.' });
      }
      console.error('Lesson hold error:', err);
      return res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
    client.release();

    const when = describe(ids);
    try {
      const priceId = process.env.STRIPE_LESSON_PRICE_ID;
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [
          priceId
            ? { price: priceId, quantity: 1 }
            : {
                price_data: {
                  currency: 'usd',
                  unit_amount: PRICE_CENTS,
                  product_data: { name: PRODUCT_NAME, description: `${LENGTHS[length].label} · ${when} · ${LOCATION}` },
                },
                quantity: 1,
              },
        ],
        client_reference_id: String(booking.id),
        metadata: { kind: 'lesson-slot', booking_id: String(booking.id), slots: ids.join(','), length: String(length) },
        payment_intent_data: { description: `${PRODUCT_NAME}: ${when}` },
        custom_text: {
          submit: { message: `Your weekly time: ${when.endsWith('.') ? when : `${when}.`} It's held for you for 30 minutes.` },
        },
        custom_fields: [
          {
            key: 'student',
            label: { type: 'custom', custom: "Student's name, if it isn't you" },
            type: 'text',
            optional: true,
          },
        ],
        phone_number_collection: { enabled: true },
        customer_creation: 'always',
        expires_at: Math.floor(Date.now() / 1000) + SESSION_MINUTES * 60,
        success_url: `${baseUrl}/lessons/booked?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/?release=${booking.id}.${booking.release_token}`,
      });
      await pool.query('UPDATE lesson_bookings SET stripe_session_id = $2 WHERE id = $1', [booking.id, session.id]);
      res.json({ url: session.url });
    } catch (err) {
      console.error('Stripe checkout error:', err);
      await release(booking.id);
      res.status(502).json({ error: 'Checkout is unavailable right now. Please try again in a minute.' });
    }
  });

  // The buyer backed out of Stripe Checkout: free the time right away.
  app.post('/api/lessons/release', async (req, res) => {
    const [idPart, token] = String(req.body?.token || '').split('.');
    const id = Number(idPart);
    if (!id || !token) return res.status(400).json({ ok: false });
    const r = await pool.query(`SELECT * FROM lesson_bookings WHERE id = $1 AND status = 'hold'`, [id]);
    const b = r.rows[0];
    if (!b || b.release_token.length !== token.length ||
        !crypto.timingSafeEqual(Buffer.from(b.release_token), Buffer.from(token))) {
      return res.json({ ok: true }); // nothing to do, and nothing to reveal
    }
    try {
      if (b.stripe_session_id) await stripe.checkout.sessions.expire(b.stripe_session_id);
    } catch {
      // Already paid or already expired: the webhook decides.
      return res.json({ ok: true });
    }
    await release(id);
    res.json({ ok: true });
  });

  // The success page: confirm with Stripe directly in case the webhook is late.
  app.get('/api/lessons/booking', async (req, res) => {
    if (!enabled) return res.status(503).json({ error: 'Not available' });
    const sessionId = String(req.query.session_id || '');
    if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return res.status(400).json({ error: 'Bad link' });
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.metadata?.kind !== 'lesson-slot') return res.status(404).json({ error: 'Not found' });
      const booking = await finalize(session);
      if (!booking) return res.json({ status: 'pending' });
      res.json({
        status: booking.status,
        when: describe(booking.slot_ids),
        pack: LENGTHS[booking.length_min].label,
        location: LOCATION,
        email: booking.buyer_email,
      });
    } catch (err) {
      console.error('Lesson booking lookup error:', err);
      res.status(500).json({ error: 'Could not load your booking.' });
    }
  });

  // ── Admin ──
  app.get('/admin/api/lessons', requireAuth, async (req, res) => {
    await sweepExpired(pool);
    const blocks = await pool.query('SELECT slot_id, note FROM lesson_blocks');
    const bookings = await pool.query(
      `SELECT id, slot_ids, length_min, status, buyer_name, buyer_email, buyer_phone, student_name, paid_at, hold_expires_at
         FROM lesson_bookings WHERE status IN ('hold', 'paid', 'paid_conflict') ORDER BY created_at`,
    );
    const history = await pool.query(
      `SELECT id, slot_ids, length_min, status, buyer_name, buyer_email, paid_at
         FROM lesson_bookings WHERE status = 'done' ORDER BY paid_at DESC LIMIT 50`,
    );
    res.set('Cache-Control', 'no-store');
    res.json({
      enabled,
      schedule: SCHEDULE.map((d) => ({
        key: d.key,
        label: d.label,
        slots: allSlots()
          .filter((s) => s.day === d.key)
          .map((s) => ({ id: s.id, time: clock(s.start) })),
      })),
      blocks: blocks.rows,
      bookings: bookings.rows.map((b) => ({ ...b, when: describe(b.slot_ids) })),
      history: history.rows.map((b) => ({ ...b, when: describe(b.slot_ids) })),
    });
  });

  app.post('/admin/api/lessons/block', requireAuth, async (req, res) => {
    const slot = String(req.body?.slotId || '');
    if (!SLOT_INDEX.has(slot)) return res.status(400).json({ error: 'Unknown slot' });
    if (req.body?.blocked) {
      const claimed = await pool.query('SELECT 1 FROM lesson_claims WHERE slot_id = $1', [slot]);
      if (claimed.rowCount) return res.status(409).json({ error: 'That time is booked online. Free the booking first.' });
      await pool.query(
        `INSERT INTO lesson_blocks (slot_id, note) VALUES ($1, $2)
         ON CONFLICT (slot_id) DO UPDATE SET note = EXCLUDED.note`,
        [slot, String(req.body?.note || '').slice(0, 200)],
      );
    } else {
      await pool.query('DELETE FROM lesson_blocks WHERE slot_id = $1', [slot]);
    }
    res.json({ ok: true });
  });

  // When a student's 8 weeks are over (or they stop), put their time back on the site.
  app.post('/admin/api/lessons/free', requireAuth, async (req, res) => {
    const id = Number(req.body?.bookingId);
    await pool.query(
      `WITH b AS (UPDATE lesson_bookings SET status = CASE WHEN status = 'hold' THEN 'released' ELSE 'done' END
                  WHERE id = $1 AND status IN ('hold', 'paid', 'paid_conflict') RETURNING id)
       DELETE FROM lesson_claims WHERE booking_id IN (SELECT id FROM b)`,
      [id],
    );
    res.json({ ok: true });
  });
}
