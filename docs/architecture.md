# Where the desktop host ends and the editor begins

The GTK application has two entry points into the same bundle. Interactive sessions load `miicraft://localhost/` with the user's persistent WebKit profile. Export jobs load `miicraft://localhost/export.html` with a temporary profile, without starting the library, audio or 3D editor.

| Responsibility | Owner |
|---|---|
| Argument parsing, input paths, output replacement, native save dialogs, camera consent and opening the profile directory | `desktop/main.rs`, `desktop/cli.rs` |
| Serving files | The Rust custom protocol decodes and canonicalizes the path and serves files only beneath the bundled asset root. |
| Opening characters | The host supplies bounded file bytes as base64 `window.desktopInput`. TypeScript validates the character and opens an edit. Dropped files and the file picker use the browser File API. Saving an opened file adds it to the library. |
| Character format and export | `src/util/characterFile.ts` uses the existing Mii codec. PNGs (full body) and GLBs (head) use the configured remote FFL renderer; MiiC and schematic thumbnails are local. ZIP batch export calls the same exporter. |
| Editable data | The original library entries remain base64 strings at `mii-*` keys. `details:<id>` stores library tags, favorite overrides and the original character when known. `draft:*` records store the latest valid edit and save destination. These records are separate from themes and other settings. |
| Library backup | `src/util/libraryStore.ts` snapshots the library in one IndexedDB transaction. Restore validates the ZIP manifest and characters, asks for confirmation, then replaces all library records in one transaction. |
| Edit tools | `MiiEditor` records snapshots at the tab change callback. `EditTools` retains named history in memory, serializes draft writes, and copies only unlocked visual properties during a reroll. |

**IPC contract.** The GUI may send `open-data-folder`; Rust chooses the directory. Only an export job accepts `result:<base64>` or `error:<message>` from the export page. The caller chooses the output path on the command line; the editor cannot choose one through IPC. A failed or timed-out job exits nonzero and leaves existing output untouched.

**Packaging and tests.** `desktop/build-editor.ts` bundles both entry points. `desktop/package.sh` places them, the host and the XDG integration templates in the AppImage. Desktop integration must use the stable path of the AppImage, not its temporary mount point. `bash desktop/smoke.sh /path/to/MiiCraft.AppImage` launches the actual custom scheme under Xvfb and checks a known character against its canonical bytes without relying on the remote renderer.
