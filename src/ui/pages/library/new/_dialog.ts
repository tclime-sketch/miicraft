import Html from "@datkat21/html";
import Modal from "../../../components/Modal";
import { importFiles } from "../tools";
import { newFromScratch } from "./fromScratch";
import { newFromQRCode } from "./qrCode";
import { newFromNNID, newFromPNID } from "./nnidPnid";
import { newFromLookalike } from "./lookalike";
import { newFromRandonNNID } from "./randomNnid";

export const miiCreateDialog = () => {
  const m = Modal.modal(
    "New Mii",
    "How would you like to create the Mii?",
    "body",
    {
      text: "From Scratch",
      type: "primary",
      callback: () => {
        newFromScratch();
      },
    },
    {
      text: "QR Code",
      callback: () => {
        newFromQRCode();
      },
    },
    {
      text: "FFSD/MiiCreator data",
      callback: () => {
        const input = document.createElement("input");
        input.type = "file";
        input.multiple = true;
        input.accept = ".ffsd,.cfsd,.miic";
        input.onchange = () => importFiles(Array.from(input.files ?? []));
        input.click();
      },
    },
    {
      text: "Enter NNID/PNID",
      callback: () => {
        Modal.modal(
          "Enter NNID/PNID",
          "Select a service to look up",
          "body",
          {
            text: "Cancel",
          },
          {
            text: "Enter Nintendo Network ID",
            callback(e) {
              newFromNNID();
            },
          },
          {
            text: "Enter Pretendo Network ID",
            callback(e) {
              newFromPNID();
            },
          }
        );
      },
    },
    {
      text: "Choose a look-alike",
      callback: () => {
        newFromLookalike();
      },
    },
    {
      text: "Random NNID",
      callback: () => {
        newFromRandonNNID();
      },
    },
    {
      text: "Cancel",
    }
  );
  m.qs(".modal-body")!.styleJs({ maxWidth: "600px" });
};
