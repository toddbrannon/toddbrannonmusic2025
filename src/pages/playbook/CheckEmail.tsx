import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SiteFooter from '../../components/SiteFooter';
import cover800 from '../../assets/playbook/page-01-800.jpg';

const PAGE_TITLE = 'Check your inbox | Todd Brannon Music';

interface SignupState {
  email?: string;
}

// Landing after the Kit signup. The address arrives in router state (never the
// URL), so a refresh or a shared link falls back to the generic wording.
export default function CheckEmail() {
  const { state } = useLocation();
  const email = (state as SignupState | null)?.email?.trim() || null;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;

    // This page is a step in a flow, not a destination: keep it out of search results.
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
      <main id="main-content" className="flex flex-1 items-center pt-16">
        <section className="w-full px-6 py-16 sm:py-24">
          <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#1DAA67]">One more step</p>
              <h1 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">Check your inbox.</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#555555]">
                {email ? (
                  <>
                    I just sent a confirmation email to <strong className="font-bold text-[#212121]">{email}</strong>. Click
                    the button in it and the Playbook is yours.
                  </>
                ) : (
                  <>I just sent you a confirmation email. Click the button in it and the Playbook is yours.</>
                )}
              </p>

              <div className="mt-10 rounded-2xl bg-[#F9F8FC] p-6 sm:p-8">
                <h2 className="text-xl font-bold tracking-tight">Can&rsquo;t find it?</h2>
                <ul className="mt-4 space-y-4 text-base leading-relaxed text-[#555555]">
                  <li className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#1DAA67]" />
                    <span>
                      Look in your spam or Promotions folder for &ldquo;One click and the Playbook is yours&rdquo; from{' '}
                      <span className="whitespace-nowrap font-semibold text-[#212121]">todd@toddbrannonmusic.com</span>.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#1DAA67]" />
                    <span>Using Gmail? Drag it to your Primary tab so you don&rsquo;t miss the weekly tip.</span>
                  </li>
                  <li className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#1DAA67]" />
                    <span>
                      Wrong email?{' '}
                      <Link
                        to="/playbook#get-the-playbook"
                        className="font-semibold text-[#2F7CEF] underline decoration-[#2F7CEF]/40 underline-offset-4 hover:decoration-[#2F7CEF]"
                      >
                        Go back and try again.
                      </Link>
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="hidden lg:block">
              <img
                src={cover800}
                alt="Cover of The Confident Guitarist Playbook, the PDF you'll be able to download once you confirm."
                width={800}
                height={1035}
                loading="lazy"
                decoding="async"
                className="mx-auto w-full max-w-[320px] -rotate-2 rounded-sm shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/10"
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
