import { useEffect } from 'react';
import { Check } from 'lucide-react';
import SiteFooter from '../../components/SiteFooter';
import { trackEvent } from '../../analytics';
import { FIRST30_CHECKOUT_URL, FIRST30_LESSONS, FIRST30_PRICE } from '../../config/first30';
import { eyebrow, link, page, primaryButton, serif } from './theme';
import card360 from '../../assets/first30/card-phone-360.jpg';
import card720 from '../../assets/first30/card-phone-720.jpg';
import portrait from '../../assets/hub/todd-portrait-320.jpg';

// Sales page for the $29 gift. Sells the worry (the guitar in the closet by
// February), then the plan, then the button. Copy: the Gift Launch Kit doc.

const PAGE_TITLE = 'Your First 30 Days on Guitar: a $29 gift | Todd Brannon Music';

const perfectFor = [
  'A son or daughter getting their first guitar this Christmas',
  'A spouse or partner who’s said “I want to learn guitar” for years',
  'Anyone who owns a guitar, watches lessons online, and never gets past the first few chords',
];

const howItWorks = [
  'Buy it, and the gift card downloads instantly.',
  'Print it (5x7 card stock looks great) or text the phone version.',
  'They scan the code Christmas morning, and Lesson 1 is waiting.',
];

const smallPrint = [
  'Works with acoustic or electric guitar. Ages 8 and up, no experience needed.',
  'Left-handed? The lessons work the same; just mirror the hands.',
  'Instant download, so it’s never too late. Buy it on Christmas Eve, print it that night.',
  'Not happy? Email me within 30 days for a full refund.',
];

function BuyButton({ where }: { where: string }) {
  return (
    <a
      href={FIRST30_CHECKOUT_URL}
      onClick={() => trackEvent('first30_buy_click', { where })}
      className={primaryButton}
    >
      Give the First 30 Days, {FIRST30_PRICE}
    </a>
  );
}

function Rule() {
  return <div aria-hidden="true" className="h-px w-14 bg-[#A07A35]" />;
}

export default function GiftLanding() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className={page}>
      <main id="main-content" className="flex-1 pt-16">
        {/* ───── Hero ───── */}
        <section className="px-6 pb-16 pt-10 sm:pt-16">
          <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
            <div>
              <p className={eyebrow}>A Christmas gift &middot; Instant download</p>
              <h1 className={`${serif} mt-4 text-[44px] leading-[1.02] tracking-tight [text-wrap:balance] sm:text-6xl`}>
                Give the guitar. <span className="italic text-[#8A6A2B]">I&rsquo;ll make sure they actually play it.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#4A3F33]">
                <span className="font-semibold text-[#2A2118]">Your First 30 Days on Guitar:</span> 10 short video
                lessons, delivered by email, from a working musician and teacher. {FIRST30_PRICE}, instant download.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <BuyButton where="hero" />
                <p className="text-sm text-[#4A3F33]">Print it at home, even on Christmas Eve.</p>
              </div>
            </div>
            <div className="flex justify-center">
              <img
                src={card720}
                srcSet={`${card360} 360w, ${card720} 720w`}
                sizes="(min-width: 1024px) 300px, 240px"
                alt="The gift card: “A gift for you. Your First 30 Days on Guitar,” with space for a QR code and the steps to start Lesson 1."
                width={720}
                height={1280}
                loading="eager"
                decoding="async"
                className="w-[240px] rotate-2 shadow-[0_30px_60px_-20px_rgba(42,33,24,0.45)] ring-1 ring-[#2A2118]/10 lg:w-[300px]"
              />
            </div>
          </div>
        </section>

        {/* ───── The worry + the solution ───── */}
        <section className="bg-[#FFFDF8] px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-2xl">
            <h2 className={`${serif} text-4xl leading-tight sm:text-5xl`}>You know how this goes.</h2>
            <p className="mt-6 text-lg leading-relaxed text-[#4A3F33]">
              The guitar comes out of the box Christmas morning. There&rsquo;s a week of excitement. Then the holidays
              end, life gets busy, the strings hurt, and by February it&rsquo;s leaning in a corner.
            </p>
            <p className="mt-4 text-lg font-semibold leading-relaxed">
              It&rsquo;s not because they can&rsquo;t learn. It&rsquo;s because nobody gave them a plan.
            </p>

            <div className="my-12">
              <Rule />
            </div>

            <h2 className={`${serif} text-4xl leading-tight sm:text-5xl`}>
              This is <span className="italic text-[#8A6A2B]">that plan.</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-[#4A3F33]">
              You give a beautiful card. They scan it, and a short video lesson lands in their inbox every few days for
              a month: what to play, how to practice, and what to do next. No searching YouTube. No guessing. Even if the
              holidays get crazy, the next lesson shows up and pulls them back in.
            </p>
          </div>
        </section>

        {/* ───── Perfect for + what's inside ───── */}
        <section className="px-6 py-16 sm:py-20">
          <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className={eyebrow}>Perfect for</p>
              <ul className="mt-5 space-y-4">
                {perfectFor.map((item) => (
                  <li key={item} className="flex gap-3 text-lg leading-relaxed">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-[#7E5D24]" strokeWidth={2.5} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className={eyebrow}>What&rsquo;s inside: 10 lessons over 30 days</p>
              <ol className="mt-5 divide-y divide-[#A07A35]/25 border-y border-[#A07A35]/25">
                {FIRST30_LESSONS.map(({ day, title }) => (
                  <li key={day} className="flex items-baseline gap-4 py-3">
                    <span className="w-14 shrink-0 text-sm font-bold text-[#7E5D24]">Day {day}</span>
                    <span className="leading-snug">{title}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ───── From Todd ───── */}
        <section className="bg-[#FFFDF8] px-6 py-16 sm:py-20">
          <div className="mx-auto flex max-w-2xl flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
            <img
              src={portrait}
              alt="Todd Brannon in his studio, holding a Telecaster."
              width={320}
              height={320}
              loading="lazy"
              decoding="async"
              className="h-24 w-24 shrink-0 rounded-full object-cover ring-2 ring-[#A07A35] ring-offset-4 ring-offset-[#FFFDF8]"
            />
            <div>
              <p className={eyebrow}>From Todd</p>
              <p className="mt-4 text-lg leading-relaxed text-[#4A3F33]">
                I&rsquo;ve played for 30 years: in bands, in studios in Dallas and Nashville, and on my church team every
                week. I teach six days a week, and I&rsquo;ve watched a lot of guitars go quiet in February. This is the
                plan I wish every new player got on day one.
              </p>
            </div>
          </div>
        </section>

        {/* ───── How it works + buy ───── */}
        <section className="px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-2xl">
            <h2 className={`${serif} text-4xl leading-tight sm:text-5xl`}>How it works</h2>
            <ol className="mt-8 space-y-5">
              {howItWorks.map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className={`${serif} flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#A07A35] text-xl`}
                  >
                    {i + 1}
                  </span>
                  <p className="pt-1.5 text-lg leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>

            <div className="mt-12 rounded-xl border border-[#A07A35] bg-[#FFFDF8] p-6 text-center sm:p-8">
              <p className={`${serif} text-3xl leading-tight sm:text-4xl`}>
                Your First <span className="italic text-[#8A6A2B]">30 Days</span> on Guitar
              </p>
              <p className="mt-2 text-[#4A3F33]">Gift edition &middot; {FIRST30_PRICE} &middot; Instant download</p>
              <div className="mt-6">
                <BuyButton where="bottom" />
              </div>
            </div>

            <ul className="mt-10 space-y-2 text-sm leading-relaxed text-[#4A3F33]">
              {smallPrint.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="text-[#7E5D24]">
                    &middot;
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-[#4A3F33]">
              Questions?{' '}
              <a href="mailto:todd@toddbrannonmusic.com?subject=First%2030%20Days%20gift" className={link}>
                Email me
              </a>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
