import { useId, useState, type FormEvent } from 'react';

type Status = 'idle' | 'submitting' | 'error';

interface Props {
  /** Where on the page this form sits, for analytics and for the Kit step. */
  source: 'hero' | 'final-cta';
  /** 'dark' sits on the #111111 hero/CTA; 'light' sits on a white section. */
  variant?: 'dark' | 'light';
}

const NOTE =
  "Free. I'll email you a link to confirm, then the download is yours. You'll also get my weekly guitar tip. Unsubscribe anytime.";

export default function PlaybookSignupForm({ source, variant = 'dark' }: Props) {
  const inputId = useId();
  const noteId = useId();
  const errorId = useId();
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot: humans never see or fill it
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const dark = variant === 'dark';

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (website) return; // a bot filled the honeypot: drop it silently
    setError('');
    setStatus('submitting');

    // TODO(kit): wire this up in the Kit step.
    //   1. POST { email, source } to Kit's form subscription endpoint, either
    //      directly from the browser or via an Express route (decision pending
    //      on whether Kit's endpoint allows browser calls and what the CSP needs).
    //   2. On success: navigate('/playbook/check-email').
    //   3. On failure: setError(<message>) and setStatus('error').
    // Until then the form only logs so the UI states can be reviewed.
    console.info('[playbook-signup]', { email, source });
    setStatus('idle');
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
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'submitting'}
          aria-describedby={status === 'error' ? `${noteId} ${errorId}` : noteId}
          aria-invalid={status === 'error' || undefined}
          className={`flex-1 min-w-0 rounded-lg px-4 py-3.5 text-base outline-none transition-colors ${inputClass}`}
        />
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="shrink-0 rounded-lg bg-[#1DAA67] px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#178F57] disabled:cursor-wait disabled:opacity-70"
        >
          {status === 'submitting' ? 'Sending…' : 'Send me the Playbook'}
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
          {error || 'Something went wrong. Please try again.'}
        </p>
      )}

      <p id={noteId} className={`mt-3 text-sm leading-relaxed ${dark ? 'text-gray-400' : 'text-[#555555]'}`}>
        {NOTE}
      </p>
    </form>
  );
}
