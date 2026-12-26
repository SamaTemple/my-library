// js/components/PdfReader.js
// Standalone PDF Reader component matching the EPUB reader UI & mobile behavior.

window.PdfReader = function PdfReader({
  pdfReaderBook,
  pdfPageNum,
  pdfTotalPages,
  pdfZoom,
  pdfLoading,
  pdfCanvasRef,
  readerThemePalette,
  setPdfPageNum,
  setPdfZoom,
  closePdfReader,
  onOpenAudiobook,
}) {
  const { useState, useEffect, useRef } = React;
  const Icon = window.Icon || (({ name }) => <span>{name}</span>);

  const [controlsVisible, setControlsVisible] = useState(true);
  const [pageInput, setPageInput] = useState(String(pdfPageNum || 1));
  const lastTapRef = useRef(0);

  // Keep the jump-to-page input in sync with the current page
  useEffect(() => {
    setPageInput(String(pdfPageNum || 1));
  }, [pdfPageNum]);

  if (!pdfReaderBook) return null;

  const total = Math.max(1, Number(pdfTotalPages) || 1);
  const current = Math.max(1, Math.min(total, Number(pdfPageNum) || 1));
  const percent = Math.min(100, Math.max(0, Math.round((current / total) * 100)));

  const handleSurfaceTap = (e) => {
    // Don't toggle controls when interacting with inputs or buttons
    if (e.target.closest('button, input')) return;
    const now = Date.now();
    if (now - lastTapRef.current < 280) return;
    lastTapRef.current = now;
    setControlsVisible((v) => !v);
  };

  const handlePageJumpSubmit = (e) => {
    e.preventDefault();
    const parsed = parseInt(pageInput, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(1, Math.min(total, parsed));
      setPdfPageNum(clamped);
      setPageInput(String(clamped));
    } else {
      setPageInput(String(current));
    }
  };

  const barBg = readerThemePalette?.bar || '#141414';
  const pageBg = readerThemePalette?.bg || '#0b0b0b';
  const textColor = readerThemePalette?.text || '#ffffff';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col w-full h-[100dvh] overflow-hidden"
      style={{ backgroundColor: pageBg }}
    >
      {/* Top Bar — Matches EPUB reader header */}
      {controlsVisible && (
        <div
          className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2 flex-shrink-0"
          style={{
            backgroundColor: barBg,
            paddingTop: 'calc(0.5rem + env(safe-area-inset-top, 0px))',
          }}
        >
          <button
            type="button"
            onClick={closePdfReader}
            className="text-[var(--text-muted,#f9a8d4)] hover:text-white inline-flex items-center gap-1 text-xs font-bold cursor-pointer flex-shrink-0 px-2 py-1.5 rounded-full hover:bg-white/10"
          >
            <Icon name="ChevronLeft" size={18} />
            <span>Close</span>
          </button>

          <span className="font-serif text-sm font-bold text-white truncate min-w-0">
            {pdfReaderBook.title}
          </span>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {pdfReaderBook.hasAudio && onOpenAudiobook && (
              <button
                type="button"
                onClick={() => onOpenAudiobook(pdfReaderBook)}
                className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[var(--text-muted,#f9a8d4)] hover:text-white text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                title="Open Audiobook Player"
                aria-label="Open Audiobook Player"
              >
                <Icon name="Headphones" size={14} />
                <span className="hidden sm:inline">Audio</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* PDF Canvas Surface — Tap anywhere to toggle controls */}
      <div
        className="flex-1 min-h-0 w-full relative overflow-auto flex items-start justify-center p-3"
        style={{ backgroundColor: pageBg, WebkitOverflowScrolling: 'touch' }}
        onClick={handleSurfaceTap}
      >
        {pdfLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-white text-sm z-10">
            Opening PDF...
          </div>
        )}
        <canvas
          ref={pdfCanvasRef}
          className="max-w-full h-auto rounded-lg shadow-2xl bg-white"
        />
      </div>

      {/* Floating Progress Pill (when controls are hidden) — Matches EPUB reader */}
      {!controlsVisible && (
        <div
          className="fixed right-4 z-20 px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md pointer-events-none opacity-80 border border-white/10"
          style={{
            bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
            backgroundColor: barBg,
            color: textColor,
          }}
        >
          Page {current} / {total} • {percent}%
        </div>
      )}

      {/* Bottom Bar — Matches EPUB reader footer with Progress Bar, Zoom & Page Jump */}
      {controlsVisible && (
        <div
          className="px-4 py-2 border-t border-white/10 space-y-1.5 flex-shrink-0"
          style={{
            backgroundColor: barBg,
            paddingBottom: 'calc(0.6rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          {/* Progress Row */}
          <div
            className="flex items-center justify-between text-[10px] opacity-80"
            style={{ color: textColor }}
          >
            <form onSubmit={handlePageJumpSubmit} className="inline-flex items-center gap-1">
              <span>Page</span>
              <input
                type="number"
                min={1}
                max={total}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={handlePageJumpSubmit}
                aria-label="Jump to page number"
                className="w-11 px-1.5 py-0.5 rounded-md bg-white/10 text-center text-[10px] font-mono text-white border border-white/15 focus:outline-none"
              />
              <span>of {total}</span>
            </form>
            <span>{percent}%</span>
          </div>

          {/* Thin Progress Bar */}
          <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full pill-active transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>

          {/* Navigation & Zoom Controls */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <button
              type="button"
              disabled={current <= 1}
              onClick={() => setPdfPageNum((p) => Math.max(1, p - 1))}
              className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white font-semibold cursor-pointer disabled:opacity-40"
            >
              ← Prev
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPdfZoom((z) => Math.max(0.6, Math.round((z - 0.2) * 10) / 10))}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white font-bold cursor-pointer"
                aria-label="Zoom out"
              >
                −
              </button>
              <span className="text-[10px] font-mono opacity-85 w-9 text-center" style={{ color: textColor }}>
                {Math.round(pdfZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setPdfZoom((z) => Math.min(2.6, Math.round((z + 0.2) * 10) / 10))}
                className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white font-bold cursor-pointer"
                aria-label="Zoom in"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={current >= total}
              onClick={() => setPdfPageNum((p) => Math.min(total, p + 1))}
              className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white font-semibold cursor-pointer disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
