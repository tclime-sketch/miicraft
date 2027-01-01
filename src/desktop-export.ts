import { Buffer } from "../node_modules/buffer";
import { exportCharacter, readCharacter, thumbnail, type ExportFormat } from "./util/characterFile";

declare global {
  interface Window {
    ipc: { postMessage(message: string): void };
    desktopInput?: string;
    desktopVersion?: string;
  }
}

try {
  const options = new URLSearchParams(location.search);
  const mii = readCharacter(Buffer.from(window.desktopInput!, "base64"));
  const format = options.get("format") as ExportFormat | "thumbnail";
  const bytes = format === "thumbnail" ? thumbnail(mii, Number(options.get("size"))) : await exportCharacter(mii, format);
  window.ipc.postMessage("result:" + bytes.toString("base64"));
} catch (error) {
  window.ipc.postMessage("error:" + String(error));
}
