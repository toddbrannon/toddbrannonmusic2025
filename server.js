import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { pool, init } from './db.js';
import { sendDownloadLink } from './mailer.js';
import { registerLessonRoutes } from './lessons.js';
import dotenv from 'dotenv';
import express from 'express';
import session from 'express-session';
import rateLimit from 'express-rate-limit';
import { Resend } from 'resend';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// The Stripe webhook needs the raw request body to check its signature, so it
// skips the JSON parser and brings its own (see lessons.js).
const jsonParser = express.json({ limit: '100kb' });
app.use((req, res, next) => (req.path === '/api/stripe/webhook' ? next() : jsonParser(req, res, next)));
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'supersecret',
  resave: false,
  saveUninitialized: false,
}));

if (!process.env.RESEND_API_KEY || !process.env.CONTACT_EMAIL) {
  console.error('Missing required environment variables: RESEND_API_KEY and/or CONTACT_EMAIL');
  process.exit(1);
}

const resend = new Resend(process.env.RESEND_API_KEY);
const CONTACT_EMAIL = process.env.CONTACT_EMAIL;
const PDF_PATH = process.env.PDF_PATH || '/data/lead-magnet.pdf';
const PDF_FILENAME = process.env.PDF_FILENAME || 'todd-brannon-music-guide.pdf';

const VALID_STUDENT_TYPES = ['myself', 'my-child', 'both'];
const VALID_EXPERIENCE = ['beginner', 'some-experience', 'intermediate', 'advanced'];
const VALID_INTERESTS = ['guitar-lessons', 'group-classes', 'worship-prep', 'home-recording', 'songwriting', 'not-sure'];
const VALID_AVAILABILITY = ['after-school', 'daytime', 'weekend', 'homeschool', 'flexible', 'open'];

const LABELS = {
  'myself': 'Myself',
  'my-child': 'My Child',
  'both': 'Both',
  'beginner': 'Complete Beginner',
  'some-experience': 'Some Experience',
  'intermediate': 'Intermediate',
  'advanced': 'Advanced',
  'guitar-lessons': 'Guitar Lessons',
  'group-classes': 'Group Classes',
  'worship-prep': 'Worship Team Prep',
  'home-recording': 'Home Recording (Logic Pro)',
  'songwriting': 'Songwriting Coaching',
  'not-sure': 'Not Sure Yet',
  'after-school': 'After School',
  'daytime': 'Daytime',
  'weekend': 'Weekend',
  'homeschool': 'Homeschool',
  'flexible': 'Flexible',
  'open': 'Open',
};

// ─────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sanitizeString(val, maxLen = 500) {
  if (typeof val !== 'string') return '';
  return val.slice(0, maxLen).trim();
}

function sanitizeEnum(val, allowed) {
  if (typeof val === 'string' && allowed.includes(val)) return val;
  return '';
}

function sanitizeEnumArray(val, allowed) {
  if (!Array.isArray(val)) return [];
  return val.filter(v => typeof v === 'string' && allowed.includes(v));
}

function formatLabel(val) {
  return LABELS[val] || val;
}

function formatList(items) {
  if (!items || (Array.isArray(items) && items.length === 0) || items === '') return 'Not specified';
  if (Array.isArray(items)) return items.map(formatLabel).map(escapeHtml).join(', ');
  return escapeHtml(formatLabel(items));
}

// ─────────────────────────────────────────────────
// ADMIN ROUTES
// ─────────────────────────────────────────────────

function requireAuth(req, res, next) {
  if (req.session?.user === process.env.ADMIN_USERNAME) return next();
  res.status(401).send('Unauthorized');
}

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.post('/admin/login', loginRateLimit, (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
    req.session.user = process.env.ADMIN_USERNAME;
    return res.json({ success: true });
  }
  res.status(401).json({ success: false, message: 'Invalid credentials' });
});

app.post('/admin/logout', (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

app.get('/admin/signups', requireAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM summer2026_signups ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'DB error', details: err.message });
  }
});

app.get('/admin/leads', requireAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, email, downloaded_at, created_at FROM leads ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'DB error', details: err.message });
  }
});

app.get('/admin', (req, res) => {
  const file = req.session?.user === process.env.ADMIN_USERNAME ? 'admin.html' : 'login.html';
  res.sendFile(join(__dirname, file));
});

app.get('/admin/lessons', (req, res) => {
  const file = req.session?.user === process.env.ADMIN_USERNAME ? 'admin-lessons.html' : 'login.html';
  res.sendFile(join(__dirname, file));
});

// ─────────────────────────────────────────────────
// WEEKLY LESSON SLOTS (pick a time, pay on Stripe): see lessons.js
// ─────────────────────────────────────────────────

registerLessonRoutes(app, { pool, resend, requireAuth, contactEmail: CONTACT_EMAIL });

// ─────────────────────────────────────────────────
// LEAD MAGNET ROUTES
// ─────────────────────────────────────────────────

app.post('/api/submit', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    let token;
    const result = await pool.query('SELECT token FROM leads WHERE email = $1', [email]);
    if (result.rows.length > 0) {
      token = result.rows[0].token;
    } else {
      token = uuidv4();
      await pool.query('INSERT INTO leads (email, token) VALUES ($1, $2)', [email, token]);
    }
    await sendDownloadLink(email, token);
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Submit error:', err);
    return res.status(500).json({ error: err.message || 'An error occurred.' });
  }
});

app.get('/download/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const result = await pool.query('SELECT * FROM leads WHERE token = $1', [token]);
    if (result.rows.length === 0) {
      return res.status(404).send('<h1>Not Found</h1><p>Invalid or expired download link.</p>');
    }
    await pool.query('UPDATE leads SET downloaded_at = COALESCE(downloaded_at, NOW()) WHERE token = $1', [token]);
    if (!fs.existsSync(PDF_PATH)) {
      return res.status(503).send('<h1>Service Unavailable</h1><p>The requested file is not available. Please try again later.</p>');
    }
    const fileBuffer = fs.readFileSync(PDF_PATH);
    console.log('File path:', PDF_PATH);
    console.log('File exists:', fs.existsSync(PDF_PATH));
    console.log('File size on disk:', fs.statSync(PDF_PATH).size);
    console.log('Buffer size being sent:', fileBuffer.length);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${PDF_FILENAME}"`);
    return res.send(fileBuffer);
  } catch (err) {
    console.error('Download error:', err);
    return res.status(500).send('<h1>Server Error</h1><p>Could not process your request.</p>');
  }
});

// ─────────────────────────────────────────────────
// API ROUTES
// ─────────────────────────────────────────────────

app.post('/api/waitlist', async (req, res) => {
  try {
    const email = sanitizeString(req.body.email, 320);
    const emailOptIn = req.body.emailOptIn === true || req.body.emailOptIn === 'true';
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    await pool.query(
      'INSERT INTO summer2026_signups (email, email_opt_in) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING',
      [email, emailOptIn]
    );
    return res.json({ success: true });
  } catch (err) {
    console.error('Waitlist submit error:', err);
    return res.status(500).json({ error: 'Failed to submit. Please try again.' });
  }
});

app.post('/api/inquire', async (req, res) => {
  try {
    const inquiryType = sanitizeString(req.body.inquiryType, 100) || 'Inquiry';
    const name = sanitizeString(req.body.name, 200);
    const email = sanitizeString(req.body.email, 320);
    const phone = sanitizeString(req.body.phone, 30);
    const studentType = sanitizeEnum(req.body.studentType, VALID_STUDENT_TYPES);
    const experience = sanitizeEnum(req.body.experience, VALID_EXPERIENCE);
    const interests = sanitizeEnumArray(req.body.interests, VALID_INTERESTS);
    const availability = sanitizeEnumArray(req.body.availability, VALID_AVAILABILITY);
    const message = sanitizeString(req.body.message, 2000);

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const safeName = escapeHtml(name);
    const emailHeading = inquiryType === 'Licensing / Production'
      ? 'New Licensing / Production Inquiry'
      : 'New Lesson Inquiry';
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone) || 'Not provided';
    const safeMessage = escapeHtml(message);

    const htmlContent = `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1a1a1a; color: #e5e5e5; border-radius: 12px; overflow: hidden;">
        <div style="background-color: #C9A84C; padding: 24px 32px;">
          <h1 style="margin: 0; font-size: 22px; color: #1a1a1a; font-weight: 600;">${emailHeading}</h1>
        </div>
        <div style="padding: 32px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; color: #999; font-size: 13px; width: 140px; vertical-align: top;">Name</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; font-size: 15px; color: #fff;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; color: #999; font-size: 13px; vertical-align: top;">Email</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; font-size: 15px;"><a href="mailto:${safeEmail}" style="color: #C9A84C; text-decoration: none;">${safeEmail}</a></td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; color: #999; font-size: 13px; vertical-align: top;">Phone</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; font-size: 15px; color: #fff;">${safePhone}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; color: #999; font-size: 13px; vertical-align: top;">Student</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; font-size: 15px; color: #fff;">${formatList(studentType)}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; color: #999; font-size: 13px; vertical-align: top;">Experience</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; font-size: 15px; color: #fff;">${formatList(experience)}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; color: #999; font-size: 13px; vertical-align: top;">Interested In</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; font-size: 15px; color: #fff;">${formatList(interests)}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; color: #999; font-size: 13px; vertical-align: top;">Availability</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #333; font-size: 15px; color: #fff;">${formatList(availability)}</td>
            </tr>
            ${safeMessage ? `
            <tr>
              <td style="padding: 12px 0; color: #999; font-size: 13px; vertical-align: top;">Message</td>
              <td style="padding: 12px 0; font-size: 15px; color: #fff; white-space: pre-wrap;">${safeMessage}</td>
            </tr>
            ` : ''}
          </table>
        </div>
        <div style="padding: 16px 32px; background-color: #111; text-align: center;">
          <p style="margin: 0; font-size: 12px; color: #666;">Sent from Todd Brannon Music inquiry form</p>
        </div>
      </div>
    `;

    const { error } = await resend.emails.send({
      from: 'Todd Brannon Music <noreply@contact.toddbrannonmusic.com>',
      to: CONTACT_EMAIL,
      replyTo: email,
      subject: inquiryType === 'General Contact'
        ? 'New Message — Todd Brannon Music'
        : inquiryType === 'Licensing / Production'
          ? `Licensing / Production Inquiry from ${safeName}`
          : `${interests.includes('group-classes') ? '[Group Classes] ' : ''}New ${escapeHtml(inquiryType)} — Todd Brannon Music`,
      html: htmlContent,
    });

    if (error) {
      console.error('Resend error:', JSON.stringify(error, null, 2));
      if (error.statusCode === 403) {
        return res.status(500).json({ error: 'Email delivery is not configured yet. Please contact Todd directly.' });
      }
      return res.status(500).json({ error: 'Failed to send email. Please try again.' });
    }

    return res.json({ success: true });
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// ─────────────────────────────────────────────────
// SHORT MARKETING LINKS
// toddbrannonmusic.com/together/fb → the full UTM-tagged Guitar Together URL,
// so each channel shows up separately in Umami. Add a line to add a channel.
// 302 (not 301) so browsers don't cache it and a target can be changed later.
// ─────────────────────────────────────────────────

const SHORT_LINKS = {
  fb: 'utm_source=facebook&utm_medium=social&utm_campaign=guitar-together',
  email: 'utm_source=email&utm_medium=email&utm_campaign=guitar-together',
};

// Guitar Together is paused (Dec 30, 2026): old links and shares go to the home page.
app.get('/guitar-together', (req, res) => res.redirect(302, '/'));

app.get('/together{/:channel}', (req, res) => {
  const query = SHORT_LINKS[req.params.channel?.toLowerCase()];
  res.redirect(302, query ? `/guitar-together?${query}` : '/guitar-together');
});

// The First 30 Days sales page moved from /gift to /first30 (Dec 30, 2026). Old
// links and shares keep working, with any tracking tags. /gift/thanks (where
// Stripe sends buyers) is a separate page and stays put.
app.get(['/gift', '/30days'], (req, res) => {
  const at = req.originalUrl.indexOf('?');
  res.redirect(301, `/first30${at === -1 ? '' : req.originalUrl.slice(at)}`);
});

// toddbrannonmusic.com/start30 is the QR code and link printed on the First 30
// Days gift card. It is the sign-up page itself (a React route that posts to the
// Kit form set in src/config/first30.ts), so the printed card never depends on
// a Kit-hosted URL.

// /start30 (sign-up) and /first30/1 … /first30/10 (the lesson pages the emails
// link to) are React routes. Keep them out of search results; the SPA fallback
// serves them. /first30 itself is the sales page and should be found.
app.get(['/start30', '/first30/:lesson'], (req, res, next) => {
  res.set('X-Robots-Tag', 'noindex');
  next();
});

// ─────────────────────────────────────────────────
// STATIC / SPA CATCH-ALL (must be last)
// ─────────────────────────────────────────────────

const distPath = join(__dirname, 'dist');

// ─────────────────────────────────────────────────
// ROUTE-SPECIFIC SOCIAL METADATA
// The site is a client-rendered SPA, but social crawlers (Facebook, iMessage,
// X) don't run its JavaScript — they read only the HTML we serve. So for the
// routes below we inject Open Graph / Twitter tags into dist/index.html before
// sending it. Every other route is served byte-for-byte as built.
// ─────────────────────────────────────────────────

const SITE_ORIGIN = 'https://www.toddbrannonmusic.com';

const ROUTE_META = {
  // The link-in-bio hub.
  '/': {
    title: 'Todd Brannon Music · Guitar Lessons, Music and a Free Playbook',
    description:
      'Guitar lessons in Argyle and Lewisville, TX, music from The Shake and HIAUTMSKI, and a free 38-page guitar playbook.',
    image: `${SITE_ORIGIN}/og/hub.jpg`,
  },
  '/playbook': {
    title: 'Free Guitar Guide: The Confident Guitarist Playbook | Todd Brannon Music',
    description:
      'The Confident Guitarist Playbook is 13 short lessons that show you the patterns behind the music, so you can do more with the chords you already know. None of it is hard. You just need a roadmap.',
    image: `${SITE_ORIGIN}/og/playbook.jpg`,
    canonical: `${SITE_ORIGIN}/playbook`,
  },
  '/playbook/check-email': {
    title: 'Check your inbox | Todd Brannon Music',
    description: 'Confirm your email and The Confident Guitarist Playbook is yours.',
    image: `${SITE_ORIGIN}/og/playbook.jpg`,
    noindex: true, // a step in the signup flow, not a destination
  },
  '/playbook/download': {
    title: 'Your Playbook is ready | Todd Brannon Music',
    description: 'Thanks for confirming. Download The Confident Guitarist Playbook, a free 38-page PDF.',
    image: `${SITE_ORIGIN}/og/playbook.jpg`,
    noindex: true,
    canonical: `${SITE_ORIGIN}/playbook`, // a shared link should preview and point at the landing page
  },
  '/lessons/booked': {
    title: 'You’re booked | Todd Brannon Music',
    description: 'Your weekly guitar lesson time is reserved.',
    noindex: true,
  },
  '/first30': {
    title: 'Your First 30 Days on Guitar: 10 video lessons, $29 | Todd Brannon Music',
    description:
      'Got a guitar? 10 short video lessons from Todd Brannon, emailed over 30 days, from tuning to your first real songs.',
    image: `${SITE_ORIGIN}/og/first30.jpg?v=4`,
    canonical: `${SITE_ORIGIN}/first30`,
  },
  '/gift/thanks': {
    title: 'Your gift is ready | Todd Brannon Music',
    description: 'Download your First 30 Days on Guitar gift card.',
    image: `${SITE_ORIGIN}/og/first30.jpg?v=4`,
    noindex: true,
    canonical: `${SITE_ORIGIN}/first30`, // a shared link should preview and point at the sales page
  },
};

function socialTags(path, meta) {
  const url = meta.canonical || `${SITE_ORIGIN}${path}`;
  const tags = [
    ...(meta.noindex ? [['meta', 'name', 'robots', 'noindex']] : []),
    ['meta', 'name', 'description', meta.description],
    ['meta', 'property', 'og:type', 'website'],
    ['meta', 'property', 'og:site_name', 'Todd Brannon Music'],
    ['meta', 'property', 'og:title', meta.title],
    ['meta', 'property', 'og:description', meta.description],
    ['meta', 'property', 'og:url', url],
    ...(meta.image
      ? [
          ['meta', 'property', 'og:image', meta.image],
          ['meta', 'property', 'og:image:width', '1200'],
          ['meta', 'property', 'og:image:height', '630'],
        ]
      : []),
    ['meta', 'name', 'twitter:card', meta.image ? 'summary_large_image' : 'summary'],
    ['meta', 'name', 'twitter:title', meta.title],
    ['meta', 'name', 'twitter:description', meta.description],
    ...(meta.image ? [['meta', 'name', 'twitter:image', meta.image]] : []),
  ]
    .map(([, attr, key, value]) => `    <meta ${attr}="${key}" content="${escapeHtml(value)}" />`)
    .join('\n');

  return `    <title>${escapeHtml(meta.title)}</title>\n${tags}\n    <link rel="canonical" href="${url}" />\n`;
}

if (fs.existsSync(distPath)) {
  // Must be registered before the static/catch-all handlers below.
  app.get(Object.keys(ROUTE_META), (req, res, next) => {
    const meta = ROUTE_META[req.path];
    if (!meta) return next();
    try {
      const html = fs.readFileSync(join(distPath, 'index.html'), 'utf8');
      const withMeta = html
        .replace(/[ \t]*<title>[\s\S]*?<\/title>\n?/i, '')   // our own <title> replaces it
        .replace('</head>', `${socialTags(req.path, meta)}  </head>`);
      return res.type('html').send(withMeta);
    } catch (err) {
      console.error('Social metadata injection failed:', err);
      return next();
    }
  });

  // The Playbook PDF under /playbook/*.pdf and the First 30 Days practice
  // sheets under /first30-sheets/*.pdf: keep search engines off the file
  // itself (the landing page is the indexable thing) and let a re-exported PDF
  // reach people within an hour. express.static leaves Content-Type and
  // Cache-Control alone when they're already set, so these win.
  app.use((req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      if (/^\/(playbook|first30-sheets)\/[^/]+\.pdf$/i.test(req.path)) {
        res.set({
          'X-Robots-Tag': 'noindex',
          'Content-Type': 'application/pdf',
          'Cache-Control': 'public, max-age=3600',
        });
      }
    }
    next();
  });

  app.use(express.static(distPath));
  app.get(/^\/(?!api\/|admin).*/, (req, res) => {
    res.sendFile(join(distPath, 'index.html'));
  });
}

// ─────────────────────────────────────────────────
// START
// ─────────────────────────────────────────────────

const PORT = 3001;
init()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`API server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });