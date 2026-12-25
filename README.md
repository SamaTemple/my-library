# akwụkwọ — My Library (modular)

This is the original single-file PWA split into components for easier editing.
**No features were added or removed** — only structural division.

## Project structure

```
akwụkwọ_book_reader/
├── index.html              # Shell: meta, CDNs, root, loads modules
├── css/
│   └── styles.css          # All theme + UI styles
├── js/
│   ├── constants.js        # STORAGE_KEYS, themes, prompts, tags, colors
│   ├── utils.js            # localStorage helpers + IndexedDB media helpers
│   ├── components/
│   │   ├── Icon.js         # Lucide icon wrapper
│   │   ├── BookCover.js    # Book cover (image or fallback)
│   │   ├── ReaderAvatarMascot.js
│   │   └── Trinkets.js     # Decorative SVGs (kept for completeness)
│   ├── App.js              # Main React App (all state + UI)
│   └── main.js             # ReactDOM mount
└── README.md
```

## How to open / run

1. Unzip the folder.
2. Open the folder in VS Code.
3. Use the **Live Server** extension (or any local static server) and open `index.html`.
   - Required because Babel loads the modular scripts via `src` (needs HTTP, not `file://`).
4. Edit any file under `js/` or `css/` and refresh.

## Editing tips

- **Themes, colors, prompts, tags** → `js/constants.js`
- **Storage / media DB helpers** → `js/utils.js`
- **Book cover UI** → `js/components/BookCover.js`
- **Icons** → `js/components/Icon.js`
- **Almost everything else (library, reader, journal, prompts, audio…)** → `js/App.js`
- **Styles / themes CSS variables** → `css/styles.css`

The modular scripts expose their symbols on `window` so they can see each other (each Babel script has its own scope).

Original behavior is preserved.
# akw-kw-_book_reader
