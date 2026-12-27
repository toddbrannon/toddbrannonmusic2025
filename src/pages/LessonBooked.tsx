import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import SiteFooter from '../components/SiteFooter';

// Stripe sends buyers here after paying for a weekly lesson time. The server
// double-checks the payment with Stripe, so this works even if the webhook is late.

interface Booking {
  status: 'paid' | 'paid_conflict' | 'pending';
  when?: string;
  pack?: string;
  location?: string;
  email?: string;
}

export default function LessonBooked() {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    document.title = 'You’re booked | Todd Brannon Music';
    const id = new URLSearchParams(window.location.search).get('session_id');
    if (!id) {
      setFailed(true);
      return;
    }
    let tries = 0;
    let timer: number | undefined;
    const check = async () => {
      try {
        const res = await fetch(`/api/lessons/booking?session_id=${encodeURIComponent(id)}`, { cache: 'no-store' });
        if (!res.ok) throw new Error();
        const data: Booking = await res.json();
        if (data.status === 'pending' && tries++ < 6) {
          timer = window.setTimeout(check, 2000);
          return;
        }
        setBooking(data);
      } catch {
        setFailed(true);
      }
    };
    check();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#111111] text-white">
      <main id="main-content" className="flex-1 pt-16">
        <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-12 text-center">
          {!booking && !failed && <p className="text-gray-300" role="status">Confirming your booking…</p>}

          {booking?.status === 'paid' && (
            <>
              <CheckCircle2 className="mx-auto h-14 w-14 text-[#1DAA67]" strokeWidth={1.8} aria-hidden="true" />
              <h1 className="mt-4 text-3xl font-bold tracking-tight">You’re booked!</h1>
              <div className="mt-6 rounded-2xl bg-[#1A1A1A] p-5 ring-1 ring-[#1DAA67]/60">
                <p className="text-xl font-bold">{booking.when}</p>
                <p className="mt-1 text-gray-300">{booking.pack}</p>
                <p className="mt-1 text-gray-400">{booking.location}</p>
              </div>
              <p className="mt-6 leading-relaxed text-gray-300">
                A confirmation is on its way{booking.email ? ` to ${booking.email}` : ''}. I’ll be in touch within a day to
                confirm your first lesson date.
              </p>
            </>
          )}

          {booking?.status === 'paid_conflict' && (
            <>
              <h1 className="text-3xl font-bold tracking-tight">Payment received</h1>
              <p className="mt-4 leading-relaxed text-gray-300">
                Thanks! Your payment went through, but your hold ran out and that time was taken in the meantime. I’ll
                reach out within a day to set up another time that works for you.
              </p>
            </>
          )}

          {(failed || booking?.status === 'pending') && (
            <>
              <h1 className="text-3xl font-bold tracking-tight">Thanks for your order</h1>
              <p className="mt-4 leading-relaxed text-gray-300">
                We’re still confirming your payment. You’ll get an email as soon as it’s done. Questions? Email{' '}
                <a className="font-semibold text-white underline underline-offset-4" href="mailto:todd@toddbrannonmusic.com">
                  todd@toddbrannonmusic.com
                </a>
                .
              </p>
            </>
          )}

          <Link
            to="/"
            className="mt-8 inline-block rounded-lg px-5 py-3 font-bold text-white ring-1 ring-white/30 hover:ring-[#1DAA67]"
          >
            Back to toddbrannonmusic.com
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
