import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';
import SiteNav from './components/SiteNav';
import LeadMagnetPage from './pages/LeadMagnetPage';
import FreeResources from './pages/FreeResources';
import CMIndex from './pages/confidentmusician/Index';
import CMLessons from './pages/confidentmusician/Lessons';
import CMPDFs from './pages/confidentmusician/PDFs';
import CMVideos from './pages/confidentmusician/Videos';
import CMAudio from './pages/confidentmusician/Audio';
import HomePage from './HomePage';
import PrivacyPolicy from './PrivacyPolicy';
import Licensing from './pages/Licensing';
import HubPage from './pages/HubPage';
import LessonBooked from './pages/LessonBooked';
import PlaybookLanding from './pages/playbook/PlaybookLanding';
import CheckEmail from './pages/playbook/CheckEmail';
import DownloadPage from './pages/playbook/DownloadPage';
import GiftLanding from './pages/first30/GiftLanding';
import GiftThanks from './pages/first30/GiftThanks';
import LessonPage from './pages/first30/LessonPage';
import SignupPage from './pages/first30/SignupPage';

// A client-side route change keeps the previous scroll offset, so following a
// link from halfway down a page drops you halfway down the next one. Anchors
// (/#about) are left to useScrollToHash, and back/forward keep their position.
function ScrollToTopOnNavigate() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (hash || navigationType === 'POP') return;
    window.scrollTo(0, 0);
  }, [pathname, hash, navigationType]);

  return null;
}

// The old home page lived at "/" with anchor sections; it now lives at /music.
// Inbound links like /#lessons (social posts, emails) forward to the same
// section on /music instead of landing on the hub page with a dead hash.
const LEGACY_HOME_HASHES = new Set(['#lessons', '#about', '#contact', '#featured-work']);

function RootRoute() {
  const { hash } = useLocation();
  if (LEGACY_HOME_HASHES.has(hash)) return <Navigate to={`/music${hash}`} replace />;
  return <HubPage />;
}

function App() {
  // The Confident Musician pages ship their own sticky header in CMLayout.
  const hideNav = useLocation().pathname.startsWith('/confidentmusician');

  return (
    <>
      <ScrollToTopOnNavigate />
      {!hideNav && <SiteNav />}
      <Routes>
      <Route path="/confidentmusician" element={<CMIndex />} />
      <Route path="/confidentmusician/lessons" element={<CMLessons />} />
      <Route path="/confidentmusician/pdfs" element={<CMPDFs />} />
      <Route path="/confidentmusician/videos" element={<CMVideos />} />
      <Route path="/confidentmusician/audio" element={<CMAudio />} />
      <Route path="/free/:slug" element={<LeadMagnetPage />} />
      <Route path="/free-resources" element={<FreeResources />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/licensing" element={<Licensing />} />
      {/* Paused Dec 30, 2026 to focus on First 30 Days and the 8-lesson pack. The page is kept in
          src/pages/GuitarTogether.tsx: import it and use it here to bring it back. */}
      <Route path="/guitar-together" element={<Navigate to="/" replace />} />
      {/* Retired: the Summer 2026 landing page. Redirect rather than render nothing. */}
      <Route path="/summer-2026" element={<Navigate to="/music#lessons" replace />} />
      {/* The original home page: hero, lessons, about, featured work, services, contact. */}
      <Route path="/music" element={<HomePage />} />
      {/* Playbook funnel: landing page, then check-email after the Kit signup,
          then download after the Kit confirmation link. Kit points at the last two. */}
      <Route path="/lessons/booked" element={<LessonBooked />} />
      <Route path="/playbook" element={<PlaybookLanding />} />
      <Route path="/playbook/check-email" element={<CheckEmail />} />
      <Route path="/playbook/download" element={<DownloadPage />} />
      {/* First 30 Days gift: sales page, then Stripe redirects to the downloads.
          The card's QR code goes to /start30, the sign-up page (posts to Kit). */}
      <Route path="/first30" element={<GiftLanding />} />
      {/* Old sales page links. server.js redirects them too. */}
      <Route path="/gift" element={<Navigate to="/first30" replace />} />
      <Route path="/30days" element={<Navigate to="/first30" replace />} />
      <Route path="/gift/thanks" element={<GiftThanks />} />
      {/* Lesson pages the 10 emails link to; videos set in src/config/first30.ts */}
      <Route path="/start30" element={<SignupPage />} />
      <Route path="/first30/:lesson" element={<LessonPage />} />
      {/* The link-in-bio hub (placeholder until it's built). */}
      <Route path="/" element={<RootRoute />} />
      </Routes>
    </>
  );
}

export default App;