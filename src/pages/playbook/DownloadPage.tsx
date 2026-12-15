import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink } from 'lucide-react';
import SiteFooter from '../../components/SiteFooter';
import { trackEvent } from '../../analytics';
import cover800 from '../../assets/playbook/page-01-800.jpg';

const PAGE_TITLE = 'Your Playbook is ready | Todd Brannon Music';
const PDF_URL = '/playbook/the-confident-guitarist-playbook.pdf';
const PDF_FILENAME = 'The-Confident-Guitarist-Playbook.pdf';
const INSTAGRAM_URL = 'https://www.instagram.com/todd_brannon_music/';

const steps = [
  'Read the roadmap on page 2. It shows all five parts and where each lesson is.',
  'Start with The Major Scale by Numbers on page 4. Everything else is built on it.',
  'Spend 15 minutes a day on one lesson for a week, using the practice plan at the end of each lesson. Move on when you can play it without looking at the page.',
];

const quietButton =
  'inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#212121] transition-colors hover:border-[#1DAA67] hover:text-[#178F57]';

// Kit's confirmation email redirects here after double opt-in. Kit gates
// access, so the PDF is a plain static file with no token.
export default function DownloadPage() {
  const confirmedSent = useRef(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;

    // Kit's confirm link is the only normal way here, so one page load ≈ one confirmed subscriber.
    if (!confirmedSent.current) {
      confirmedSent.current = true;
      trackEvent('playbook_confirmed');
    }

    // A thank-you step, not a destination: keep it out of search results.
    const robots = document.createElement('meta');
    robots.setAttribute('name', 'robots');
    robots.setAttribute('content', 'noindex');
    document.head.appendChild(robots);

    return () => {
      document.title = previousTitle;
      robots.remove();
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#212121] [&_*:focus-visible]:outline-[#1DAA67]">
      <main id="main-content" className="flex flex-1 pt-16">
        <section className="w-full px-6 py-14 sm:py-20">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-12">
            {/* Cover: above the text on mobile, beside it on desktop. */}
            <div className="lg:order-2 lg:pt-8">
              <img
                src={cover800}
                alt="Cover of The Confident Guitarist Playbook, the 38-page PDF you're about to download."
                width={800}
                height={1035}
                loading="eager"
                decoding="async"
                className="mx-auto w-full max-w-[200px] -rotate-2 rounded-sm shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/10 sm:max-w-[240px] lg:max-w-[320px]"
              />
            </div>

            <div className="lg:order-1">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#1DAA67]">You&rsquo;re in</p>
              <h1 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">Your Playbook is ready.</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#555555]">
                Thanks for confirming. It&rsquo;s a 38-page PDF, so save it somewhere you&rsquo;ll find it again, or print it
                and keep it on your music stand.
              </p>

              <div className="mt-8">
                <a
                  href={PDF_URL}
                  download={PDF_FILENAME}
                  onClick={() => trackEvent('playbook_download', { method: 'download' })}
                  className="inline-flex w-full items-center justify-center gap-3 rounded-lg bg-[#1DAA67] px-6 py-3.5 text-white transition-colors hover:bg-[#178F57] sm:w-auto"
                >
                  <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex flex-col items-start leading-tight">
                    <span className="text-base font-bold">Download the Playbook</span>
                    <span className="text-xs font-semibold text-white/80">PDF · 8 MB</span>
                  </span>
                </a>
                <p className="mt-3 text-sm text-[#555555]">
                  On your phone?{' '}
                  <a
                    href={PDF_URL}
                    target="_blank"
                    rel="noopener"
                    onClick={() => trackEvent('playbook_download', { method: 'browser' })}
                    className="font-semibold text-[#2F7CEF] underline decoration-[#2F7CEF]/40 underline-offset-4 hover:decoration-[#2F7CEF]"
                  >
                    Open it in your browser
                  </a>
                </p>
              </div>

              <section aria-labelledby="start-heading" className="mt-12">
                <h2 id="start-heading" className="text-2xl font-bold tracking-tight">
                  Where to start
                </h2>
                <ol className="mt-5 space-y-4">
                  {steps.map((step, i) => (
                    <li key={i} className="flex gap-4">
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1DAA67] text-base font-bold text-white"
                      >
                        {i + 1}
                      </span>
                      <p className="pt-1 leading-relaxed text-[#555555]">{step}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <section aria-labelledby="next-heading" className="mt-12 rounded-2xl bg-[#F9F8FC] p-6 sm:p-8">
                <h2 id="next-heading" className="text-2xl font-bold tracking-tight">
                  What&rsquo;s next
                </h2>
                <p className="mt-4 leading-relaxed text-[#555555]">
                  Every week I&rsquo;ll send you one short guitar tip from{' '}
                  <span className="whitespace-nowrap font-semibold text-[#212121]">todd@toddbrannonmusic.com</span>. Watch
                  for it, and reply anytime. I read every email.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={quietButton}>
                    Follow @todd_brannon_music on Instagram for new lessons
                    <ExternalLink className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                  </a>
                  <Link to="/music#lessons" className={quietButton}>
                    Lessons in Argyle or Lewisville
                  </Link>
                </div>
              </section>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
