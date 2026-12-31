// Everything editable on the link-in-bio hub at "/". Change URLs and switches
// here; the page (src/pages/HubPage.tsx) reads them and hides what's empty.

import coverInThisChaos from '../assets/hub/covers/in-this-chaos.jpg';
import coverMastersPlan from '../assets/hub/covers/the-masters-plan-2023.jpg';
import coverExcellentWay from '../assets/hub/covers/excellent-way.jpg';
import cover26 from '../assets/hub/covers/26.jpg';
import coverEnjoyTheRide from '../assets/hub/covers/enjoy-the-ride.jpg';
import coverWithoutYou from '../assets/hub/covers/without-you.jpg';
import coverHiautmskiI from '../assets/hub/covers/hiautmski-i.jpg';

/** Stripe Payment Link for the gift certificate. Empty = fall back to a mailto. */
export const GIFT_CHECKOUT_URL = 'https://buy.stripe.com/6oUeVedWacG72o6fCz6kg04';
/** Stripe Payment Link for buying the 8 lessons for yourself (no recipient fields).
 *  Empty = use the gift link, tagged client_reference_id=self so the sale shows as self-purchase in Stripe. */
export const SELF_CHECKOUT_URL = '';
export const GIFT_FALLBACK_MAILTO =
  'mailto:todd@toddbrannonmusic.com?subject=Guitar%20lesson%20gift%20certificate';
/** Argyle gifts go through Todd, who hands the buyer off to New Song to close. */
export const GIFT_NEW_SONG_MAILTO =
  'mailto:todd@toddbrannonmusic.com?subject=8%20lessons%20at%20New%20Song%20(Argyle)&body=Hi%20Todd%2C%20I%27m%20interested%20in%208%20guitar%20lessons%20at%20New%20Song%20School%20of%20the%20Arts%20in%20Argyle%20(for%20me%20%2F%20as%20a%20gift).%20My%20phone%20number%20is%3A%20';

export const SHOW_GIFT = true;
/** How many 8-lesson packs are for sale. Match Stripe's payment limit. (No longer shown on the card.) */
export const GIFT_CAP = 8;
/** Flip to true when Stripe's payment limit is reached: the button becomes a waitlist email. */
export const GIFT_SOLD_OUT = false;
export const GIFT_WAITLIST_MAILTO =
  'mailto:todd@toddbrannonmusic.com?subject=8%20lessons%20waitlist&body=Hi%20Todd%2C%20please%20add%20me%20to%20the%20waitlist%20for%20the%208%20guitar%20lessons%20pack.%0A%0AMy%20phone%20number%3A%20';
/** "Now booking January" card for regular weekly lessons at Legacy. */
export const SHOW_JANUARY = true;
export const LESSONS_LEGACY_MAILTO =
  'mailto:todd@toddbrannonmusic.com?subject=Lessons%20at%20Legacy%20(Lewisville)&body=Hi%20Todd%2C%20I%27m%20interested%20in%20weekly%20guitar%20lessons%20at%20Legacy%20in%20Lewisville.%0A%0ABest%20days%2Ftimes%20for%20me%3A%20%0AMy%20phone%20number%3A%20';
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
  /** Cover thumbnail shown at the start of the row. Empty = the green play icon. */
  cover?: string;
}

/** A release on the streaming services, shown as a card with its cover art. */
export interface Release {
  kind: 'Album' | 'Single' | 'EP';
  title: string;
  year: number;
  /** Imported cover image. Empty = a placeholder disc icon. */
  cover: string;
  /** Each button shows only when its URL is set. */
  spotify: string;
  appleMusic: string;
  /** Which version it is, shown under the title. */
  version?: string;
  /** Single songs from this release worth linking straight to. */
  songs?: { title: string; spotify: string; appleMusic: string }[];
}

export interface Artist {
  name: string;
  /** One line under the name. */
  blurb: string;
  tracks: Track[];
  /** Streaming release cards under the tracks, in order. */
  releases: Release[];
}

export const ARTISTS: Artist[] = [
  {
    name: 'The Shake',
    blurb: 'The band I started with my cousin and two friends back in 1996',
    releases: [
      {
        kind: 'Single',
        title: 'The Master’s Plan',
        version: '2023 Stirred Up Version',
        year: 2023,
        cover: coverMastersPlan,
        spotify: 'https://open.spotify.com/album/1Azz2rVvRWWxr4cjwWce8K',
        appleMusic: 'https://music.apple.com/us/album/the-masters-plan-2023-stirred-up-version-single/1715338006',
      },
      {
        kind: 'Single',
        title: 'Excellent Way',
        version: 'The Revival Beat Remix',
        year: 2024,
        cover: coverExcellentWay,
        spotify: 'https://open.spotify.com/track/5HltOcl4DkoDnPTuUt1HeG',
        appleMusic: 'https://music.apple.com/us/album/excellent-way-the-revival-beat-remix/1735443250?i=1735443251',
      },
      {
        // Recorded in 1998, released on the 2024 single.
        kind: 'Single',
        title: 'Excellent Way',
        version: 'The 1998 Planet Dallas Version',
        year: 2024,
        cover: coverExcellentWay,
        spotify: 'https://open.spotify.com/track/7s7YobeaZQ02flpKCfCKQm',
        appleMusic: 'https://music.apple.com/us/album/excellent-way-the-1998-planet-dallas-version/1735443250?i=1735443252',
      },
      {
        kind: 'Album',
        title: 'In This Chaos',
        year: 1999,
        cover: coverInThisChaos,
        spotify: 'https://open.spotify.com/album/6nV9Sjp2BMS9w68olk4JHf',
        appleMusic: 'https://music.apple.com/us/album/in-this-chaos/1705257577',
        songs: [
          {
            title: 'The Master’s Plan (1999 original)',
            spotify: 'https://open.spotify.com/track/1PJ74W1sbU7EfZPIVI7Igt',
            appleMusic: 'https://music.apple.com/us/song/the-masters-plan/1705257585',
          },
          {
            title: 'Excellent Way (1999 album version)',
            spotify: 'https://open.spotify.com/track/0lvxrDwfdJimNMiFAkBRpA',
            appleMusic: 'https://music.apple.com/us/song/excellent-way/1705257590',
          },
        ],
      },
    ],
    tracks: [
      { title: 'Enjoy the Ride', year: 2026, url: 'https://untitled.stream/library/track/HZnlUZuUedb1ozL0DYGgI', cover: coverEnjoyTheRide },
      { title: 'Without You', year: 2026, url: 'https://untitled.stream/library/track/bVtBQjCyPbBqIj2fGVOo6', cover: coverWithoutYou },
    ],
  },
  {
    name: 'HIAUTMSKI',
    blurb: 'My instrumental music alter ego',
    releases: [
      {
        kind: 'Single',
        title: '26',
        year: 2024,
        cover: cover26,
        spotify: 'https://open.spotify.com/album/2YRgwdRgjZi3Rx9VVfKEcK',
        appleMusic: 'https://music.apple.com/us/album/26/1772098428',
      },
    ],
    tracks: [
      { title: 'Early Light', year: 2026, url: 'https://untitled.stream/library/track/3Fd2i48bb9W5aklmv7Egw', cover: coverHiautmskiI },
      { title: '16', year: 2024, url: 'https://untitled.stream/library/track/rEDq7J2SK8RAhWa1v31Ej', cover: coverHiautmskiI },
      { title: 'Time Flies', year: 2024, url: 'https://untitled.stream/library/track/sLQSUpXowfPDaTNFgZzRC', cover: coverHiautmskiI },
    ],
  },
];
