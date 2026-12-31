import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ChevronRight, Disc3, Gift, Play } from 'lucide-react';
import SiteFooter from '../components/SiteFooter';
import LessonSlotPicker, { type SlotData } from '../components/LessonSlotPicker';
import { trackEvent } from '../analytics';
import {
  ARTISTS,
  CLASSES_URL,
  FACEBOOK,
  GIFT_CHECKOUT_URL,
  GIFT_FALLBACK_MAILTO,
  GIFT_NEW_SONG_MAILTO,
  GIFT_SOLD_OUT,
  GIFT_WAITLIST_MAILTO,
  SELF_CHECKOUT_URL,
  INSTAGRAM,
  LESSONS_LEGACY_MAILTO,
  SHOW_CLASSES,
  SHOW_GIFT,
  SHOW_JANUARY,
  YOUTUBE,
} from '../config/hub';
import portrait from '../assets/hub/todd-portrait-320.jpg';
import cover800 from '../assets/playbook/page-01-800.jpg';
import { FIRST30_PRICE, SHOW_FIRST30_ON_HUB } from '../config/first30';
import first30Card from '../assets/first30/cover-360.jpg';

// The link-in-bio page Instagram points at. One centered column, mostly read
// on phones. Same ground and accents as the Playbook pages.

const PAGE_TITLE = 'Todd Brannon Music · Guitar Lessons, Music and a Free Playbook';

const streamLinks = (r: { spotify: string; appleMusic: string }) =>
  [
    { label: 'Spotify', href: r.spotify },
    { label: 'Apple Music', href: r.appleMusic },
  ].filter((p) => p.href);
const hit = (target: string) => () => trackEvent('hub_click', { target });

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1DAA67]';
const primaryButton = `mt-5 block w-full rounded-lg bg-[#1DAA67] px-5 py-3.5 text-center text-base font-bold text-[#111111] transition-colors hover:bg-[#30C479] ${focusRing}`;
const secondaryButton = `mt-5 block w-full rounded-lg px-5 py-3.5 text-center text-base font-bold text-white ring-1 ring-white/30 transition-colors hover:bg-white/5 hover:ring-[#1DAA67] ${focusRing}`;
const pill = `inline-flex items-center rounded-full border border-white/20 px-3.5 py-1.5 text-sm font-semibold text-gray-200 transition-colors hover:border-[#1DAA67] hover:text-white ${focusRing}`;

/** Visually hidden suffix so screen readers announce the new tab. */
function NewTab() {
  return <span className="sr-only"> (opens in a new tab)</span>;
}

function Card({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return (
    <section
      className={`rounded-2xl bg-[#1A1A1A] p-5 ring-1 sm:p-6 ${
        accent ? 'ring-[#1DAA67]/60 shadow-[0_0_40px_-12px_rgba(29,170,103,0.45)]' : 'ring-white/10'
      }`}
    >
      {children}
    </section>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1DAA67]">{children}</p>;
}

/* Inline stroke icons, 24px grid. */
const iconProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};
const InstagramIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);
const FacebookIcon = () => (
  <svg {...iconProps}>
    <path d="M14 9h3V5h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V9z" />
  </svg>
);
const YouTubeIcon = () => (
  <svg {...iconProps}>
    <path d="M2.5 12c0-2.4.2-4 .5-4.8.3-.9 1-1.5 1.9-1.7C6.5 5.2 9 5 12 5s5.5.2 7.1.5c.9.2 1.6.8 1.9 1.7.3.8.5 2.4.5 4.8s-.2 4-.5 4.8c-.3.9-1 1.5-1.9 1.7-1.6.3-4.1.5-7.1.5s-5.5-.2-7.1-.5c-.9-.2-1.6-.8-1.9-1.7-.3-.8-.5-2.4-.5-4.8z" />
    <path d="M10 9.5v5l4.5-2.5L10 9.5z" fill="currentColor" stroke="none" />
  </svg>
);

const socials = [
  { label: 'Instagram', href: INSTAGRAM, Icon: InstagramIcon, target: 'instagram' },
  { label: 'Facebook', href: FACEBOOK, Icon: FacebookIcon, target: 'facebook' },
  { label: 'YouTube', href: YOUTUBE, Icon: YouTubeIcon, target: 'youtube' },
].filter((s) => s.href);

const more = [
  { label: 'Private guitar lessons', to: '/music#lessons', target: 'lessons' },
  { label: 'Licensing & production', to: '/licensing', target: 'licensing' },
  { label: 'About Todd', to: '/music#about', target: 'about' },
];

export default function HubPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const giftHref = GIFT_CHECKOUT_URL || GIFT_FALLBACK_MAILTO;
  const giftExternal = Boolean(GIFT_CHECKOUT_URL);
  const selfHref =
    SELF_CHECKOUT_URL ||
    (GIFT_CHECKOUT_URL
      ? `${GIFT_CHECKOUT_URL}${GIFT_CHECKOUT_URL.includes('?') ? '&' : '?'}client_reference_id=self`
      : GIFT_FALLBACK_MAILTO);
  const selfExternal = Boolean(SELF_CHECKOUT_URL || GIFT_CHECKOUT_URL);

  // Weekly time picker for "Buy for yourself". Until the server has Stripe keys
  // (or if it can't be reached), the button falls back to the plain checkout link.
  const [slots, setSlots] = useState<SlotData | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerNotice, setPickerNotice] = useState('');
  const loadSlots = useCallback(async () => {
    try {
      // Give up after 4 seconds so a slow server never leaves the button stuck.
      const res = await fetch('/api/lessons/slots', { cache: 'no-store', signal: AbortSignal.timeout(4000) });
      setSlots(res.ok ? await res.json() : { enabled: false });
    } catch {
      setSlots({ enabled: false });
    }
  }, []);
  useEffect(() => {
    // Back from Stripe without paying: let the held time go right away.
    const params = new URLSearchParams(window.location.search);
    const token = params.get('release');
    const ready = token
      ? fetch('/api/lessons/release', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        }).catch(() => undefined)
      : Promise.resolve(undefined);
    if (token) {
      params.delete('release');
      const q = params.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${q ? `?${q}` : ''}${window.location.hash}`);
      setPickerOpen(true);
      setPickerNotice('Checkout canceled, so your time was released. Pick a time whenever you’re ready.');
    }
    ready.then(loadSlots);
  }, [loadSlots]);
  const picker = Boolean(slots?.enabled && slots.days?.length);

  return (
    <div className="flex min-h-screen flex-col bg-[#111111] text-white">
      <main id="main-content" className="flex-1 pt-16">
        <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-10 sm:pt-14">
          {/* ───── Header ───── */}
          <header className="text-center">
            <img
              src={portrait}
              alt="Todd Brannon in his studio, holding a Telecaster."
              width={320}
              height={320}
              loading="eager"
              decoding="async"
              className="mx-auto h-28 w-28 rounded-full object-cover ring-2 ring-[#1DAA67]/70 ring-offset-4 ring-offset-[#111111]"
            />
            <h1 className="mt-5 text-3xl font-bold tracking-tight">Todd Brannon</h1>
            <p className="mt-2 text-base text-gray-300">Guitarist, songwriter and teacher · Argyle &amp; Lewisville, TX</p>
            <ul className="mt-4 flex items-center justify-center gap-2" aria-label="Social links">
              {socials.map(({ label, href, Icon, target }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener"
                    aria-label={`${label} (opens in a new tab)`}
                    onClick={hit(target)}
                    className={`flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-gray-200 transition-colors hover:bg-white/10 hover:text-white ${focusRing}`}
                  >
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
          </header>

          <div className="mt-10 space-y-5">
            {/* ───── First 30 Days gift ($29 digital) ───── */}
            {SHOW_FIRST30_ON_HUB && (
              <Card accent>
                <div className="flex gap-4">
                  <img
                    src={first30Card}
                    alt=""
                    width={360}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="h-[128px] w-[72px] shrink-0 rounded-sm object-cover shadow-lg ring-1 ring-white/15"
                  />
                  <div className="min-w-0">
                    <Eyebrow>New &middot; 10 video lessons</Eyebrow>
                    <h2 className="mt-2 text-xl font-bold leading-tight tracking-tight">Your First 30 Days on Guitar</h2>
                    <p className="mt-2 text-sm leading-relaxed text-gray-300">
                      10 short video lessons from me, emailed over 30 days, so your guitar doesn&rsquo;t end up in the closet. For you, or as a gift. {FIRST30_PRICE}.
                    </p>
                  </div>
                </div>
                <Link to="/first30" onClick={hit('first30')} className={secondaryButton}>
                  Start the First 30 Days

                </Link>
              </Card>
            )}

            {/* ───── Gift ───── */}
            {SHOW_GIFT && (
              <Card>
                <div className="flex items-center gap-2.5">
                  <Gift className="h-6 w-6 text-[#1DAA67]" strokeWidth={2} aria-hidden="true" />
                  <h2 className="text-2xl font-bold tracking-tight">Grab 8 guitar lessons</h2>
                </div>
                <p className="mt-3 leading-relaxed text-gray-300">
                  Eight 30-minute private lessons with me, or four 1-hour lessons for adult students, at Legacy
                  Music Studio in Lewisville, an easy drive from Frisco, The Colony, Carrollton and Plano. Mondays
                  and Tuesdays, 5&ndash;8&nbsp;p.m., after school and after work.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <p className="text-3xl font-bold tracking-tight">$320</p>
                  {GIFT_SOLD_OUT && (
                    <p className="rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-gray-200">
                      Sold out for now
                    </p>
                  )}
                </div>
                {GIFT_SOLD_OUT ? (
                  <a href={GIFT_WAITLIST_MAILTO} onClick={hit('gift-waitlist')} className={secondaryButton}>
                    Sold out &middot; Join the waitlist
                  </a>
                ) : (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {slots === null ? (
                      // Times are still loading: a placeholder, so nobody skips the picker by tapping early.
                      <button
                        type="button"
                        disabled
                        aria-busy="true"
                        className={`${primaryButton.replace('mt-5 ', '')} cursor-wait opacity-80`}
                      >
                        Buy for yourself
                      </button>
                    ) : picker ? (
                      <button
                        type="button"
                        aria-expanded={pickerOpen}
                        aria-controls="lesson-picker"
                        onClick={() => {
                          if (!pickerOpen) {
                            hit('buy-self')();
                            loadSlots();
                          }
                          setPickerOpen(!pickerOpen);
                        }}
                        className={primaryButton.replace('mt-5 ', '')}
                      >
                        {pickerOpen ? 'Pick your time below' : 'Buy for yourself'}
                      </button>
                    ) : (
                      <a
                        href={selfHref}
                        {...(selfExternal ? { target: '_blank', rel: 'noopener' } : {})}
                        onClick={hit('buy-self')}
                        data-gift-mode={selfExternal ? 'checkout' : 'mailto'}
                        className={primaryButton.replace('mt-5 ', '')}
                      >
                        Buy for yourself
                        {selfExternal && <NewTab />}
                      </a>
                    )}
                    <a
                      href={giftHref}
                      {...(giftExternal ? { target: '_blank', rel: 'noopener' } : {})}
                      onClick={hit('gift')}
                      data-gift-mode={giftExternal ? 'checkout' : 'mailto'}
                      className={secondaryButton.replace('mt-5 ', '')}
                    >
                      Buy as a gift
                      {giftExternal && <NewTab />}
                    </a>
                  </div>
                )}
                {picker && pickerOpen && !GIFT_SOLD_OUT && slots && (
                  <div id="lesson-picker">
                    <LessonSlotPicker data={slots} onReload={loadSlots} notice={pickerNotice} />
                  </div>
                )}
                <p className="mt-4 text-sm leading-relaxed text-gray-400">
                  <span className="font-semibold text-gray-200">Spots are limited.</span> Each student gets a
                  reserved weekly time{picker ? ', picked right here before you pay' : ' and books their first lesson within 30 days'}.
                  Buying as a gift? Your printable certificate arrives by email within 24 hours, and your recipient
                  picks their time with me within 30 days. Lessons missed without 24 hours&rsquo; notice count as
                  used.
                </p>
                <p className="mt-4 text-center text-sm leading-relaxed text-gray-400">
                  Prefer Argyle? I can set up lessons at New Song School of the Arts.{' '}
                  <a
                    href={GIFT_NEW_SONG_MAILTO}
                    onClick={hit('gift-new-song')}
                    className={`font-semibold text-gray-200 underline underline-offset-4 hover:text-white ${focusRing}`}
                  >
                    Email me
                  </a>
                </p>
              </Card>
            )}

            {/* ───── Playbook ───── */}
            <Card>
              <div className="flex gap-4">
                <img
                  src={cover800}
                  alt="Cover of The Confident Guitarist Playbook."
                  width={800}
                  height={1035}
                  loading="lazy"
                  decoding="async"
                  className="h-[104px] w-20 shrink-0 rounded-sm object-cover shadow-lg ring-1 ring-white/15"
                />
                <div className="min-w-0">
                  <Eyebrow>Free guide</Eyebrow>
                  <h2 className="mt-2 text-xl font-bold leading-tight tracking-tight">The Confident Guitarist Playbook</h2>
                  <p className="mt-2 text-sm leading-relaxed text-gray-300">
                    13 short lessons that show you the patterns behind the music. 38-page PDF.
                  </p>
                </div>
              </div>
              <Link to="/playbook" onClick={hit('playbook')} className={primaryButton}>
                Get the free Playbook
              </Link>
            </Card>

            {/* ───── January openings ───── */}
            {SHOW_JANUARY && (
              <Card>
                <div className="flex items-center gap-2.5">
                  <CalendarDays className="h-6 w-6 text-[#1DAA67]" strokeWidth={2} aria-hidden="true" />
                  <Eyebrow>Now booking January</Eyebrow>
                </div>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">Weekly lessons in Lewisville</h2>
                <p className="mt-3 leading-relaxed text-gray-300">
                  Private lessons at Legacy Music Studio, Mondays and Tuesdays 5&ndash;8&nbsp;p.m.: 30 minutes for
                  younger students, 45 minutes or an hour for adults. An easy drive from Frisco, The Colony, Carrollton
                  and Plano.
                </p>
                <p className="mt-3 text-sm font-semibold text-gray-200">Spots are limited.</p>
                <a href={LESSONS_LEGACY_MAILTO} onClick={hit('january-legacy')} className={secondaryButton}>
                  Ask about a time
                </a>
              </Card>
            )}

            {/* ───── Classes ───── */}
            {SHOW_CLASSES && (
              <Card>
                <Eyebrow>Starts in January</Eyebrow>
                <h2 className="mt-2 text-xl font-bold leading-tight tracking-tight">Guitar Together: 8-week group classes</h2>
                <p className="mt-3 leading-relaxed text-gray-300">
                  Learn with a small group at Legacy Music Studio in Lewisville or New Song School of the Arts in
                  Argyle.
                </p>
                <Link to={CLASSES_URL} onClick={hit('classes')} className={primaryButton}>
                  See classes
                </Link>
              </Card>
            )}

            {/* ───── Listen ───── */}
            <section aria-labelledby="listen-heading" className="pt-4">
              <h2 id="listen-heading" className="text-2xl font-bold tracking-tight">
                Listen
              </h2>
              <div className="mt-4 space-y-6">
                {ARTISTS.map((artist) => {
                  return (
                    <section key={artist.name} aria-labelledby={`artist-${slug(artist.name)}`}>
                      <h3 id={`artist-${slug(artist.name)}`} className="text-lg font-bold">
                        {artist.name}
                      </h3>
                      <p className="text-sm text-gray-400">{artist.blurb}</p>
                      <ul className="mt-3 divide-y divide-white/10 rounded-xl bg-[#1A1A1A] ring-1 ring-white/10">
                        {artist.tracks.map((track) => (
                          <li key={track.url}>
                            <a
                              href={track.url}
                              target="_blank"
                              rel="noopener"
                              onClick={hit(slug(`${artist.name} ${track.title}`))}
                              className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/5 ${focusRing} rounded-xl`}
                            >
                              {track.cover ? (
                                <img
                                  src={track.cover}
                                  alt=""
                                  width={48}
                                  height={48}
                                  loading="lazy"
                                  className="h-12 w-12 shrink-0 rounded-md object-cover"
                                />
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1DAA67] text-[#111111]"
                                >
                                  <Play className="ml-0.5 h-4 w-4" fill="currentColor" />
                                </span>
                              )}
                              <span className="min-w-0 flex-1 truncate font-semibold">
                                {track.title}
                                <NewTab />
                              </span>
                              <span className="shrink-0 text-sm tabular-nums text-gray-400">{track.year}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                      {artist.releases.map((release) => {
                        const pills = streamLinks(release);
                        const name = [release.title, release.version].filter(Boolean).join(' ');
                        if (pills.length === 0) return null;
                        return (
                        <div key={name} className="mt-3 rounded-xl bg-[#1A1A1A] p-3 ring-1 ring-white/10">
                          <div className="flex items-center gap-4">
                          {release.cover ? (
                            <img
                              src={release.cover}
                              alt={`Cover art for ${release.title}`}
                              width={88}
                              height={88}
                              loading="lazy"
                              className="h-[88px] w-[88px] shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-lg bg-white/5 text-gray-400"
                            >
                              <Disc3 className="h-9 w-9" />
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                              {release.kind} · {release.year}
                            </p>
                            <p className="truncate text-lg font-bold">{release.title}</p>
                            {release.version && <p className="text-sm text-gray-400">{release.version}</p>}
                            <ul
                              className="mt-2 flex flex-wrap gap-2"
                              aria-label={`${artist.name}, ${name}, on streaming services`}
                            >
                              {pills.map((p) => (
                                <li key={p.label}>
                                  <a
                                    href={p.href}
                                    target="_blank"
                                    rel="noopener"
                                    onClick={hit(slug(`${artist.name} ${name} ${p.label}`))}
                                    className={pill}
                                  >
                                    {p.label}
                                    <NewTab />
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                          </div>
                          {release.songs && (
                            <ul className="mt-3 divide-y divide-white/10 border-t border-white/10">
                              {release.songs.map((song) => (
                                <li key={song.title} className="pt-3 [&:not(:last-child)]:pb-3">
                                  <p className="text-sm font-semibold">{song.title}</p>
                                  <ul className="mt-2 flex flex-wrap gap-2" aria-label={`${song.title}, on streaming services`}>
                                    {streamLinks(song).map((p) => (
                                      <li key={p.label}>
                                        <a
                                          href={p.href}
                                          target="_blank"
                                          rel="noopener"
                                          onClick={hit(slug(`${artist.name} ${song.title} ${p.label}`))}
                                          className={pill}
                                        >
                                          {p.label}
                                          <NewTab />
                                        </a>
                                      </li>
                                    ))}
                                  </ul>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        );
                      })}
                    </section>
                  );
                })}
              </div>
            </section>

            {/* ───── More ───── */}
            <section aria-labelledby="more-heading" className="pt-4">
              <h2 id="more-heading" className="text-2xl font-bold tracking-tight">
                More
              </h2>
              <ul className="mt-4 divide-y divide-white/10 rounded-xl bg-[#1A1A1A] ring-1 ring-white/10">
                {more.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={hit(item.target)}
                      className={`flex items-center justify-between gap-3 px-4 py-3.5 font-semibold transition-colors hover:bg-white/5 ${focusRing} rounded-xl`}
                    >
                      {item.label}
                      <ChevronRight className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
