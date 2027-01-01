import { Buffer } from "../../node_modules/buffer";
import Mii from "../external/mii-js/mii";
import { Config } from "../config";

export function readCharacter(bytes: Uint8Array) {
  if (bytes.length < 96 || bytes.length > 4096) throw Error("Unexpected Mii file size.");
  const mii = new Mii(Buffer.from(bytes));
  mii.encode(); // Validate the decoded fields before importing or rendering.
  return mii;
}

export type ExportFormat = "miic" | "png" | "glb";

export async function exportCharacter(mii: Mii, format: ExportFormat) {
  if (format === "miic") return mii.encode();
  const url = new URL(format === "glb" ? Config.renderer.render3DHeadURL : Config.renderer.renderFullBodyURL);
  url.searchParams.set("data", mii.encodeStudio().toString("hex"));
  if (mii.extHatType) url.searchParams.set(Config.renderer.hatTypeParam, String(mii.extHatType));
  if (mii.extHatColor) url.searchParams.set(Config.renderer.hatColorParam, String(mii.extHatColor - 1));
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw Error(`Renderer returned HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const signature = format === "glb" ? "676c5446" : "89504e470d0a1a0a";
  if (!bytes.toString("hex", 0, signature.length / 2).startsWith(signature))
    throw Error(`Renderer did not return ${format.toUpperCase()} data.`);
  return bytes;
}

// A local, schematic portrait: thumbnailing must not upload someone's files.
export function thumbnail(mii: Mii, size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  c.scale(size / 100, size / 100);
  const oval = (x: number, y: number, rx: number, ry: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  };
  const shirts = ["#d32e28","#ed801f","#e5c536","#8ccc35","#308b46","#3459a3","#47baca","#ec82ae","#864caa","#795036","#eee","#333"];
  const hair = ["#24211e","#483226","#70472e","#947453","#777","#705949","#ab884c","#e3c88a"][mii.fflHairColor] ?? "#433";
  oval(50,103,30 + mii.build / 14,34,shirts[mii.favoriteColor]);
  const faceWidth = 24 + mii.faceType % 6;
  oval(50,44,faceWidth,33,["#f2d5b9","#e9bb94","#dba77d","#b97f58","#945e40","#68432f"][mii.fflSkinColor] ?? "#dba77d");
  if (mii.hairType !== 30) oval(50,23,faceWidth,9 + mii.hairType % 7,hair);
  const gap = 7 + mii.eyeSpacing;
  for (const x of [50-gap,50+gap]) {
    oval(x,34 + mii.eyeYPosition,2 + mii.eyeScale / 3,2 + mii.eyeType % 3,"#342d2a");
    if (mii.glassesType) c.strokeRect(x-8,27 + mii.eyeYPosition,16,13);
  }
  oval(50,47 + mii.noseYPosition,2 + mii.noseScale/3,2,"#b47f64");
  oval(50,51 + mii.mouthYPosition,4 + mii.mouthScale,1 + mii.mouthType % 3,"#994f49");
  return Buffer.from(canvas.toDataURL("image/png").split(",")[1], "base64");
}
