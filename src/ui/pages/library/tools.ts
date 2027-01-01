import Html from "@datkat21/html";
import localforage from "localforage";
import JSZip from "jszip";
import { Buffer } from "../../../../node_modules/buffer";
import Modal from "../../components/Modal";
import { MiiEditor } from "../../../class/MiiEditor";
import { _shutdown, Library, type MiiLocalforage } from "../Library";
import { characterId, details, detailsKey, saveCharacter, type Draft } from "../../../util/libraryStore";
import { exportCharacter, readCharacter, type ExportFormat } from "../../../util/characterFile";
import { saveArrayBuffer } from "../../../util/downloadLink";

export async function editCharacter(data: string, destination?: string, original?: string, draftKey?: string) {
  await _shutdown()();
  new MiiEditor(0, async (value, save) => {
    if (save) await saveCharacter(destination ?? characterId(), value, original);
    await Library(destination);
  }, data, { destination, original, draftKey });
}

export async function importFiles(files: File[]) {
  let last: string | undefined;
  const errors = [];
  for (const file of files) {
    try {
      if (!/\.(miic|[cf]fsd)$/i.test(file.name) || file.size > 4096) throw Error("Expected a Mii file");
      const mii = readCharacter(new Uint8Array(await file.arrayBuffer()));
      const data = mii.encode().toString("base64");
      last = characterId();
      await saveCharacter(last, data, data);
    } catch (e) { errors.push(`${file.name}: ${e}`); }
  }
  if (last && document.querySelector(".mii-library")) { await _shutdown()(); await Library(last); }
  if (errors.length) await Modal.alert("Import failed", errors.join("\n"));
}

export async function organize(entry: MiiLocalforage) {
  const meta = await details(entry.id);
  const tags = await Modal.input("Library tags", "Separate tags with commas.", "family, games", "body", false, (meta.tags ?? []).join(", "));
  if (tags === false) return;
  await localforage.setItem(detailsKey(entry.id), { ...meta, tags: [...new Set(tags.split(",").map(t => t.trim()).filter(Boolean))] });
  await _shutdown()(); await Library(entry.id);
}

export async function drafts() {
  const keys = (await localforage.keys()).filter(k => k.startsWith("draft:"));
  if (!keys.length) return Modal.alert("Drafts", "No unfinished edits.");
  const buttons = [];
  for (const key of keys) {
    const draft = await localforage.getItem<Draft>(key);
    if (!draft) continue;
    const name = readCharacter(Buffer.from(draft.data, "base64")).miiName;
    buttons.push({ text: `${name} · ${new Date(Number(key.split(":")[1])).toLocaleString()}`, callback: () =>
      editCharacter(draft.data, draft.destination, draft.original, key) });
  }
  Modal.modal("Resume a draft", "Save to keep the edit, or exit without saving to discard it.", "body", ...buttons, { text: "Cancel" });
}

export function batchExport(entries: MiiLocalforage[]) {
  const list = new Html("div").class("col");
  const selection = new Map<MiiLocalforage, HTMLInputElement>();
  for (const entry of entries) {
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    const label = document.createElement("label");
    try { label.append(checkbox, " ", readCharacter(Buffer.from(entry.mii, "base64")).miiName); }
    catch { continue; }
    list.elm.append(label);
    selection.set(entry, checkbox);
  }
  const run = async (format: ExportFormat) => {
    try {
      const zip = new JSZip();
      let n = 0;
      for (const [entry, box] of selection) {
        if (!box.checked) continue;
        const mii = readCharacter(Buffer.from(entry.mii, "base64"));
        zip.file(`${++n}-${mii.miiName.replace(/[^\p{L}\p{N}_-]/gu, "_")}.${format}`, await exportCharacter(mii, format));
      }
      if (!n) throw Error("Select at least one Mii.");
      saveArrayBuffer(await zip.generateAsync({ type: "uint8array" }), `MiiCraft-${format}.zip`);
    } catch (e) { Modal.alert("Batch export", String(e)); }
  };
  Modal.modal("Batch export", list, "body", ...(["miic","png","glb"] as const).map(f => ({ text: `${f.toUpperCase()} ZIP`, callback: () => run(f) })), { text: "Cancel" });
}
