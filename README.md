<p align="center">
  <img src="public/miicraft.png" width="132" height="132" alt="MiiCraft icon — an engraved bloodhound on a warm orange tile">
</p>

<h1 align="center">MiiCraft</h1>

<p align="center">
  <strong>A polished Linux desktop home for creating Mii characters.</strong><br>
  A native Rust + GTK/WebKitGTK host around the Mii Creator editor, packaged as one AppImage.
</p>

<p align="center">
  <a href="https://github.com/tclime-sketch/miicraft/releases/tag/v0.2.0"><img src="https://img.shields.io/github/v/release/tclime-sketch/miicraft?display_name=tag&style=flat-square&label=release&color=914329" alt="Release"></a>
  <img src="https://img.shields.io/badge/platform-Linux%20x86__64-914329?style=flat-square&logo=linux&logoColor=white" alt="Platform: Linux x86_64">
  <img src="https://img.shields.io/badge/package-AppImage-914329?style=flat-square" alt="Package: AppImage">
  <img src="https://img.shields.io/badge/host-Rust%20%2B%20GTK%203-914329?style=flat-square&logo=rust&logoColor=white" alt="Host: Rust + GTK 3">
  <a href="https://github.com/datkat21/mii-creator"><img src="https://img.shields.io/badge/upstream-Mii%20Creator-914329?style=flat-square" alt="Based on Mii Creator"></a>
</p>

<p align="center">
  <a href="https://github.com/tclime-sketch/miicraft/releases/download/v0.2.0/MiiCraft-0.2.0-x86_64.AppImage"><img src="https://img.shields.io/badge/Download-Linux%20AppImage-914329?style=for-the-badge&logo=linux&logoColor=white" alt="Download MiiCraft for Linux"></a>
</p>

<p align="center">
  <img src="docs/screenshots/library.png" alt="MiiCraft library in the White theme, showing saved Miis" width="900">
</p>

MiiCraft is an unofficial Linux desktop fork of [Mii Creator](https://github.com/datkat21/mii-creator). It keeps the editor, library, 2D/3D previews, render tools and import/export formats, then wraps them in a lightweight native shell with desktop integration. No browser tab, no Node.js runtime, and no local web server.

## What's new in 0.2.0

- **Open files from your desktop** — double-click `.miic` / `.ffsd` files, or drag and drop them onto the window.
- **File-manager thumbnails** — a local `.miic` thumbnailer for freedesktop file managers (no uploads).
- **CLI exports** — export a character to `.miic`, a full-body PNG, or a 3D `.glb` head from the command line.
- **Library backup/restore** — save the whole library (characters, tags, favorites, originals, drafts) as one ZIP and restore it safely.
- **Open data folder** — jump straight to the profile directory from Settings.
- **Undo/redo with named steps** — every edit is recorded with a human label.
- **Locked randomize** — reroll only the feature groups you leave unlocked.
- **Compare with original** — view the current Mii beside its original when editing a look-alike or variant.
- **Revert to original** — restore an imported Mii's original appearance.
- **Favorites, tags, sorting** — star characters, add searchable tags, and sort by name/date/favorites.
- **Make a variant** — duplicate a Mii and keep editing without losing the source.
- **Batch export** — export selected Miis as a ZIP of PNGs, `.miic` files, or `.glb` models.
- **Draft recovery** — unfinished edits are auto-saved as drafts and can be resumed.
- **Webcam QR scanning** — scan a QR code with the camera after an explicit native permission prompt (image upload still works).
- **Headless smoke test** — `desktop/smoke.sh` verifies a known `.miic` round trip through the real custom scheme under Xvfb.
- **In-app “What’s new”** — a one-time note after updating.
- **Architecture notes** — [docs/architecture.md](docs/architecture.md) documents the host/editor boundary and IPC contract.

## Highlights

| Create and customize | Collect and share |
| :--- | :--- |
| **Full Mii Maker-style editor** — face, hair, headwear, eyebrows, eyes, nose, mouth, facial hair, glasses, build, favorite color and character options. | **Local Mii library** — cover cards, instant name/tag search, character count, favorites, sorting and a friendly empty state. |
| **2D and 3D previews** — switch render modes in the editor; falls back to 2D if 3D can't start. | **Flexible imports** — from scratch, QR code (camera or image), `.ffsd`/`.miic`, NNID/PNID, look-alike, or random NNID. |
| **Edit safely** — named undo/redo, locked rerolls, compare/revert, variants and draft recovery. | **Rich exports** — `.miic`, `.ffsd`, Switch `.charinfo`, QR PNGs, raw hex/base64, rendered images, `.glb` heads, and batch ZIP export. |

### Desktop polish

- **Themes** — System, White, Dark, or Wii U. System follows your desktop preference.
- **Native behaviour** — GTK save dialog, external links in your browser, persistent local profile.
- **Desktop integration** — launcher icon, MIME types for `.miic`/`.ffsd`, and local thumbnail generation.
- **Accessible dialogs** — focus trap, <kbd>Esc</kbd> to close, focus restoration, labelled tabs and validation hints.
- **New identity** — an engraved bloodhound icon adapted from an 1852 illustration.

## Screenshots

<p align="center">
  <img src="docs/screenshots/editor.png" width="49%" alt="MiiCraft editor with the Eyes tab open in the White theme">
  <img src="docs/screenshots/settings.png" width="49%" alt="MiiCraft Settings dialog grouped into collapsible sections">
</p>
<p align="center">
  <img src="docs/screenshots/library-dark.png" width="49%" alt="MiiCraft library in the Dark theme">
  <img src="docs/screenshots/editor-dark.png" width="49%" alt="MiiCraft editor in the Dark theme">
</p>

## Install

1. Download **`MiiCraft-0.2.0-x86_64.AppImage`** (and optionally **`MiiCraft-0.2.0-x86_64.AppImage.sha256`**) from the [v0.2.0 release](https://github.com/tclime-sketch/miicraft/releases/tag/v0.2.0).
2. Make it executable and run it:

   ```bash
   chmod +x MiiCraft-0.2.0-x86_64.AppImage
   ./MiiCraft-0.2.0-x86_64.AppImage
   ```

3. Optional — verify and integrate with the desktop:

   ```bash
   sha256sum -c MiiCraft-0.2.0-x86_64.AppImage.sha256
   ./MiiCraft-0.2.0-x86_64.AppImage --install-desktop
   ```

`--install-desktop` registers the AppImage for the current user (file associations, icon and `.miic` thumbnailer). Move the AppImage to its permanent location first.

### Requirements

- **Linux x86_64** desktop on Wayland or X11.
- **GTK 3** and **WebKitGTK 4.1**:
  - Debian / Ubuntu: `sudo apt install libgtk-3-0 libwebkit2gtk-4.1-0`
  - Fedora: `sudo dnf install gtk3 webkit2gtk4.1`
  - Arch: `sudo pacman -S gtk3 webkit2gtk-4.1`
- **Internet access** for previews/renders and NNID/PNID/random lookups. These use the third-party renderer at `https://mii-unsecure.ariankordi.net`. Saved Miis and settings stay local.
- **FUSE** for normal AppImage mounting. If FUSE is unavailable: `./MiiCraft-0.2.0-x86_64.AppImage --appimage-extract-and-run`.

## Use

- **Create / import** — Create from scratch, QR code, `.ffsd`/`.miic` data, NNID/PNID, look-alike, or random NNID. You can also drop files onto the window.
- **Edit** — select a Mii, then use the tabbed editor. The **Edit tools** panel provides undo/redo, locked rerolls, comparison and revert.
- **Organize** — favorite, tag, sort, search, make variants, resume drafts.
- **Export** — export/download data, render images/3D head, or batch-export a ZIP.
- **Settings** — appearance, sound, rendering defaults, QR scanner, library backup/restore, and Open data folder.
- **Profile location** — `$XDG_DATA_HOME/miicraft` (normally `~/.local/share/miicraft`).

### CLI

```bash
./MiiCraft-0.2.0-x86_64.AppImage character.miic
./MiiCraft-0.2.0-x86_64.AppImage --export character.miic --glb head.glb
./MiiCraft-0.2.0-x86_64.AppImage --export character.miic --render png portrait.png
./MiiCraft-0.2.0-x86_64.AppImage --export input.ffsd --miic character.miic
```

Omit the PNG output path to write beside the input. On a headless machine, install `xvfb-run`, `Xvfb` and `xauth`. PNG/GLB export needs the renderer service; data export, thumbnails and the [smoke test](desktop/smoke.sh) work offline.

## How it works

See [docs/architecture.md](docs/architecture.md) for the host/editor boundary and IPC contract.

| Piece | Role |
| :--- | :--- |
| `desktop/main.rs` | Rust + GTK 3 host. Serves bundled editor files over `miicraft://localhost/`, handles native save/open-data-folder actions, enforces camera permission, and runs export jobs. |
| `desktop/build-editor.ts` | Bundles the TypeScript editor and export entry with Bun/Sass. |
| `src/` | Mii Creator editor/library code plus desktop additions (drafts, backup, batch export, edit tools, file import). |
| `desktop/package.sh` | Builds the editor and Rust binary, assembles icons/MIME/thumbnailer metadata, and writes the AppImage. |
| Renderer | Previews/renders use [mii-unsecure.ariankordi.net](https://mii-unsecure.ariankordi.net), a compatible FFL renderer. |

## Build from source

```bash
# Debian / Ubuntu
sudo apt install build-essential pkg-config libgtk-3-dev libwebkit2gtk-4.1-dev librsvg2-bin

# Fedora
sudo dnf install gcc pkgconf-pkg-config gtk3-devel webkit2gtk4.1-devel librsvg2-tools

# Arch
sudo pacman -S base-devel pkgconf gtk3 webkit2gtk-4.1 librsvg
```

```bash
git clone https://github.com/tclime-sketch/miicraft.git
cd miicraft
APPIMAGETOOL=/path/to/appimagetool ./desktop/package.sh
```

The script runs `bun install --frozen-lockfile`, bundles the editor, runs `cargo build --locked --release`, and writes `release/MiiCraft-$(uname -m).AppImage`.

## Attribution and licensing

MiiCraft is an unofficial community fork. It is **not affiliated with, endorsed by, or supported by Nintendo, datkat21, or the Mii Creator project**.

- **Mii Creator** — the editor, library, Mii model/rendering code, sounds, fonts and original assets come from [datkat21/mii-creator](https://github.com/datkat21/mii-creator) by datkat21 (Austin☆²¹) and contributors (upstream commit `9e009a6`). All credit for that work belongs to its authors.
- **Renderer** — previews/renders/NNID lookups use [mii-unsecure.ariankordi.net](https://mii-unsecure.ariankordi.net) by ariankordi and contributors.
- **Icon** — the bloodhound adapts *Head of Bloodhound* from William Youatt's [*The Dog* (1852)](https://www.gutenberg.org/files/9478/9478-h/9478-h.htm) via Project Gutenberg.
- **Trademarks** — Mii, Nintendo, Wii U, Nintendo 3DS, and Nintendo Switch are trademarks of Nintendo.

**License status:** upstream does not include a license file and states Mii Creator is not open source for now. No license is granted for the upstream code/assets, and no license is claimed for this fork as a whole. The Rust host, packaging, and UI changes in MiiCraft are provided as-is, without warranty. Review upstream terms before redistributing.

<p align="center"><sub>Built for Linux with Rust, GTK 3, and WebKitGTK. MiiCraft is not affiliated with Nintendo.</sub></p>
