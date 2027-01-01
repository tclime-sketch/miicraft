import localforage from "localforage";
import JSZip from "jszip";
import { Buffer } from "../../node_modules/buffer";
import { readCharacter } from "./characterFile";
import { saveArrayBuffer } from "./downloadLink";

export type Details = { original?: string; favorite?: boolean; tags?: string[] };
export type Draft = { data: string; original?: string; destination?: string };
export const characterId = () => `mii-${Date.now()}-${crypto.randomUUID()}`;
export const detailsKey = (id: string) => `details:${id}`;
export async function details(id: string): Promise<Details> {
  return await localforage.getItem<Details>(detailsKey(id)) ?? {};
}

// Use the same IndexedDB database and store as localForage. Related changes
// (especially a whole-library restore) must commit or roll back together.
async function transaction(action: (store: IDBObjectStore) => void, mode: IDBTransactionMode = "readwrite") {
  await localforage.ready();
  if (localforage.driver() !== localforage.INDEXEDDB) throw Error("Library transactions require IndexedDB.");
  const config = localforage.config();
  await new Promise<void>((resolve, reject) => {
    const open = indexedDB.open(config.name!);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(config.storeName!, mode);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); reject(tx.error ?? Error("Storage transaction aborted")); };
      try { action(tx.objectStore(config.storeName!)); }
      catch (error) { tx.abort(); reject(error); }
    };
  });
}

export async function saveCharacter(id: string, data: string, original?: string) {
  await transaction(store => {
    store.put(data, id);
    if (original) {
      const key = detailsKey(id);
      const get = store.get(key);
      get.onsuccess = () => store.put({ original, ...get.result }, key);
    }
  });
}

export async function deleteCharacter(id: string) {
  await transaction(store => { store.delete(id); store.delete(detailsKey(id)); });
}

const libraryKey = (key: string) => key.startsWith("mii-") || key.startsWith("details:mii-") || key.startsWith("draft:");

export async function backupLibrary() {
  const entries: [string, unknown][] = [];
  await transaction(store => {
    const cursor = store.openCursor();
    cursor.onsuccess = () => {
      const row = cursor.result;
      if (!row) return;
      if (typeof row.key === "string" && libraryKey(row.key)) entries.push([row.key, row.value]);
      row.continue();
    };
  }, "readonly");
  const zip = new JSZip();
  zip.file("library.json", JSON.stringify({ version: 1, entries }));
  saveArrayBuffer(await zip.generateAsync({ type: "uint8array" }), "MiiCraft-library.zip");
}

function validateData(value: unknown) {
  if (typeof value !== "string" || value.length > 5464) throw Error("Invalid character record");
  readCharacter(Buffer.from(value, "base64"));
}

export async function restoreLibrary(file: File, confirm: (count: number) => Promise<boolean>) {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const manifest = zip.file("library.json");
  if (!manifest) throw Error("Missing library.json");
  const { version, entries } = JSON.parse(await manifest.async("string"));
  if (version !== 1 || !Array.isArray(entries)) throw Error("Unknown library archive format");
  const keys = new Set<string>();
  for (const [key, value] of entries) {
    if (typeof key !== "string" || !libraryKey(key) || keys.has(key)) throw Error("Invalid library key");
    keys.add(key);
    if (key.startsWith("mii-")) validateData(value);
    else {
      if (!value || typeof value !== "object") throw Error("Invalid library record");
      if (key.startsWith("draft:")) {
        validateData(value.data);
        if (value.destination !== undefined && !String(value.destination).startsWith("mii-")) throw Error("Invalid draft destination");
      }
      if (value.original !== undefined) validateData(value.original);
      if (value.tags !== undefined && !(Array.isArray(value.tags) && value.tags.every((t: unknown) => typeof t === "string"))) throw Error("Invalid tags");
    }
  }
  if (!await confirm([...keys].filter(k => k.startsWith("mii-")).length)) return false;
  await transaction(store => {
    const current = store.getAllKeys();
    current.onsuccess = () => {
      for (const key of current.result) if (typeof key === "string" && libraryKey(key)) store.delete(key);
      for (const [key, value] of entries) store.put(value, key);
    };
  });
  return true;
}
