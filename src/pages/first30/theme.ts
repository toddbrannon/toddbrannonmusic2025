// Shared look for the First 30 Days gift pages: the gift card's own palette
// (cream, ink, gold) and type (Instrument Serif + Manrope), self-hosted so the
// CSP doesn't need a font host.
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-700.css';

// cream #F6EFE2 · paper #FFFDF8 · ink #2A2118 · body #4A3F33 · gold text #7E5D24 · gold rule #A07A35

export const page = "flex min-h-screen flex-col bg-[#F6EFE2] font-['Manrope',sans-serif] text-[#2A2118]";
export const serif = "font-['Instrument_Serif',serif] font-normal";
export const eyebrow = 'text-xs font-bold uppercase tracking-[0.18em] text-[#7E5D24] sm:text-sm';
export const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E5D24]';
export const primaryButton = `inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2A2118] px-6 py-4 text-center text-base font-bold text-[#F6EFE2] transition-colors hover:bg-[#46382A] sm:w-auto ${focusRing}`;
export const quietButton = `inline-flex w-full items-center gap-3 rounded-lg border border-[#A07A35]/60 bg-[#FFFDF8] px-5 py-4 text-left transition-colors hover:border-[#7E5D24] hover:bg-white ${focusRing}`;
export const link = `font-semibold text-[#2A2118] underline decoration-[#A07A35] underline-offset-4 hover:decoration-[#2A2118] ${focusRing}`;
