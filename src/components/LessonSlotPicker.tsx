import { useEffect, useMemo, useState } from 'react';
import { trackEvent } from '../analytics';

// Pick a weekly lesson time, then pay on Stripe Checkout. The server holds the
// slot while the buyer pays, so nobody else can grab it mid-checkout.

export interface SlotDay {
  key: string;
  label: string;
  plural: string;
  slots: { id: string; time: string; open: boolean }[];
}

export interface SlotData {
  enabled: boolean;
  priceCents?: number;
  location?: string;
  days?: SlotDay[];
}

type Length = 30 | 60;

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1DAA67]';

const endOf = (time: string, slots: number) => {
  // "4:30 p.m." + n half-hours, for the button label.
  const m = time.match(/^(\d+):(\d+) (a|p)\.m\.$/);
  if (!m) return '';
  let min = ((Number(m[1]) % 12) + (m[3] === 'p' ? 12 : 0)) * 60 + Number(m[2]) + slots * 30;
  const h = Math.floor(min / 60);
  min %= 60;
  return `${((h + 11) % 12) + 1}:${String(min).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`;
};

export default function LessonSlotPicker({
  data,
  onReload,
  notice,
}: {
  data: SlotData;
  onReload: () => Promise<void>;
  notice?: string;
}) {
  const days = useMemo(() => data.days ?? [], [data.days]);
  const [length, setLength] = useState<Length>(30);
  const [dayKey, setDayKey] = useState(days[0]?.key ?? '');
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(notice ?? '');

  useEffect(() => setError(notice ?? ''), [notice]);

  const need = length === 60 ? 2 : 1;
  const day = days.find((d) => d.key === dayKey) ?? days[0];

  // A start time works if it and the next (need - 1) half-hours are open.
  const startable = (d: SlotDay, i: number) => {
    for (let k = 0; k < need; k++) if (!d.slots[i + k]?.open) return false;
    return true;
  };
  const openCount = (d: SlotDay) => d.slots.filter((_, i) => startable(d, i)).length;

  // Drop a selection that no longer fits (length changed, or the grid refreshed).
  useEffect(() => {
    if (!selected || !day) return;
    const i = day.slots.findIndex((s) => s.id === selected);
    if (i < 0 || !startable(day, i)) setSelected(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [length, data, dayKey]);

  const chosen = day?.slots.find((s) => s.id === selected);
  const summary = chosen && day ? `${day.plural}, ${chosen.time}–${endOf(chosen.time, need)}` : '';

  async function checkout() {
    if (!selected) return;
    setBusy(true);
    setError('');
    trackEvent('hub_click', { target: 'buy-self-checkout', length: String(length) });
    try {
      const res = await fetch('/api/lessons/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotId: selected, length }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.url) {
        window.location.assign(body.url);
        return;
      }
      setError(body.error || 'Something went wrong. Please try again.');
      if (res.status === 409) {
        setSelected(null);
        await onReload();
      }
    } catch {
      setError('Couldn’t reach checkout. Check your connection and try again.');
    }
    setBusy(false);
  }

  if (!day) return null;

  return (
    <div className="mt-4 rounded-xl bg-black/30 p-4 ring-1 ring-white/10">
      <fieldset>
        <legend className="text-sm font-semibold text-gray-200">1. Lesson length</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(
            [
              [30, 'Eight 30-minute', 'Kids, teens and adults'],
              [60, 'Four 1-hour', 'Adults'],
            ] as const
          ).map(([value, title, sub]) => (
            <label
              key={value}
              className={`cursor-pointer rounded-lg px-3 py-2.5 text-center ring-1 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#1DAA67] ${
                length === value ? 'bg-[#1DAA67]/15 ring-[#1DAA67]' : 'ring-white/20 hover:ring-white/40'
              }`}
            >
              <input
                type="radio"
                name="lesson-length"
                value={value}
                checked={length === value}
                onChange={() => setLength(value)}
                className="sr-only"
              />
              <span className="block text-sm font-bold text-white">{title}</span>
              <span className="block text-xs text-gray-400">{sub}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-4 text-sm font-semibold text-gray-200" id="slot-day-label">
        2. Your weekly time
      </p>
      <div className="mt-2 flex gap-2" role="tablist" aria-labelledby="slot-day-label">
        {days.map((d) => (
          <button
            key={d.key}
            type="button"
            role="tab"
            aria-selected={d.key === day.key}
            onClick={() => setDayKey(d.key)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold transition-colors ${focusRing} ${
              d.key === day.key ? 'bg-white text-[#111111]' : 'text-gray-200 ring-1 ring-white/20 hover:ring-white/40'
            }`}
          >
            {d.plural}
            <span className={`block text-xs font-semibold ${d.key === day.key ? 'text-[#14804C]' : 'text-[#5FD49A]'}`}>
              {openCount(d)} open
            </span>
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-3">
        {openCount(day) === 0 ? (
          <p className="py-3 text-center text-sm text-gray-400">
            {length === 60 ? 'No back-to-back hour is open this day.' : 'This day is full.'} Try the other day.
          </p>
        ) : null}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={`${day.label} start times`}>
          {day.slots.map((s, i) => {
            const ok = startable(day, i);
            const on = s.id === selected;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={!ok}
                onClick={() => setSelected(s.id)}
                className={`rounded-lg px-1 py-2 text-sm font-semibold tabular-nums transition-colors ${focusRing} ${
                  on
                    ? 'bg-[#1DAA67] text-[#111111]'
                    : ok
                      ? 'text-white ring-1 ring-white/25 hover:ring-[#1DAA67]'
                      : 'cursor-not-allowed text-gray-600 line-through decoration-gray-600'
                }`}
              >
                {s.time.replace(' a.m.', 'a').replace(' p.m.', 'p')}
                <span className="sr-only">{ok ? '' : ' (taken)'}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-[1.25rem]" role="status" aria-live="polite">
        {error && <p className="mt-3 text-sm font-semibold text-[#F5C46B]">{error}</p>}
      </div>

      <button
        type="button"
        onClick={checkout}
        disabled={!selected || busy}
        className={`mt-2 block w-full rounded-lg px-5 py-3.5 text-center text-base font-bold transition-colors ${focusRing} ${
          selected && !busy
            ? 'bg-[#1DAA67] text-[#111111] hover:bg-[#30C479]'
            : 'cursor-not-allowed bg-white/10 text-gray-400'
        }`}
      >
        {busy ? 'Holding your time…' : selected ? `Continue to checkout · $${(data.priceCents ?? 32000) / 100}` : 'Pick a time to continue'}
      </button>
      {summary && (
        <p className="mt-2 text-center text-sm text-gray-300">
          {summary} at {data.location?.split(',')[0] ?? 'Legacy Music Studio'}. We'll hold it for 30 minutes while you pay.
        </p>
      )}
    </div>
  );
}
