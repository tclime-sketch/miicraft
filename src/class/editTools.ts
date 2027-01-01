import Html from "@datkat21/html";
import { Buffer } from "../../node_modules/buffer";
import localforage from "localforage";
import Mii from "../external/mii-js/mii";
import { FFLiDatabaseRandom_Get } from "../external/ffl/FFLiDatabaseRandom";
import Modal from "../ui/components/Modal";
import { miiIconUrl } from "../ui/pages/Library";
import type { Draft } from "../util/libraryStore";

export type EditContext = Omit<Draft, "data"> & { draftKey?: string };

// Only copy visual properties. Reroll never changes identity or permissions.
const groups = {
  Face: ["faceType","skinColor","wrinklesType","makeupType"],
  Hair: ["hairType","hairColor","flipHair"],
  Eyes: ["eyeType","eyeColor","eyeScale","eyeVerticalStretch","eyeSpacing","eyeYPosition","eyeRotation"],
  Eyebrows: ["eyebrowType","eyebrowColor","eyebrowScale","eyebrowVerticalStretch","eyebrowRotation","eyebrowSpacing","eyebrowYPosition"],
  Nose: ["noseType","noseScale","noseYPosition"],
  Mouth: ["mouthType","mouthColor","mouthScale","mouthHorizontalStretch","mouthYPosition"],
  "Facial hair": ["mustacheType","mustacheScale","mustacheYPosition","beardType","facialHairColor"],
  Glasses: ["glassesType","glassesColor","glassesScale","glassesYPosition"],
  Mole: ["moleEnabled","moleScale","moleXPosition","moleYPosition"],
  Clothing: ["favoriteColor"],
} satisfies Record<string, (keyof Mii)[]>;

export class EditTools {
  private states: { data: string; label: string }[];
  private index = 0;
  private readonly key: string;
  private pending: Promise<unknown> = Promise.resolve();
  private readonly undo = document.createElement("button");
  private readonly redo = document.createElement("button");
  constructor(initial: Mii, private context: EditContext, private apply: (mii: Mii) => void) {
    this.states = [{ data: initial.encode().toString("base64"), label: "Start" }];
    this.key = context.draftKey ?? `draft:${Date.now()}:${crypto.randomUUID()}`;
  }
  private data() { return this.states[this.index].data; }
  private restore() {
    this.apply(new Mii(Buffer.from(this.data(), "base64")));
    this.updated();
  }
  record(mii: Mii, label: string) {
    const data = mii.encode().toString("base64");
    if (this.data() === data) return;
    this.states.splice(++this.index, Infinity, { data, label });
    if (this.states.length > 150) { this.states.shift(); this.index--; }
    this.updated();
  }
  private updated() {
    this.buttons();
    const draft: Draft = { data: this.data(), original: this.context.original, destination: this.context.destination };
    this.pending = this.pending.then(() => localforage.setItem(this.key, draft)).catch(e => {
      Modal.alert("Draft could not be saved", String(e));
    });
  }
  private buttons() {
    this.undo.disabled = this.index === 0;
    this.redo.disabled = this.index + 1 === this.states.length;
    this.undo.textContent = this.index ? `Undo: ${this.states[this.index].label}` : "Undo";
    this.redo.textContent = this.redo.disabled ? "Redo" : `Redo: ${this.states[this.index + 1].label}`;
  }
  async finish() { await this.pending; await localforage.removeItem(this.key); }
  mount(parent: HTMLElement) {
    const panel = document.createElement("details");
    panel.className = "edit-tools";
    const summary = document.createElement("summary");
    summary.textContent = "Edit tools";
    panel.append(summary, this.undo, this.redo);
    this.undo.onclick = () => { if (this.index) { this.index--; this.restore(); } };
    this.redo.onclick = () => { if (!this.redo.disabled) { this.index++; this.restore(); } };
    this.buttons();
    const locks = new Set<string>();
    const options = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = "Lock parts before rerolling";
    options.append(legend);
    for (const group of Object.keys(groups)) {
      const box = document.createElement("input");
      box.type = "checkbox";
      box.onchange = () => { if (box.checked) locks.add(group); else locks.delete(group); };
      const label = document.createElement("label");
      label.append(box, group); options.append(label);
    }
    const roll = document.createElement("button");
    roll.textContent = "Reroll unlocked parts";
    roll.onclick = () => {
      const next = new Mii(Buffer.from(this.data(), "base64"));
      const random = new Mii(next.encode());
      FFLiDatabaseRandom_Get(random, { gender: next.gender });
      for (const [group, props] of Object.entries(groups)) {
        if (!locks.has(group)) for (const prop of props) Reflect.set(next, prop, random[prop]);
      }
      this.record(next, "Reroll"); this.apply(next);
    };
    panel.append(options, roll);
    if (this.context.original) {
      const compare = document.createElement("button");
      compare.textContent = "Compare with original";
      compare.onclick = () => {
        const row = new Html("div").class("compare-portraits");
        for (const [label, value] of [["Original", this.context.original!], ["Current", this.data()]]) {
          const mii = new Mii(Buffer.from(value, "base64"));
          row.append(new Html("figure").appendMany(new Html("img").attr({ src: miiIconUrl(mii), alt: mii.miiName }), new Html("figcaption").text(label)));
        }
        Modal.modal("Compare Miis", row, "body", { text: "Cancel" });
      };
      panel.append(compare);
    }
    parent.append(panel);
  }
}
