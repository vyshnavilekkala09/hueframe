const DB_NAME = "spreadly-workspace";
const DB_VERSION = 1;
const PHOTO_STORE = "photos";

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("This browser does not support local photo storage."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE)) {
        const store = db.createObjectStore(PHOTO_STORE, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open photo storage."));
    request.onblocked = () => reject(new Error("Photo storage is busy in another tab. Close the other Spreadly tab and try again."));
  });
}

function runTransaction(mode, operation) {
  return openDatabase().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE, mode);
    const store = tx.objectStore(PHOTO_STORE);
    let result;
    try { result = operation(store); }
    catch (error) { db.close(); reject(error); return; }
    tx.oncomplete = () => { db.close(); resolve(result?.result); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error("Photo storage operation failed.")); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error("Photo storage operation was cancelled.")); };
  }));
}

export async function savePhotos(photos) {
  if (!photos.length) return;
  await runTransaction("readwrite", store => {
    photos.forEach(photo => store.put({
      id: photo.id,
      name: photo.name,
      type: photo.file.type || "image/jpeg",
      size: photo.file.size,
      createdAt: photo.createdAt || new Date().toISOString(),
      blob: photo.file
    }));
  });
}

export async function loadPhotos() {
  const records = await runTransaction("readonly", store => store.getAll());
  return (records || []).map(record => ({
    id: record.id,
    name: record.name,
    file: record.blob,
    url: URL.createObjectURL(record.blob),
    createdAt: record.createdAt
  }));
}

export async function deleteStoredPhoto(id) {
  await runTransaction("readwrite", store => store.delete(id));
}
