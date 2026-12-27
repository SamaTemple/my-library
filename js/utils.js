// Utility functions for akwụkwọ Book Reader
// Exposed on window

function readStorage(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    }

    function formatSeconds(secs) {
      const s = Math.max(0, Math.floor(Number(secs) || 0));
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const r = s % 60;
      if (h > 0) {
        return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
      }
      return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

 function openMediaDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('MyLibraryEpubDB', 4);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('epubs')) db.createObjectStore('epubs');
      if (!db.objectStoreNames.contains('pdfs')) db.createObjectStore('pdfs');
      if (!db.objectStoreNames.contains('audiobooks')) db.createObjectStore('audiobooks');
      if (!db.objectStoreNames.contains('covers')) db.createObjectStore('covers');
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = () => reject(req.error);
  });
}

    async function saveMediaBlob(storeName, id, blob) {
      const db = await openMediaDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }

    async function getMediaBlob(storeName, id) {
      const db = await openMediaDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    }

    async function deleteMediaBlob(storeName, id) {
      const db = await openMediaDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
async function migrateBase64CoversToIDB(books, setBooks) {
  if (!Array.isArray(books) || typeof window.saveMediaBlob !== 'function') return books;
  let migrated = 0;
  const nextBooks = [];

  for (const b of books) {
    if (typeof b?.coverUrl === 'string' && b.coverUrl.startsWith('data:image/')) {
      try {
        const res = await fetch(b.coverUrl);
        const blob = await res.blob();
        if (blob && blob.size > 0) {
          await window.saveMediaBlob('covers', b.id, blob);
          nextBooks.push({ ...b, coverUrl: '', hasCoverBlob: true });
          migrated += 1;
          continue;
        }
      } catch (err) {
        console.warn('Cover migration skipped for', b.id, err);
      }
    }
    nextBooks.push(b);
  }

  if (migrated > 0 && typeof setBooks === 'function') {
    setBooks(nextBooks);
  }
  return nextBooks;
}

window.migrateBase64CoversToIDB = migrateBase64CoversToIDB;
window.readStorage = readStorage;
window.formatSeconds = formatSeconds;
window.openMediaDB = openMediaDB;
window.saveMediaBlob = saveMediaBlob;
window.getMediaBlob = getMediaBlob;
window.deleteMediaBlob = deleteMediaBlob;
