/**
 * Footer: credits + required TMDB attribution. Shown under every page (see App.jsx).
 * Edit the text here. Bottom padding on mobile keeps it clear of the floating navigation pill.
 */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-6 border-t border-line px-4 pb-28 pt-6 text-center text-xs text-mut md:px-12 md:pb-8">
      <p>
        © {year} <b className="text-fg">Snugstream</b> · Created by <b className="text-fg">JGDEV</b>
      </p>
      <p className="mt-1">This product uses the TMDB API but is not endorsed or certified by TMDB. Subtitles via OpenSubtitles.</p>
    </footer>
  );
}
