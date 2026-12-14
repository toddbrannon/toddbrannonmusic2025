import { useEffect } from 'react';

// Placeholder for the Playbook landing page that becomes the site home.
// The real page (hero, benefits, Kit signup) is built in a later step.
export default function PlaybookLanding() {
  useEffect(() => {
    document.title = 'The Confident Guitarist Playbook | Todd Brannon Music';
  }, []);

  return (
    <main id="main-content" className="min-h-screen bg-[#0f172a] text-white pt-16 px-6">
      <div className="max-w-4xl mx-auto py-24">
        <h1 className="text-4xl md:text-5xl font-light tracking-tight">The Confident Guitarist Playbook</h1>
      </div>
    </main>
  );
}
