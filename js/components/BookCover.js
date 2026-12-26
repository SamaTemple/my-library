// BookCover component

const { useState, useEffect } = React;

function BookCover({ book, className = 'w-[92px] h-[138px]', onClick, isShelf = false }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [book?.coverUrl]);

  const isDeadBlob = typeof book?.coverUrl === 'string' && book.coverUrl.startsWith('blob:');
  const showImage = Boolean(book?.coverUrl) && !failed && !isDeadBlob;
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
          src={book.coverUrl}
          alt={book.title || 'Book cover'}
          onError={() => setFailed(true)}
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
