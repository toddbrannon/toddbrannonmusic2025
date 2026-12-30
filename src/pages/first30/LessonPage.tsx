import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Download, PlayCircle } from 'lucide-react';
import SiteFooter from '../../components/SiteFooter';
import { trackEvent } from '../../analytics';
import { FIRST30_LESSONS } from '../../config/first30';
import { eyebrow, focusRing, link, page, primaryButton, serif } from './theme';

// /first30/1 … /first30/10: one page per lesson email. The email links here,
// and the video comes from youtubeId in src/config/first30.ts, so a video can
// be added or replaced without editing the email in Kit. server.js marks
// these pages noindex.

const LESSONS_EMAIL =
  'mailto:todd@toddbrannonmusic.com?subject=Lessons%20after%20First%2030%20Days&body=Hi%20Todd%2C%20I%20just%20finished%20First%2030%20Days%20and%20I%27d%20like%20to%20keep%20going.%0A%0AGroup%20class%20or%20private%20lessons%3A%20%0ABest%20days%2Ftimes%20for%20me%3A%20';

const TODD_EMAIL = 'todd@toddbrannonmusic.com';

/** Accepts a bare ID or a pasted YouTube link; returns the 11-character ID or ''. */
function youtubeIdFrom(value: string): string {
  const v = value.trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  const match = v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/);
  return match ? match[1] : '';
}

export default function LessonPage() {
  const { lesson } = useParams();
  // Some browsers have no mail app set up, so the mailto link does nothing.
  // The address is shown in full and copied on click, so it always works.
  const [copied, setCopied] = useState(false);
  const copyEmail = () => {
    navigator.clipboard?.writeText(TODD_EMAIL).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 4000);
      },
      () => {},
    );
  };
  const number = Number(lesson);
  const valid = Number.isInteger(number) && number >= 1 && number <= FIRST30_LESSONS.length;
  const data = valid ? FIRST30_LESSONS[number - 1] : undefined;
  const next = valid ? FIRST30_LESSONS[number] : undefined;
  const videoId = data ? youtubeIdFrom(data.youtubeId) : '';

  useEffect(() => {
    if (!data) return;
    const previousTitle = document.title;
    document.title = `Lesson ${number}: ${data.heading} | First 30 Days on Guitar`;
    trackEvent('first30_lesson_view', { lesson: String(number), video: videoId ? 'yes' : 'not_yet' });
    return () => {
      document.title = previousTitle;
    };
  }, [data, number, videoId]);

  if (!data) return <Navigate to="/first30" replace />;

  const isLast = number === FIRST30_LESSONS.length;
  const earlier = FIRST30_LESSONS.slice(0, number - 1);

  return (
    <div className={page}>
      <main id="main-content" className="flex-1 pt-16">
        <section className="px-6 py-10 sm:py-14">
          <div className="mx-auto max-w-3xl">
            <p className={eyebrow}>
              First 30 Days on Guitar &middot; Lesson {number} of {FIRST30_LESSONS.length}
            </p>
            <h1 className={`${serif} mt-3 text-4xl leading-[1.05] tracking-tight [text-wrap:balance] sm:text-5xl`}>
              {data.heading}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[#4A3F33]">{data.intro}</p>

            <div className="mt-8">
              {videoId ? (
                <div className="aspect-video w-full overflow-hidden rounded-xl bg-[#2A2118] shadow-[0_20px_50px_-24px_rgba(42,33,24,0.6)]">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
                    title={`Lesson ${number}: ${data.heading}`}
                    className="h-full w-full"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-xl border border-[#A07A35] bg-[#FFFDF8] px-6 text-center">
                  <PlayCircle className="h-10 w-10 text-[#7E5D24]" strokeWidth={1.5} aria-hidden="true" />
                  <p className={`${serif} text-2xl sm:text-3xl`}>This video is almost ready.</p>
                  <p className="max-w-md text-[#4A3F33]">
                    I&rsquo;m putting the finishing touches on it. Come back to this same link tomorrow, and it&rsquo;ll be
                    here.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8 rounded-xl border border-[#A07A35]/60 bg-[#FFFDF8] p-5 sm:p-6">
              <p className={eyebrow}>{isLast ? 'From here' : 'Your assignment'}</p>
              <p className="mt-2 text-lg leading-relaxed">{data.assignment}</p>
              {data.sheet && (
                <a
                  href={data.sheet}
                  download
                  onClick={() => trackEvent('first30_sheet_download', { lesson: String(number) })}
                  className={`${primaryButton} mt-5`}
                >
                  <Download className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  Download practice sheet (PDF)
                </a>
              )}
              {isLast && (
                <a
                  href={LESSONS_EMAIL}
                  onClick={() => trackEvent('first30_next_steps_click')}
                  className={`${primaryButton} mt-5`}
                >
                  Ask about lessons with Todd
                </a>
              )}
            </div>

            {next && (
              <p className="mt-6 text-[#4A3F33]">
                Lesson {number + 1}, <span className="font-semibold text-[#2A2118]">{next.title}</span>, lands in your
                inbox in {next.day - data.day} days. &mdash; Todd
              </p>
            )}

            {earlier.length > 0 && (
              <nav aria-label="Earlier lessons" className="mt-12 border-t border-[#A07A35]/30 pt-6">
                <p className="text-sm font-bold text-[#7E5D24]">Rewatch an earlier lesson</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {earlier.map((l, i) => (
                    <li key={l.day}>
                      <Link
                        to={`/first30/${i + 1}`}
                        className={`inline-flex min-h-[44px] items-center rounded-lg border border-[#A07A35]/50 bg-[#FFFDF8] px-3 text-sm hover:border-[#7E5D24] ${focusRing}`}
                      >
                        <span className="font-bold">{i + 1}</span>
                        <span className="ml-2 text-[#4A3F33]">{l.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <p className="mt-10 text-sm text-[#4A3F33]">
              Stuck on something? Email me at{' '}
              <a
                href="mailto:todd@toddbrannonmusic.com?subject=First%2030%20Days%20question"
                onClick={copyEmail}
                className={link}
              >
                {TODD_EMAIL}
              </a>
              . I read every one.{' '}
              <span aria-live="polite" className="font-semibold text-[#7E5D24]">
                {copied ? 'Address copied.' : ''}
              </span>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
