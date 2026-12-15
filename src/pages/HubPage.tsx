import { useEffect } from 'react';
import { Link } from 'react-router-dom';

// Placeholder for the link-in-bio hub that will replace Linktree. The real
// page comes in a later step; this only holds the route.
export default function HubPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Todd Brannon Music';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <main id="main-content" className="min-h-screen bg-[#111111] px-6 pt-32 text-white">
      <div className="mx-auto max-w-xl">
        <h1 className="text-4xl font-bold tracking-tight">Todd Brannon Music</h1>
        <p className="mt-6">
          <Link to="/playbook" className="font-semibold text-[#1DAA67] underline underline-offset-4 hover:text-white">
            Get the free Confident Guitarist Playbook
          </Link>
        </p>
      </div>
    </main>
  );
}
