<p align="center">
  <img src="public/miicraft.png" width="132" height="132" alt="MiiCraft icon — an engraved bloodhound on a warm orange tile">
</p>

<h1 align="center">MiiCraft</h1>

<p align="center">
  <strong>A polished Linux desktop home for creating Mii characters.</strong><br>
  A Rust + GTK 3 host, the familiar Mii Creator editor, packaged as a single AppImage.
</p>

<p align="center">
  <a href="https://github.com/tclime-sketch/miicraft/releases/latest"><img src="https://img.shields.io/github/v/release/tclime-sketch/miicraft?style=flat-square&label=release&color=914329" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/platform-Linux%20x86__64-914329?style=flat-square&logo=linux&logoColor=white" alt="Platform: Linux x86_64">
  <img src="https://img.shields.io/badge/package-AppImage-914329?style=flat-square" alt="Package: AppImage">
  <img src="https://img.shields.io/badge/host-Rust%20%2B%20GTK%203-914329?style=flat-square&logo=rust&logoColor=white" alt="Host: Rust + GTK 3">
  <a href="https://github.com/datkat21/mii-creator"><img src="https://img.shields.io/badge/upstream-Mii%20Creator-914329?style=flat-square" alt="Based on Mii Creator"></a>
</p>

<p align="center">
  <img src="docs/screenshots/library.png" alt="MiiCraft library in the White theme, showing eight saved Miis" width="900">
</p>

MiiCraft is an unofficial Linux desktop fork of [Mii Creator](https://github.com/datkat21/mii-creator). It keeps the editor, library, 2D/3D previews, render tools, and import/export formats, then wraps them in a lightweight native shell with a refreshed interface. No browser tab, no Node.js runtime, and no local web server are needed.

## Highlights

| Create and customize | Collect and share |
| :--- | :--- |
| **Full Mii Maker-style editor** — face, hair, headwear, eyebrows, eyes, nose, mouth, facial hair, glasses, build, favorite color, and character options. | **Local Mii library** — saved characters appear as cover cards, with instant name search, a character count, and a friendly empty state. |
| **2D and 3D previews** — switch between render modes in the editor, with shader and body options carried over from Mii Creator. | **Flexible imports** — start from scratch or bring in a character from a QR code, `.ffsd`/`.miic` file, NNID/PNID lookup, look-alike, or random NNID. |
| **Creator extras** — headwear, expressions, poses, custom renders, and 3D head model export. | **Rich exports** — save `.miic`, `.ffsd`, Switch `.charinfo`, QR code PNGs, raw hex/base64 data, rendered images, and `.glb` head models. |

### Desktop polish

- **Themes for every desktop** — choose **System**, **White**, **Dark**, or **Wii U**. System follows your desktop preference; White keeps a warm cream light theme even when your desktop is dark.
- **Calmer Settings** — options are grouped into collapsible sections: Appearance, Sound, Editor and rendering, QR scanner, and Save data.
- **Keyboard and screen-reader friendly** — dialogs trap focus, close on <kbd>Esc</kbd>, and return focus to where you left off. Editor tabs are labelled, and name fields explain validation errors.
- **Focused on the app** — website wording, update notices, Contact, and Credits panels are gone. What remains is the workspace, the library, and your Miis.
- **New engraved bloodhound identity** — a custom icon adapted from an 1852 engraving, installed at multiple sizes alongside a proper `.desktop` entry.
- **Native desktop behaviour** — exports use a GTK save dialog, external links open in your default browser, and your profile persists between launches.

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

<p align="center">
  <a href="https://github.com/tclime-sketch/miicraft/releases/latest"><img src="https://img.shields.io/badge/Download%20for%20Linux-AppImage-914329?style=for-the-badge&logo=linux&logoColor=white" alt="Download MiiCraft for Linux"></a>
</p>

1. Download **`MiiCraft-x86_64.AppImage`** (and optionally **`MiiCraft-x86_64.AppImage.sha256`**) from the [latest release](https://github.com/tclime-sketch/miicraft/releases/latest).
2. Make it executable and run it:

   ```bash
   chmod +x MiiCraft-x86_64.AppImage
   ./MiiCraft-x86_64.AppImage
   ```

3. Optional — verify the download first:

   ```bash
   sha256sum -c MiiCraft-x86_64.AppImage.sha256
   ```

Check the build with `./MiiCraft-x86_64.AppImage --version`.

### Requirements

- **Linux x86_64** desktop on Wayland or X11.
- **GTK 3** and **WebKitGTK 4.1** from your distribution:
  - Debian / Ubuntu: `sudo apt install libgtk-3-0 libwebkit2gtk-4.1-0`
  - Fedora: `sudo dnf install gtk3 webkit2gtk4.1`
  - Arch: `sudo pacman -S gtk3 webkit2gtk-4.1`
- **Internet access** for Mii previews, custom renders, and network lookups such as NNID/PNID or random NNID. These use the third-party FFL renderer at `https://mii-unsecure.ariankordi.net`. Saved Miis and settings stay local.
- **FUSE** for AppImage mounting. If FUSE is unavailable, run `./MiiCraft-x86_64.AppImage --appimage-extract-and-run`.

The AppImage bundles a `.desktop` file and hicolor icons, so tools such as AppImageLauncher or `appimaged` can add MiiCraft to your application menu. You can also copy it to `~/.local/bin`.

## Use

- **Create** — choose **Create Mii** in the sidebar and pick **From Scratch**, **QR Code**, **FFSD/MiiCreator data**, **Enter NNID/PNID**, **Choose a look-alike**, or **Random NNID**.
- **Edit** — select a saved Mii and choose **Edit**. Use the icon tabs to move between sections, toggle **2D** or **3D** in the preview, and save from the **Save** tab.
- **Search** — type a name in the library search box to filter your cards. Miis are matched case-insensitively.
- **Export and render** — select a Mii and choose **Export/Download Data** or **Render** to save data files, QR codes, images, or a 3D head model.
- **Settings** — open **Settings** in the sidebar to change appearance, sound, editor/rendering defaults, QR scanner behaviour, or to manage saved data.
- **Profile location** — saved Miis and settings live in `$XDG_DATA_HOME/miicraft` (normally `~/.local/share/miicraft`).

## How it works

| Piece | Role |
| :--- | :--- |
| `desktop/main.rs` | Rust + GTK 3 host. Creates the window, serves bundled editor files through a custom `miicraft://localhost/` scheme, stores the profile under the XDG data directory, opens external links in the system browser, and handles exports with a native save dialog. |
| `desktop/build-editor.ts` | Bundles the TypeScript editor with Bun and compiles the SCSS into `public/dist/`. |
| `src/` | The Mii Creator editor, library, 3D/2D rendering, import/export code, audio, models, and UI, adapted from the upstream editor. |
| `desktop/package.sh` | Builds the editor and Rust binary, generates the icon set, writes the AppImage, and places it in `release/`. |
| Renderer | Previews and renders use [mii-unsecure.ariankordi.net](https://mii-unsecure.ariankordi.net), a compatible FFL renderer. The original renderer host was unreachable when this fork was prepared. |

## Build from source

You will need:

- Rust (stable) and Cargo
- [Bun](https://bun.sh/)
- GTK 3, WebKitGTK 4.1, and `pkg-config`
- `rsvg-convert` from librsvg
- [`appimagetool`](https://github.com/AppImage/appimagetool/releases), or set `APPIMAGETOOL` to its path

Development packages by distribution:

```bash
# Debian / Ubuntu
sudo apt install build-essential pkg-config libgtk-3-dev libwebkit2gtk-4.1-dev librsvg2-bin

# Fedora
sudo dnf install gcc pkgconf-pkg-config gtk3-devel webkit2gtk4.1-devel librsvg2-tools

# Arch
sudo pacman -S base-devel pkgconf gtk3 webkit2gtk-4.1 librsvg
```

Then clone and package:

```bash
git clone https://github.com/tclime-sketch/miicraft.git
cd miicraft
APPIMAGETOOL=/path/to/appimagetool ./desktop/package.sh
```

The script runs `bun install --frozen-lockfile`, bundles the editor, runs `cargo build --locked --release`, assembles the AppDir, and writes `release/MiiCraft-$(uname -m).AppImage`. Omit the `APPIMAGETOOL=` prefix if `appimagetool` is already on your `PATH`.

## Changes from upstream

- **Native host and packaging** — added the Rust GTK/WebKitGTK host, the `miicraft://` asset protocol, AppImage build script, launcher entry, and multi-size icons.
- **MiiCraft identity** — new engraved bloodhound icon and app branding throughout the window, launcher, and metadata.
- **Library redesign** — cover cards, character count, name search, no-results message, and a welcoming empty state; removed the Credits panel.
- **Appearance and settings** — System, White, Dark, and Wii U themes; collapsible Settings sections; removed update notices and Contact.
- **Accessibility** — modal focus trap, Escape to close, focus restoration, labelled editor tabs, and field validation hints.
- **Cleaner runtime** — switched to a working renderer endpoint, removed website-only metadata and dead credits/contact code, and replaced browser download flows with native save dialogs.

## Attribution and licensing

MiiCraft is an unofficial community fork. It is **not affiliated with, endorsed by, or supported by Nintendo, datkat21, or the Mii Creator project**.

- **Mii Creator** — the editor, library, Mii model and rendering code, sounds, fonts, and other original assets come from [datkat21/mii-creator](https://github.com/datkat21/mii-creator) by datkat21 (Austin☆²¹) and its contributors, based on the public source at commit `9e009a6`. All credit for that work belongs to its authors.
- **Renderer** — Mii previews, renders, and NNID/PNID lookups use the third-party FFL renderer at [mii-unsecure.ariankordi.net](https://mii-unsecure.ariankordi.net), by ariankordi and contributors.
- **Icon** — the MiiCraft bloodhound adapts *Head of Bloodhound*, the title-page engraving from William Youatt's [*The Dog* (1852)](https://www.gutenberg.org/files/9478/9478-h/9478-h.htm), via Project Gutenberg. The icon's layout and colour treatment are new.
- **Trademarks** — Mii, Nintendo, Wii U, Nintendo 3DS, and Nintendo Switch are trademarks of Nintendo. All other names and marks belong to their respective owners.

**License status:** The upstream repository does not include a license file, and its README states that Mii Creator is no longer open source for now and asks users to respect the developer's wishes. No license is granted for the upstream code or assets, and no license is claimed for this fork as a whole. The Rust host, packaging, and UI changes in MiiCraft are provided as-is, without warranty. If you plan to redistribute or build on this project, review the upstream project's terms and respect the original author's wishes.

<p align="center"><sub>Built for Linux with Rust, GTK 3, and WebKitGTK. MiiCraft is not affiliated with Nintendo.</sub></p>
