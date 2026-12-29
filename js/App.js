// Main App component for akwụkwọ Book Reader
// Pull shared symbols into this script's scope (each Babel script has its own scope)

const { useState, useEffect, useMemo, useRef } = React;

const {
  STORAGE_KEYS,
  DEFAULT_TAGS,
  APP_THEMES,
  MOOD_OPTIONS,
  SIMPLE_PROMPTS,
  FALLBACK_COLORS,
} = window;

const {
  readStorage,
  formatSeconds,
  openMediaDB,
  saveMediaBlob,
  getMediaBlob,
  deleteMediaBlob,
} = window;

const Icon = window.Icon;
const PdfReader = window.PdfReader;
const ReaderAvatarMascot = window.ReaderAvatarMascot;
const BookCover = window.BookCover;

const TBR_CART_STORAGE_KEY = 'my_library_v2_tbr_cart';

function App() {
      const [books, setBooks] = useState(() => readStorage(STORAGE_KEYS.BOOKS, []));
      const [tbrCartIds, setTbrCartIds] = useState(() => readStorage(TBR_CART_STORAGE_KEY, []));
      const [cartFinish, setCartFinish] = useState('theme');
      const [availableTags, setAvailableTags] = useState(() => readStorage(STORAGE_KEYS.TAGS, DEFAULT_TAGS));
      const [journalEntries, setJournalEntries] = useState(() => readStorage(STORAGE_KEYS.JOURNAL, []));
      const [promptHistory, setPromptHistory] = useState(() => readStorage(STORAGE_KEYS.PROMPTS, []));
      const [activityHistory, setActivityHistory] = useState(() => readStorage(STORAGE_KEYS.HISTORY, []));
      const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE_KEYS.THEME) || 'bw');
      const [dailyGoalMinutes, setDailyGoalMinutes] = useState(() => Number(readStorage(STORAGE_KEYS.GOAL_MINUTES, 30)) || 30);
      const [readingLogs, setReadingLogs] = useState(() => readStorage(STORAGE_KEYS.READING_LOGS, []));
      const [audioProgressMap, setAudioProgressMap] = useState(() => readStorage(STORAGE_KEYS.AUDIO_PROGRESS, {}));
      const [audioChaptersMap, setAudioChaptersMap] = useState(() => readStorage(STORAGE_KEYS.AUDIO_CHAPTERS, {}));
      const [epubPositionsMap, setEpubPositionsMap] = useState(() => readStorage('my_library_v2_epub_positions', {}));
      const [pdfPositionsMap, setPdfPositionsMap] = useState(() => readStorage('my_library_v2_pdf_positions', {}));
      const [cloudStatus, setCloudStatus] = useState('offline');
      const [cloudHydrated, setCloudHydrated] = useState(false);
      const [storageInfo, setStorageInfo] = useState({ persisted: false, usedMB: 0, quotaMB: 0, supported: false });

      const [activeTab, setActiveTab] = useState('library');
      const [statusFilter, setStatusFilter] = useState('all');
      const [activeTagFilter, setActiveTagFilter] = useState('');
      const [showAddTagInput, setShowAddTagInput] = useState(false);
      const [newTagInput, setNewTagInput] = useState('');
      const [selectedBook, setSelectedBook] = useState(null);
      const [isAddModalOpen, setIsAddModalOpen] = useState(false);
      const [toast, setToast] = useState('');

      const [journalForm, setJournalForm] = useState({
        bookId: '',
        title: '',
        mood: '',
        date: new Date().toISOString().split('T')[0],
        quote: '',
        reflection: '',
      });
      const [journalMode, setJournalMode] = useState('personal');
      const [journalFilter, setJournalFilter] = useState('all');
      const [isJournalFullscreen, setIsJournalFullscreen] = useState(false);
      const [highlightDraft, setHighlightDraft] = useState(null);
      const [readerAudioActive, setReaderAudioActive] = useState(false);
      const [selectedCalendarDate, setSelectedCalendarDate] = useState(new Date().toISOString().split('T')[0]);
      const [calendarMonth, setCalendarMonth] = useState(() => {
        const now = new Date();
        return { year: now.getFullYear(), month: now.getMonth() };
      });
      const [goalTimerSeconds, setGoalTimerSeconds] = useState(0);
      const [isGoalTimerRunning, setIsGoalTimerRunning] = useState(false);

      const [currentPrompt, setCurrentPrompt] = useState(null);
      const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
      const [recMood, setRecMood] = useState('cozy');
      const [recBaseBookId, setRecBaseBookId] = useState('');
      const [moodRecs, setMoodRecs] = useState([]);
      const [isFetchingMoodRecs, setIsFetchingMoodRecs] = useState(false);

      const [bookForm, setBookForm] = useState({
        title: '',
        author: '',
        isbn: '',
        coverUrl: '',
        genre: '',
        status: 'up-next',
        totalPages: 300,
        currentPage: 0,
        summary: '',
        tags: [],
      });
      const [bookSearchQuery, setBookSearchQuery] = useState('');
      const [bookSearchResults, setBookSearchResults] = useState([]);
      const [isSearchingBooks, setIsSearchingBooks] = useState(false);

      const [readerControlsVisible, setReaderControlsVisible] = useState(true);
      const [readerLoading, setReaderLoading] = useState(false);
      const [readerFontSize, setReaderFontSize] = useState(110);
      const [readerFontFamily, setReaderFontFamily] = useState('serif');
      const [epubToc, setEpubToc] = useState([]);
      const [showEpubTocDrawer, setShowEpubTocDrawer] = useState(false);
      const [isSpeaking, setIsSpeaking] = useState(false);
      const [audioUrl, setAudioUrl] = useState('');
      const [standaloneAudioBook, setStandaloneAudioBook] = useState(null);
      const [epubProgress, setEpubProgress] = useState({ page: 1, totalPages: 0, chapterLeft: null, percent: 0 });
      const [pdfReaderBook, setPdfReaderBook] = useState(null);
      const [pdfDocObj, setPdfDocObj] = useState(null);
      const [pdfPageNum, setPdfPageNum] = useState(1);
      const [pdfTotalPages, setPdfTotalPages] = useState(0);
      const [pdfZoom, setPdfZoom] = useState(1.2);
      const [pdfLoading, setPdfLoading] = useState(false);
      const pdfCanvasRef = useRef(null);
      const [audioPlaying, setAudioPlaying] = useState(false);
      const [audioCurrentTime, setAudioCurrentTime] = useState(0);
      const [audioDuration, setAudioDuration] = useState(0);
      const [audioSpeed, setAudioSpeed] = useState(1);
      const [sleepTimerSeconds, setSleepTimerSeconds] = useState(0);
      const [showChapterDrawer, setShowChapterDrawer] = useState(false);
      const [newChapterName, setNewChapterName] = useState('');
      const [chapterCountInput, setChapterCountInput] = useState('50');
      const [bookTimerSeconds, setBookTimerSeconds] = useState(0);
      const [isBookTimerRunning, setIsBookTimerRunning] = useState(false);
      const [readerBook, setReaderBook] = useState(null);
      const [isVoiceScanning, setIsVoiceScanning] = useState(false);
      const [isUploadingAltCover, setIsUploadingAltCover] = useState(false);
      const [showCoverPicker, setShowCoverPicker] = useState(false);
      const [isFixingCovers, setIsFixingCovers] = useState(false);

      const fileInputRef = useRef(null);
      const altCoverInputRef = useRef(null);
      const altCoverTargetBookIdRef = useRef(null);
      const jsonImportInputRef = useRef(null);
      const epubAttachBookIdRef = useRef(null);
      const audioFileInputRef = useRef(null);
      const standaloneAudioImportRef = useRef(null);
      const audioTargetBookIdRef = useRef(null);
      const readerContainerRef = useRef(null);
      const renditionRef = useRef(null);
      const epubBookRef = useRef(null);
      const audioElRef = useRef(null);
      const lastTapToggleRef = useRef(0);
      const seenMoodRecTitlesRef = useRef(new Set());
      const toastTimerRef = useRef(null);
      const lastAudioSaveRef = useRef(0);
      const speechRecRef = useRef(null);
      const lastVoiceChapterTimeRef = useRef(-30);

      const showToast = (msg) => {
        setToast(msg);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setToast(''), 3400);
      };

      const readerThemePalette = useMemo(() => {
        switch (theme) {
          case 'lavender': return { bg: '#170d20', text: '#f5f3ff', bar: '#211230' };
          case 'sage': return { bg: '#0d1f1b', text: '#ecfdf5', bar: '#132b25' };
          case 'latte': return { bg: '#241712', text: '#fffbeb', bar: '#2e1d17' };
          case 'slate': return { bg: '#0f172a', text: '#f1f5f9', bar: '#162032' };
          case 'espresso': return { bg: '#1a120b', text: '#f5efe6', bar: '#221710' };
          case 'charcoal': return { bg: '#121212', text: '#f4f4f5', bar: '#181818' };
          case 'bw': return { bg: '#0b0b0b', text: '#ffffff', bar: '#141414' };
          default: return { bg: '#2a101d', text: '#fdf2f8', bar: '#331323' };
        }
      }, [theme]);
  const cartPalette = useMemo(() => {
  if (cartFinish === 'green') {
    return {
      frameBg: '#132820',
      frameBorder: 'rgba(167, 243, 208, 0.2)',
      rail: '#255a45',
      trayBg: '#1f4d3b',
      trayLip: '#143327',
      label: '#a7f3d0',
      count: 'rgba(236, 253, 245, 0.7)',
      empty: 'rgba(236, 253, 245, 0.65)',
      title: '#ecfdf5',
    };
  }
  if (cartFinish === 'white') {
    return {
      frameBg: '#eceef0',
      frameBorder: 'rgba(24, 24, 27, 0.14)',
      rail: '#cfd4da',
      trayBg: '#ffffff',
      trayLip: '#d4d4d8',
      label: '#3f3f46',
      count: '#71717a',
      empty: '#71717a',
      title: '#18181b',
    };
  }
  // 'theme' — matches active library theme (var(--bg-primary), var(--bg-card), var(--border-soft))
  return {
    frameBg: 'var(--bg-primary)',
    frameBorder: 'var(--border-soft)',
    rail: 'var(--border-soft)',
    trayBg: 'var(--bg-card)',
    trayLip: 'rgba(0, 0, 0, 0.35)',
    label: 'var(--text-muted)',
    count: 'var(--text-muted)',
    empty: 'var(--text-muted)',
    title: 'var(--text-main)',
  };
}, [cartFinish]);

      useEffect(() => {
        if (!isGoalTimerRunning) return;
        const id = setInterval(() => setGoalTimerSeconds((s) => s + 1), 1000);
        return () => clearInterval(id);
      }, [isGoalTimerRunning]);

      useEffect(() => {
        if (!isBookTimerRunning) return;
        const id = setInterval(() => setBookTimerSeconds((s) => s + 1), 1000);
        return () => clearInterval(id);
      }, [isBookTimerRunning]);

      useEffect(() => {
        if (sleepTimerSeconds <= 0) return;
        const id = setInterval(() => {
          setSleepTimerSeconds((s) => {
            if (s <= 1) {
              if (audioElRef.current) audioElRef.current.pause();
              setAudioPlaying(false);
              showToast('Sleep timer ended — paused');
              return 0;
            }
            return s - 1;
          });
        }, 1000);
        return () => clearInterval(id);
      }, [sleepTimerSeconds]);

      const logReadingSession = (minutes) => {
        const today = new Date().toISOString().split('T')[0];
        setReadingLogs((prev) => [{ id: `log-${Date.now()}`, date: today, minutes }, ...prev]);
        logActivity(`Logged ${minutes} min of reading`);
        showToast(`Logged ${minutes} min!`);
      };

      const todayStr = new Date().toISOString().split('T')[0];
      const liveMinutesToday = useMemo(() => {
        const logged = readingLogs
          .filter((l) => l.date === todayStr)
          .reduce((sum, l) => sum + (Number(l.minutes) || 0), 0);
        return logged + goalTimerSeconds / 60;
      }, [readingLogs, todayStr, goalTimerSeconds]);

      const goalProgressPct = Math.min(100, Math.round((liveMinutesToday / Math.max(1, dailyGoalMinutes)) * 100));

      const formatTimer = (sec) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      };

      const logActivity = (message) => {
        setActivityHistory((prev) => [
          { id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, message, date: new Date().toISOString() },
          ...prev,
        ].slice(0, 30));
      };

      useEffect(() => { localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books)); }, [books]);
      useEffect(() => { localStorage.setItem(TBR_CART_STORAGE_KEY, JSON.stringify(tbrCartIds)); }, [tbrCartIds]);
      useEffect(() => { localStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(availableTags)); }, [availableTags]);
      useEffect(() => { localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(journalEntries)); }, [journalEntries]);
      useEffect(() => { localStorage.setItem(STORAGE_KEYS.PROMPTS, JSON.stringify(promptHistory)); }, [promptHistory]);
      useEffect(() => { localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(activityHistory)); }, [activityHistory]);
      useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.THEME, theme);
        document.body.setAttribute('data-theme', theme);
      }, [theme]);
      useEffect(() => { localStorage.setItem(STORAGE_KEYS.GOAL_MINUTES, JSON.stringify(dailyGoalMinutes)); }, [dailyGoalMinutes]);
      useEffect(() => { localStorage.setItem(STORAGE_KEYS.READING_LOGS, JSON.stringify(readingLogs)); }, [readingLogs]);
      useEffect(() => { localStorage.setItem(STORAGE_KEYS.AUDIO_PROGRESS, JSON.stringify(audioProgressMap)); }, [audioProgressMap]);
      useEffect(() => { localStorage.setItem(STORAGE_KEYS.AUDIO_CHAPTERS, JSON.stringify(audioChaptersMap)); }, [audioChaptersMap]);
      useEffect(() => { localStorage.setItem('my_library_v2_epub_positions', JSON.stringify(epubPositionsMap)); }, [epubPositionsMap]);
      useEffect(() => { localStorage.setItem('my_library_v2_pdf_positions', JSON.stringify(pdfPositionsMap)); }, [pdfPositionsMap]);

      useEffect(() => {
        let cancelled = false;
        async function requestPersistentStorage() {
          if (!navigator.storage) return;
          try {
            let isPersisted = false;
            if (navigator.storage.persisted) isPersisted = await navigator.storage.persisted();
            if (!isPersisted && navigator.storage.persist) isPersisted = await navigator.storage.persist();
            let usedMB = 0;
            let quotaMB = 0;
            if (navigator.storage.estimate) {
              const est = await navigator.storage.estimate();
              usedMB = Math.round(((est.usage || 0) / (1024 * 1024)) * 10) / 10;
              quotaMB = Math.round(((est.quota || 0) / (1024 * 1024)) * 10) / 10;
            }
            if (!cancelled) setStorageInfo({ persisted: isPersisted, usedMB, quotaMB, supported: true });
          } catch {}
        }
        requestPersistentStorage();
        async function bootCloud() {
          if (!window.__cloudSync) return;
          setCloudStatus('connecting');
          const ok = await window.__cloudSync.init();
          if (cancelled || !ok) {
            if (!cancelled) setCloudStatus('offline');
            return;
          }
          const remote = await window.__cloudSync.loadState();
          if (!cancelled && remote) {
            if (Array.isArray(remote.books) && remote.books.length > 0) {
              const migrated = typeof window.migrateBase64CoversToIDB === 'function'
                ? await window.migrateBase64CoversToIDB(remote.books)
                : remote.books;
              setBooks(migrated);
            }
            if (Array.isArray(remote.tbrCartIds)) setTbrCartIds(remote.tbrCartIds);
            if (Array.isArray(remote.availableTags)) setAvailableTags(remote.availableTags);
            if (Array.isArray(remote.journalEntries)) setJournalEntries(remote.journalEntries);
            if (Array.isArray(remote.promptHistory)) setPromptHistory(remote.promptHistory);
            if (Array.isArray(remote.activityHistory)) setActivityHistory(remote.activityHistory);
            if (remote.theme) setTheme(remote.theme);
            if (remote.dailyGoalMinutes) setDailyGoalMinutes(Number(remote.dailyGoalMinutes) || 30);
            if (Array.isArray(remote.readingLogs)) setReadingLogs(remote.readingLogs);
            if (remote.audioProgressMap) setAudioProgressMap((prev) => ({ ...prev, ...remote.audioProgressMap }));
            if (remote.audioChaptersMap) setAudioChaptersMap((prev) => ({ ...prev, ...remote.audioChaptersMap }));
            if (remote.epubPositionsMap) setEpubPositionsMap((prev) => ({ ...prev, ...remote.epubPositionsMap }));
            if (remote.pdfPositionsMap) setPdfPositionsMap((prev) => ({ ...prev, ...remote.pdfPositionsMap }));
          }
          if (!cancelled) {
            setCloudStatus('synced');
            setCloudHydrated(true);
          }
        }
        bootCloud();
        return () => { cancelled = true; };
      }, []);

      useEffect(() => {
        if (!cloudHydrated || !window.__cloudSync?.ready) return;
        const timer = setTimeout(() => {
          window.__cloudSync.saveState({
            books,
            tbrCartIds,
            availableTags,
            journalEntries,
            promptHistory,
            activityHistory,
            theme,
            dailyGoalMinutes,
            readingLogs,
            audioProgressMap,
            audioChaptersMap,
            epubPositionsMap,
            pdfPositionsMap,
          });
        }, 2500);
        return () => clearTimeout(timer);
      }, [cloudHydrated, books, tbrCartIds, availableTags, journalEntries, promptHistory, activityHistory, theme, dailyGoalMinutes, readingLogs, audioProgressMap, audioChaptersMap, epubPositionsMap, pdfPositionsMap]);

      const calendarCells = useMemo(() => {
        const { year, month } = calendarMonth;
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const cells = Array(firstDay).fill(null);
        for (let d = 1; d <= daysInMonth; d++) {
          cells.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
        }
        return cells;
      }, [calendarMonth]);

      const tbrCartSet = useMemo(() => new Set(tbrCartIds), [tbrCartIds]);

      const tbrCartBooks = useMemo(() => {
        const bookMap = new Map(books.map((b) => [b.id, b]));
        return tbrCartIds.map((id) => bookMap.get(id)).filter(Boolean);
      }, [books, tbrCartIds]);

      const cartTiers = useMemo(() => {
        return [0, 1, 2].map((tierIdx) => tbrCartBooks.filter((_, i) => i % 3 === tierIdx));
      }, [tbrCartBooks]);

      const moveBookToCart = (book) => {
        if (!book?.id) return;
        if (tbrCartSet.has(book.id)) {
          showToast(`"${book.title}" is already in your TBR Cart`);
          return;
        }
        setTbrCartIds((prev) => [...prev, book.id]);
        logActivity(`Moved "${book.title}" to TBR Cart`);
        showToast(`Moved "${book.title}" to TBR Cart`);
      };

      const removeBookFromCart = (bookId) => {
        const bk = books.find((b) => b.id === bookId);
        setTbrCartIds((prev) => prev.filter((id) => id !== bookId));
        if (bk) {
          logActivity(`Removed "${bk.title}" from TBR Cart`);
          showToast(`Removed "${bk.title}" from TBR Cart`);
        }
      };

      const filteredBooks = useMemo(() => {
        return books
          .filter((b) => {
            const matchesStatus =
              statusFilter === 'all' ||
              (statusFilter === 'cart' ? tbrCartSet.has(b.id) : b.status === statusFilter);
            const matchesTag = !activeTagFilter || (b.tags || []).includes(activeTagFilter);
            return matchesStatus && matchesTag;
          })
          .sort((a, b) => (b.lastOpened || 0) - (a.lastOpened || 0));
      }, [books, statusFilter, activeTagFilter, tbrCartSet]);

      const shelfRows = useMemo(() => {
        if (filteredBooks.length === 0) {
          return [[], []];
        }
        const rows = [];
        const items = filteredBooks.map((book) => ({ type: 'book', book }));
        for (let i = 0; i < items.length; i += 3) {
          rows.push(items.slice(i, i + 3));
        }
        return rows;
      }, [filteredBooks]);

      const filteredJournal = useMemo(() => {
        return [...journalEntries]
          .filter((e) => {
            if (journalFilter === 'personal') return e.type === 'personal' || (!e.bookId && !e.type);
            if (journalFilter === 'book') return e.type === 'book' || Boolean(e.bookId);
            return true;
          })
          .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      }, [journalEntries, journalFilter]);

      const handleAddTag = () => {
        const trimmed = newTagInput.trim();
        if (!trimmed) return;
        if (!availableTags.includes(trimmed)) {
          setAvailableTags((prev) => [...prev, trimmed]);
          logActivity(`Added tag "${trimmed}"`);
        }
        setNewTagInput('');
        setShowAddTagInput(false);
      };

      const handleSaveNewBook = (e) => {
        e.preventDefault();
        if (!bookForm.title.trim()) return;
        const newBook = {
          id: `book-${Date.now()}`,
          title: bookForm.title.trim(),
          author: bookForm.author.trim() || 'Unknown Author',
          isbn: bookForm.isbn.trim(),
          coverUrl: bookForm.coverUrl.trim(),
          genre: bookForm.genre.trim() || 'Custom',
          status: bookForm.status || 'up-next',
          totalPages: Math.max(1, Number(bookForm.totalPages) || 300),
          currentPage: Math.max(0, Number(bookForm.currentPage) || 0),
          summary: bookForm.summary.trim(),
          tags: bookForm.tags || [],
          accentColor: FALLBACK_COLORS[books.length % FALLBACK_COLORS.length],
          hasEpub: false,
          hasAudio: false,
        };
        setBooks((prev) => [newBook, ...prev]);
        logActivity(`Added "${newBook.title}" to library`);
        setBookForm({ title: '', author: '', isbn: '', coverUrl: '', genre: '', status: 'up-next', totalPages: 300, currentPage: 0, summary: '', tags: [] });
        setIsAddModalOpen(false);
        showToast('Book added!');
      };

      const handleUpdateBookProgress = (bookId, page) => {
        setBooks((prev) =>
          prev.map((b) => {
            if (b.id !== bookId) return b;
            const total = Math.max(1, Number(b.totalPages) || 1);
            const clamped = Math.max(0, Math.min(total, Number(page) || 0));
            const nextStatus = clamped >= total ? 'finished' : clamped > 0 && b.status === 'up-next' ? 'reading' : b.status;
            const updated = { ...b, currentPage: clamped, status: nextStatus };
            if (selectedBook?.id === bookId) setSelectedBook(updated);
            return updated;
          })
        );
      };

      const handleUpdateBookField = (bookId, patch) => {
        setBooks((prev) =>
          prev.map((b) => {
            if (b.id !== bookId) return b;
            const updated = { ...b, ...patch };
            if (selectedBook?.id === bookId) setSelectedBook(updated);
            return updated;
          })
        );
      };

      const handleUploadAlternateCover = async (e) => {
        const inputEl = e.target;
        const file = inputEl.files?.[0];
        const bookId = altCoverTargetBookIdRef.current || selectedBook?.id;
        if (!file || !bookId) return;
        setIsUploadingAltCover(true);
        try {
          if (typeof saveMediaBlob === 'function') {
            await saveMediaBlob('covers', bookId, file);
          }
          const marker = `idb-cover:${bookId}:${Date.now()}`;
          setBooks((prev) =>
            prev.map((b) => {
              if (b.id !== bookId) return b;
              const existingAlts = Array.isArray(b.altCovers) ? b.altCovers : [];
              const prevToken = b.hasCoverBlob ? `idb-cover:${bookId}` : b.coverUrl;
              const nextAlts = [...new Set([prevToken, marker, ...existingAlts].filter(Boolean))];
              const updated = { ...b, coverUrl: '', hasCoverBlob: true, altCovers: nextAlts };
              if (selectedBook?.id === bookId) setSelectedBook(updated);
              return updated;
            })
          );
          logActivity('Uploaded alternative cover');
          showToast('Alternative cover updated!');
        } catch {
          showToast('Could not upload cover');
        } finally {
          setIsUploadingAltCover(false);
          altCoverTargetBookIdRef.current = null;
          inputEl.value = '';
        }
      };

      const handleCycleBookCover = (book) => {
        const alts = (book.altCovers || []).filter(Boolean);
        if (alts.length < 2) return;
        const currentToken = book.hasCoverBlob ? `idb-cover:${book.id}` : book.coverUrl;
        const idx = alts.indexOf(currentToken);
        const nextUrl = alts[(idx + 1) % alts.length];
        if (String(nextUrl).startsWith('idb-cover:')) {
          handleUpdateBookField(book.id, { coverUrl: '', hasCoverBlob: true });
        } else {
          handleUpdateBookField(book.id, { coverUrl: nextUrl });
        }
        showToast(`Switched cover (${((idx + 1) % alts.length) + 1}/${alts.length})`);
      };

      const handleFixMissingCovers = async () => {
        const targets = [];
        for (const b of books) {
          const hasBlob = b.hasCoverBlob || (typeof window.getMediaBlob === 'function' && Boolean(await window.getMediaBlob('covers', b.id)));
          const hasGoodUrl = Boolean(b.coverUrl) && !String(b.coverUrl).startsWith('blob:');
          if (!hasBlob && !hasGoodUrl) targets.push(b);
        }

        if (targets.length === 0) {
          showToast('All books already have covers!');
          return;
        }

        setIsFixingCovers(true);
        showToast(`Fixing ${targets.length} cover(s)...`);
        let fixed = 0;

        for (const b of targets) {
          try {
            const q = `${b.title || ''} ${b.author && b.author !== 'Unknown Author' && b.author !== 'PDF Book' ? b.author : ''}`.trim();
            if (!q) continue;
            const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=1`);
            const data = await res.json();
            const coverId = data.docs?.[0]?.cover_i;
            if (coverId) {
              const url = `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
              let savedBlob = false;
              try {
                const imgRes = await fetch(url);
                if (imgRes.ok) {
                  const blob = await imgRes.blob();
                  if (blob.size > 0 && typeof saveMediaBlob === 'function') {
                    await saveMediaBlob('covers', b.id, blob);
                    savedBlob = true;
                  }
                }
              } catch (blobErr) {
                console.warn('Cover Blob cache skipped for', b.id, blobErr);
              }

              setBooks((prev) =>
                prev.map((item) =>
                  item.id === b.id
                    ? { ...item, coverUrl: savedBlob ? '' : url, hasCoverBlob: savedBlob || item.hasCoverBlob }
                    : item
                )
              );
              fixed += 1;
            }
          } catch (err) {
            console.warn('Fix Missing Covers failed for', b.id, err);
          }
        }

        setIsFixingCovers(false);
        if (fixed > 0) logActivity(`Fixed ${fixed} missing book cover(s)`);
        showToast(fixed > 0 ? `Updated ${fixed} cover(s)!` : 'No matching covers found');
      };

      const handleToggleBookTag = (bookId, tag) => {
        setBooks((prev) =>
          prev.map((b) => {
            if (b.id !== bookId) return b;
            const has = (b.tags || []).includes(tag);
            const nextTags = has ? b.tags.filter((t) => t !== tag) : [...(b.tags || []), tag];
            const updated = { ...b, tags: nextTags };
            if (selectedBook?.id === bookId) setSelectedBook(updated);
            return updated;
          })
        );
      };

      const handleDeleteBook = async (book) => {
        if (!book) return;
        setBooks((prev) => prev.filter((b) => b.id !== book.id));
        setTbrCartIds((prev) => prev.filter((id) => id !== book.id));
        setSelectedBook(null);
        setIsBookTimerRunning(false);
        try {
          if (book.hasEpub) await deleteMediaBlob('epubs', book.id);
          if (book.hasPdf) await deleteMediaBlob('pdfs', book.id);
          if (book.hasAudio) await deleteMediaBlob('audiobooks', book.id);
          await deleteMediaBlob('covers', book.id);
        } catch {}
        try { localStorage.removeItem(`epub_cfi_${book.id}`); } catch {}
        setAudioProgressMap((prev) => { const next = { ...prev }; delete next[book.id]; return next; });
        setAudioChaptersMap((prev) => { const next = { ...prev }; delete next[book.id]; return next; });
        setEpubPositionsMap((prev) => { const next = { ...prev }; delete next[book.id]; return next; });
        setPdfPositionsMap((prev) => { const next = { ...prev }; delete next[book.id]; return next; });
        logActivity(`Removed "${book.title}" from library`);
        showToast('Book removed');
      };

      const handleExportJson = () => {
        const payload = { books, tbrCartIds, availableTags, journalEntries, promptHistory, activityHistory, exportedAt: new Date().toISOString() };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `my-library-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Backup exported');
      };

      const handleImportJson = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const parsed = JSON.parse(ev.target.result);
            if (Array.isArray(parsed.books)) setBooks(parsed.books);
            if (Array.isArray(parsed.tbrCartIds)) setTbrCartIds(parsed.tbrCartIds);
            if (Array.isArray(parsed.availableTags)) setAvailableTags(parsed.availableTags);
            if (Array.isArray(parsed.journalEntries)) setJournalEntries(parsed.journalEntries);
            if (Array.isArray(parsed.promptHistory)) setPromptHistory(parsed.promptHistory);
            if (Array.isArray(parsed.activityHistory)) setActivityHistory(parsed.activityHistory);
            showToast('Backup restored!');
          } catch {
            showToast('Invalid JSON backup file');
          }
        };
        reader.readAsText(file);
        e.target.value = '';
      };

      const handleSearchOpenLibrary = async (e) => {
        e?.preventDefault();
        if (!bookSearchQuery.trim()) return;
        setIsSearchingBooks(true);
        try {
          const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(bookSearchQuery.trim())}&limit=8`);
          const data = await res.json();
          setBookSearchResults(
            (data.docs || []).map((d) => ({
              key: d.key,
              title: d.title,
              author: d.author_name?.[0] || 'Unknown Author',
              year: d.first_publish_year || '',
              coverUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '',
              pages: d.number_of_pages_median || 320,
            }))
          );
        } catch {
          showToast('Search failed');
        } finally {
          setIsSearchingBooks(false);
        }
      };

      const handlePickSearchResult = (res) => {
        const newBook = {
          id: `book-${Date.now()}`,
          title: res.title,
          author: res.author,
          isbn: '',
          coverUrl: res.coverUrl,
          genre: 'Open Library',
          status: 'up-next',
          totalPages: Number(res.pages) || 320,
          currentPage: 0,
          summary: '',
          tags: [],
          accentColor: FALLBACK_COLORS[books.length % FALLBACK_COLORS.length],
          hasEpub: false,
          hasAudio: false,
        };
        setBooks((prev) => [newBook, ...prev]);
        logActivity(`Added "${newBook.title}" from search`);
        setBookSearchQuery('');
        setBookSearchResults([]);
        setIsAddModalOpen(false);
        showToast('Book added!');
      };

      const handleImportEpub = async (e) => {
        const inputEl = e.target;
        const file = inputEl.files?.[0];
        if (!file) return;
        const targetId = epubAttachBookIdRef.current;
        epubAttachBookIdRef.current = null;
        const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);

        const renderPdfCover = async (arrayBuf) => {
          if (!window.pdfjsLib) return { totalPages: 1, coverUrl: '', coverBlob: null };
          try {
            const doc = await window.pdfjsLib.getDocument({ data: arrayBuf.slice(0) }).promise;
            const totalPages = doc.numPages || 1;
            let coverBlob = null;
            try {
              const page1 = await doc.getPage(1);
              const vp = page1.getViewport({ scale: 0.6 });
              const c = document.createElement('canvas');
              c.width = Math.max(1, Math.floor(vp.width));
              c.height = Math.max(1, Math.floor(vp.height));
              await page1.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
              coverBlob = await new Promise((resolve) => c.toBlob(resolve, 'image/jpeg', 0.8));
            } catch (coverErr) {
              console.warn('PDF cover render skipped:', coverErr);
            }
            return { totalPages, coverUrl: '', coverBlob };
          } catch (docErr) {
            console.warn('PDF metadata parse skipped:', docErr);
            return { totalPages: 1, coverUrl: '', coverBlob: null };
          }
        };

        const MAX_EPUB_META_BYTES = 15 * 1024 * 1024;
        const MAX_PDF_COVER_BYTES = 25 * 1024 * 1024;

        try {
          if (isPdf) {
            showToast('Reading PDF...');
            const pdfBlobOrBuf = file.size <= MAX_PDF_COVER_BYTES ? await file.arrayBuffer() : file;
            if (targetId) {
              await saveMediaBlob('pdfs', targetId, pdfBlobOrBuf);
              const { coverBlob } =
                pdfBlobOrBuf instanceof ArrayBuffer ? await renderPdfCover(pdfBlobOrBuf) : { totalPages: 1, coverUrl: '', coverBlob: null };
              let hasCoverBlob = false;
              if (coverBlob && coverBlob.size > 0 && typeof saveMediaBlob === 'function') {
                await saveMediaBlob('covers', targetId, coverBlob);
                hasCoverBlob = true;
              }
              const coverPatch = hasCoverBlob ? { coverUrl: '', hasCoverBlob: true } : {};
              setBooks((prev) => prev.map((b) => (b.id === targetId ? { ...b, hasPdf: true, ...coverPatch } : b)));
              if (selectedBook?.id === targetId) setSelectedBook((s) => (s ? { ...s, hasPdf: true, ...coverPatch } : s));
              logActivity(`Attached PDF "${file.name}"`);
              showToast('PDF attached!');
              return;
            }

            const id = `book-${Date.now()}`;
            await saveMediaBlob('pdfs', id, pdfBlobOrBuf);
            const { totalPages, coverBlob } =
              pdfBlobOrBuf instanceof ArrayBuffer ? await renderPdfCover(pdfBlobOrBuf) : { totalPages: 1, coverUrl: '', coverBlob: null };
            let hasCoverBlob = false;
            if (coverBlob && coverBlob.size > 0 && typeof saveMediaBlob === 'function') {
              await saveMediaBlob('covers', id, coverBlob);
              hasCoverBlob = true;
            }
            const title = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
            const newBook = {
              id,
              title: title || 'Untitled PDF',
              author: 'PDF Book',
              isbn: '',
              coverUrl: '',
              hasCoverBlob,
              genre: 'PDF',
              status: 'reading',
              totalPages,
              currentPage: 1,
              summary: `Imported from ${file.name}`,
              tags: [],
              accentColor: FALLBACK_COLORS[books.length % FALLBACK_COLORS.length],
              hasEpub: false,
              hasPdf: true,
              hasAudio: false,
              lastOpened: Date.now(),
            };
            setBooks((prev) => [newBook, ...prev]);
            logActivity(`Imported PDF "${newBook.title}"`);
            showToast('PDF imported!');
            return;
          }

          showToast('Reading EPUB...');
          if (targetId) {
            await saveMediaBlob('epubs', targetId, file);
            setBooks((prev) => prev.map((b) => (b.id === targetId ? { ...b, hasEpub: true } : b)));
            if (selectedBook?.id === targetId) setSelectedBook((s) => (s ? { ...s, hasEpub: true } : s));
            logActivity(`Attached EPUB "${file.name}"`);
            showToast('EPUB attached!');
            return;
          }

          const id = `book-${Date.now()}`;
          await saveMediaBlob('epubs', id, file);

          let title =
            file.name
              .replace(/\.epub$/i, '')
              .replace(/[_-]+/g, ' ')
              .trim() || 'Untitled EPUB';
          let author = 'Unknown Author';
          let coverUrl = '';
          let hasCoverBlob = false;

          if (window.ePub && file.size <= MAX_EPUB_META_BYTES) {
            let tempBook = null;
            try {
              const metaBuf = await file.arrayBuffer();
              tempBook = window.ePub(metaBuf);
              await tempBook.ready;
              const meta = await tempBook.loaded.metadata;
              if (meta?.title?.trim()) title = meta.title.trim();
              if (meta?.creator?.trim()) author = meta.creator.trim();
              const rawCoverUrl = await tempBook.coverUrl();
              if (rawCoverUrl) {
                const resp = await fetch(rawCoverUrl);
                const blob = await resp.blob();
                if (blob && blob.size > 0 && typeof saveMediaBlob === 'function') {
                  await saveMediaBlob('covers', id, blob);
                  hasCoverBlob = true;
                }
              }
            } catch (metaErr) {
              console.warn('EPUB metadata/cover extraction skipped:', metaErr);
            } finally {
              if (tempBook && typeof tempBook.destroy === 'function') {
                try { tempBook.destroy(); } catch {}
              }
              tempBook = null;
            }
          }

          const newBook = {
            id,
            title,
            author,
            isbn: '',
            coverUrl,
            hasCoverBlob,
            genre: 'EPUB',
            status: 'reading',
            totalPages: 300,
            currentPage: 0,
            summary: `Imported from ${file.name}`,
            tags: [],
            accentColor: FALLBACK_COLORS[books.length % FALLBACK_COLORS.length],
            hasEpub: true,
            hasPdf: false,
            hasAudio: false,
            lastOpened: Date.now(),
          };

          setBooks((prev) => [newBook, ...prev]);
          logActivity(`Imported EPUB "${title}"`);
          showToast(file.size > MAX_EPUB_META_BYTES ? 'EPUB imported (large file — tap Fix Missing Covers if needed)' : 'EPUB imported!');
        } catch (err) {
          console.error('Failed to import book:', err);
          showToast(`${isPdf ? 'PDF' : 'EPUB'} failed: ${err?.name || 'Error'} — ${err?.message || 'check console'}`);
        } finally {
          inputEl.value = '';
        }
      };

      const handleAttachAudiobook = async (e) => {
        const inputEl = e.target;
        const file = inputEl.files?.[0];
        const targetId = audioTargetBookIdRef.current;
        if (!file || !targetId) return;
        showToast('Saving audiobook...');
        try {
          await saveMediaBlob('audiobooks', targetId, file);
          setBooks((prev) => prev.map((b) => (b.id === targetId ? { ...b, hasAudio: true } : b)));
          if (selectedBook?.id === targetId) setSelectedBook((s) => (s ? { ...s, hasAudio: true } : s));
          if (readerBook?.id === targetId) {
            setReaderBook((r) => (r ? { ...r, hasAudio: true } : r));
            if (audioUrl) URL.revokeObjectURL(audioUrl);
            setAudioUrl(URL.createObjectURL(file));
          }
          logActivity('Attached audiobook to book');
          showToast('Audiobook attached!');
        } catch {
          showToast('Could not save audiobook');
        } finally {
          inputEl.value = '';
        }
      };

      const handleImportStandaloneAudiobook = async (e) => {
        const inputEl = e.target;
        const file = inputEl.files?.[0];
        if (!file) return;
        showToast('Importing audiobook...');
        try {
          const cleanName = file.name.replace(/\.(mp3|m4a|m4b|mpeg|mpg|wav|ogg)$/i, '').replace(/[_-]+/g, ' ').trim();
          const parts = cleanName.split(' - ');
          const title = (parts[0] || cleanName || 'Untitled Audiobook').trim();
          const author = parts.length > 1 ? parts.slice(1).join(' - ').trim() : 'Audiobook';
          const id = `book-${Date.now()}`;
          await saveMediaBlob('audiobooks', id, file);
          const newBook = {
            id,
            title,
            author,
            isbn: '',
            coverUrl: '',
            genre: 'Audiobook',
            status: 'reading',
            totalPages: 300,
            currentPage: 0,
            summary: `Imported from ${file.name}`,
            tags: [],
            accentColor: FALLBACK_COLORS[books.length % FALLBACK_COLORS.length],
            hasEpub: false,
            hasAudio: true,
            lastOpened: Date.now(),
          };
          setBooks((prev) => [newBook, ...prev]);
          logActivity(`Imported audiobook "${title}"`);
          showToast('Audiobook added to shelf!');
        } catch {
          showToast('Could not import audiobook');
        } finally {
          inputEl.value = '';
        }
      };

      const handleAddJournalEntry = (e) => {
        e.preventDefault();
        if (!journalForm.reflection.trim()) return;
        const isPersonal = journalMode === 'personal';
        const selectedBk = !isPersonal && journalForm.bookId ? books.find((b) => b.id === journalForm.bookId) : null;
        const entry = {
          id: `j-${Date.now()}`,
          type: isPersonal ? 'personal' : 'book',
          title: isPersonal ? (journalForm.title.trim() || 'Journal Entry') : '',
          mood: isPersonal ? journalForm.mood : '',
          bookId: isPersonal ? '' : (journalForm.bookId || ''),
          bookTitle: isPersonal ? (journalForm.title.trim() || 'Personal Journal') : (selectedBk ? selectedBk.title : 'General Note'),
          date: journalForm.date || new Date().toISOString().split('T')[0],
          quote: isPersonal ? '' : journalForm.quote.trim(),
          reflection: journalForm.reflection.trim(),
        };
        setJournalEntries((prev) => [entry, ...prev]);
        logActivity(isPersonal ? `Wrote journal entry "${entry.title}"` : `Added book note (${entry.bookTitle})`);
        setJournalForm({ bookId: journalForm.bookId, title: '', mood: '', date: new Date().toISOString().split('T')[0], quote: '', reflection: '' });
        setIsJournalFullscreen(false);
        showToast('Journal entry saved!');
      };

      const generateRandomPrompt = async () => {
        setIsGeneratingPrompt(true);
        try {
          const picked = SIMPLE_PROMPTS[Math.floor(Math.random() * SIMPLE_PROMPTS.length)];
          const isClassic = picked.slug === 'classic_literature';
          const query = isClassic ? `subject:${picked.slug}` : `subject:${picked.slug} first_publish_year:[2015 TO 2026]`;
          const page = Math.floor(Math.random() * 5) + 1;
          const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=25&page=${page}`);
          const data = await res.json();
          const docs = (data.docs || []).filter((d) => d.title && (isClassic || (d.first_publish_year && Number(d.first_publish_year) >= 2015)));
          if (docs.length === 0) { showToast('No matches found — shuffle again'); return; }
          const choice = docs[Math.floor(Math.random() * docs.length)];
          const item = {
            id: `p-${Date.now()}`,
            prompt: picked.label,
            title: choice.title,
            author: choice.author_name?.[0] || 'Unknown Author',
            year: choice.first_publish_year || '',
            coverUrl: choice.cover_i ? `https://covers.openlibrary.org/b/id/${choice.cover_i}-L.jpg` : '',
            genre: picked.label,
            summary: choice.first_sentence?.[0] || 'Discovered via Open Library.',
            totalPages: choice.number_of_pages_median || 320,
            accentColor: FALLBACK_COLORS[Math.floor(Math.random() * FALLBACK_COLORS.length)],
            tags: [picked.tag],
          };
          setCurrentPrompt(item);
          setPromptHistory((prev) => [item, ...prev].slice(0, 20));
          logActivity(`Drew prompt: "${item.title}"`);
        } catch {
          showToast('Could not fetch prompt');
        } finally {
          setIsGeneratingPrompt(false);
        }
      };

      const fetchMoodRecommendations = async (overrideMode = 'mood') => {
        setIsFetchingMoodRecs(true);
        try {
          let searchStr = '';
          if (overrideMode === 'book' && recBaseBookId) {
            const base = books.find((b) => b.id === recBaseBookId);
            const topic = base?.genre && base.genre !== 'EPUB' && base.genre !== 'Custom' ? base.genre : base?.author || 'literary fiction';
            searchStr = `${topic} first_publish_year:[2010 TO 2026]`;
          } else {
            const moodObj = MOOD_OPTIONS.find((m) => m.id === recMood) || MOOD_OPTIONS[0];
            searchStr = `subject:${moodObj.query} first_publish_year:[2010 TO 2026]`;
          }
          const sortOptions = ['', 'new', 'random', 'editions'];
          const pickedSort = sortOptions[Math.floor(Math.random() * sortOptions.length)];
          const randomPage = Math.floor(Math.random() * 12) + 1;
          const sortParam = pickedSort ? `&sort=${pickedSort}` : '';
          const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(searchStr)}&limit=50&page=${randomPage}${sortParam}`);
          const data = await res.json();
          const libraryTitles = new Set(books.map((b) => b.title.toLowerCase()));
          let docs = (data.docs || []).filter((d) => d.title && !libraryTitles.has(d.title.toLowerCase()) && !seenMoodRecTitlesRef.current.has(d.title.toLowerCase()));
          if (docs.length < 4) {
            seenMoodRecTitlesRef.current.clear();
            docs = (data.docs || []).filter((d) => d.title && !libraryTitles.has(d.title.toLowerCase()));
          }
          for (let i = docs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [docs[i], docs[j]] = [docs[j], docs[i]];
          }
          const picks = docs.slice(0, 4).map((d, i) => {
            seenMoodRecTitlesRef.current.add(d.title.toLowerCase());
            return {
              id: `mrec-${Date.now()}-${i}`,
              title: d.title,
              author: d.author_name?.[0] || 'Unknown Author',
              year: d.first_publish_year || '',
              coverUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '',
              genre: overrideMode === 'book' ? 'Read-Alike' : (MOOD_OPTIONS.find((m) => m.id === recMood)?.label || 'Pick'),
              summary: 'Suggested from Open Library based on your reading vibe.',
              totalPages: d.number_of_pages_median || 320,
              accentColor: FALLBACK_COLORS[(books.length + i) % FALLBACK_COLORS.length],
              tags: [],
            };
          });
          setMoodRecs(picks);
          if (picks.length === 0) showToast('No new matches found — try again');
        } catch {
          showToast('Could not fetch recommendations');
        } finally {
          setIsFetchingMoodRecs(false);
        }
      };

      const addRecommendedBookToShelf = (rec) => {
        if (books.some((b) => b.title.toLowerCase() === rec.title.toLowerCase())) {
          showToast('Already on your shelf');
          return;
        }
        const newBook = {
          id: `book-${Date.now()}`,
          title: rec.title,
          author: rec.author,
          isbn: '',
          coverUrl: rec.coverUrl,
          genre: rec.genre,
          status: 'up-next',
          totalPages: rec.totalPages || 320,
          currentPage: 0,
          summary: rec.summary || '',
          tags: rec.tags || [],
          accentColor: rec.accentColor || '#9d174d',
          hasEpub: false,
          hasAudio: false,
        };
        setBooks((prev) => [newBook, ...prev]);
        logActivity(`Added "${newBook.title}" from Prompts`);
        showToast('Added to Up Next!');
      };

      const openReader = async (book) => {
        const nowTs = Date.now();
        setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, lastOpened: nowTs } : b)));
        setReaderBook({ ...book, lastOpened: nowTs });
        setReaderControlsVisible(true);
        setReaderLoading(true);
        setShowChapterDrawer(false);
        try {
          const stored = await getMediaBlob('epubs', book.id);
          if (!stored) {
            showToast('EPUB was cleared by your browser — please re-attach it');
            setReaderBook(null);
            return;
          }
          if (readerContainerRef.current) {
            const buf = stored instanceof ArrayBuffer ? stored.slice(0) : await stored.arrayBuffer();
            const eBook = window.ePub(buf);
            epubBookRef.current = eBook;
            readerContainerRef.current.innerHTML = '';
            const rendition = eBook.renderTo(readerContainerRef.current, {
              width: '100%',
              height: '100%',
              flow: 'scrolled-doc',
              manager: 'default',
              allowScriptedContent: true,
            });
            renditionRef.current = rendition;
            rendition.themes.default({
              body: {
                background: `${readerThemePalette.bg} !important`,
                color: `${readerThemePalette.text} !important`,
                'font-family':
                  readerFontFamily === 'dyslexia'
                    ? "'OpenDyslexic', 'Comic Sans MS', sans-serif !important"
                    : readerFontFamily === 'sans'
                    ? "'Quicksand', system-ui, sans-serif !important"
                    : 'Georgia, serif !important',
                'line-height': readerFontFamily === 'dyslexia' ? '1.85 !important' : '1.65 !important',
                padding: '18px 18px 48px 18px !important',
                margin: '0 auto !important',
                maxWidth: '100% !important',
                boxSizing: 'border-box !important',
                overflowWrap: 'break-word !important',
                cursor: 'pointer !important',
                WebkitTapHighlightColor: 'transparent !important',
              },
              'p, div, span, h1, h2, h3, h4, h5, h6, li, blockquote': {
                color: `${readerThemePalette.text} !important`,
                maxWidth: '100% !important',
              },
              'img, svg, table': { maxWidth: '100% !important', height: 'auto !important' },
              a: { color: '#f472b6 !important' },
            });
            rendition.themes.fontSize(`${readerFontSize}%`);
            eBook.loaded.navigation
              .then((nav) => {
                const flat = [];
                const walk = (items, depth = 0) => {
                  (items || []).forEach((it) => {
                    flat.push({ label: (it.label || 'Section').trim(), href: it.href, depth });
                    if (it.subitems?.length) walk(it.subitems, depth + 1);
                  });
                };
                walk(nav?.toc || []);
                setEpubToc(flat);
              })
              .catch(() => setEpubToc([]));

            const safeToggleControls = () => {
              const now = Date.now();
              if (now - lastTapToggleRef.current < 280) return;
              lastTapToggleRef.current = now;
              setReaderControlsVisible((v) => !v);
            };

            let touchStartY = 0;
            let touchStartX = 0;
            let touchMoved = false;
            let touchStartTime = 0;

            rendition.hooks.content.register((contents) => {
              const doc = contents.document;
              const win = contents.window;
              if (!doc || !win) return;

              const openHighlightFromSelection = () => {
                const selectedText = win.getSelection?.()?.toString?.()?.trim() || '';
                if (!selectedText) return false;
                setHighlightDraft({
                  bookId: book.id,
                  bookTitle: book.title,
                  quote: selectedText,
                  reflection: '',
                  date: new Date().toISOString().split('T')[0],
                });
                return true;
              };

              let longPressTimer = null;
              let selectionHandled = false;

              doc.addEventListener('touchstart', (ev) => {
                const t = ev.touches?.[0];
                if (!t) return;
                touchStartX = t.clientX;
                touchStartY = t.clientY;
                touchStartTime = Date.now();
                touchMoved = false;
                selectionHandled = false;

                if (longPressTimer) clearTimeout(longPressTimer);
                longPressTimer = setTimeout(() => {
                  if (!touchMoved && openHighlightFromSelection()) {
                    selectionHandled = true;
                  }
                }, 550);
              }, { passive: true });

              doc.addEventListener('touchmove', (ev) => {
                const t = ev.touches?.[0];
                if (!t) return;
                if (Math.abs(t.clientX - touchStartX) > 12 || Math.abs(t.clientY - touchStartY) > 12) {
                  touchMoved = true;
                  if (longPressTimer) clearTimeout(longPressTimer);
                }
              }, { passive: true });

              doc.addEventListener('touchend', (ev) => {
                if (longPressTimer) clearTimeout(longPressTimer);
                const elapsed = Date.now() - touchStartTime;
                setTimeout(() => {
                  if (!selectionHandled && openHighlightFromSelection()) {
                    selectionHandled = true;
                    return;
                  }
                  if (!touchMoved && !selectionHandled && elapsed < 350 && ev.target?.tagName?.toLowerCase() !== 'a') {
                    safeToggleControls();
                  }
                }, 80);
              }, { passive: true });

              doc.addEventListener('mouseup', () => {
                setTimeout(() => {
                  openHighlightFromSelection();
                }, 40);
              });

              doc.addEventListener('click', (ev) => {
                if (win.getSelection?.()?.toString?.()?.trim()) return;
                if (ev.target?.tagName?.toLowerCase() !== 'a') safeToggleControls();
              });
            });

            const savedCfi = epubPositionsMap[book.id] || localStorage.getItem(`epub_cfi_${book.id}`);
            await rendition.display(savedCfi || undefined);
            eBook.ready
              .then(() => eBook.locations.generate(1200))
              .then(() => setEpubProgress((p) => ({ ...p, totalPages: eBook.locations.total || 0 })))
              .catch(() => {});
            rendition.on('relocated', (loc) => {
              if (loc?.start?.cfi) {
                localStorage.setItem(`epub_cfi_${book.id}`, loc.start.cfi);
                setEpubPositionsMap((prev) => ({ ...prev, [book.id]: loc.start.cfi }));
              }
              const displayed = loc?.start?.displayed;
              const chapterLeft =
                displayed && typeof displayed.total === 'number' && typeof displayed.page === 'number'
                  ? Math.max(0, displayed.total - displayed.page)
                  : null;
              let pct = 0;
              let page = displayed?.page || 1;
              if (eBook.locations?.total > 0 && loc?.start?.cfi) {
                const rawPct = eBook.locations.percentageFromCfi(loc.start.cfi);
                if (typeof rawPct === 'number' && !Number.isNaN(rawPct)) {
                  pct = Math.round(rawPct * 100);
                  page = Math.max(1, Math.round(rawPct * eBook.locations.total));
                }
              }
              setEpubProgress({ page, totalPages: eBook.locations?.total || 0, chapterLeft, percent: Math.min(100, Math.max(0, pct)) });
            });
          }
        } catch {
          showToast('Could not open EPUB');
        } finally {
          setReaderLoading(false);
        }

        try {
          const audioStored = await getMediaBlob('audiobooks', book.id);
          if (audioStored) {
            if (audioUrl) URL.revokeObjectURL(audioUrl);
            const blob = audioStored instanceof ArrayBuffer ? new Blob([audioStored]) : audioStored;
            setAudioUrl(URL.createObjectURL(blob));
            setAudioCurrentTime(audioProgressMap[book.id] || 0);
          } else {
            setAudioUrl('');
          }
        } catch {}
      };

      const openPdfReader = async (book) => {
        if (!window.pdfjsLib) {
          showToast('PDF viewer is still loading — try again in a moment');
          return;
        }
        const nowTs = Date.now();
        setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, lastOpened: nowTs } : b)));
        setPdfReaderBook({ ...book, lastOpened: nowTs });
        setPdfLoading(true);
        try {
          const stored = await getMediaBlob('pdfs', book.id);
          if (!stored) {
            showToast('PDF was cleared by your browser — please re-attach it');
            setPdfReaderBook(null);
            return;
          }
          const buf = stored instanceof ArrayBuffer ? stored.slice(0) : await stored.arrayBuffer();
          const doc = await window.pdfjsLib.getDocument({ data: buf }).promise;
          const savedPage = Math.max(1, Math.min(doc.numPages, Number(pdfPositionsMap[book.id] || book.currentPage || 1)));
          setPdfDocObj(doc);
          setPdfTotalPages(doc.numPages);
          setPdfPageNum(savedPage);
        } catch {
          showToast('Could not open PDF');
          setPdfReaderBook(null);
        } finally {
          setPdfLoading(false);
        }
      };

      const closePdfReader = () => {
        setPdfReaderBook(null);
        setPdfDocObj(null);
      };
  {activeTab === 'cart' && (
  <div className="px-4 space-y-5" style={{ paddingTop: 'calc(1.5rem + env(safe-area-inset-top, 0px))' }}>
    <header className="flex items-start justify-between gap-2">
      <div>
        <h1 className="font-serif text-3xl font-bold text-white">TBR Cart</h1>
        <p className="text-sm theme-text-muted mt-0.5">{tbrCartBooks.length} books queued across 3 tiers</p>
      </div>
      <div className="inline-flex rounded-full bg-white/10 p-1 border border-white/15">
        <button
          type="button"
          onClick={() => setCartFinish('theme')}
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
            cartFinish === 'theme' ? 'pill-active text-white' : 'theme-text-muted'
          }`}
        >
          Theme
        </button>
        <button
          type="button"
          onClick={() => setCartFinish('green')}
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition inline-flex items-center gap-1 ${
            cartFinish === 'green' ? 'bg-[#1f4d3b] text-white' : 'theme-text-muted'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#2f6f55]" />
          <span>Forest</span>
        </button>
        <button
          type="button"
          onClick={() => setCartFinish('white')}
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition inline-flex items-center gap-1 ${
            cartFinish === 'white' ? 'bg-zinc-100 text-zinc-900' : 'theme-text-muted'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-white border border-zinc-400" />
          <span>White</span>
        </button>
      </div>
    </header>

    <div className="pt-3 pb-2">
      {/* Curved tubular top handle */}
      <div className="mx-6 h-3 rounded-t-2xl border-t-4 border-x-4" style={{ borderColor: cartPalette.rail }} />

      <div
        className="relative rounded-3xl px-3.5 py-5 space-y-6 border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: cartPalette.frameBg,
          borderColor: cartPalette.frameBorder,
        }}
      >
        {/* Twin upright side posts */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 left-2 w-1.5 rounded-full opacity-80"
          style={{ backgroundColor: cartPalette.rail }}
        />
        <div
          className="pointer-events-none absolute top-0 bottom-0 right-2 w-1.5 rounded-full opacity-80"
          style={{ backgroundColor: cartPalette.rail }}
        />

        {[
          { label: 'Top Tier', books: cartTiers[0] },
          { label: 'Middle Tier', books: cartTiers[1] },
          { label: 'Bottom Tier', books: cartTiers[2] },
        ].map((tier) => (
          <div key={tier.label} className="relative z-10 space-y-2">
            <div className="flex items-center justify-between px-1">
              <span
                className="text-[10px] font-bold uppercase tracking-wider"
                style={{ color: cartPalette.label }}
              >
                {tier.label}
              </span>
              <span
                className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-black/20"
                style={{ color: cartPalette.count }}
              >
                {tier.books.length}
              </span>
            </div>

            <div
              className="rounded-2xl px-3 pt-3 pb-2 border-b-4 shadow-inner min-h-[126px]"
              style={{
                backgroundColor: cartPalette.trayBg,
                borderColor: cartPalette.trayLip,
              }}
            >
              {tier.books.length === 0 ? (
                <div
                  className="h-[96px] flex items-center justify-center text-xs italic opacity-75"
                  style={{ color: cartPalette.empty }}
                >
                  Empty tray
                </div>
              ) : (
                <div className="flex items-end gap-2.5 overflow-x-auto pb-1">
                  {tier.books.map((bk) => (
                    <div key={bk.id} className="flex-shrink-0 w-[76px] flex flex-col items-center gap-1 group">
                      <div className="relative">
                        <BookCover
                          book={bk}
                          isShelf
                          className="w-[72px] h-[106px]"
                          onClick={() => {
                            setSelectedBook(bk);
                            setShowCoverPicker(false);
                            setIsBookTimerRunning(false);
                            setBookTimerSeconds(0);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => removeBookFromCart(bk.id)}
                          aria-label={`Remove ${bk.title} from TBR Cart`}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black/80 text-white text-[10px] font-bold flex items-center justify-center cursor-pointer hover:bg-rose-600"
                        >
                          ×
                        </button>
                      </div>
                      <span
                        className="text-[10px] font-semibold truncate w-full text-center"
                        style={{ color: cartPalette.title }}
                      >
                        {bk.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Caster wheels */}
      <div className="flex items-center justify-between px-8 -mt-0.5">
        {[0, 1].map((wheel) => (
          <div key={wheel} className="flex flex-col items-center">
            <div className="w-3 h-1.5 rounded-b" style={{ backgroundColor: cartPalette.rail }} />
            <div className="w-4 h-4 rounded-full border-2 bg-zinc-900" style={{ borderColor: cartPalette.rail }} />
          </div>
        ))}
      </div>
    </div>

    {tbrCartBooks.length === 0 && (
      <div className="text-center space-y-2 py-2">
        <p className="text-xs theme-text-muted">Your TBR Cart is empty.</p>
        <button
          type="button"
          onClick={() => setActiveTab('library')}
          className="px-4 py-2 rounded-full pill-active text-white text-xs font-bold cursor-pointer"
        >
          Browse Library to Move Books
        </button>
      </div>
    )}
  </div>
)}

      useEffect(() => {
        if (!pdfDocObj || !pdfCanvasRef.current || !pdfReaderBook) return;
        let renderTask = null;
        let cancelled = false;
        (async () => {
          try {
            const page = await pdfDocObj.getPage(pdfPageNum);
            if (cancelled) return;
            const viewport = page.getViewport({ scale: pdfZoom });
            const canvas = pdfCanvasRef.current;
            const ctx = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            renderTask = page.render({ canvasContext: ctx, viewport });
            await renderTask.promise;
            setPdfPositionsMap((prev) => ({ ...prev, [pdfReaderBook.id]: pdfPageNum }));
            handleUpdateBookProgress(pdfReaderBook.id, pdfPageNum);
          } catch (e) {
            if (e?.name !== 'RenderingCancelledException') console.error(e);
          }
        })();
        return () => {
          cancelled = true;
          if (renderTask && renderTask.cancel) renderTask.cancel();
        };
      }, [pdfDocObj, pdfPageNum, pdfZoom, pdfReaderBook?.id]);

      const openStandaloneAudiobook = async (book) => {
        try {
          const audioStored = await getMediaBlob('audiobooks', book.id);
          if (!audioStored) {
            showToast('No audiobook attached — please attach one first');
            return;
          }
          if (audioUrl) URL.revokeObjectURL(audioUrl);
          const blob = audioStored instanceof ArrayBuffer ? new Blob([audioStored]) : audioStored;
          setAudioUrl(URL.createObjectURL(blob));
          setStandaloneAudioBook(book);
          setAudioCurrentTime(audioProgressMap[book.id] || 0);
          setShowChapterDrawer(false);
          setSelectedBook(null);
          setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, lastOpened: Date.now() } : b)));
        } catch {
          showToast('Could not open audiobook');
        }
      };

      const closeStandaloneAudiobook = () => {
        stopVoiceChapterScan();
        if (audioElRef.current) audioElRef.current.pause();
        setAudioPlaying(false);
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl('');
        setStandaloneAudioBook(null);
        setShowChapterDrawer(false);
      };

      const jumpFromEpubToAudio = () => {
        if (!readerBook || !audioUrl) return;
        const bk = readerBook;
        stopVoiceChapterScan();
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        setIsSpeaking(false);
        setShowEpubTocDrawer(false);
        setReaderAudioActive(false);
        setReaderBook(null);
        renditionRef.current = null;
        epubBookRef.current = null;
        setStandaloneAudioBook(bk);
        setAudioCurrentTime(audioProgressMap[bk.id] || 0);
        setShowChapterDrawer(false);
      };

      const jumpFromAudioToReader = () => {
        if (!standaloneAudioBook) return;
        const bk = standaloneAudioBook;
        stopVoiceChapterScan();
        if (audioElRef.current) audioElRef.current.pause();
        setAudioPlaying(false);
        setStandaloneAudioBook(null);
        setShowChapterDrawer(false);
        if (bk.hasEpub) {
          openReader(bk);
        } else if (bk.hasPdf) {
          openPdfReader(bk);
        }
      };

      const closeReader = () => {
        stopVoiceChapterScan();
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        setIsSpeaking(false);
        if (audioElRef.current) audioElRef.current.pause();
        setAudioPlaying(false);
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl('');
        setReaderBook(null);
        setShowEpubTocDrawer(false);
        setEpubToc([]);
        setReaderAudioActive(false);
        setHighlightDraft(null);
        renditionRef.current = null;
        epubBookRef.current = null;
      };

      const handleConfirmHighlightJournal = (e) => {
        e.preventDefault();
        if (!highlightDraft) return;
        const entry = {
          id: `j-${Date.now()}`,
          type: 'book',
          bookId: highlightDraft.bookId,
          bookTitle: highlightDraft.bookTitle,
          date: highlightDraft.date || new Date().toISOString().split('T')[0],
          quote: (highlightDraft.quote || '').trim(),
          reflection: (highlightDraft.reflection || '').trim() || `Highlighted in ${highlightDraft.bookTitle}.`,
        };
        setJournalEntries((prev) => [entry, ...prev]);
        logActivity(`Highlighted quote in "${highlightDraft.bookTitle}"`);
        setHighlightDraft(null);
        showToast('Highlight saved to Journal!');
      };

      const toggleReadAloud = () => {
        if (!window.speechSynthesis) { showToast('Read Aloud not supported here'); return; }
        if (isSpeaking) { window.speechSynthesis.cancel(); setIsSpeaking(false); return; }
        try {
          const text = renditionRef.current?.getContents()?.[0]?.document?.body?.innerText || readerBook?.summary || readerBook?.title || '';
          if (!text.trim()) { showToast('No readable text on this page'); return; }
          const utter = new SpeechSynthesisUtterance(text.slice(0, 4000));
          const voices = window.speechSynthesis.getVoices() || [];
          const preferred = voices.find((v) => /premium|enhanced|natural|siri/i.test(v.name) && /^en/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
          if (preferred) utter.voice = preferred;
          utter.onend = () => setIsSpeaking(false);
          utter.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(utter);
          setIsSpeaking(true);
        } catch {
          setIsSpeaking(false);
        }
      };

      const toggleAudioPlayback = () => {
        if (!audioElRef.current) return;
        if (audioElRef.current.paused) {
          audioElRef.current.play().catch(() => {});
          setAudioPlaying(true);
        } else {
          audioElRef.current.pause();
          setAudioPlaying(false);
        }
      };

      const cycleAudioSpeed = () => {
        const speeds = [1, 1.25, 1.5, 2];
        const next = speeds[(speeds.indexOf(audioSpeed) + 1) % speeds.length];
        setAudioSpeed(next);
        if (audioElRef.current) audioElRef.current.playbackRate = next;
      };

      const stopVoiceChapterScan = () => {
        if (speechRecRef.current) {
          try { speechRecRef.current.onend = null; speechRecRef.current.stop(); } catch {}
          speechRecRef.current = null;
        }
        setIsVoiceScanning(false);
      };

      const handleReaderSurfaceTap = () => {
        const now = Date.now();
        if (now - lastTapToggleRef.current < 280) return;
        lastTapToggleRef.current = now;
        setReaderControlsVisible((v) => !v);
      };

      const isGreenCart = cartFinish === 'green';

      return (
        <div className="min-h-screen pb-28 max-w-lg mx-auto relative">

          <input ref={fileInputRef} type="file" accept=".epub,.pdf,application/epub+zip,application/pdf,*/*" onChange={handleImportEpub} className="hidden" />
          <input ref={altCoverInputRef} type="file" accept="image/*" onChange={handleUploadAlternateCover} className="hidden" />
          <input ref={jsonImportInputRef} type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          <input ref={audioFileInputRef} type="file" accept="audio/*,.mp3,.m4a,.m4b,.mpeg,.mpg,.wav,.ogg" onChange={handleAttachAudiobook} className="hidden" />
          <input ref={standaloneAudioImportRef} type="file" accept="audio/*,.mp3,.m4a,.m4b,.mpeg,.mpg,.wav,.ogg" onChange={handleImportStandaloneAudiobook} className="hidden" />

          {activeTab === 'library' && (
            <div className="px-4 space-y-5" style={{ paddingTop: 'calc(1.5rem + env(safe-area-inset-top, 0px))' }}>
              <header className="flex items-start justify-between">
                <div>
                  <h1 className="font-serif text-3xl font-bold text-white">akwụkwọ</h1>
                  <p className="text-sm theme-text-muted mt-0.5">{books.length} books on your shelf</p>
                </div>
                <ReaderAvatarMascot />
              </header>

              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 rounded-full pill-active text-white text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5">
                  <Icon name="Upload" size={14} /><span>Upload Book</span>
                </button>
                <button type="button" onClick={() => standaloneAudioImportRef.current?.click()} className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 border theme-accent-border">
                  <Icon name="Headphones" size={14} /><span>Import Audio</span>
                </button>
                {[
                  { id: 'all', label: 'All' },
                  { id: 'reading', label: 'Reading' },
                  { id: 'up-next', label: 'Up Next' },
                  { id: 'finished', label: 'Finished' },
                  { id: 'dnf', label: 'DNF' },
                  { id: 'cart', label: `Cart (${tbrCartBooks.length})` },
                ].map((f) => (
                  <button key={f.id} type="button" onClick={() => setStatusFilter(f.id)} className={`px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer transition whitespace-nowrap ${statusFilter === f.id ? 'pill-active text-white' : 'bg-white/10 theme-text-muted hover:bg-white/15'}`}>
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {availableTags.map((tag) => (
                  <button key={tag} type="button" onClick={() => setActiveTagFilter(activeTagFilter === tag ? '' : tag)} className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition ${activeTagFilter === tag ? 'pill-active border-transparent text-white' : 'bg-white/5 theme-accent-border text-white/90 hover:bg-white/10'}`}>
                    {tag}
                  </button>
                ))}
                {!showAddTagInput ? (
                  <button type="button" onClick={() => setShowAddTagInput(true)} className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border border-dashed theme-accent-border theme-text-muted hover:text-white cursor-pointer">+ Tag</button>
                ) : (
                  <div className="inline-flex items-center gap-1 flex-shrink-0">
                    <input type="text" autoFocus value={newTagInput} onChange={(e) => setNewTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddTag()} placeholder="New tag..." className="w-24 px-2.5 py-1 rounded-full theme-surface border text-xs focus:outline-none" />
                    <button type="button" onClick={handleAddTag} className="px-2.5 py-1 rounded-full pill-active text-white text-xs font-bold cursor-pointer">Add</button>
                  </div>
                )}
              </div>

              <div className="space-y-8 pt-2">
                {shelfRows.map((row, idx) => (
                  <div key={idx}>
                    <div className="flex items-end justify-around gap-3 px-2 min-h-[145px]">
                      {row.map((item) => (
                        <div key={item.book.id} className="flex flex-col items-center gap-1">
                          <div className="relative">
                            <BookCover
                              book={item.book}
                              isShelf
                              className="w-[92px] h-[138px]"
                              onClick={() => { setSelectedBook(item.book); setShowCoverPicker(false); setIsBookTimerRunning(false); setBookTimerSeconds(0); }}
                            />
                            {tbrCartSet.has(item.book.id) && (
                              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-full bg-emerald-900/90 border border-emerald-300/40 text-[9px] font-bold text-emerald-100 pointer-events-none">
                                Cart
                              </span>
                            )}
                            {(item.book.altCovers || []).length > 1 && (
                              <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-black/75 text-[9px] font-bold text-white pointer-events-none">
                                {item.book.altCovers.length} covers
                              </span>
                            )}
                            {(item.book.seriesName || item.book.seriesNumber) && (
                              <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-black/75 text-[9px] font-bold text-white pointer-events-none">
                                {item.book.seriesNumber ? `#${item.book.seriesNumber}` : item.book.seriesName}
                              </span>
                            )}
                          </div>
                          {item.book.rating > 0 && (
                            <span className="text-[10px] text-amber-300 leading-none">{'★'.repeat(item.book.rating)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="wooden-shelf mt-0" />
                  </div>
                ))}
                {filteredBooks.length === 0 && (
                  <p className="text-center text-xs theme-text-muted pt-1">
                    {statusFilter === 'cart'
                      ? 'No books in your TBR Cart yet — open any book to move it there.'
                      : 'Your shelf is empty — tap + to add a book or upload an EPUB/PDF.'}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'cart' && (
            <div className="px-4 space-y-5" style={{ paddingTop: 'calc(1.5rem + env(safe-area-inset-top, 0px))' }}>
              <header className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="font-serif text-3xl font-bold text-white">TBR Cart</h1>
                  <p className="text-sm theme-text-muted mt-0.5">{tbrCartBooks.length} books queued across 3 tiers</p>
                </div>
                <div className="inline-flex rounded-full bg-white/10 p-1 border border-white/15">
                  <button
                    type="button"
                    onClick={() => setCartFinish('green')}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition inline-flex items-center gap-1.5 ${isGreenCart ? 'bg-[#1f4d3b] text-white' : 'theme-text-muted'}`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2f6f55]" />
                    <span>Forest</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCartFinish('white')}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition inline-flex items-center gap-1.5 ${!isGreenCart ? 'bg-zinc-100 text-zinc-900' : 'theme-text-muted'}`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-white border border-zinc-400" />
                    <span>White</span>
                  </button>
                </div>
              </header>

              <div
                className="relative rounded-3xl px-3.5 py-5 space-y-6 border shadow-2xl overflow-hidden"
                style={{
                  backgroundColor: isGreenCart ? '#132820' : '#eceef0',
                  borderColor: isGreenCart ? 'rgba(167, 243, 208, 0.2)' : 'rgba(24, 24, 27, 0.14)',
                }}
              >
                <div
                  className="pointer-events-none absolute top-0 bottom-0 left-2 w-1.5 rounded-full opacity-80"
                  style={{ backgroundColor: isGreenCart ? '#255a45' : '#cfd4da' }}
                />
                <div
                  className="pointer-events-none absolute top-0 bottom-0 right-2 w-1.5 rounded-full opacity-80"
                  style={{ backgroundColor: isGreenCart ? '#255a45' : '#cfd4da' }}
                />

                {[
                  { label: 'Top Tier', books: cartTiers[0] },
                  { label: 'Middle Tier', books: cartTiers[1] },
                  { label: 'Bottom Tier', books: cartTiers[2] },
                ].map((tier) => (
                  <div key={tier.label} className="relative z-10 space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: isGreenCart ? '#a7f3d0' : '#3f3f46' }}
                      >
                        {tier.label}
                      </span>
                      <span
                        className="text-[10px] font-mono"
                        style={{ color: isGreenCart ? 'rgba(236, 253, 245, 0.7)' : '#71717a' }}
                      >
                        {tier.books.length}
                      </span>
                    </div>

                    <div
                      className="rounded-2xl px-3 pt-3 pb-2 border-b-4 shadow-inner min-h-[126px]"
                      style={{
                        backgroundColor: isGreenCart ? '#1f4d3b' : '#ffffff',
                        borderColor: isGreenCart ? '#143327' : '#d4d4d8',
                      }}
                    >
                      {tier.books.length === 0 ? (
                        <div
                          className="h-[96px] flex items-center justify-center text-xs italic"
                          style={{ color: isGreenCart ? 'rgba(236, 253, 245, 0.65)' : '#71717a' }}
                        >
                          Empty tray
                        </div>
                      ) : (
                        <div className="flex items-end gap-2.5 overflow-x-auto pb-1">
                          {tier.books.map((bk) => (
                            <div key={bk.id} className="flex-shrink-0 w-[76px] flex flex-col items-center gap-1 group">
                              <div className="relative">
                                <BookCover
                                  book={bk}
                                  isShelf
                                  className="w-[72px] h-[106px]"
                                  onClick={() => { setSelectedBook(bk); setShowCoverPicker(false); setIsBookTimerRunning(false); setBookTimerSeconds(0); }}
                                />
                                <button
                                  type="button"
                                  onClick={() => removeBookFromCart(bk.id)}
                                  aria-label={`Remove ${bk.title} from TBR Cart`}
                                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black/80 text-white text-[10px] font-bold flex items-center justify-center cursor-pointer hover:bg-rose-600"
                                >
                                  ×
                                </button>
                              </div>
                              <span
                                className="text-[10px] font-semibold truncate w-full text-center"
                                style={{ color: isGreenCart ? '#ecfdf5' : '#18181b' }}
                              >
                                {bk.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {tbrCartBooks.length === 0 && (
                <div className="text-center space-y-2 py-2">
                  <p className="text-xs theme-text-muted">Your TBR Cart is empty.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('library')}
                    className="px-4 py-2 rounded-full pill-active text-white text-xs font-bold cursor-pointer"
                  >
                    Browse Library to Move Books
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'prompts' && (
            <div className="px-4 space-y-5" style={{ paddingTop: 'calc(1.5rem + env(safe-area-inset-top, 0px))' }}>
              <header className="flex items-start justify-between">
                <div>
                  <h1 className="font-serif text-3xl font-bold text-white">Prompts</h1>
                  <p className="text-sm text-[#f9a8d4] mt-0.5">Diverse picks & moods</p>
                </div>
                <ReaderAvatarMascot />
              </header>

              <div className="theme-card rounded-3xl border p-5 space-y-4 shadow-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#f9a8d4]">Live Prompt</span>
                  <button type="button" onClick={generateRandomPrompt} disabled={isGeneratingPrompt} className="px-4 py-1.5 rounded-full pill-active text-white text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5">
                    <Icon name="Shuffle" size={14} /><span>{isGeneratingPrompt ? 'Picking...' : 'Shuffle Prompt'}</span>
                  </button>
                </div>
                {currentPrompt ? (
                  <div className="flex gap-3.5 items-start">
                    <BookCover book={currentPrompt} className="w-[74px] h-[112px]" />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <p className="text-[11px] text-[#f9a8d4] font-semibold">{currentPrompt.prompt}</p>
                      <div className="pt-1 flex flex-wrap gap-2">
                        <button type="button" onClick={() => addRecommendedBookToShelf(currentPrompt)} className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer">+ Add to Shelf</button>
                        <button type="button" disabled={currentPrompt.completed} onClick={() => { const updated = { ...currentPrompt, completed: true }; setCurrentPrompt(updated); setPromptHistory((prev) => prev.map((p) => (p.id === currentPrompt.id ? updated : p))); logActivity(`Completed prompt with "${currentPrompt.title}"`); showToast('Prompt completed!'); }} className="px-3.5 py-1.5 rounded-full bg-[#4f1e36] border border-[#f9a8d4]/25 text-white text-xs font-semibold cursor-pointer disabled:opacity-50">
                          {currentPrompt.completed ? 'Completed' : 'Mark Complete'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#f9a8d4]/80">Tap Shuffle Prompt for a diverse book suggestion.</p>
                )}
              </div>

              <div className="theme-card rounded-3xl border p-5 space-y-3 shadow-xl">
                <h2 className="font-serif text-lg font-bold text-white">Recommended for You</h2>
                <div className="flex flex-wrap gap-1.5">
                  {MOOD_OPTIONS.map((m) => (
                    <button key={m.id} type="button" onClick={() => setRecMood(m.id)} className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${recMood === m.id ? 'pill-active text-white' : 'bg-white/10 text-[#f9a8d4]'}`}>{m.label}</button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => fetchMoodRecommendations('mood')} disabled={isFetchingMoodRecs} className="px-4 py-1.5 rounded-full pill-active text-white text-xs font-bold whitespace-nowrap cursor-pointer">{isFetchingMoodRecs ? 'Finding...' : 'Pick by Mood'}</button>
                  {books.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <select value={recBaseBookId} onChange={(e) => setRecBaseBookId(e.target.value)} className="px-2.5 py-1.5 rounded-full bg-[#2a101d] border border-[#f9a8d4]/25 text-[11px] text-white max-w-[140px]">
                        <option value="">Choose a book...</option>
                        {books.map((b) => (<option key={b.id} value={b.id}>{b.title}</option>))}
                      </select>
                      <button type="button" onClick={() => fetchMoodRecommendations('book')} disabled={isFetchingMoodRecs || !recBaseBookId} className="px-3 py-1.5 rounded-full bg-white/15 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50">Similar</button>
                    </div>
                  )}
                </div>
                {moodRecs.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    {moodRecs.map((rec) => (
                      <div key={rec.id} className="bg-[#2a101d]/65 rounded-2xl p-2.5 flex flex-col gap-2">
                        <div className="flex gap-2">
                          <BookCover book={rec} className="w-[46px] h-[68px]" />
                          <div className="min-w-0 flex-1">
                            <p className="font-serif text-xs font-bold text-white line-clamp-2">{rec.title}</p>
                            <p className="text-[10px] text-[#f9a8d4] truncate">{rec.author}</p>
                          </div>
                        </div>
                        <button type="button" onClick={() => addRecommendedBookToShelf(rec)} className="w-full py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white cursor-pointer">+ Shelf</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white">Prompt History ({promptHistory.length})</h2>
                  {promptHistory.length > 0 && (
                    <button type="button" onClick={() => { setPromptHistory([]); showToast('Prompt history cleared'); }} className="px-3 py-1 rounded-full bg-white/10 hover:bg-rose-500/30 text-[11px] font-semibold text-[#f9a8d4] hover:text-white cursor-pointer">Clear History</button>
                  )}
                </div>
                {promptHistory.length === 0 ? (
                  <p className="text-xs text-[#f9a8d4]/75">No prompts yet.</p>
                ) : (
                  <div className="space-y-2">
                    {promptHistory.map((item) => (
                      <div key={item.id} className="theme-card rounded-2xl border p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{item.title}</p>
                          <p className="text-[10px] text-[#f9a8d4] truncate">{item.author} • {item.prompt}</p>
                        </div>
                        <button type="button" onClick={() => addRecommendedBookToShelf(item)} className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] text-white font-semibold cursor-pointer flex-shrink-0">+ Shelf</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'journal' && (
            <div className="px-4 space-y-5 pb-12" style={{ paddingTop: 'calc(1.5rem + env(safe-area-inset-top, 0px))' }}>
              <header className="flex items-start justify-between">
                <div>
                  <h1 className="font-serif text-3xl font-bold text-white">Journal</h1>
                  <p className="text-sm text-[#f9a8d4] mt-0.5">Goals, calendar & reflections</p>
                </div>
                <ReaderAvatarMascot />
              </header>

              <div className="theme-card rounded-3xl border p-5 space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-white">Daily Reading Goal</h2>
                  <span className="text-xs font-bold text-[#f9a8d4]">{Math.round(liveMinutesToday)} / {dailyGoalMinutes} min</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                  <div className="h-full rounded-full pill-active transition-all duration-300" style={{ width: `${goalProgressPct}%` }} />
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-lg font-bold text-white">{formatTimer(goalTimerSeconds)}</span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setIsGoalTimerRunning((r) => !r)} className="px-4 py-1.5 rounded-full pill-active text-white text-xs font-bold cursor-pointer">{isGoalTimerRunning ? 'Pause' : 'Start'}</button>
                    <button type="button" onClick={() => { if (goalTimerSeconds > 0) { logReadingSession(Math.max(1, Math.round(goalTimerSeconds / 60))); setGoalTimerSeconds(0); setIsGoalTimerRunning(false); } }} className="px-3.5 py-1.5 rounded-full bg-[#2a101d] border border-[#f9a8d4]/25 text-white text-xs font-semibold cursor-pointer">Log</button>
                  </div>
                </div>
              </div>

              <div className="theme-card rounded-3xl border p-5 space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => setCalendarMonth((m) => (m.month === 0 ? { year: m.year - 1, month: 11 } : { ...m, month: m.month - 1 }))} className="px-2.5 py-1 rounded-full bg-white/10 text-xs text-white cursor-pointer">←</button>
                  <h2 className="font-serif text-base font-bold text-white">{new Date(calendarMonth.year, calendarMonth.month).toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
                  <button type="button" onClick={() => setCalendarMonth((m) => (m.month === 11 ? { year: m.year + 1, month: 0 } : { ...m, month: m.month + 1 }))} className="px-2.5 py-1 rounded-full bg-white/10 text-xs text-white cursor-pointer">→</button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-[#f9a8d4]/70 font-semibold">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (<span key={i}>{d}</span>))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {calendarCells.map((dateStr, idx) => {
                    if (!dateStr) return <div key={`empty-${idx}`} />;
                    const hasLog = readingLogs.some((l) => l.date === dateStr);
                    const hasNote = journalEntries.some((j) => j.date === dateStr);
                    const isSelected = selectedCalendarDate === dateStr;
                    return (
                      <button key={dateStr} type="button" onClick={() => { setSelectedCalendarDate(dateStr); setJournalForm((f) => ({ ...f, date: dateStr })); }} className={`h-8 rounded-xl text-xs font-semibold flex items-center justify-center cursor-pointer transition ${isSelected ? 'pill-active text-white' : hasLog || hasNote ? 'bg-[#ec4899]/25 text-white' : 'bg-white/5 text-[#fce7f3]/75 hover:bg-white/10'}`}>
                        {Number(dateStr.split('-')[2])}
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleAddJournalEntry} className="theme-card rounded-3xl border p-5 space-y-3 shadow-xl">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-white">New Entry</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsJournalFullscreen(true)}
                      className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#f9a8d4] hover:text-white cursor-pointer"
                      title="Expand editor"
                      aria-label="Expand journal editor"
                    >
                      <Icon name="Maximize2" size={14} />
                    </button>
                    <div className="inline-flex rounded-full bg-[#2a101d] p-1 border border-[#f9a8d4]/20">
                      <button type="button" onClick={() => setJournalMode('personal')} className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${journalMode === 'personal' ? 'pill-active text-white' : 'text-[#f9a8d4]'}`}>Journal</button>
                      <button type="button" onClick={() => setJournalMode('book')} className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${journalMode === 'book' ? 'pill-active text-white' : 'text-[#f9a8d4]'}`}>Book Note</button>
                    </div>
                  </div>
                </div>

                {journalMode === 'personal' ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" value={journalForm.title} onChange={(e) => setJournalForm((f) => ({ ...f, title: e.target.value }))} placeholder="Entry title (optional)..." className="px-3 py-2 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white focus:outline-none" />
                      <input type="date" value={journalForm.date} onChange={(e) => setJournalForm((f) => ({ ...f, date: e.target.value }))} className="px-3 py-2 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white focus:outline-none" />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['😊 Happy', '🌙 Reflective', '☕ Cozy', '💭 Pensive', '✨ Inspired'].map((m) => (
                        <button key={m} type="button" onClick={() => setJournalForm((f) => ({ ...f, mood: f.mood === m ? '' : m }))} className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition ${journalForm.mood === m ? 'pill-active border-transparent text-white' : 'bg-white/5 border-[#f9a8d4]/20 text-[#f9a8d4]'}`}>{m}</button>
                      ))}
                    </div>
                    <textarea
                      rows={5}
                      required
                      value={journalForm.reflection}
                      onChange={(e) => setJournalForm((f) => ({ ...f, reflection: e.target.value }))}
                      onFocus={() => setIsJournalFullscreen(true)}
                      placeholder="Dear journal, what's on your mind today?"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white leading-relaxed focus:outline-none cursor-text"
                    />
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <select value={journalForm.bookId} onChange={(e) => setJournalForm((f) => ({ ...f, bookId: e.target.value }))} className="px-3 py-2 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white focus:outline-none">
                        <option value="">General Note</option>
                        {books.map((b) => (<option key={b.id} value={b.id}>{b.title}</option>))}
                      </select>
                      <input type="date" value={journalForm.date} onChange={(e) => setJournalForm((f) => ({ ...f, date: e.target.value }))} className="px-3 py-2 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white focus:outline-none" />
                    </div>
                    <input type="text" value={journalForm.quote} onChange={(e) => setJournalForm((f) => ({ ...f, quote: e.target.value }))} placeholder="Highlighted quote (optional)..." className="w-full px-3.5 py-2 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white italic focus:outline-none" />
                    <textarea
                      rows={3}
                      required
                      value={journalForm.reflection}
                      onChange={(e) => setJournalForm((f) => ({ ...f, reflection: e.target.value }))}
                      onFocus={() => setIsJournalFullscreen(true)}
                      placeholder="Write your thoughts on this book..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white focus:outline-none cursor-text"
                    />
                  </>
                )}

                <button type="submit" className="w-full py-2.5 rounded-2xl pill-active text-white text-xs font-bold cursor-pointer">
                  {journalMode === 'personal' ? 'Save Journal Entry' : 'Save Book Note'}
                </button>
              </form>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-white">Entries ({filteredJournal.length})</h2>
                  <div className="flex items-center gap-1">
                    {[{ id: 'all', label: 'All' }, { id: 'personal', label: 'Journal' }, { id: 'book', label: 'Books' }].map((f) => (
                      <button key={f.id} type="button" onClick={() => setJournalFilter(f.id)} className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${journalFilter === f.id ? 'pill-active text-white' : 'bg-white/10 text-[#f9a8d4]'}`}>{f.label}</button>
                    ))}
                  </div>
                </div>
                {filteredJournal.length === 0 ? (
                  <p className="text-xs text-[#f9a8d4]/75 text-center py-4">Your saved entries will appear here.</p>
                ) : (
                  <div className="space-y-2.5">
                    {filteredJournal.map((entry) => {
                      const bk = entry.bookId ? books.find((b) => b.id === entry.bookId) : null;
                      const displayTitle = entry.type === 'personal'
                        ? (entry.title || 'Journal Entry')
                        : (bk ? bk.title : entry.bookTitle || 'General Note');
                      return (
                        <div key={entry.id} className="theme-card rounded-2xl border p-4 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-[#f9a8d4]">
                            <span className="font-bold truncate">{displayTitle}</span>
                            <span className="flex-shrink-0">{entry.mood ? `${entry.mood} • ` : ''}{entry.date}</span>
                          </div>
                          {entry.quote && <p className="text-xs italic text-[#f9a8d4]/90 border-l-2 border-[#f472b6]/60 pl-2.5">“{entry.quote}”</p>}
                          <p className="text-xs text-[#fce7f3] leading-relaxed whitespace-pre-wrap">{entry.reflection}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="theme-card rounded-3xl border p-5 space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-white">Library Backup</h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${cloudStatus === 'synced' ? 'bg-emerald-500/20 text-emerald-300' : cloudStatus === 'connecting' ? 'bg-amber-500/20 text-amber-200' : 'bg-white/10 text-[#f9a8d4]'}`}>
                    {cloudStatus === 'synced' ? 'Cloud Synced' : cloudStatus === 'connecting' ? 'Connecting...' : 'Local Only'}
                  </span>
                </div>
                {storageInfo.supported && (
                  <div className="bg-[#2a101d]/70 border border-[#f9a8d4]/15 rounded-2xl p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-white">
                        {storageInfo.persisted ? 'Device Storage Protected' : 'Storage Not Protected'}
                      </p>
                      <p className="text-[10px] text-[#f9a8d4]/80">
                        Using {storageInfo.usedMB} MB{storageInfo.quotaMB > 0 ? ` of ${storageInfo.quotaMB} MB` : ''}
                      </p>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={handleExportJson} className="py-2.5 rounded-2xl pill-active text-white text-xs font-bold cursor-pointer">Export JSON</button>
                  <button type="button" onClick={() => jsonImportInputRef.current?.click()} className="py-2.5 rounded-2xl bg-[#2a101d] border border-[#f9a8d4]/25 text-white text-xs font-semibold cursor-pointer">Import JSON</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'more' && (
            <div className="px-4 space-y-5 pb-12" style={{ paddingTop: 'calc(1.5rem + env(safe-area-inset-top, 0px))' }}>
              <header className="flex items-start justify-between">
                <div>
                  <h1 className="font-serif text-3xl font-bold text-white">More</h1>
                  <p className="text-sm text-[#f9a8d4] mt-0.5">Themes, backup & activity</p>
                </div>
                <ReaderAvatarMascot />
              </header>

              <div className="theme-card rounded-3xl border p-5 space-y-3 shadow-xl">
                <h2 className="font-serif text-lg font-bold text-white">Shelf Maintenance</h2>
                <p className="text-xs text-[#f9a8d4]/80">Fetch permanent Open Library covers for books with missing or expired blob covers.</p>
                <button
                  type="button"
                  onClick={handleFixMissingCovers}
                  disabled={isFixingCovers}
                  className="w-full py-2.5 rounded-2xl pill-active text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isFixingCovers ? 'Fixing Covers...' : 'Fix Missing Covers'}
                </button>
              </div>

              <div className="theme-card rounded-3xl border p-5 space-y-3 shadow-xl">
                <h2 className="font-serif text-lg font-bold text-white">Theme</h2>
                <div className="grid grid-cols-2 gap-2">
                  {APP_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      className={`px-3 py-2.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 cursor-pointer ${theme === t.id ? 'border-[#f472b6] bg-white/15 text-white' : 'border-white/10 bg-[#2a101d]/50 text-[#f9a8d4]'}`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.swatch }} />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="theme-card rounded-3xl border p-5 space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-white">Recent Activity ({activityHistory.length})</h2>
                  {activityHistory.length > 0 && (
                    <button type="button" onClick={() => { setActivityHistory([]); showToast('Activity cleared'); }} className="px-3 py-1 rounded-full bg-white/10 hover:bg-rose-500/30 text-[11px] font-semibold text-[#f9a8d4] hover:text-white cursor-pointer">Clear</button>
                  )}
                </div>
                {activityHistory.length === 0 ? (
                  <p className="text-xs text-[#f9a8d4]/75">No activity recorded yet.</p>
                ) : (
                  <div className="max-h-56 overflow-y-auto space-y-2">
                    {activityHistory.map((act) => (
                      <div key={act.id} className="text-xs bg-[#2a101d]/65 rounded-xl px-3 py-2 text-[#fce7f3]">{act.message}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedBook && (
            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => { setIsBookTimerRunning(false); setSelectedBook(null); }}>
              <div onClick={(e) => e.stopPropagation()} className="theme-modal rounded-3xl border max-w-md w-full max-h-[88vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-white leading-tight">{selectedBook.title}</h2>
                    <p className="text-xs text-[#f9a8d4]">{selectedBook.author}</p>
                  </div>
                  <button type="button" onClick={() => { setIsBookTimerRunning(false); setSelectedBook(null); }} className="p-1.5 rounded-full bg-white/10 text-[#f9a8d4] cursor-pointer"><Icon name="X" size={16} /></button>
                </div>

                {selectedBook.summary && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#f9a8d4]">Summary</label>
                    <p className="text-xs text-[#fce7f3]/90 leading-relaxed whitespace-pre-wrap">{selectedBook.summary}</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {tbrCartSet.has(selectedBook.id) ? (
                    <button
                      type="button"
                      onClick={() => removeBookFromCart(selectedBook.id)}
                      className="flex-1 py-2 rounded-2xl bg-emerald-500/20 hover:bg-rose-500/25 border border-emerald-300/35 text-emerald-200 hover:text-white text-xs font-bold cursor-pointer transition"
                    >
                      In TBR Cart • Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => moveBookToCart(selectedBook)}
                      className="flex-1 py-2 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold cursor-pointer transition"
                    >
                      Move to TBR Cart
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => { setIsBookTimerRunning(false); setSelectedBook(null); setActiveTab('cart'); }}
                    className="px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-[#f9a8d4] hover:text-white text-xs font-semibold cursor-pointer"
                  >
                    Open Cart ({tbrCartBooks.length})
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select value={selectedBook.status || 'up-next'} onChange={(e) => handleUpdateBookField(selectedBook.id, { status: e.target.value })} className="px-3 py-1.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white">
                    <option value="up-next">Up Next</option>
                    <option value="reading">Reading</option>
                    <option value="finished">Finished</option>
                    <option value="dnf">DNF</option>
                  </select>
                  <div className="flex items-center justify-center gap-1 bg-[#2a101d]/75 border border-[#f9a8d4]/20 rounded-xl px-2 py-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleUpdateBookField(selectedBook.id, { rating: selectedBook.rating === star ? 0 : star })}
                        className={`text-base leading-none cursor-pointer transition ${(selectedBook.rating || 0) >= star ? 'text-amber-300' : 'text-white/25 hover:text-amber-200/70'}`}
                        aria-label={`Rate ${star} stars`}
                      >★</button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input type="text" value={selectedBook.seriesName || ''} onChange={(e) => handleUpdateBookField(selectedBook.id, { seriesName: e.target.value })} placeholder="Series name..." className="col-span-2 px-3 py-1.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/20 text-xs text-white" />
                  <input type="text" value={selectedBook.seriesNumber || ''} onChange={(e) => handleUpdateBookField(selectedBook.id, { seriesNumber: e.target.value })} placeholder="#1" className="px-3 py-1.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/20 text-xs text-white text-center" />
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setShowCoverPicker((v) => !v)} className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold cursor-pointer">
                      {showCoverPicker ? 'Hide Covers' : 'Change Cover'}
                    </button>
                    {(selectedBook.altCovers || []).length > 1 && (
                      <button type="button" onClick={() => handleCycleBookCover(selectedBook)} className="px-3 py-1.5 rounded-full pill-active text-white text-[11px] font-bold cursor-pointer">
                        Switch Cover ({selectedBook.altCovers.length})
                      </button>
                    )}
                  </div>
                  {showCoverPicker && (
                    <div className="bg-[#2a101d]/80 border border-[#f9a8d4]/20 rounded-2xl p-3">
                      <button
                        type="button"
                        disabled={isUploadingAltCover}
                        onClick={() => { altCoverTargetBookIdRef.current = selectedBook.id; altCoverInputRef.current?.click(); }}
                        className="w-full py-2.5 rounded-xl pill-active text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                      >
                        {isUploadingAltCover ? 'Uploading Cover...' : 'Upload Alternative Cover'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#f9a8d4]">Personal Review</label>
                  <textarea rows={2} value={selectedBook.review || ''} onChange={(e) => handleUpdateBookField(selectedBook.id, { review: e.target.value })} placeholder="Write your thoughts or mini-review..." className="w-full px-3 py-2 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/20 text-xs text-white focus:outline-none" />
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedBook.hasEpub && (
                    <button type="button" onClick={() => { const b = selectedBook; setSelectedBook(null); openReader(b); }} className="flex-1 py-2.5 rounded-2xl pill-active text-white text-xs font-bold cursor-pointer">Read EPUB</button>
                  )}
                  {selectedBook.hasPdf && (
                    <button type="button" onClick={() => { const b = selectedBook; setSelectedBook(null); openPdfReader(b); }} className="flex-1 py-2.5 rounded-2xl pill-active text-white text-xs font-bold cursor-pointer">Read PDF</button>
                  )}
                  {selectedBook.hasAudio && (
                    <button type="button" onClick={() => openStandaloneAudiobook(selectedBook)} className="flex-1 py-2.5 rounded-2xl pill-active text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5">
                      <Icon name="Headphones" size={14} /><span>Listen</span>
                    </button>
                  )}
                  <button type="button" onClick={() => { epubAttachBookIdRef.current = selectedBook.id; fileInputRef.current?.click(); }} className="flex-1 py-2.5 rounded-2xl bg-white/15 text-white text-xs font-semibold cursor-pointer">{selectedBook.hasEpub || selectedBook.hasPdf ? 'Replace Book File' : 'Attach EPUB / PDF'}</button>
                  <button type="button" onClick={() => { audioTargetBookIdRef.current = selectedBook.id; audioFileInputRef.current?.click(); }} className="w-full py-2.5 rounded-2xl bg-white/15 text-white text-xs font-semibold cursor-pointer">{selectedBook.hasAudio ? 'Replace Audiobook' : 'Attach Audiobook'}</button>
                </div>

                <div className="bg-[#2a101d]/75 border border-[#f9a8d4]/20 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#f9a8d4]">Reading Timer</span>
                    <span className="font-mono text-sm font-bold text-white">{formatTimer(bookTimerSeconds)}</span>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setIsBookTimerRunning((r) => !r)} className="flex-1 py-1.5 rounded-xl pill-active text-white text-xs font-bold cursor-pointer">{isBookTimerRunning ? 'Pause' : 'Start'}</button>
                    <button type="button" onClick={() => { if (bookTimerSeconds > 0) { logReadingSession(Math.max(1, Math.round(bookTimerSeconds / 60))); setBookTimerSeconds(0); setIsBookTimerRunning(false); } }} className="px-3.5 py-1.5 rounded-xl bg-white/10 text-white text-xs font-semibold cursor-pointer">Log</button>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[#f9a8d4]">
                    <span>Progress</span>
                    <span>{selectedBook.currentPage || 0} / {selectedBook.totalPages || 300} pages</span>
                  </div>
                  <input type="range" min={0} max={selectedBook.totalPages || 300} value={selectedBook.currentPage || 0} onChange={(e) => handleUpdateBookProgress(selectedBook.id, e.target.value)} className="w-full accent-[#ec4899] cursor-pointer" />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {availableTags.map((tag) => {
                    const active = (selectedBook.tags || []).includes(tag);
                    return (
                      <button key={tag} type="button" onClick={() => handleToggleBookTag(selectedBook.id, tag)} className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${active ? 'bg-[#ec4899] border-[#fbcfe8] text-white' : 'bg-white/5 border-[#f9a8d4]/25 text-[#fce7f3]'}`}>{tag}</button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-white/10">
                  <button type="button" onClick={() => handleDeleteBook(selectedBook)} className="w-full py-2.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/30 text-rose-200 hover:text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition">
                    <Icon name="Trash2" size={14} /><span>Remove Book from Library</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {isAddModalOpen && (
            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsAddModalOpen(false)}>
              <div onClick={(e) => e.stopPropagation()} className="theme-modal rounded-3xl border max-w-md w-full max-h-[88vh] overflow-y-auto p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold text-white">Add Book</h2>
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="text-[#f9a8d4] cursor-pointer"><Icon name="X" size={20} /></button>
                </div>
                <form onSubmit={handleSearchOpenLibrary} className="space-y-2 pb-2 border-b border-white/10">
                  <div className="flex gap-2">
                    <input type="text" value={bookSearchQuery} onChange={(e) => setBookSearchQuery(e.target.value)} placeholder="Search title or author..." className="flex-1 px-3.5 py-2 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white" />
                    <button type="submit" disabled={isSearchingBooks} className="px-3.5 py-2 rounded-xl pill-active text-white text-xs font-bold cursor-pointer">{isSearchingBooks ? '...' : 'Search'}</button>
                  </div>
                  {bookSearchResults.length > 0 && (
                    <div className="max-h-40 overflow-y-auto space-y-1.5">
                      {bookSearchResults.map((res, i) => (
                        <button key={res.key || i} type="button" onClick={() => handlePickSearchResult(res)} className="w-full text-left flex items-center gap-2.5 p-2 rounded-xl bg-white/5 hover:bg-white/15 cursor-pointer">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-white truncate">{res.title}</p>
                            <p className="text-[10px] text-[#f9a8d4] truncate">{res.author}{res.year ? ` • ${res.year}` : ''}</p>
                          </div>
                          <span className="text-[10px] font-bold text-[#f9a8d4]">+ Add</span>
                        </button>
                      ))}
                    </div>
                  )}
                </form>
                <form onSubmit={handleSaveNewBook} className="space-y-3">
                  <input required type="text" value={bookForm.title} onChange={(e) => setBookForm((f) => ({ ...f, title: e.target.value }))} placeholder="Title *" className="w-full px-3.5 py-2.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white" />
                  <input type="text" value={bookForm.author} onChange={(e) => setBookForm((f) => ({ ...f, author: e.target.value }))} placeholder="Author" className="w-full px-3.5 py-2.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white" />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={bookForm.genre} onChange={(e) => setBookForm((f) => ({ ...f, genre: e.target.value }))} placeholder="Genre" className="px-3.5 py-2.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white" />
                    <select value={bookForm.status} onChange={(e) => setBookForm((f) => ({ ...f, status: e.target.value }))} className="px-3.5 py-2.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white">
                      <option value="up-next">Up Next</option>
                      <option value="reading">Reading</option>
                      <option value="finished">Finished</option>
                      <option value="dnf">DNF</option>
                    </select>
                  </div>
                  <textarea rows={3} value={bookForm.summary} onChange={(e) => setBookForm((f) => ({ ...f, summary: e.target.value }))} placeholder="Summary..." className="w-full px-3.5 py-2.5 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white" />
                  <button type="submit" className="w-full py-2.5 rounded-2xl pill-active text-white text-xs font-bold cursor-pointer">Save to Library</button>
                </form>
              </div>
            </div>
          )}

          {readerBook && (
            <div className="fixed inset-0 z-50 flex flex-col w-full h-[100dvh] overflow-hidden" style={{ backgroundColor: readerThemePalette.bg }}>
              {readerControlsVisible && (
                <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2 flex-shrink-0" style={{ backgroundColor: readerThemePalette.bar, paddingTop: 'calc(0.5rem + env(safe-area-inset-top, 0px))' }}>
                  <button type="button" onClick={closeReader} className="px-2 py-1.5 rounded-full hover:bg-white/10 text-[#f9a8d4] inline-flex items-center gap-1 text-xs font-bold cursor-pointer flex-shrink-0">
                    <Icon name="ChevronLeft" size={18} /><span>Close</span>
                  </button>
                  <span className="font-serif text-sm font-bold text-white truncate min-w-0">{readerBook.title}</span>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button type="button" onClick={() => setShowEpubTocDrawer((v) => !v)} className={`p-2 rounded-full cursor-pointer transition ${showEpubTocDrawer ? 'pill-active text-white' : 'bg-white/10 text-[#f9a8d4] hover:bg-white/20'}`} title="Table of Contents" aria-label="Table of Contents">
                      <Icon name="List" size={15} />
                    </button>
                    {audioUrl ? (
                      <button type="button" onClick={() => setReaderAudioActive((v) => !v)} className={`p-2 rounded-full cursor-pointer transition ${readerAudioActive ? 'pill-active text-white' : 'bg-white/10 text-[#f9a8d4] hover:bg-white/20'}`} title={readerAudioActive ? 'Hide Inline Player' : 'Show Inline Player'} aria-label="Toggle inline audiobook player">
                        <Icon name={readerAudioActive ? 'BookOpen' : 'Headphones'} size={15} />
                      </button>
                    ) : (
                      <button type="button" onClick={() => { audioTargetBookIdRef.current = readerBook.id; audioFileInputRef.current?.click(); }} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#f9a8d4] cursor-pointer transition" title="Attach Audiobook" aria-label="Attach Audiobook">
                        <Icon name="Headphones" size={15} />
                      </button>
                    )}
                    <button type="button" onClick={toggleReadAloud} className={`p-2 rounded-full cursor-pointer transition ${isSpeaking ? 'pill-active text-white' : 'bg-white/10 text-[#f9a8d4] hover:bg-white/20'}`} title="Read Aloud" aria-label="Read Aloud">
                      <Icon name={isSpeaking ? 'Square' : 'Volume2'} size={15} />
                    </button>
                  </div>
                </div>
              )}

              {showEpubTocDrawer && (
                <div className="fixed inset-0 z-[60] flex" onClick={() => setShowEpubTocDrawer(false)}>
                  <div className="w-72 max-w-[82vw] h-full border-r border-white/10 shadow-2xl flex flex-col" style={{ backgroundColor: readerThemePalette.bar, paddingTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))', paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }} onClick={(e) => e.stopPropagation()}>
                    <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#f9a8d4]">Contents ({epubToc.length})</span>
                      <button type="button" onClick={() => setShowEpubTocDrawer(false)} className="p-1.5 rounded-full bg-white/10 text-[#f9a8d4] hover:text-white cursor-pointer" aria-label="Close contents">
                        <Icon name="X" size={14} />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
                      {epubToc.length === 0 ? (
                        <p className="text-xs text-[#f9a8d4]/70 p-3">No chapters listed in this EPUB.</p>
                      ) : (
                        epubToc.map((it, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => { renditionRef.current?.display(it.href); setShowEpubTocDrawer(false); setReaderAudioActive(false); }}
                            className="w-full text-left py-2 px-3 rounded-xl hover:bg-white/10 text-xs text-[#fce7f3] truncate cursor-pointer transition"
                            style={{ paddingLeft: `${12 + it.depth * 12}px` }}
                          >
                            {it.label}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                  <div className="flex-1 bg-black/50 backdrop-blur-[2px]" />
                </div>
              )}

              {highlightDraft && (
                <div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setHighlightDraft(null)}>
                  <form onSubmit={handleConfirmHighlightJournal} onClick={(e) => e.stopPropagation()} className="theme-modal rounded-3xl border max-w-sm w-full p-5 space-y-3 shadow-2xl">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-lg font-bold text-white">Highlight & Journal</h3>
                      <button type="button" onClick={() => setHighlightDraft(null)} className="p-1.5 rounded-full bg-white/10 text-[#f9a8d4] cursor-pointer"><Icon name="X" size={15} /></button>
                    </div>
                    <textarea
                      rows={3}
                      value={highlightDraft.quote}
                      onChange={(e) => setHighlightDraft((d) => ({ ...d, quote: e.target.value }))}
                      placeholder="Long-press text in the book to highlight, or paste/type a quote here..."
                      className="w-full px-3 py-2 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white italic focus:outline-none"
                    />
                    <textarea
                      rows={3}
                      value={highlightDraft.reflection}
                      onChange={(e) => setHighlightDraft((d) => ({ ...d, reflection: e.target.value }))}
                      placeholder="Write your journal note or reflection..."
                      className="w-full px-3 py-2 rounded-xl bg-[#2a101d] border border-[#f9a8d4]/25 text-xs text-white focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setHighlightDraft(null)} className="flex-1 py-2.5 rounded-2xl bg-white/10 text-white text-xs font-semibold cursor-pointer">Cancel</button>
                      <button type="submit" className="flex-1 py-2.5 rounded-2xl pill-active text-white text-xs font-bold cursor-pointer">Save to Journal</button>
                    </div>
                  </form>
                </div>
              )}

              {audioUrl && (
                <audio
                  ref={audioElRef}
                  src={audioUrl}
                  onLoadedMetadata={(e) => {
                    const el = e.currentTarget;
                    setAudioDuration(el.duration || 0);
                    const saved = audioProgressMap[readerBook.id];
                    if (saved && saved > 0 && saved < (el.duration || Infinity)) { el.currentTime = saved; setAudioCurrentTime(saved); }
                  }}
                  onTimeUpdate={(e) => {
                    const t = e.currentTarget.currentTime || 0;
                    setAudioCurrentTime(t);
                    const now = Date.now();
                    if (now - lastAudioSaveRef.current > 2000) {
                      lastAudioSaveRef.current = now;
                      setAudioProgressMap((prev) => ({ ...prev, [readerBook.id]: t }));
                    }
                  }}
                  onPause={(e) => {
                    const t = e.currentTarget.currentTime || 0;
                    setAudioProgressMap((prev) => ({ ...prev, [readerBook.id]: t }));
                  }}
                  onEnded={() => setAudioPlaying(false)}
                />
              )}

              <div className="flex-1 min-h-0 w-full relative overflow-y-auto overflow-x-hidden" style={{ backgroundColor: readerThemePalette.bg, WebkitOverflowScrolling: 'touch' }} onClick={handleReaderSurfaceTap}>
                {readerLoading && <div className="absolute inset-0 flex items-center justify-center bg-[#2a101d]/80 text-white text-sm z-10">Opening book...</div>}
                <div ref={readerContainerRef} className="w-full h-full" />
              </div>

              {audioUrl && readerAudioActive && (
                <div className="px-3 py-2 border-t border-white/10 flex-shrink-0" style={{ backgroundColor: readerThemePalette.bar, paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleAudioPlayback}
                      className="w-8 h-8 rounded-full pill-active text-white flex items-center justify-center cursor-pointer flex-shrink-0"
                      aria-label={audioPlaying ? 'Pause' : 'Play'}
                    >
                      <Icon name={audioPlaying ? 'Pause' : 'Play'} size={14} />
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={audioDuration || 1}
                      value={audioCurrentTime}
                      onChange={(e) => { const t = Number(e.target.value); if (audioElRef.current) audioElRef.current.currentTime = t; setAudioCurrentTime(t); }}
                      className="flex-1 accent-[#ec4899] cursor-pointer min-w-0"
                    />
                    <span className="text-[10px] font-mono text-[#f9a8d4] whitespace-nowrap">{formatSeconds(audioCurrentTime)}</span>
                    <button
                      type="button"
                      onClick={cycleAudioSpeed}
                      className="px-2 py-1 rounded-full bg-white/10 text-[10px] font-bold text-white cursor-pointer flex-shrink-0"
                    >
                      {audioSpeed}x
                    </button>
                    <button
                      type="button"
                      onClick={jumpFromEpubToAudio}
                      className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-[#f9a8d4] hover:text-white cursor-pointer flex-shrink-0"
                      title="Open Full Audiobook Player"
                      aria-label="Open Full Audiobook Player"
                    >
                      <Icon name="Maximize2" size={13} />
                    </button>
                  </div>
                </div>
              )}

              {!readerControlsVisible && !readerAudioActive && (
                <div
                  className="fixed right-4 z-20 px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md pointer-events-none opacity-75"
                  style={{
                    bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
                    backgroundColor: readerThemePalette.bar,
                    color: readerThemePalette.text,
                  }}
                >
                  Page {epubProgress.page}{epubProgress.totalPages > 0 ? ` / ${epubProgress.totalPages}` : ''}
                  {epubProgress.chapterLeft !== null ? ` • ${epubProgress.chapterLeft} left in ch.` : ''} • {epubProgress.percent}%
                </div>
              )}

              {readerControlsVisible && (
                <div className="px-4 py-2 border-t border-white/10 space-y-1.5 flex-shrink-0" style={{ backgroundColor: readerThemePalette.bar, paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}>
                  <div className="flex items-center justify-between text-[10px] opacity-80" style={{ color: readerThemePalette.text }}>
                    <span>Page {epubProgress.page}{epubProgress.totalPages > 0 ? ` of ${epubProgress.totalPages}` : ''}</span>
                    <span>{epubProgress.chapterLeft !== null ? `${epubProgress.chapterLeft} ${epubProgress.chapterLeft === 1 ? 'page' : 'pages'} left in ch.` : `${epubProgress.percent}%`}</span>
                    <span>{epubProgress.percent}%</span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
                    <div className="h-full pill-active transition-all duration-300" style={{ width: `${epubProgress.percent}%` }} />
                  </div>
                  <div className="flex items-center justify-between pt-0.5">
                    <button type="button" onClick={() => renditionRef.current?.prev()} className="px-4 py-1.5 rounded-full bg-white/10 text-xs text-white font-semibold cursor-pointer">← Prev</button>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => { const next = Math.max(80, readerFontSize - 10); setReaderFontSize(next); renditionRef.current?.themes.fontSize(`${next}%`); }} className="px-2.5 py-1 rounded-full bg-white/10 text-xs text-white cursor-pointer">A-</button>
                      <button type="button" onClick={() => { const next = Math.min(160, readerFontSize + 10); setReaderFontSize(next); renditionRef.current?.themes.fontSize(`${next}%`); }} className="px-2.5 py-1 rounded-full bg-white/10 text-xs text-white cursor-pointer">A+</button>
                    </div>
                    <button type="button" onClick={() => renditionRef.current?.next()} className="px-4 py-1.5 rounded-full bg-white/10 text-xs text-white font-semibold cursor-pointer">Next →</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {standaloneAudioBook && !readerBook && audioUrl && (() => {
            const chapters = audioChaptersMap[standaloneAudioBook.id] || [];
            const activeChapterIdx = chapters.reduce((acc, ch, idx) => (audioCurrentTime >= ch.time ? idx : acc), -1);
            const remainingTime = Math.max(0, (audioDuration || 0) - audioCurrentTime);
            const skipSeconds = (delta) => {
              if (!audioElRef.current) return;
              const next = Math.max(0, Math.min(audioDuration || 0, audioCurrentTime + delta));
              audioElRef.current.currentTime = next;
              setAudioCurrentTime(next);
            };
            const jumpToChapter = (ch) => {
              if (audioElRef.current) {
                audioElRef.current.currentTime = ch.time;
                audioElRef.current.play().catch(() => {});
                setAudioPlaying(true);
              }
              setAudioCurrentTime(ch.time);
              setShowChapterDrawer(false);
            };
            return (
              <div className="fixed inset-0 z-50 flex flex-col w-full h-[100dvh] overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
                <audio
                  ref={audioElRef}
                  src={audioUrl}
                  onLoadedMetadata={(e) => {
                    const el = e.currentTarget;
                    setAudioDuration(el.duration || 0);
                    const saved = audioProgressMap[standaloneAudioBook.id];
                    if (saved && saved > 0 && saved < (el.duration || Infinity)) { el.currentTime = saved; setAudioCurrentTime(saved); }
                  }}
                  onTimeUpdate={(e) => {
                    const t = e.currentTarget.currentTime || 0;
                    setAudioCurrentTime(t);
                    const now = Date.now();
                    if (now - lastAudioSaveRef.current > 2000) {
                      lastAudioSaveRef.current = now;
                      setAudioProgressMap((prev) => ({ ...prev, [standaloneAudioBook.id]: t }));
                    }
                  }}
                  onPause={(e) => {
                    const t = e.currentTarget.currentTime || 0;
                    setAudioProgressMap((prev) => ({ ...prev, [standaloneAudioBook.id]: t }));
                  }}
                  onEnded={() => setAudioPlaying(false)}
                />

                <div className="relative px-4 py-3 flex items-center justify-between border-b border-white/10 flex-shrink-0" style={{ backgroundColor: 'var(--bg-modal)', paddingTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))' }}>
                  <button type="button" onClick={closeStandaloneAudiobook} className="p-2 rounded-full bg-white/10 text-[#f9a8d4] hover:text-white cursor-pointer" aria-label="Close player">
                    <Icon name="ChevronDown" size={18} />
                  </button>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#f9a8d4]">Now Listening</span>
                  <button type="button" onClick={() => setShowChapterDrawer((v) => !v)} className={`p-2 rounded-full cursor-pointer ${showChapterDrawer ? 'pill-active text-white' : 'bg-white/10 text-[#f9a8d4]'}`} aria-label="Chapters">
                    <Icon name="List" size={16} />
                  </button>

                  {showChapterDrawer && (
                    <div className="absolute right-4 top-full mt-2 w-72 max-w-[85vw] theme-modal border rounded-2xl p-3 shadow-2xl z-30 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#f9a8d4]">
                        <span>Chapters ({chapters.length})</span>
                        <button type="button" onClick={() => setShowChapterDrawer(false)} className="text-white/70 hover:text-white cursor-pointer">Close</button>
                      </div>
                      <div className="max-h-56 overflow-y-auto space-y-1">
                        {chapters.map((ch, idx) => (
                          <button key={ch.id} type="button" onClick={() => jumpToChapter(ch)} className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] flex justify-between cursor-pointer ${idx === activeChapterIdx ? 'pill-active text-white font-bold' : 'bg-white/5 hover:bg-white/15 text-[#fce7f3]'}`}>
                            <span className="truncate">{ch.label}</span><span className="font-mono opacity-80">{formatSeconds(ch.time)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex-1 flex flex-col items-center justify-center px-6 gap-6">
                  <BookCover book={standaloneAudioBook} className="w-40 h-60 rounded-xl shadow-2xl" />
                  <div className="text-center space-y-1 max-w-xs">
                    <h2 className="font-serif text-xl font-bold text-white truncate">{standaloneAudioBook.title}</h2>
                    <p className="text-xs text-[#f9a8d4] truncate">{standaloneAudioBook.author}</p>
                  </div>
                  <div className="w-full max-w-sm space-y-1.5">
                    <input
                      type="range"
                      min={0}
                      max={audioDuration || 1}
                      value={audioCurrentTime}
                      onChange={(e) => { const t = Number(e.target.value); if (audioElRef.current) audioElRef.current.currentTime = t; setAudioCurrentTime(t); }}
                      className="w-full accent-[#ec4899] cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-[#f9a8d4]">
                      <span>{formatSeconds(audioCurrentTime)}</span>
                      <span>-{formatSeconds(remainingTime)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button type="button" onClick={() => skipSeconds(-15)} className="px-3 py-2 rounded-full bg-white/10 text-xs font-bold text-white cursor-pointer">-15s</button>
                    <button type="button" onClick={toggleAudioPlayback} className="w-14 h-14 rounded-full pill-active text-white flex items-center justify-center shadow-xl cursor-pointer" aria-label={audioPlaying ? 'Pause' : 'Play'}>
                      <Icon name={audioPlaying ? 'Pause' : 'Play'} size={24} />
                    </button>
                    <button type="button" onClick={() => skipSeconds(15)} className="px-3 py-2 rounded-full bg-white/10 text-xs font-bold text-white cursor-pointer">+15s</button>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button type="button" onClick={cycleAudioSpeed} className="px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-bold text-white cursor-pointer">{audioSpeed}x</button>
                    <button type="button" onClick={() => setSleepTimerSeconds((s) => (s === 0 ? 900 : s === 900 ? 1800 : s === 1800 ? 3600 : 0))} className="px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-bold text-[#f9a8d4] cursor-pointer">
                      {sleepTimerSeconds > 0 ? `Sleep ${formatSeconds(sleepTimerSeconds)}` : 'Sleep Off'}
                    </button>
                    {(standaloneAudioBook.hasEpub || standaloneAudioBook.hasPdf) && (
                      <button type="button" onClick={jumpFromAudioToReader} className="px-4 py-1.5 rounded-full pill-active text-xs font-bold text-white cursor-pointer">
                        Read Book
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          <PdfReader
            pdfReaderBook={pdfReaderBook}
            pdfPageNum={pdfPageNum}
            pdfTotalPages={pdfTotalPages}
            pdfZoom={pdfZoom}
            pdfLoading={pdfLoading}
            pdfCanvasRef={pdfCanvasRef}
            readerThemePalette={readerThemePalette}
            setPdfPageNum={setPdfPageNum}
            setPdfZoom={setPdfZoom}
            closePdfReader={closePdfReader}
            onOpenAudiobook={(bk) => {
              closePdfReader();
              openStandaloneAudiobook(bk);
            }}
          />

          {isJournalFullscreen && (
            <div
              className="fixed inset-0 z-[80] flex flex-col w-full h-[100dvh] overflow-hidden"
              style={{ backgroundColor: 'var(--bg-primary)' }}
            >
              <div
                className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 flex-shrink-0"
                style={{ backgroundColor: 'var(--bg-modal)', paddingTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))' }}
              >
                <h2 className="font-serif text-lg font-bold text-white">
                  {journalMode === 'personal' ? 'New Journal Entry' : 'New Book Note'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsJournalFullscreen(false)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#f9a8d4] hover:text-white cursor-pointer"
                  aria-label="Close journal"
                >
                  <Icon name="X" size={18} />
                </button>
              </div>

              <form
                onSubmit={handleAddJournalEntry}
                className="flex-1 flex flex-col gap-3 p-4 overflow-y-auto"
                style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
              >
                <div className="inline-flex self-start rounded-full bg-white/10 p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setJournalMode('personal')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                      journalMode === 'personal' ? 'pill-active text-white' : 'text-[#f9a8d4]'
                    }`}
                  >
                    Journal
                  </button>
                  <button
                    type="button"
                    onClick={() => setJournalMode('book')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                      journalMode === 'book' ? 'pill-active text-white' : 'text-[#f9a8d4]'
                    }`}
                  >
                    Book Note
                  </button>
                </div>

                {journalMode === 'personal' ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={journalForm.title}
                        onChange={(e) => setJournalForm((f) => ({ ...f, title: e.target.value }))}
                        placeholder="Entry title (optional)..."
                        className="px-3.5 py-2.5 rounded-xl theme-surface border text-xs focus:outline-none"
                      />
                      <input
                        type="date"
                        value={journalForm.date}
                        onChange={(e) => setJournalForm((f) => ({ ...f, date: e.target.value }))}
                        className="px-3.5 py-2.5 rounded-xl theme-surface border text-xs focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['😊 Happy', '🌙 Reflective', '☕ Cozy', '💭 Pensive', '✨ Inspired'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setJournalForm((f) => ({ ...f, mood: f.mood === m ? '' : m }))}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer transition ${
                            journalForm.mood === m ? 'pill-active border-transparent text-white' : 'bg-white/5 theme-accent-border theme-text-muted'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <textarea
                      required
                      autoFocus
                      value={journalForm.reflection}
                      onChange={(e) => setJournalForm((f) => ({ ...f, reflection: e.target.value }))}
                      placeholder="Dear journal, what's on your mind today?"
                      className="flex-1 min-h-[220px] w-full px-4 py-3 rounded-2xl theme-surface border text-sm leading-relaxed focus:outline-none resize-none"
                    />
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={journalForm.bookId}
                        onChange={(e) => setJournalForm((f) => ({ ...f, bookId: e.target.value }))}
                        className="px-3.5 py-2.5 rounded-xl theme-surface border text-xs focus:outline-none"
                      >
                        <option value="">General Note</option>
                        {books.map((b) => (
                          <option key={b.id} value={b.id}>{b.title}</option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={journalForm.date}
                        onChange={(e) => setJournalForm((f) => ({ ...f, date: e.target.value }))}
                        className="px-3.5 py-2.5 rounded-xl theme-surface border text-xs focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      value={journalForm.quote}
                      onChange={(e) => setJournalForm((f) => ({ ...f, quote: e.target.value }))}
                      placeholder="Highlighted quote (optional)..."
                      className="w-full px-3.5 py-2.5 rounded-xl theme-surface border text-xs italic focus:outline-none"
                    />
                    <textarea
                      required
                      autoFocus
                      value={journalForm.reflection}
                      onChange={(e) => setJournalForm((f) => ({ ...f, reflection: e.target.value }))}
                      placeholder="Write your thoughts on this book..."
                      className="flex-1 min-h-[220px] w-full px-4 py-3 rounded-2xl theme-surface border text-sm leading-relaxed focus:outline-none resize-none"
                    />
                  </>
                )}

                <button type="submit" className="w-full py-3 rounded-2xl pill-active text-white text-sm font-bold cursor-pointer flex-shrink-0">
                  {journalMode === 'personal' ? 'Save Journal Entry' : 'Save Book Note'}
                </button>
              </form>
            </div>
          )}

          {toast && <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[110] px-4 py-2 rounded-full pill-active text-white text-xs font-bold shadow-2xl max-w-[90vw] text-center">{toast}</div>}

          {activeTab === 'library' && !readerBook && !pdfReaderBook && !standaloneAudioBook && (
            <button type="button" onClick={() => setIsAddModalOpen(true)} aria-label="Add book" className="fixed right-5 safe-bottom-fab z-40 w-13 h-13 p-3.5 rounded-full pill-active text-white shadow-2xl flex items-center justify-center cursor-pointer transition-transform active:scale-95">
              <Icon name="Plus" size={22} />
            </button>
          )}

          {!readerBook && !pdfReaderBook && !standaloneAudioBook && (
            <nav className="fixed left-1/2 -translate-x-1/2 safe-bottom-dock z-40 w-[calc(100%-2rem)] max-w-md frosted-dock rounded-full p-1.5 flex items-center justify-between gap-1">
              {[
                { id: 'library', label: 'Library', icon: 'Library' },
                { id: 'cart', label: 'Cart', icon: 'ShoppingBag' },
                { id: 'prompts', label: 'Prompts', icon: 'Sparkles' },
                { id: 'journal', label: 'Journal', icon: 'Feather' },
                { id: 'more', label: 'More', icon: 'Settings' },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`flex-1 py-2 px-2 rounded-full flex items-center justify-center gap-1 text-[11px] font-bold cursor-pointer transition-all ${isActive ? 'pill-active text-white' : 'theme-text-muted hover:text-white'}`}>
                    <Icon name={tab.icon} size={15} /><span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      );
    }

window.App = App;
