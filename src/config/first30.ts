// "Your First 30 Days on Guitar" gift edition: the $29 digital gift card.
// Sales page at /gift, download page at /gift/thanks (Stripe redirects there
// after payment). The QR code on the card points at /first30, which server.js
// forwards to the Kit sign-up page (FIRST30_SIGNUP_URL there).

/** Stripe Payment Link. After payment, Stripe redirects to /gift/thanks. */
export const FIRST30_CHECKOUT_URL = 'https://buy.stripe.com/3cI28s3hwbC3aUC7636kg05';

/** Show the card on the link-in-bio hub at "/". */
export const SHOW_FIRST30_ON_HUB = true;

export const FIRST30_PRICE = '$29';

/** The short link printed on the card. */
export const FIRST30_SHORT_LINK = 'toddbrannonmusic.com/first30';

/** Static files the buyer downloads (public/first30-gift/). */
export const FIRST30_FILES = {
  print: '/first30-gift/First30-Gift-Card-5x7.pdf',
  letter: '/first30-gift/First30-Gift-Card-Letter.pdf',
  phone: '/first30-gift/First30-Gift-Card-Phone.png',
};

export const FIRST30_LESSONS = [
  { day: 1, title: 'Unbox, tune, and hold it right' },
  { day: 4, title: 'Your first 2 chords' },
  { day: 7, title: 'Your first song' },
  { day: 10, title: 'Adding C and D' },
  { day: 13, title: 'Changing chords faster' },
  { day: 16, title: 'The 4-chord song behind hundreds of hits' },
  { day: 19, title: 'A 10-minute daily practice plan' },
  { day: 22, title: 'Sore fingers, and how to stay motivated' },
  { day: 25, title: 'Your first riff' },
  { day: 30, title: 'What’s next' },
];
