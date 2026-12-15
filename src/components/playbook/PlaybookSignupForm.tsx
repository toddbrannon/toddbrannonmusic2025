import { useId, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { trackEvent } from '../../analytics';

type Status = 'idle' | 'submitting' | 'error';

interface Props {
  /** Where on the page this form sits, for analytics. */
  source: 'hero' | 'final-cta';
  /** 'dark' sits on the #111111 hero/CTA; 'light' sits on a white section. */
  variant?: 'dark' | 'light';
}

// Kit (ConvertKit) form 10336714. Double opt-in is on in Kit, so a 2xx here only
// means "confirmation email sent"; Kit's confirmation link redirects to
// /playbook/download. The field name matches Kit's own HTML embed, and the
// Accept header asks for JSON instead of a redirect to Kit's hosted thank-you page.
export const KIT_FORM_ID = '10336714';
export const KIT_SUBSCRIBE_URL = `https://app.kit.com/forms/${KIT_FORM_ID}/subscriptions`;
export const CHECK_EMAIL_PATH = '/playbook/check-email';

const NOTE =
  "Free. I'll email you a link to confirm, then the download is yours. You'll also get my weekly guitar tip. Unsubscribe anytime.";

const ERROR_MESSAGE =
  "Something went wrong. Please try again, or email todd@toddbrannonmusic.com and I'll send it to you.";

export default function PlaybookSignupForm({ source, variant = 'dark' }: Props) {
  const navigate = useNavigate();
  const inputId = useId();
  const noteId = useId();
  const errorId = useId();
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot: humans never see or fill it
  const [status, setStatus] = useState<Status>('idle');

  const dark = variant === 'dark';
  const submitting = status === 'submitting';

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return; // the button is disabled, but guard against Enter-key repeats too

    // A bot filled the honeypot: skip Kit and behave exactly as if it worked.
    // The email is passed in router state, never in the URL.
    if (website) {
      navigate(CHECK_EMAIL_PATH, { state: { email } });
      return;
    }

    setStatus('submitting');
    try {
      const body = new URLSearchParams({ email_address: email });
      const res = await fetch(KIT_SUBSCRIBE_URL, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body, // URLSearchParams sets Content-Type: application/x-www-form-urlencoded
      });
      if (!res.ok) throw new Error(`Kit responded ${res.status}`);
      trackEvent('playbook_signup', { source });
      navigate(CHECK_EMAIL_PATH, { state: { email } });
    } catch {
      setStatus('error'); // the typed email stays in the input
    }
  }

  const inputClass = dark
    ? 'bg-white text-[#212121] placeholder:text-gray-500 border border-transparent focus:border-[#1DAA67]'
    : 'bg-white text-[#212121] placeholder:text-gray-500 border border-gray-300 focus:border-[#1DAA67]';

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-xl"
      data-signup-source={source}
    >
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          id={inputId}
          name="email_address"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={submitting}
          aria-describedby={status === 'error' ? `${noteId} ${errorId}` : noteId}
          aria-invalid={status === 'error' || undefined}
          className={`flex-1 min-w-0 rounded-lg px-4 py-3.5 text-base outline-none transition-colors ${inputClass}`}
        />
        <button
          type="submit"
          disabled={submitting}
          aria-disabled={submitting}
          className="shrink-0 rounded-lg bg-[#1DAA67] px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#178F57] disabled:cursor-wait disabled:opacity-70"
        >
          {submitting ? 'Sending…' : 'Send me the Playbook'}
        </button>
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

      {status === 'error' && (
        <p id={errorId} role="alert" className="mt-3 text-sm font-semibold text-[#E2A23D]">
          {ERROR_MESSAGE}
        </p>
      )}

      <p id={noteId} className={`mt-3 text-sm leading-relaxed ${dark ? 'text-gray-400' : 'text-[#555555]'}`}>
        {NOTE}
      </p>
    </form>
  );
}
