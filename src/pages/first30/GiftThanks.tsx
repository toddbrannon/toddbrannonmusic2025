import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Download, FileText, Smartphone } from 'lucide-react';
import SiteFooter from '../../components/SiteFooter';
import { trackEvent } from '../../analytics';
import { FIRST30_FILES, FIRST30_SHORT_LINK } from '../../config/first30';
import { eyebrow, focusRing, link, page, primaryButton, quietButton, serif } from './theme';

// Stripe's Payment Link redirects here after payment. Not gated: the files
// are low-stakes, and the lessons themselves are free at /first30 anyway.

const PAGE_TITLE = 'You’re in | Your First 30 Days on Guitar';

const TEXT_MESSAGE = `Merry Christmas! Your gift: 30 days of guitar lessons from Todd Brannon. Open this to get Lesson 1: https://${FIRST30_SHORT_LINK}`;

const downloads = [
  {
    key: 'print',
    href: FIRST30_FILES.print,
    title: 'Printable card, 5x7',
    note: 'PDF · for card stock or a print shop',
    Icon: FileText,
  },
  {
    key: 'letter',
    href: FIRST30_FILES.letter,
    title: 'Print at home on regular paper',
    note: 'PDF · letter size, with cut marks',
    Icon: FileText,
  },
  {
    key: 'phone',
    href: FIRST30_FILES.phone,
    title: 'Phone version to text',
    note: 'Image · send it with the link below',
    Icon: Smartphone,
  },
];

export default function GiftThanks() {
  const loggedRef = useRef(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;

    // Stripe's redirect is the normal way here, so one page load ≈ one purchase.
    if (!loggedRef.current) {
      loggedRef.current = true;
      trackEvent('first30_thanks');
    }

    const robots = document.createElement('meta');
    robots.setAttribute('name', 'robots');
    robots.setAttribute('content', 'noindex');
    document.head.appendChild(robots);

    return () => {
      document.title = previousTitle;
      robots.remove();
    };
  }, []);

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(TEXT_MESSAGE);
      setCopied(true);
      trackEvent('first30_copy_text');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: the text is on screen to copy by hand */
    }
  };

  return (
    <div className={page}>
      <main id="main-content" className="flex-1 pt-16">
        <section className="px-6 py-12 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <p className={eyebrow}>Thank you</p>
            <h1 className={`${serif} mt-4 text-5xl leading-[1.02] tracking-tight sm:text-6xl`}>
              You&rsquo;re <span className="italic text-[#8A6A2B]">in.</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-[#4A3F33]">
              Your receipt from Stripe is in your email, and you can come back to this page any time.
            </p>

            <div className="mt-8 rounded-xl border border-[#A07A35] bg-[#FFFDF8] p-5 sm:p-6">
              <h2 className={`${serif} text-3xl leading-tight`}>This is for me</h2>
              <p className="mt-2 text-[#4A3F33]">
                Tell me where to send your lessons. Lesson 1 arrives right away, then a new one every 3 days.
              </p>
              <Link to="/first30" onClick={() => trackEvent('first30_self_start')} className={`${primaryButton} mt-4`}>
                Start Lesson 1
              </Link>
            </div>

            <h2 className={`${serif} mt-12 text-3xl leading-tight`}>Giving it as a gift?</h2>
            <p className="mt-2 text-[#4A3F33]">Download the card and save it somewhere you&rsquo;ll find it.</p>
            <ul className="mt-5 space-y-3">
              {downloads.map(({ key, href, title, note, Icon }) => (
                <li key={key}>
                  <a
                    href={href}
                    download
                    onClick={() => trackEvent('first30_download', { file: key })}
                    className={quietButton}
                  >
                    <Icon className="h-6 w-6 shrink-0 text-[#7E5D24]" strokeWidth={1.8} aria-hidden="true" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-bold">{title}</span>
                      <span className="text-sm text-[#4A3F33]">{note}</span>
                    </span>
                    <Download className="h-5 w-5 shrink-0 text-[#2A2118]" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <section aria-labelledby="give-heading" className="mt-14">
              <h2 id="give-heading" className={`${serif} text-4xl leading-tight`}>
                How to give it
              </h2>
              <ol className="mt-6 space-y-4 text-lg leading-relaxed">
                <li className="flex gap-4">
                  <span aria-hidden="true" className="w-6 shrink-0 font-bold text-[#7E5D24]">1</span>
                  <span>
                    <span className="font-semibold">Printing?</span> Use card stock if you have it, at 100% size. The
                    letter-size version has marks to cut along.
                  </span>
                </li>
                <li className="flex gap-4">
                  <span aria-hidden="true" className="w-6 shrink-0 font-bold text-[#7E5D24]">2</span>
                  <span>
                    <span className="font-semibold">Texting?</span> Send the phone image together with the message
                    below, so they can tap the link. Nobody can scan a code on their own screen.
                  </span>
                </li>
                <li className="flex gap-4">
                  <span aria-hidden="true" className="w-6 shrink-0 font-bold text-[#7E5D24]">3</span>
                  <span>
                    They scan the code or open the link, enter their name and email, and Lesson 1 arrives right away.
                  </span>
                </li>
              </ol>

              <div className="mt-8 rounded-xl border border-[#A07A35] bg-[#FFFDF8] p-5">
                <p className="text-sm font-bold text-[#7E5D24]">Message to send with the phone version</p>
                <p className="mt-2 leading-relaxed">{TEXT_MESSAGE}</p>
                <button
                  type="button"
                  onClick={copyText}
                  className={`mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2A2118] px-4 py-2 text-sm font-bold transition-colors hover:bg-[#2A2118] hover:text-[#F6EFE2] ${focusRing}`}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  {copied ? 'Copied' : 'Copy message'}
                </button>
                <span className="sr-only" aria-live="polite">
                  {copied ? 'Message copied' : ''}
                </span>
              </div>
            </section>

            <p className="mt-12 text-[#4A3F33]">
              Questions, or a download that won&rsquo;t open?{' '}
              <a href="mailto:todd@toddbrannonmusic.com?subject=First%2030%20Days%20gift" className={link}>
                Email me
              </a>{' '}
              and I&rsquo;ll send the files directly. Merry Christmas. &mdash; Todd
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
