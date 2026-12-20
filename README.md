# MiiCraft

<img src="public/miicraft.svg" width="100" alt="MiiCraft's beagle icon">

MiiCraft is a Linux desktop fork of [datkat21/mii-creator](https://github.com/datkat21/mii-creator), based on the public editor at commit `9e009a6`. A Rust desktop host loads the bundled TypeScript editor using GTK 3 and WebKitGTK 4.1. The original character editor, library, import/export code, models, and sounds are included.

Run `release/MiiCraft-x86_64.AppImage` on a compatible Linux desktop with GTK 3 and WebKitGTK 4.1 installed. Choose **Create Mii → From Scratch** to start. Saved characters persist in the app's local profile. Character previews and network ID lookups use `mii-unsecure.ariankordi.net` and need internet access.

To rebuild, install Rust, Bun, GTK 3 and WebKitGTK 4.1 development files, `pkg-config`, `rsvg-convert`, and `appimagetool`. Run `desktop/package.sh` from the checkout. The script builds the editor and Rust executable and writes the AppImage to `release/`.

## Upstream project notice

[![Branding](https://mii.nxw.pw/assets/images/teasernew.png)](https://youtube.com/@MiiCreatorREAL)

### This repository hosts the very old **open-source** version of Mii Creator.

There will be **no further support or updates** provided here. No feature requests will be answered. 

Mii Creator is no longer open source for now. We ask that you respect the developer's wishes.

Please visit the official website, YouTube channel, or Discord server to try the latest updates!

### [Website](https://mii.nxw.pw) | [YouTube](https://youtube.com/@MiiCreatorREAL) | [Discord](https://discord.gg/zaKJgyH5pn)
