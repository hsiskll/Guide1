import { UPSCState } from '../types';

const DB_NAME = 'cseguide_db';
const DB_VERSION = 1;
const STORE_NAME = 'state_store';
const STATE_KEY = 'upsc_state';

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Load UPSCState from IndexedDB. Falls back to localStorage if IndexedDB is empty or fails.
 */
export async function loadStateFromDB(): Promise<UPSCState | null> {
  try {
    const db = await getDB();
    const state = await new Promise<UPSCState | null>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(STATE_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });

    if (state) {
      return state;
    }

    // Fallback to old localStorage state if IndexedDB is empty
    const oldSaved = localStorage.getItem('cseguide_state_v1');
    if (oldSaved) {
      try {
        const parsed = JSON.parse(oldSaved) as UPSCState;
        // Migrate it to IndexedDB
        await saveStateToDB(parsed);
        return parsed;
      } catch (e) {
        console.error('Failed to parse legacy localStorage state:', e);
      }
    }
    return null;
  } catch (e) {
    console.error('IndexedDB load failed, falling back to localStorage:', e);
    const oldSaved = localStorage.getItem('cseguide_state_v1');
    if (oldSaved) {
      try {
        return JSON.parse(oldSaved) as UPSCState;
      } catch (err) {
        console.error(err);
      }
    }
    return null;
  }
}

/**
 * Save UPSCState to IndexedDB and sync to localStorage as an opportunistic fallback.
 */
export async function saveStateToDB(state: UPSCState): Promise<void> {
  try {
    const db = await getDB();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(state, STATE_KEY);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('IndexedDB save failed:', e);
  }

  // Also try to save to localStorage as fallback, ignoring errors if size quota is exceeded
  try {
    localStorage.setItem('cseguide_state_v1', JSON.stringify(state));
  } catch (e) {
    // Silently catch QuotaExceededError since we are using IndexedDB now
  }
}

/**
 * Completely clear all stored data for factory resets.
 */
export async function clearAllStoredData(): Promise<void> {
  try {
    const db = await getDB();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(STATE_KEY);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('Failed to clear IndexedDB:', e);
  }
  localStorage.removeItem('cseguide_state_v1');
}
