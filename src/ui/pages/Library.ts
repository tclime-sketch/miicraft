import Html from "@datkat21/html";
import localforage from "localforage";
import Modal, { buttonsOkCancel } from "../components/Modal";
import Mii from "../../external/mii-js/mii";
import { Buffer } from "../../../node_modules/buffer/index";
import { AddButtonSounds } from "../../util/AddButtonSounds";
import { Config } from "../../config";
import EditorIcons from "../../constants/EditorIcons";
import { saveArrayBuffer } from "../../util/downloadLink";
import { RandomInt } from "../../util/Numbers";
import {
  cPantsColorGoldHex,
  cPantsColorRedHex,
} from "../../class/3d/shader/fflShaderConst";
import { MiiFavoriteColorIconTable } from "../../constants/ColorTables";
import { getString as _ } from "../../l10n/manager";
import { Settings } from "./Settings";
import {
  adjustShaderQuery,
  ShaderType,
  BodyType,
} from "../../constants/BodyShaderTypes";
import { getSetting } from "../../util/SettingsHelper";
import { playSound } from "../../class/audio/SoundManager";
import { miiSelect } from "./library/select";
import { miiCreateDialog } from "./library/new/_dialog";
import { newFromScratch } from "./library/new/fromScratch";
import { details, deleteCharacter, characterId } from "../../util/libraryStore";
import { batchExport, drafts } from "./library/tools";
export const savedMiiCount = async () =>
  (await localforage.keys()).filter((k) => k.startsWith("mii-")).length;
export const newMiiId = characterId;
export const miiIconUrl = (
  mii: Mii,
  source: string = "unknown",
  view: string = "variableiconbody",
  width: number = 180,
  index: number = 0
) => {
  let url = Config.renderer.renderHeadshotURLNoParams;

  let params = new URLSearchParams();

  params.set("data", mii.encodeStudio().toString("hex"));
  // set shader type in query params
  adjustShaderQuery(params, currentShader);
  params.set("bodyType", currentBodyModel);
  params.set("type", view);
  params.set("width", width.toString());
  params.set("verifyCharInfo", "0");
  params.set("miic", encodeURIComponent(mii.encode().toString("base64")));
  params.set("version", Config.version.string);
  params.set("source", source ? "library" : "lookalike");
  params.set("index", index.toString());
  params.set(
    "pantsColor",
    mii.normalMii === false ? "gold" : mii.favorite === true ? "red" : "gray"
  );

  if (mii.extHatType !== 0) {
    params.set(
      Config.renderer.hatTypeParam,
      String(mii.extHatType + Config.renderer.hatTypeAdd)
    );
  }
  if (mii.extHatColor !== 0) {
    params.set(
      Config.renderer.hatColorParam,
      String(mii.extHatColor + Config.renderer.hatColorAdd)
    );
  }

  // params.set(
  //   "lightXDirection",
  //   "0"
  // );
  // params.set(
  //   "lightYDirection",
  //   "0"
  // );
  // params.set(
  //   "lightZDirection",
  //   "57"
  // );

  return `${url}?${params.toString()}`;
};

let currentShader: ShaderType = ShaderType.WiiU;
document.addEventListener("library-shader-update", async () => {
  currentShader = await getSetting("shaderType");
});
let currentBodyModel: BodyType = BodyType.WiiU;
document.addEventListener("library-body-update", async () => {
  currentBodyModel = await getSetting("bodyModel");
});
let shutdown: () => any = () => {
  console.log("Shutdown was called but was not set yet!");
};
export const _shutdown = () => shutdown;
export async function Library(highlightMiiId?: string) {
  currentShader = await getSetting("shaderType");
  currentBodyModel = await getSetting("bodyModel");
  function shutdownReal(): Promise<void> {
    return new Promise((resolve) => {
      container.class("fadeOut");
      setTimeout(() => {
        container.cleanup();
        resolve();
      }, 500);
    });
  }
  shutdown = shutdownReal;

  const container = new Html("div").class("mii-library").appendTo("body");

  const sidebar = new Html("div").class("library-sidebar").appendTo(container);

  sidebar.append(new Html("h1").appendMany(
    new Html("img").attr({ src: "miicraft.svg", alt: "", width: "44", height: "44" }),
    new Html("span").text(_("generic.app_title"))
  ));

  const libraryList = new Html("div").class("library-list").appendTo(container);

  const miis = await Promise.all(
    (
      await localforage.keys()
    )
      .filter((k) => k.startsWith("mii-"))
      .sort((a, b) => Number(a.split("-")[1]!) - Number(b.split("-")[1]!))
      .map(async (k) => ({
        id: k,
        mii: (await localforage.getItem(k)) as string,
        meta: await details(k),
      }))
  );

  const count = new Html("small").attr({ role: "status" });
  const heading = new Html("header").class("library-heading").appendMany(
    new Html("div").appendMany(new Html("h2").text("Mii library"), count)
  ).appendTo(libraryList);
  const countLabel = (n: number) => `${n} ${n === 1 ? "character" : "characters"}`;
  count.text(countLabel(miis.length));

  if (miis.length === 0) {
    libraryList.append(
      new Html("section").class("library-welcome").appendMany(
        new Html("img").attr({ src: "miicraft.svg", alt: "", width: "96", height: "96" }),
        new Html("h3").text("Make your first Mii"),
        new Html("p").text("Start from scratch, or bring in a character from a file or QR code."),
        new Html("div").class("welcome-actions").appendMany(
          AddButtonSounds(new Html("button").class("craft-primary").text("Start from scratch").on("click", newFromScratch)),
          AddButtonSounds(new Html("button").text("More ways to create").on("click", miiCreateDialog))
        )
      )
    );
  } else {
    const emptyResult = new Html("p").class("library-no-results")
      .text("No matching Miis. Try another name.").appendTo(libraryList);
    emptyResult.elm.hidden = true;
    const search = new Html("input").attr({
      type: "search", placeholder: "Search names or tags", "aria-label": "Search names or tags",
    }).appendTo(heading);
    const sort = document.createElement("select");
    sort.setAttribute("aria-label", "Library sort order");
    for (const [label, value] of [["Oldest first","old"],["Newest first","new"],["Name A–Z","name"],["Favorites first","favorite"]])
      sort.add(new Option(label, value));
    sort.value = localStorage.getItem("library-sort") || "old";
    heading.elm.append(sort);
    const favorites = document.createElement("input");
    favorites.type = "checkbox";
    const favLabel = document.createElement("label");
    favLabel.append(favorites, " Favorites"); heading.elm.append(favLabel);
    const filter = () => {
      const term = (search.elm as HTMLInputElement).value.trim().toLocaleLowerCase();
      let matches = 0;
      for (const card of Array.from(libraryList.elm.querySelectorAll<HTMLElement>(".library-list-mii"))) {
        card.hidden = !card.textContent?.toLocaleLowerCase().includes(term) || (favorites.checked && card.dataset.favorite !== "true");
        if (!card.hidden) matches++;
      }
      count.text(matches !== miis.length ? `${matches} of ${countLabel(miis.length)}` : countLabel(miis.length));
      emptyResult.elm.hidden = matches !== 0;
    };
    favorites.onchange = filter;
    search.on("input", filter);
    const reorder = () => {
      const cards = Array.from(libraryList.elm.querySelectorAll<HTMLElement>(".library-list-mii"));
      cards.sort((a,b) => {
        if (sort.value === "name") return (a.dataset.name ?? "").localeCompare(b.dataset.name ?? "");
        if (sort.value === "favorite" && a.dataset.favorite !== b.dataset.favorite) return a.dataset.favorite === "true" ? -1 : 1;
        return (sort.value === "new" ? -1 : 1) * (Number(a.dataset.order) - Number(b.dataset.order));
      });
      libraryList.elm.append(...cards);
    };
    sort.onchange = () => { localStorage.setItem("library-sort", sort.value); reorder(); };
    queueMicrotask(() => { reorder(); window.LazyLoad.update(); });
  }
  let miiErrorCount = 0,
    miiCount = 0;
  for (const mii of miis) {
    let miiContainer = new Html("button").class("library-list-mii");
    miiContainer.elm.dataset.order = String(miiCount + miiErrorCount);

    AddButtonSounds(miiContainer);

    try {
      const miiData = new Mii(Buffer.from(mii.mii, "base64"));
      // prevent error when importing converted Wii-era data
      miiData.unknown1 = 0;
      miiData.unknown2 = 0;

      let specialMii = false;
      if (
        miiData.consoleMAC[0] === 47 &&
        miiData.consoleMAC[1] === 249 &&
        miiData.consoleMAC[2] === 22 &&
        miiData.consoleMAC[3] === 28 &&
        miiData.consoleMAC[4] === 250 &&
        miiData.consoleMAC[5] === 173
      ) {
        miiContainer
          .classOn("highlight")
          .style({ "--selection-color": "#ffbf00" });
        specialMii = true;
      }

      // if (miiData)
      //   console.log(
      //     miiData.miiName + "'s birthPlatform:",
      //     miiData.deviceOrigin
      //   );

      miiContainer.style({
        "--color": MiiFavoriteColorIconTable[miiData.favoriteColor].top,
      });

      let extraData = "";
      // hat
      if (miiData.extHatType !== 0) {
        extraData += `&${Config.renderer.hatTypeParam}=${encodeURIComponent(
          miiData.extHatType + Config.renderer.hatTypeAdd
        )}&${Config.renderer.hatColorParam}=${encodeURIComponent(
          miiData.extHatColor + Config.renderer.hatColorAdd
        )}`;
      }

      let miiImage = new Html("img").class("lazy").attr({
        alt: "",
        "data-src":
          miiIconUrl(miiData, "library", "variableiconbody", 180, miiCount) +
          extraData,
      });

      // Special
      if (
        miiData.normalMii === false ||
        miiData.favorite === true ||
        specialMii
      ) {
        const star = new Html("i")
          .style({ position: "absolute", top: "-22px", right: "-18px" })

          .appendTo(miiContainer);

        if (miiData.favorite === true) {
          star.html(EditorIcons.favorite).style({ color: cPantsColorRedHex });
        }
        if (miiData.normalMii === false || specialMii) {
          star.html(EditorIcons.special).style({ color: cPantsColorGoldHex });
        }
      }

      let miiName = new Html("span").text(miiData.miiName);
      const favorite = mii.meta.favorite ?? miiData.favorite;
      miiContainer.elm.dataset.favorite = String(favorite);
      miiContainer.elm.dataset.name = miiData.miiName;
      if (favorite) miiName.text("★ " + miiData.miiName);

      let miiEditCallback = miiSelect(mii, miiData, specialMii);

      miiContainer.on("click", async () => {
        if (hasMiiErrored === true) {
          Modal.modal(
            "Oops",
            "This Mii hasn't loaded correctly. Do you still want to try and manage it?",
            "body",
            {
              text: "Cancel",
            },
            {
              callback(e) {
                miiEditCallback();
              },
              text: "Yes",
            },
            {
              text: "No",
            }
          );
          return;
        }

        miiEditCallback();
      });

      let hasMiiErrored = false;

      miiImage.on("error", () => {
        // prevent looping error load
        if (hasMiiErrored === true) return;
        miiImage.attr({
          src: "data:image/svg+xml," + encodeURIComponent(EditorIcons.error),
        });
        hasMiiErrored = true;
      });
      miiImage.on("load", () => {
        setTimeout(() => {
          // only play 50% of the time lol
          if (RandomInt(2) !== 0) return;
          playSound(`load${RandomInt(4) + 1}`);
        }, RandomInt(200));
      });

      miiContainer.appendMany(miiImage, miiName).appendTo(libraryList);
      if (mii.meta.tags?.length) miiContainer.append(new Html("small").text(mii.meta.tags.join(" · ")));

      requestAnimationFrame(() => {
        if (highlightMiiId !== undefined) {
          if (highlightMiiId === mii.id) {
            miiContainer.classOn("highlight");

            setTimeout(() => {
              if (specialMii === false) miiContainer.classOff("highlight");
            }, 2000);

            const mc = miiContainer.elm;
            mc.closest(".library-list")!.scroll({
              top:
                mc.getBoundingClientRect().top +
                mc.getBoundingClientRect().height,
              behavior: "smooth",
            });
          }
        }
      });

      miiCount++;
    } catch (e: unknown) {
      console.log("Oops", e);
      miiErrorCount++;

      let miiImage = new Html("img").attr({
        src: "data:image/svg+xml," + encodeURIComponent(EditorIcons.error),
      });
      let miiName = new Html("span").text("?");

      miiContainer.appendMany(miiImage, miiName).appendTo(libraryList);

      miiContainer.on("click", async () => {
        Modal.modal(
          "Oops",
          "This Mii might be corrupted. Choose an option below.",
          "body",
          {
            text: "Cancel",
          },
          {
            text: "Download a copy",
            callback(e) {
              console.log(mii);
              saveArrayBuffer(
                Buffer.from(mii.mii, "base64").buffer,
                mii.id + ".miic"
              );
            },
          },
          {
            text: "Download a copy (Base64 encoded)",
            callback(e) {
              console.log(mii);
              saveArrayBuffer(
                Buffer.from(mii.mii).buffer,
                mii.id + ".miic.txt"
              );
            },
          },
          {
            text: "Delete",
            callback(e) {
              Modal.modal(
                "Warning",
                "Are you sure you want to delete this Mii?",
                "body",
                {
                  async callback(e) {
                    await deleteCharacter(mii.id);
                    await shutdown();
                    Library();
                  },
                  text: "Yes",
                  type: "danger",
                },
                {
                  text: "No",
                }
              );
            },
          }
        );
      });
    }
  }

  if (miiErrorCount > 0) {
    Modal.modal(
      "Error",
      `It appears that ${miiErrorCount} of your Miis have failed to load. Their data may be corrupted.\n\nIf you'd like to try and recover the Mii data, you can select the Miis with errors and choose to either save a copy or delete them.`,
      "body",
      ...buttonsOkCancel
    );
  }

  window.LazyLoad.update();

  sidebar.appendMany(
    new Html("div").class("sidebar-buttons").appendMany(
      AddButtonSounds(new Html("button").text("Drafts").on("click", drafts)),
      AddButtonSounds(new Html("button").text("Batch export").on("click", () => batchExport(miis))),
      AddButtonSounds(
        new Html("button").class("craft-primary").text("Create Mii").on("click", async () => {
          miiCreateDialog();
        })
      ),
      AddButtonSounds(
        new Html("button").text("Settings").on("click", async () => {
          Settings();
        })
      )
    ),
    new Html("small").class("sidebar-disclaimer").text("MiiCraft is not affiliated with Nintendo.")
  );
}

export type MiiLocalforage = {
  id: string;
  mii: string;
};

export const miiQRConversionWarning = async (miiData: Mii) => {
  if (miiData.hasExtendedColors() === true) {
    let result = await Modal.prompt(
      "Warning",
      "This Mii is using extended Switch colors, but those colors will never show up if you scan this QR Code anywhere outside of this app. Is this OK?",
      "body",
      false
    );
    if (result === false) return false;
  }
  return true;
};

export const miiFFSDWarning = async (miiData: Mii) => {
  if (miiData.hasExtendedColors() === true) {
    let result = await Modal.prompt(
      "Warning",
      'This Mii is using extended Switch colors and/or MiiCreator features, but those features will be lost when converting to FFSD.\nUse "Save MiiCreator data" or "Save CharInfo (Switch) data" if you want to keep the data.\nIs this OK?',
      "body",
      false
    );
    if (result === false) return false;
  }
  return true;
};
