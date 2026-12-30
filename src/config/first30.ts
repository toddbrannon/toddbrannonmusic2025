// "Your First 30 Days on Guitar" gift edition: the $29 digital gift card.
// Sales page at /first30 (/gift redirects there), download page at /gift/thanks (Stripe redirects there
// after payment). The QR code on the card points at /start30, the sign-up page,
// which subscribes the recipient to the Kit form below. In Kit, a Visual
// Automation (Joins a form → tag first30 → First 30 Days sequence) sends Lesson 1.

/** Stripe Payment Link. After payment, Stripe redirects to /gift/thanks. */
export const FIRST30_CHECKOUT_URL = 'https://buy.stripe.com/3cI28s3hwbC3aUC7636kg05';

/**
 * Kit form behind the /start30 sign-up page: the number in the address bar
 * while editing the form in Kit (app.kit.com/forms/designers/<ID>/edit).
 * Its incentive (confirmation) email must be off so Lesson 1 sends right away.
 */
export const FIRST30_KIT_FORM_ID = '10370502';

/** Show the card on the link-in-bio hub at "/". */
export const SHOW_FIRST30_ON_HUB = true;

export const FIRST30_PRICE = '$29';

/** The short link printed on the card. */
export const FIRST30_SHORT_LINK = 'toddbrannonmusic.com/start30';

/** Static files the buyer downloads (public/first30-gift/). */
export const FIRST30_FILES = {
  print: '/first30-gift/First30-Gift-Card-5x7.pdf',
  letter: '/first30-gift/First30-Gift-Card-Letter.pdf',
  phone: '/first30-gift/First30-Gift-Card-Phone.png',
};

export type First30Lesson = {
  /** Day of the 30 the email sends (sales page list). */
  day: number;
  /** Short title (sales page list). */
  title: string;
  /** Lesson page heading: the email's subject line. */
  heading: string;
  intro: string;
  assignment: string;
  /**
   * TO ADD A VIDEO: paste the YouTube video's ID between the quotes.
   * It's the part after "v=" in the link (youtube.com/watch?v=THIS_PART)
   * or after "youtu.be/". Leave it empty and the page shows "coming soon".
   */
  youtubeId: string;
  /** Practice sheet PDF in public/first30-sheets/. Leave it out and no download button shows. */
  sheet?: string;
};

// Each lesson email links to toddbrannonmusic.com/first30/<number>, the page
// below, so a video can be added or swapped without touching the Kit email.
export const FIRST30_LESSONS: First30Lesson[] = [
  {
    day: 1,
    title: 'Make your new guitar sound right on day one',
    heading: 'Unbox it, tune it, hold it',
    intro: 'Today is simple: get in tune, sit with the guitar the right way, and play a few clean notes.',
    assignment: 'Tune up and play each string 5 times, clean. See you in 3 days.',
    youtubeId: 'QUeoKoFyeCE',
    sheet: '/first30-sheets/First-30-Days-Lesson-1.pdf',
  },
  {
    day: 4,
    title: 'Two chords your fingers can actually reach',
    heading: 'Your first 2 chords',
    intro: 'Today you learn Em and G. Those two chords alone will get you into real songs.',
    assignment:
      'Play all 4 measures of the chord chart on your practice sheet 5 times, repeating without stopping as much as you can. Keep your strumming hand moving, all downstrokes, and let your fretting hand catch up. If you strum a bad-sounding chord a couple of times, that’s totally okay.',
    youtubeId: 'UsJyOZrVQiw',
    sheet: '/first30-sheets/First-30-Days-Lesson-2.pdf',
  },
  {
    day: 7,
    title: 'A real song by week one, not just exercises',
    heading: 'You’re playing a song',
    intro: 'Add one easy strum to Em and G, and you’re playing music.',
    assignment: 'Play along with the video 3 times today. Then play it for someone in your house.',
    youtubeId: '',
  },
  {
    day: 10,
    title: 'Break out of the same two chords',
    heading: 'C and D (your toolbox just doubled)',
    intro: 'With Em, G, C and D, you can play an enormous number of songs.',
    assignment: 'Hold each new chord for 10 seconds, let go, and grab it again. Do 5 rounds.',
    youtubeId: '',
  },
  {
    day: 13,
    title: 'Chord changes without the awkward pause',
    heading: 'Why your chord changes are slow (and the fix)',
    intro:
      'Most beginners lift every finger off the guitar and start over. Here are the 3 mistakes I see most and what to do instead.',
    assignment: '1 minute of G to C changes, every day this week.',
    youtubeId: '',
  },
  {
    day: 16,
    title: 'The 4 chords that unlock songs you know',
    heading: 'The 4 chords behind hundreds of songs',
    intro: 'G, D, Em, C. Put them in this order and you’ll hear songs you know everywhere.',
    assignment: 'Loop the progression for 3 minutes without stopping, even if it’s messy.',
    youtubeId: '',
  },
  {
    day: 19,
    title: 'Practice that fits in 10 minutes a day',
    heading: 'The 10-minute practice plan',
    intro: 'You don’t need an hour a day. You need 10 focused minutes, most days. Here’s exactly how to spend them.',
    assignment: 'Put 10 minutes on your calendar for the next 5 days.',
    youtubeId: '',
  },
  {
    day: 22,
    title: 'Get past sore fingers without quitting',
    heading: 'If your fingers hurt, read this',
    intro:
      'Sore fingertips mean it’s working. Here’s how to build calluses without quitting, and what to do on the days you don’t feel like playing.',
    assignment: 'Reply to my email and tell me how it’s going. I read every one.',
    youtubeId: '',
  },
  {
    day: 25,
    title: 'Your first riff worth showing off',
    heading: 'Your first riff',
    intro: 'Time for something that sounds cool on its own: a single-note riff you can show off.',
    assignment: 'Learn the first half today and the second half tomorrow.',
    youtubeId: '',
  },
  {
    day: 30,
    title: 'Know exactly what to learn next',
    heading: '30 days ago you couldn’t do this',
    intro:
      'Look what you’ve done: tuning, 4 chords, real songs, a riff and a practice habit. Most people quit before they get here. You didn’t.',
    assignment: 'Keep playing. Ready for more? My next group class starts soon, and I have a few private lesson spots open at Legacy Music Studio in Lewisville.',
    youtubeId: '',
  },
];
