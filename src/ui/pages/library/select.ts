import localforage from "localforage";
import { details, detailsKey, characterId, deleteCharacter, saveCharacter } from "../../../util/libraryStore";
import { editCharacter, organize } from "./tools";
import type Mii from "../../../external/mii-js/mii";
import Modal from "../../components/Modal";
import {
  _shutdown,
  Library,
  miiIconUrl,
  type MiiLocalforage,
} from "../Library";
import Html from "@datkat21/html";
import { miiRender } from "./render/renderMenu";
import { miiExportData } from "./export";

export const miiSelect = (
  mii: MiiLocalforage,
  miiData: Mii,
  isSpecial: boolean
) => {
  return async () => {
    const meta = await details(mii.id);
    const favorite = meta.favorite ?? miiData.favorite;
    const modal = Modal.modal(
      miiData.miiName,
      "What would you like to do?",
      "body",
      {
        text: "Edit",
        async callback() {
          if (isSpecial) {
            Modal.modal(
              "Nope",
              "You can't edit Special Miis obtained through Mii Creator.",
              "body",
              { text: "Cancel" },
              { text: "OK" }
            );
          } else {
            await editCharacter(mii.mii, mii.id, meta.original);
          }
        },
      },
      ...(!isSpecial ? [{ text: "Make a variant", async callback() {
        const id = characterId();
        await saveCharacter(id, mii.mii, mii.mii);
        await editCharacter(mii.mii, id, mii.mii);
      } }] : []),
      { text: favorite ? "Remove favorite" : "Favorite", async callback() {
        await localforage.setItem(detailsKey(mii.id), { ...meta, favorite: !favorite });
        await _shutdown()(); await Library(mii.id);
      } },
      { text: "Edit tags", callback: () => organize(mii) },
      ...(meta.original && !isSpecial ? [{ text: "Revert to original", async callback() {
        if (await Modal.prompt("Revert to original?", "Replace the saved character with its original appearance?", "body", true)) {
          await saveCharacter(mii.id, meta.original!);
          await _shutdown()(); await Library(mii.id);
        }
      } }] : []),
      {
        text: "Delete",
        async callback() {
          let scaredIcon: Blob,
            fearfulIcon: Blob,
            reliefIcon: Blob,
            scaredIconURL: string,
            fearfulIconURL: string,
            reliefIconURL: string;

          scaredIcon = await (
            await fetch(miiIconUrl(miiData) + "&expression=10")
          ).blob();
          fearfulIcon = await (
            await fetch(miiIconUrl(miiData) + "&expression=30")
          ).blob();
          reliefIcon = await (
            await fetch(miiIconUrl(miiData) + "&expression=1")
          ).blob();

          scaredIconURL = URL.createObjectURL(scaredIcon);
          fearfulIconURL = URL.createObjectURL(fearfulIcon);
          reliefIconURL = URL.createObjectURL(reliefIcon);

          function release() {
            URL.revokeObjectURL(scaredIconURL);
            URL.revokeObjectURL(fearfulIconURL);
            URL.revokeObjectURL(reliefIconURL);
          }
          function destroy() {
            // cry about it
            disableModal();
            scaredMiiImage.classOn("rotateAndCry");
          }

          function closingCallback() {
            tmpDeleteModal
              .qs(".modal-body")!
              .qsa("*")!
              .forEach((a) => a!.attr({ disabled: true, tabindex: "-1" }));
          }
          function disableModal() {
            closingCallback();
          }
          function closeModal() {
            tmpDeleteModal.class("closing");
            closingCallback();
            setTimeout(() => {
              tmpDeleteModal.cleanup();
            }, 350);
          }

          let tmpDeleteModal = Modal.modal(
            "Warning",
            `Are you sure you want to delete ${miiData.miiName}?`,
            "body"
          );

          // button group
          tmpDeleteModal.qs(".modal-body .flex-group")!.appendMany(
            new Html("button")
              .class("danger")
              .text("Yes")
              .on("click", () => {
                destroy();
                scaredMiiImage.attr({
                  src: fearfulIconURL,
                });
                setTimeout(async () => {
                  closeModal();
                  release();
                  await deleteCharacter(mii.id);
                  await _shutdown()();
                  Library();
                }, 1000);
              }),
            new Html("button").text("No").on("click", () => {
              closeModal();
              release();
            })
          );

          // center
          tmpDeleteModal.qs(".modal-body")!.classOn("flex-group");

          const scaredMiiImage = new Html("img")
            // surprised with open mouth expression
            .attr({ src: scaredIconURL })
            .style({ width: "180px", margin: "-18px auto 0 auto" });

          tmpDeleteModal.qs(".modal-body")!.prepend(scaredMiiImage);
          tmpDeleteModal.qsa("button")!.forEach((item) => {
            const yes = item?.elm.classList.contains("danger");
            item!.on("pointerenter", () => {
              if (yes) {
                scaredMiiImage.attr({
                  src: fearfulIconURL,
                });
              } else {
                scaredMiiImage.attr({
                  src: reliefIconURL,
                });
              }
            });
            item!.on("pointerleave", () => {
              scaredMiiImage.attr({
                src: scaredIconURL,
              });
            });
          });
        },
      },
      {
        text: "Export/Download Data",
        async callback() {
          miiExportData(mii, miiData);
        },
      },
      {
        text: "Render",
        async callback() {
          miiRender(mii, miiData);
        },
      },
      {
        text: "Cancel",
      }
    );

    modal.qs(".modal-body")?.prepend(
      new Html("img")
        .attr({
          src: miiIconUrl(miiData, "preview", "all_body_sugar", 240),
        })
        .style({
          "object-fit": "contain",
          width: "180px",
          height: "240px",
          margin: "-18px auto 0 auto",
        })
    );
  };
};
