import { Link } from 'react-router-dom';

// Same footer as the one inlined at the bottom of HomePage.tsx, for pages that
// don't manage the privacy policy as an overlay. Keep the two in step.
export default function SiteFooter() {
  return (
    <footer className="bg-gray-900 border-t border-white/10 px-6 py-10 text-center text-sm text-gray-400">
      <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4">
        <span>&copy; 2026 Todd Brannon Music. All rights reserved.</span>
        <span className="hidden sm:inline text-gray-600">·</span>
        <Link to="/privacy-policy" className="hover:text-[#C9A84C] transition-colors">
          Privacy Policy
        </Link>
        <span className="hidden sm:inline text-gray-600">·</span>
        <Link to="/free-resources" className="hover:text-[#C9A84C] transition-colors">
          Free Resources
        </Link>
        <span className="hidden sm:inline text-gray-600">·</span>
        <Link to="/licensing" className="hover:text-[#C9A84C] transition-colors">
          Licensing + Production
        </Link>
      </div>
    </footer>
  );
}
