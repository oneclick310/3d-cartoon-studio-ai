import type {
  CartoonProject,
  RenderedSceneRecord,
  StoredAudioClip,
} from '../types/project';
import type { CharacterAsset } from '../types/character';

const DB_NAME = 'CartoonStudio3D_DB';
const DB_VERSION = 1;

export const STORES = {
  PROJECTS: 'projects',
  CHARACTERS: 'characters',
  AUDIO_CLIPS: 'audioClips',
  RENDERED_SCENES: 'renderedScenes',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORES.PROJECTS)) {
        const projectStore = db.createObjectStore(STORES.PROJECTS, { keyPath: 'id' });
        projectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.CHARACTERS)) {
        db.createObjectStore(STORES.CHARACTERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.AUDIO_CLIPS)) {
        db.createObjectStore(STORES.AUDIO_CLIPS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.RENDERED_SCENES)) {
        db.createObjectStore(STORES.RENDERED_SCENES, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Failed to open IndexedDB.'));
    };
  });

  return dbPromise;
}

// ==================== PROJECTS ====================

export async function getAllProjects(): Promise<CartoonProject[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.PROJECTS, 'readonly');
    const store = tx.objectStore(STORES.PROJECTS);
    const req = store.getAll();

    req.onsuccess = () => {
      const items = (req.result as CartoonProject[]) ?? [];
      items.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveProject(project: CartoonProject): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.PROJECTS, 'readwrite');
    tx.objectStore(STORES.PROJECTS).put(project);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteProjectById(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.PROJECTS, 'readwrite');
    tx.objectStore(STORES.PROJECTS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ==================== CHARACTERS ====================

export async function getAllCharacters(): Promise<CharacterAsset[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.CHARACTERS, 'readonly');
    const req = tx.objectStore(STORES.CHARACTERS).getAll();
    req.onsuccess = () => {
      const items = (req.result as CharacterAsset[]) ?? [];
      items.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveCharacter(character: CharacterAsset): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.CHARACTERS, 'readwrite');
    tx.objectStore(STORES.CHARACTERS).put(character);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteCharacterById(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.CHARACTERS, 'readwrite');
    tx.objectStore(STORES.CHARACTERS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ==================== AUDIO CLIPS ====================

export async function getAllAudioClips(): Promise<StoredAudioClip[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.AUDIO_CLIPS, 'readonly');
    const req = tx.objectStore(STORES.AUDIO_CLIPS).getAll();
    req.onsuccess = () => {
      const items = (req.result as StoredAudioClip[]) ?? [];
      items.sort((a, b) => a.startTimeSec - b.startTimeSec);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveAudioClip(clip: StoredAudioClip): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.AUDIO_CLIPS, 'readwrite');
    tx.objectStore(STORES.AUDIO_CLIPS).put(clip);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteAudioClipById(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.AUDIO_CLIPS, 'readwrite');
    tx.objectStore(STORES.AUDIO_CLIPS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ==================== RENDERED SCENES ====================

export async function getRenderedScenesForProject(
  projectId: string
): Promise<RenderedSceneRecord[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.RENDERED_SCENES, 'readonly');
    const req = tx.objectStore(STORES.RENDERED_SCENES).getAll();
    req.onsuccess = () => {
      const items = ((req.result as RenderedSceneRecord[]) ?? []).filter(
        (r) => r.projectId === projectId
      );
      items.sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveRenderedScene(record: RenderedSceneRecord): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.RENDERED_SCENES, 'readwrite');
    tx.objectStore(STORES.RENDERED_SCENES).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteRenderedSceneById(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.RENDERED_SCENES, 'readwrite');
    tx.objectStore(STORES.RENDERED_SCENES).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    try {
      return await navigator.storage.persist();
    } catch {
      return false;
    }
  }
  return false;
}
