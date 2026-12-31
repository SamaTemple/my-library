const { useState, useEffect } = React;

function BookCover({ book, className = 'w-[92px] h-[138px]', onClick, isShelf = false }) {
  const [failed, setFailed] = useState(false);
  const [localCoverUrl, setLocalCoverUrl] = useState('');

  const isDeadBlob = typeof book?.coverUrl === 'string' && book.coverUrl.startsWith('blob:');
  const hasRemoteOrDataUrl = Boolean(book?.coverUrl) && !isDeadBlob;

  useEffect(() => {
    let active = true;
    let objectUrl = '';

    setFailed(false);
    setLocalCoverUrl('');

    async function loadLocalCover() {
      if (!book?.id || typeof window.getMediaBlob !== 'function') return;
      try {
        const blob = await window.getMediaBlob('covers', book.id);
        if (!active || !blob || blob.size === 0) return;
        objectUrl = URL.createObjectURL(blob);
        if (active) {
          setLocalCoverUrl(objectUrl);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      } catch {
        // Leave localCoverUrl empty and fall back to coverUrl
      }
    }

    loadLocalCover();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [book?.id, book?.coverUrl, book?.hasCoverBlob]);

  const effectiveSrc = localCoverUrl || (hasRemoteOrDataUrl ? book.coverUrl : '');
  const showImage = Boolean(effectiveSrc) && !failed;
  const bg = book?.accentColor || '#9d174d';

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-[3px] flex-shrink-0 select-none ${onClick ? 'cursor-pointer' : ''} ${isShelf ? 'shelf-book' : 'shadow-lg'} ${className}`}
      style={{ backgroundColor: bg }}
    >
      <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/35 via-white/10 to-transparent z-10 pointer-events-none" />
      {showImage ? (
        <img
          src={effectiveSrc}
          alt={book.title || 'Book cover'}
          onError={() => {
            if (localCoverUrl && hasRemoteOrDataUrl && effectiveSrc === localCoverUrl) {
              setLocalCoverUrl('');
              return;
            }
            setFailed(true);
          }}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth <= 2) setFailed(true);
          }}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full p-2.5 pl-3 flex flex-col justify-between text-[#fdf2f8]">
          <p className="text-[8px] uppercase tracking-widest opacity-70 truncate">{book?.genre || 'Book'}</p>
          <p className="font-serif text-xs font-bold leading-tight line-clamp-4 my-auto">{book?.title || 'Untitled'}</p>
          <p className="text-[9px] opacity-85 truncate">{book?.author || ''}</p>
        </div>
      )}
    </div>
  );
}

window.BookCover = BookCover;


function BookSpine({ book, spineHeight = 128, spineWidth = 34, onClick }) {
  const [failed, setFailed] = useState(false);
  const [localCoverUrl, setLocalCoverUrl] = useState('');

  const isDeadBlob = typeof book?.coverUrl === 'string' && book.coverUrl.startsWith('blob:');
  const hasRemoteOrDataUrl = Boolean(book?.coverUrl) && !isDeadBlob;

  useEffect(() => {
    let active = true;
    let objectUrl = '';

    setFailed(false);
    setLocalCoverUrl('');

    async function loadLocalCover() {
      if (!book?.id || typeof window.getMediaBlob !== 'function') return;
      try {
        const blob = await window.getMediaBlob('covers', book.id);
        if (!active || !blob || blob.size === 0) return;
        objectUrl = URL.createObjectURL(blob);
        if (active) {
          setLocalCoverUrl(objectUrl);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      } catch {
        // Leave localCoverUrl empty and fall back to coverUrl
      }
    }

    loadLocalCover();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [book?.id, book?.coverUrl, book?.hasCoverBlob]);

  const effectiveSrc = localCoverUrl || (hasRemoteOrDataUrl ? book.coverUrl : '');
  const showImage = Boolean(effectiveSrc) && !failed;
  const bg = book?.accentColor || '#9d174d';
  const emblemChar = (book?.genre || book?.title || '✦').trim().charAt(0).toUpperCase();

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${book?.title || 'Untitled'} — ${book?.author || ''}`}
      className="relative w-full rounded-t-[3px] rounded-b-[2px] border-x border-t border-white/25 shadow-lg flex flex-col items-center justify-between py-1.5 px-0.5 cursor-pointer transition-transform active:translate-y-0.5 overflow-hidden select-none"
      style={{
        height: `${spineHeight}px`,
        backgroundColor: bg,
      }}
    >
      {/* Cover-derived spine backdrop: edge-sliced from the book's actual cover */}
      {showImage && (
        <img
          src={effectiveSrc}
          alt=""
          aria-hidden="true"
          onError={() => {
            if (localCoverUrl && hasRemoteOrDataUrl && effectiveSrc === localCoverUrl) {
              setLocalCoverUrl('');
              return;
            }
            setFailed(true);
          }}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth <= 2) setFailed(true);
          }}
          className="absolute inset-0 w-full h-full object-cover object-left scale-110 pointer-events-none"
        />
      )}

      {/* Subtle cylinder lighting + dark scrim so spine text stays legible */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: showImage
            ? 'linear-gradient(90deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.22) 35%, rgba(0,0,0,0.28) 70%, rgba(0,0,0,0.58) 100%)'
            : 'linear-gradient(90deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.04) 32%, rgba(0,0,0,0.38) 100%)',
        }}
      />

      {/* Top publisher band + ornament */}
      <div className="relative z-10 w-full flex flex-col items-center gap-0.5 flex-shrink-0">
        <span className="w-full h-[2px] bg-white/45 rounded-full" />
        <span className="text-[7px] font-bold text-[#f9a8d4] leading-none drop-shadow">✦</span>
      </div>

      {/* Vertical title & author spine typography */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center gap-1 overflow-hidden">
        <span
          className="font-serif text-[9.5px] font-bold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] leading-none whitespace-nowrap overflow-hidden text-ellipsis max-h-[78px]"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          {book?.title || 'Untitled'}
        </span>
        <span
          className="text-[7px] uppercase tracking-wider text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] leading-none whitespace-nowrap overflow-hidden text-ellipsis max-h-[34px]"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          {book?.author || ''}
        </span>
      </div>

      {/* Bottom emblem band */}
      <div className="relative z-10 w-full flex flex-col items-center gap-0.5 flex-shrink-0">
        <span className="w-3.5 h-3.5 rounded-full bg-black/45 border border-white/30 text-[7px] font-bold text-[#f9a8d4] flex items-center justify-center leading-none">
          {emblemChar}
        </span>
        <span className="w-full h-[2px] bg-black/45 rounded-full" />
      </div>
    </button>
  );
}

window.BookSpine = BookSpine;
