// Everything editable on the link-in-bio hub at "/". Change URLs and switches
// here; the page (src/pages/HubPage.tsx) reads them and hides what's empty.

/** Stripe Payment Link for the gift certificate. Empty = fall back to a mailto. */
export const GIFT_CHECKOUT_URL = '';
export const GIFT_FALLBACK_MAILTO =
  'mailto:todd@toddbrannonmusic.com?subject=Guitar%20lesson%20gift%20certificate';

export const SHOW_GIFT = true;
export const SHOW_CLASSES = false;
export const CLASSES_URL = '/guitar-together';

export const INSTAGRAM = 'https://www.instagram.com/todd_brannon_music/';
export const FACEBOOK = 'https://www.facebook.com/ToddBrannonMusic';
/** Hidden when empty. */
export const YOUTUBE = '';

export interface Track {
  title: string;
  year: number;
  url: string;
}

export interface Artist {
  name: string;
  /** One line under the name. */
  blurb: string;
  /** Release the Spotify / Apple Music pills point to, e.g. 'the album "In This Chaos" (1999)'. */
  release: string;
  /** Spotify / Apple Music pills show only when set. */
  spotify: string;
  appleMusic: string;
  tracks: Track[];
}

export const ARTISTS: Artist[] = [
  {
    name: 'The Shake',
    blurb: 'The band I started with my cousin and two friends back in 1996',
    release: 'the album "In This Chaos" (1999)',
    spotify: 'https://open.spotify.com/album/6nV9Sjp2BMS9w68olk4JHf',
    appleMusic: 'https://music.apple.com/us/album/in-this-chaos/1705257577',
    tracks: [
      { title: 'Enjoy the Ride', year: 2026, url: 'https://untitled.stream/library/track/HZnlUZuUedb1ozL0DYGgI' },
      { title: 'Without You', year: 2026, url: 'https://untitled.stream/library/track/bVtBQjCyPbBqIj2fGVOo6' },
    ],
  },
  {
    name: 'HIAUTMSKI',
    blurb: 'My instrumental music alter ego',
    release: 'the single "26" (2024)',
    spotify: 'https://open.spotify.com/album/2YRgwdRgjZi3Rx9VVfKEcK',
    appleMusic: 'https://music.apple.com/us/album/26/1772098428',
    tracks: [
      { title: 'Early Light', year: 2026, url: 'https://untitled.stream/library/track/3Fd2i48bb9W5aklmv7Egw' },
      { title: '16', year: 2024, url: 'https://untitled.stream/library/track/rEDq7J2SK8RAhWa1v31Ej' },
      { title: 'Time Flies', year: 2024, url: 'https://untitled.stream/library/track/sLQSUpXowfPDaTNFgZzRC' },
    ],
  },
];
