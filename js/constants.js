// Constants for akwụkwọ Book Reader
// Exposed on window so other modular scripts can access them

const STORAGE_KEYS = {
      BOOKS: 'my_library_v2_books',
      TAGS: 'my_library_v2_tags',
      JOURNAL: 'my_library_v2_journal',
      PROMPTS: 'my_library_v2_prompts',
      HISTORY: 'my_library_v2_history',
      THEME: 'my_library_v2_theme',
      GOAL_MINUTES: 'my_library_v2_goal_minutes',
      READING_LOGS: 'my_library_v2_reading_logs',
      AUDIO_PROGRESS: 'my_library_v2_audio_progress',
      AUDIO_CHAPTERS: 'my_library_v2_audio_chapters',
    };

    const DEFAULT_TAGS = [
      '🏖️ Beach reads',
      '✨ Fantasy',
      '🔪 Mystery',
      '📚 Classics',
      '🌙 Cozy',
    ];

    const APP_THEMES = [
      { id: 'pink', label: 'Velvet Pink', swatch: '#ec4899' },
      { id: 'lavender', label: 'Lavender Night', swatch: '#a855f7' },
      { id: 'sage', label: 'Sage Forest', swatch: '#34d399' },
      { id: 'latte', label: 'Rose Latte', swatch: '#d97706' },
      { id: 'slate', label: 'Slate Ocean', swatch: '#38bdf8' },
      { id: 'espresso', label: 'Espresso Leather', swatch: '#b45309' },
      { id: 'charcoal', label: 'Deep Charcoal', swatch: '#71717a' },
      { id: 'bw', label: 'Classic B&W', swatch: '#ffffff' },
    ];

    const MOOD_OPTIONS = [
      { id: 'cozy', label: 'Cozy & Warm', query: 'cozy fiction' },
      { id: 'dark', label: 'Dark & Twisty', query: 'psychological thriller' },
      { id: 'romantic', label: 'Romantic & Tender', query: 'contemporary romance' },
      { id: 'magical', label: 'Magical & Escapist', query: 'fantasy fiction' },
      { id: 'literary', label: 'Thoughtful & Literary', query: 'literary fiction' },
      { id: 'gripping', label: 'Fast-Paced', query: 'mystery suspense' },
    ];

    const SIMPLE_PROMPTS = [
      { slug: 'african_literature', label: 'A book by an African author', tag: '📚 Classics' },
      { slug: 'black_authors', label: 'A book by a Black author', tag: '🌙 Cozy' },
      { slug: 'islamic_fiction', label: 'A book by a Muslim author', tag: '🌙 Cozy' },
      { slug: 'lgbtq', label: 'A book by a queer author', tag: '✨ Fantasy' },
      { slug: 'asian_literature', label: 'A book by an Asian author', tag: '🌙 Cozy' },
      { slug: 'latin_american_literature', label: 'A book by a Latin American author', tag: '🏖️ Beach reads' },
      { slug: 'indigenous_authors', label: 'A book by an Indigenous author', tag: '📚 Classics' },
      { slug: 'science_fiction', label: 'A book set in the near future', tag: '✨ Fantasy' },
      { slug: 'horror', label: 'A horror book', tag: '🔪 Mystery' },
      { slug: 'mystery', label: 'A mystery with a twist ending', tag: '🔪 Mystery' },
      { slug: 'fantasy', label: 'A book with magic or mythical creatures', tag: '✨ Fantasy' },
      { slug: 'romance', label: 'A slow-burn romance', tag: '🏖️ Beach reads' },
      { slug: 'historical_fiction', label: 'A book set in a different century', tag: '📚 Classics' },
      { slug: 'classic_literature', label: 'A classic you have never read', tag: '📚 Classics' },
      { slug: 'biography', label: 'A biography or memoir', tag: '🌙 Cozy' },
      { slug: 'poetry', label: 'A book of poetry', tag: '🌙 Cozy' },
      { slug: 'travel', label: 'A book set in a country you want to visit', tag: '🏖️ Beach reads' },
      { slug: 'short_stories', label: 'A collection of short stories', tag: '🌙 Cozy' },
      { slug: 'folklore', label: 'A retelling of a myth or fairy tale', tag: '✨ Fantasy' },
    ];

    const FALLBACK_COLORS = [
      '#9d174d',
      '#7f1d45',
      '#be185d',
      '#6d214f',
      '#a83c5e',
      '#83284d',
      '#9e4056',
    ];

window.STORAGE_KEYS = STORAGE_KEYS;
window.DEFAULT_TAGS = DEFAULT_TAGS;
window.APP_THEMES = APP_THEMES;
window.MOOD_OPTIONS = MOOD_OPTIONS;
window.SIMPLE_PROMPTS = SIMPLE_PROMPTS;
window.FALLBACK_COLORS = FALLBACK_COLORS;
