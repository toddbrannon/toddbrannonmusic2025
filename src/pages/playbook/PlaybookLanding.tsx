import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import SiteFooter from '../../components/SiteFooter';
import PlaybookSignupForm from '../../components/playbook/PlaybookSignupForm';
import PageLightbox, { type LightboxPage } from '../../components/playbook/PageLightbox';
import { useScrollToHash } from '../../hooks/useScrollToHash';

import cover800 from '../../assets/playbook/page-01-800.jpg';
import cover1600 from '../../assets/playbook/page-01-1600.jpg';
import roadmap800 from '../../assets/playbook/page-02-800.jpg';
import roadmap1600 from '../../assets/playbook/page-02-1600.jpg';
import p04w800 from '../../assets/playbook/page-04-800.jpg';
import p04w1600 from '../../assets/playbook/page-04-1600.jpg';
import p10w800 from '../../assets/playbook/page-10-800.jpg';
import p10w1600 from '../../assets/playbook/page-10-1600.jpg';
import p17w800 from '../../assets/playbook/page-17-800.jpg';
import p17w1600 from '../../assets/playbook/page-17-1600.jpg';
import p27w800 from '../../assets/playbook/page-27-800.jpg';
import p27w1600 from '../../assets/playbook/page-27-1600.jpg';
import p32w800 from '../../assets/playbook/page-32-800.jpg';
import p32w1600 from '../../assets/playbook/page-32-1600.jpg';
import p37w800 from '../../assets/playbook/page-37-800.jpg';
import p37w1600 from '../../assets/playbook/page-37-1600.jpg';
import detailProgressions from '../../assets/playbook/detail-progressions.jpg';
import detailProgressions2400 from '../../assets/playbook/detail-progressions-2400.jpg';
import detailChordUpgrade from '../../assets/playbook/detail-chord-upgrade.jpg';
import detailChordUpgrade2400 from '../../assets/playbook/detail-chord-upgrade-2400.jpg';
import toddStudioPortrait from '../../assets/live/ToddStudioInstructor.JPG';

// Palette sampled from the PDF itself (page-04 number tiles, page-09 chord tiles).
// green #1DAA67 · blue #2F7CEF · ink #212121 · tile #F1F0F5 · card #F9F8FC · body #555555

const PAGE_W = 1600;
const PAGE_H = 2071;

const PAGE_TITLE = 'Free Guitar Guide: The Confident Guitarist Playbook | Todd Brannon Music';
const PAGE_DESCRIPTION =
  'The Confident Guitarist Playbook is 13 short lessons that show you the patterns behind the music, so you can do more with the chords you already know. None of it is hard. You just need a roadmap.';

const srcSetFor = (w800: string, w1600: string) => `${w800} 800w, ${w1600} 1600w`;

const galleryPages: LightboxPage[] = [
  {
    src: p04w800, srcSet: srcSetFor(p04w800, p04w1600), width: PAGE_W, height: PAGE_H,
    caption: 'p.4: The major scale by numbers, the foundation for everything else.',
    alt: 'Lesson page: the C major scale laid out as numbers 1 to 8 on the fretboard and in tab, with the whole-step and half-step pattern marked.',
  },
  {
    src: p10w800, srcSet: srcSetFor(p10w800, p10w1600), width: PAGE_W, height: PAGE_H,
    caption: 'p.10: Build any key from the 1, 4 and 5, one chord at a time.',
    alt: 'Lesson page: building the key of G from the G, C and D chords, then adding the A minor and E minor, with chord diagrams and the progressions they make.',
  },
  {
    src: p17w800, srcSet: srcSetFor(p17w800, p17w1600), width: PAGE_W, height: PAGE_H,
    caption: 'p.17: Two anchor fingers make four everyday chords sound fuller.',
    alt: 'Lesson page: Two Fingers Stay Home, comparing the usual G, C, Em and D chords with the fuller G, Cadd9, Em7 and Dsus4 shapes that keep the ring finger and pinky anchored.',
  },
  {
    src: p27w800, srcSet: srcSetFor(p27w800, p27w1600), width: PAGE_W, height: PAGE_H,
    caption: 'p.27: Three-String Blues: small 7th chords that sit close together.',
    alt: 'Lesson page: Three-String Blues, with small A7, D7 and E7 shapes, a 12-bar blues grid in the key of A and a short riff in tab.',
  },
  {
    src: p32w800, srcSet: srcSetFor(p32w800, p32w1600), width: PAGE_W, height: PAGE_H,
    caption: 'p.32: Move one finger and get a 7th chord.',
    alt: 'Lesson page: One Finger Away, showing how lifting or moving one finger turns C, Am, F and G into Cmaj7, Am7, Fmaj7 and G6.',
  },
  {
    src: p37w800, srcSet: srcSetFor(p37w800, p37w1600), width: PAGE_W, height: PAGE_H,
    caption: 'p.37: A 15-minute plan that works with any lesson.',
    alt: 'Lesson page: Practice with a plan, with the 15-minute routine, three rules that make it work and a weekly tracker.',
  },
];

interface Part {
  number: number;
  heading: string;
  body: string;
  lessons?: string[];
}

const parts: Part[] = [
  {
    number: 1, heading: 'Think in numbers.',
    body: 'Learn the major scale as numbers once, and every key starts to make sense.',
    lessons: ['The Major Scale by Numbers', 'Blues by Numbers'],
  },
  {
    number: 2, heading: 'Learn patterns, not songs.',
    body: 'The same few progressions run through rock, country, pop and worship. Learn them by number and play them in any key.',
    lessons: ['Numbers Become Chords', 'Chords by Numbers', 'Two Fingers Stay Home', 'Drone Chords', 'The Cmaj7 Progression', 'Tenths by Numbers'],
  },
  {
    number: 3, heading: 'Less is more.',
    body: 'Smaller chords and fewer notes sound cleaner, fit better with a band, and are easier to play.',
    lessons: ['Less Is More', 'Three-String Blues', 'The Middle Two Strings'],
  },
  {
    number: 4, heading: 'Play one chord in more places.',
    body: 'Turn the shapes you know into richer 7th and 9th chords, all the way up the neck.',
    lessons: ['One Finger Away', 'The Nines Upgrade'],
  },
  {
    number: 5, heading: 'Practice with a plan.',
    body: 'A 15-minute routine and a tracker for all thirteen lessons.',
  },
];

const audience = [
  'You know a few open chords but feel stuck there.',
  "You've learned songs from videos and tabs but can't play without them.",
  "You're picking the guitar back up after years away.",
  'You play on a worship team or with friends and want a fuller sound with less effort.',
  "You practice but can't tell whether you're getting better.",
];

const faqs = [
  { q: 'Is it really free?', a: 'Yes. Enter your email, confirm it, and download the PDF.' },
  { q: 'Do I need to read music?', a: 'No. It uses chord diagrams, tab and simple numbers.' },
  { q: 'Can I print it?', a: "Yes. It's a letter-size PDF." },
  {
    q: "Where's my email?",
    a: "Look in your spam or Promotions folder for an email from Todd Brannon Music. You'll get the download after you click the confirm link.",
  },
];

const closeups: { page: LightboxPage; caption: string }[] = [
  {
    caption: 'From p.9: four progressions behind thousands of songs.',
    page: {
      src: detailProgressions, srcSet: `${detailProgressions} 1200w, ${detailProgressions2400} 2400w`, width: 2400, height: 624,
      caption: 'p.9: Four progressions behind thousands of songs.',
      alt: 'Table of four chord progressions by number: 1-4-5, 1-5-6-4, 1-6-4-5 and 6-4-1-5, with the chords in C and G and the styles each one is heard in.',
    },
  },
  {
    caption: 'From p.17: the same progression with two fingers anchored.',
    page: {
      src: detailChordUpgrade, srcSet: `${detailChordUpgrade} 1200w, ${detailChordUpgrade2400} 2400w`, width: 2400, height: 850,
      caption: 'p.17: The upgrade. Same progression, two fingers anchored.',
      alt: 'Five chord diagrams showing G, Cadd9, Em7, Dsus4 and D with the ring finger and pinky anchored on the same two strings for every chord.',
    },
  },
];

const practicePlan = [
  { minutes: '2 min', title: 'Warm up', body: 'Play something you already know, slowly. Get your hands moving and your ears on.' },
  { minutes: '5 min', title: 'New move', body: "The one new shape, pattern or phrase from this week's lesson. Slow enough to play it clean." },
  { minutes: '5 min', title: 'Apply it', body: 'Use the new move in a progression or over a backing track. This is where it becomes music.' },
  { minutes: '3 min', title: 'Play', body: 'Play straight through without stopping, mistakes and all. Finishing matters more than fixing.' },
];

/**
 * A close-up crop from the PDF. Below the sm breakpoint the image is shown at
 * about twice the screen width inside a horizontal scroller so the small text
 * stays readable; at every size, tapping it opens the lightbox.
 */
function Closeup({ page, caption, onOpen }: { page: LightboxPage; caption: string; onOpen: (page: LightboxPage) => void }) {
  return (
    <figure className="min-w-0 overflow-hidden rounded-xl bg-white p-3 shadow-md ring-1 ring-black/5">
      <div className="relative">
        <div className="overflow-x-auto sm:overflow-visible">
          <button
            type="button"
            onClick={() => onOpen(page)}
            aria-label={`${page.caption} Open larger view.`}
            className="block w-[190vw] max-w-none cursor-zoom-in rounded-md sm:w-full"
          >
            <img
              src={page.src}
              srcSet={page.srcSet}
              sizes="(min-width: 1024px) 40vw, (min-width: 640px) 90vw, 190vw"
              alt={page.alt}
              width={page.width}
              height={page.height}
              loading="lazy"
              decoding="async"
              className="h-auto w-full"
            />
          </button>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-white to-transparent sm:hidden" />
      </div>
      <figcaption className="mt-2 flex items-center justify-between gap-3 text-xs text-[#555555]">
        <span>{caption}</span>
        <span aria-hidden="true" className="shrink-0 font-semibold text-[#1DAA67] sm:hidden">Swipe →</span>
      </figcaption>
    </figure>
  );
}

// React 18 doesn't type fetchpriority; the lowercase attribute passes through to the DOM.
const highPriority = { fetchpriority: 'high' } as Record<string, string>;

export default function PlaybookLanding() {
  const [lightboxPage, setLightboxPage] = useState<LightboxPage | null>(null);
  useScrollToHash(); // /playbook#get-the-playbook from the check-email page lands on the hero form

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;

    const existing = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const tag = existing ?? document.createElement('meta');
    const previousDescription = existing?.getAttribute('content') ?? null;
    tag.setAttribute('name', 'description');
    tag.setAttribute('content', PAGE_DESCRIPTION);
    if (!existing) document.head.appendChild(tag);

    return () => {
      document.title = previousTitle;
      if (!existing) tag.remove();
      else if (previousDescription !== null) tag.setAttribute('content', previousDescription);
    };
  }, []);

  return (
    <div className="bg-white text-[#212121] [&_*:focus-visible]:outline-[#1DAA67]">
      {/* ───────────── Hero ───────────── */}
      <header className="bg-[#111111] text-white pt-16">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-10 lg:pb-24 lg:pt-20">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#1DAA67]">Free guide · 38-page PDF</p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Stop memorizing songs. Start understanding the guitar.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-300">
              The Confident Guitarist Playbook is 13 short lessons that show you the patterns behind the music, so you can do
              more with the chords you already know. None of it is hard. You just need a roadmap.
            </p>
            <div id="get-the-playbook" className="relative mt-8 scroll-mt-24">
              <PlaybookSignupForm source="hero" variant="dark" />
            </div>
          </div>

          {/* Cover in front of the roadmap, angled, built from the page JPEGs. */}
          <div className="relative mx-auto aspect-[1.25] w-full max-w-[520px]">
            <img
              src={roadmap800}
              srcSet={srcSetFor(roadmap800, roadmap1600)}
              sizes="(min-width: 1024px) 300px, 55vw"
              alt="The playbook's roadmap page, listing all five parts and thirteen lessons with their page numbers."
              width={PAGE_W}
              height={PAGE_H}
              loading="eager"
              decoding="async"
              className="absolute left-[38%] top-[5%] w-[58%] rotate-3 rounded-sm shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
            />
            <img
              src={cover800}
              srcSet={srcSetFor(cover800, cover1600)}
              sizes="(min-width: 1024px) 300px, 55vw"
              alt="Cover of The Confident Guitarist Playbook: thirteen short lessons that take you from memorizing songs to understanding the guitar."
              width={PAGE_W}
              height={PAGE_H}
              loading="eager"
              decoding="async"
              {...highPriority}
              className="absolute left-[4%] top-0 w-[58%] -rotate-3 rounded-sm shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)] ring-1 ring-white/15"
            />
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* ───────────── Problem ───────────── */}
        <section aria-labelledby="problem-heading" className="px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 id="problem-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              You know the chords. So why do you still sound like a beginner?
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-[#555555]">
              Most guitarists learn one song at a time. Every new song starts from zero, and when the tab goes away, so does
              the music. Confident players don't know more songs than you. They see the patterns underneath, the handful of
              shapes and numbers that thousands of songs are built from. This playbook teaches you to see them too.
            </p>
          </div>
        </section>

        {/* ───────────── What's inside ───────────── */}
        <section aria-labelledby="inside-heading" className="bg-[#F9F8FC] px-6 py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
            <div className="min-w-0">
              <h2 id="inside-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
                Five ideas. Thirteen lessons.
              </h2>
              <ol className="mt-8 space-y-7">
                {parts.map((part) => (
                  <li key={part.number} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1DAA67] text-lg font-bold text-white"
                    >
                      {part.number}
                    </span>
                    <div>
                      <p className="text-lg leading-relaxed">
                        <span className="font-bold">{part.heading}</span>{' '}
                        <span className="text-[#555555]">{part.body}</span>
                      </p>
                      {part.lessons && (
                        <p className="mt-1.5 text-sm text-[#555555]">
                          <span aria-hidden="true" className="mr-1.5 text-[#1DAA67]">↳</span>
                          <span className="sr-only">Lessons: </span>
                          {part.lessons.join(' · ')}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="min-w-0 space-y-6 lg:pt-16">
              {closeups.map((c) => (
                <Closeup key={c.caption} page={c.page} caption={c.caption} onOpen={setLightboxPage} />
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── Look inside ───────────── */}
        <section aria-labelledby="look-heading" className="px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 id="look-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              Look inside
            </h2>
            <p className="mt-3 text-[#555555]">Tap a page to see it larger.</p>
            <ul className="-mx-6 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
              {galleryPages.map((page) => (
                <li key={page.caption} className="w-[78%] shrink-0 snap-start sm:w-[46%] md:w-auto">
                  <button
                    type="button"
                    onClick={() => setLightboxPage(page)}
                    className="group block w-full rounded-xl text-left"
                  >
                    <span className="block overflow-hidden rounded-xl bg-[#F1F0F5] shadow-md ring-1 ring-black/5 transition-transform group-hover:-translate-y-1">
                      <img
                        src={page.src}
                        srcSet={page.srcSet}
                        sizes="(min-width: 768px) 30vw, 78vw"
                        alt={page.alt}
                        width={PAGE_W}
                        height={PAGE_H}
                        loading="lazy"
                        decoding="async"
                        className="h-auto w-full"
                      />
                    </span>
                    <span className="mt-3 block text-sm leading-snug text-[#555555]">{page.caption}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ───────────── Who it's for ───────────── */}
        <section aria-labelledby="who-heading" className="bg-[#F9F8FC] px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 id="who-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              If you can play G, C and D, you're ready.
            </h2>
            <p className="mt-6 text-lg font-semibold">This playbook is for you if:</p>
            <ul className="mt-4 space-y-3">
              {audience.map((item) => (
                <li key={item} className="flex gap-3 text-lg leading-relaxed text-[#555555]">
                  <Check aria-hidden="true" className="mt-1.5 h-5 w-5 shrink-0 text-[#1DAA67]" strokeWidth={3} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 rounded-lg border-l-4 border-[#2F7CEF] bg-white px-5 py-4 text-[#555555]">
              <span className="font-bold text-[#212121]">Not quite ready?</span> If you haven't learned your first chords yet,
              start there.{' '}
              <Link to="/music#lessons" className="font-semibold text-[#2F7CEF] underline underline-offset-2 hover:text-[#1d5fc4]">
                Lessons can help.
              </Link>
            </p>
          </div>
        </section>

        {/* ───────────── How it works ───────────── */}
        <section aria-labelledby="how-heading" className="px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-3xl">
              <h2 id="how-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
                Fifteen minutes a day. One lesson a week.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-[#555555]">
                Every lesson comes with its own practice plan: warm up, learn the new move, use it in real music, then play
                straight through. Spend a week on a lesson, and move on when you can play it without looking at the page.
              </p>
            </div>
            <figure className="mt-10">
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {practicePlan.map((step) => (
                  <li key={step.title} className="rounded-xl bg-[#F1F0F5] p-4 sm:p-5">
                    <p className="text-2xl font-bold text-[#1DAA67] sm:text-3xl">{step.minutes}</p>
                    <p className="mt-1 text-base font-bold sm:text-lg">{step.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#555555]">{step.body}</p>
                  </li>
                ))}
              </ul>
              <figcaption className="mt-3 text-xs text-[#555555]">From p.37: the 15-minute plan you'll use with every lesson.</figcaption>
            </figure>
          </div>
        </section>

        {/* ───────────── About ───────────── */}
        <section aria-labelledby="about-heading" className="bg-[#F9F8FC] px-6 py-16 sm:py-20">
          <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[0.8fr_1.2fr]">
            <img
              src={toddStudioPortrait}
              alt="Todd Brannon seated in his home studio holding a guitar, with a recording session on the screen behind him"
              width={3088}
              height={2316}
              loading="lazy"
              decoding="async"
              className="mx-auto aspect-[4/5] w-full max-w-xs rounded-2xl object-cover object-[50%_35%] shadow-lg md:max-w-none"
            />
            <div>
              <h2 id="about-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
                From Todd
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-[#555555]">
                I'm Todd Brannon. I've played guitar for more than 30 years, on stages, in recording sessions and on worship
                teams. I teach private lessons and group classes in Argyle and Lewisville, Texas. This playbook teaches the
                same ideas I use with my students every week.
              </p>
            </div>
          </div>
        </section>

        {/* ───────────── FAQ ───────────── */}
        <section aria-labelledby="faq-heading" className="px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 id="faq-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              Questions
            </h2>
            <div className="mt-8 divide-y divide-gray-200 border-y border-gray-200">
              {faqs.map((faq) => (
                <details key={faq.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F1F0F5] text-[#1DAA67] transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pr-10 leading-relaxed text-[#555555]">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── Final CTA ───────────── */}
        <section aria-labelledby="cta-heading" className="bg-[#111111] px-6 py-16 text-white sm:py-24">
          <div className="mx-auto max-w-3xl">
            <h2 id="cta-heading" className="text-4xl font-bold tracking-tight sm:text-5xl">
              Get the roadmap.
            </h2>
            <p className="mt-3 text-lg text-gray-300">
              <span className="font-bold text-[#1DAA67]">13 lessons</span> · 38 pages · free
            </p>
            <div className="relative mt-8">
              <PlaybookSignupForm source="final-cta" variant="dark" />
            </div>
            <p className="mt-10 text-sm text-gray-400">
              Looking for lessons in Argyle or Lewisville?{' '}
              <Link to="/music#lessons" className="font-semibold text-white underline underline-offset-2 hover:text-[#1DAA67]">
                See lessons and classes →
              </Link>
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
      <PageLightbox page={lightboxPage} onClose={() => setLightboxPage(null)} />
    </div>
  );
}
