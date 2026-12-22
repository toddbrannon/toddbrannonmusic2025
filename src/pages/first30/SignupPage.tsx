import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import SiteFooter from '../../components/SiteFooter';
import { trackEvent } from '../../analytics';
import { FIRST30_KIT_FORM_ID } from '../../config/first30';
import { eyebrow, focusRing, link, page, primaryButton, serif } from './theme';
import card360 from '../../assets/first30/card-phone-360.jpg';

// toddbrannonmusic.com/first30: where the gift card's QR code and printed link
// land. Posts straight to the Kit form (as the Playbook form does); with the
// form's incentive email off, Kit's automation sends Lesson 1 right away.

type Status = 'idle' | 'submitting' | 'done' | 'error';

const PAGE_TITLE = 'Unwrap Lesson 1 | Your First 30 Days on Guitar';

const ERROR_MESSAGE =
  'Something went wrong. Please try again, or email todd@toddbrannonmusic.com and I’ll get you started.';

const inputClass = `w-full rounded-lg border border-[#A07A35]/70 bg-white px-4 py-3.5 text-base text-[#2A2118] placeholder:text-[#8A7F72] outline-none transition-colors focus:border-[#2A2118] disabled:opacity-70 ${focusRing}`;

export default function SignupPage() {
  const nameId = useId();
  const emailId = useId();
  const errorId = useId();
  const doneRef = useRef<HTMLDivElement>(null);
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot: humans never see or fill it
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (status === 'done') doneRef.current?.focus();
  }, [status]);

  const submitting = status === 'submitting';

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    // A bot filled the honeypot: skip Kit and behave as if it worked.
    if (website) {
      setStatus('done');
      return;
    }
    if (!FIRST30_KIT_FORM_ID) {
      setStatus('error');
      return;
    }

    setStatus('submitting');
    try {
      const body = new URLSearchParams({ email_address: email, 'fields[first_name]': firstName.trim() });
      const res = await fetch(`https://app.kit.com/forms/${FIRST30_KIT_FORM_ID}/subscriptions`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
      });
      if (!res.ok) throw new Error(`Kit responded ${res.status}`);
      trackEvent('first30_signup');
      setStatus('done');
    } catch {
      setStatus('error'); // what they typed stays in the fields
    }
  }

  return (
    <div className={page}>
      <main id="main-content" className="flex-1 pt-16">
        <section className="px-6 py-10 sm:py-16">
          <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
            <div className="max-w-xl">
              <p className={eyebrow}>Your First 30 Days on Guitar</p>

              {status === 'done' ? (
                <div ref={doneRef} tabIndex={-1} className="outline-none" aria-live="polite">
                  <h1 className={`${serif} mt-4 text-5xl leading-[1.02] tracking-tight sm:text-6xl`}>
                    You&rsquo;re <span className="italic text-[#8A6A2B]">in.</span>
                  </h1>
                  <p className="mt-6 text-lg leading-relaxed text-[#4A3F33]">
                    Lesson 1 just landed in your inbox. Grab your guitar, and I&rsquo;ll see you there. &mdash; Todd
                  </p>
                  <div className="mt-8">
                    <Link to="/first30/1" onClick={() => trackEvent('first30_start_now')} className={primaryButton}>
                      Start Lesson 1 now
                    </Link>
                  </div>
                  <p className="mt-6 text-sm leading-relaxed text-[#4A3F33]">
                    No email in 5 minutes? Check your spam or Promotions folder and drag it to your inbox, so you
                    don&rsquo;t miss Lesson 2.
                  </p>
                </div>
              ) : (
                <>
                  <h1 className={`${serif} mt-4 text-5xl leading-[1.02] tracking-tight [text-wrap:balance] sm:text-6xl`}>
                    Merry Christmas. <span className="italic text-[#8A6A2B]">Let&rsquo;s get you playing.</span>
                  </h1>
                  <p className="mt-6 text-lg leading-relaxed text-[#4A3F33]">
                    Someone who loves you wants you to actually play that guitar. Over the next 30 days I&rsquo;ll send
                    you 10 short video lessons, one every few days. Each one takes about 10 minutes, and each one builds
                    on the last. Lesson 1 is ready right now.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                    <div>
                      <label htmlFor={nameId} className="mb-1.5 block text-sm font-bold">
                        First name
                      </label>
                      <input
                        id={nameId}
                        name="first_name"
                        type="text"
                        autoComplete="given-name"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        disabled={submitting}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={emailId} className="mb-1.5 block text-sm font-bold">
                        Email
                      </label>
                      <input
                        id={emailId}
                        name="email_address"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={submitting}
                        aria-describedby={status === 'error' ? errorId : undefined}
                        aria-invalid={status === 'error' || undefined}
                        className={inputClass}
                      />
                    </div>

                    {/* Honeypot. Off-screen rather than display:none so naive bots still fill it. */}
                    <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                      <label>
                        Website
                        <input
                          type="text"
                          name="website"
                          tabIndex={-1}
                          autoComplete="off"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      aria-disabled={submitting}
                      className={`${primaryButton} disabled:cursor-wait disabled:opacity-70`}
                    >
                      {submitting ? 'Unwrapping…' : 'Unwrap Lesson 1'}
                    </button>

                    {status === 'error' && (
                      <p id={errorId} role="alert" className="text-sm font-semibold text-[#9A2F1F]">
                        {ERROR_MESSAGE}
                      </p>
                    )}

                    <p className="text-sm leading-relaxed text-[#4A3F33]">
                      Watch for an email from Todd Brannon. No email in 5 minutes? Check your spam or Promotions folder
                      and drag it to your inbox, so you don&rsquo;t miss Lesson 2.
                    </p>
                  </form>
                </>
              )}
            </div>

            <div className="hidden justify-center lg:flex">
              <img
                src={card360}
                alt=""
                width={360}
                height={640}
                decoding="async"
                className="w-[260px] rotate-2 shadow-[0_30px_60px_-20px_rgba(42,33,24,0.45)] ring-1 ring-[#2A2118]/10"
              />
            </div>
          </div>

          <p className="mx-auto mt-14 max-w-5xl text-sm text-[#4A3F33]">
            Questions?{' '}
            <a href="mailto:todd@toddbrannonmusic.com?subject=First%2030%20Days" className={link}>
              Email me
            </a>
            .
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
