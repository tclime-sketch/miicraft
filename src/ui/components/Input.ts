import Html from "@datkat21/html";
import type { MiiEditor } from "../../class/MiiEditor";

// helper input text box to work with the editor ui
export function Input(
  label: string,
  value: string,
  callback: (s: string) => any,
  validate?: (s: string) => boolean,
  editor?: MiiEditor
): Html {
  const id = `mii-field-${label.toLowerCase()}`;
  const hint = new Html("small").id(`${id}-hint`).text("Up to 10 characters.");

  function checkValidity(value: any) {
    if (editor) {
      editor.dirty = true;
      if (validate)
        if (validate(value)) {
          input.classOff("invalid");
          input.attr({ "aria-invalid": "false" });
          hint.text("Up to 10 characters.");
          if (editor) editor.errors.set(label, false);
          callback(value);
        } else {
          input.classOn("invalid");
          input.attr({ "aria-invalid": "true" });
          hint.text(value.trim() ? "Shorten this field to 10 characters or fewer." : `Enter a ${label.toLowerCase()}.`);
          if (editor) editor.errors.set(label, true);
        }
    }
  }
  let input: Html = new Html("input")
    .id(id)
    .attr({ type: "text", value: value, "aria-describedby": `${id}-hint` })
    .on("input", (e) => {
      const target = e.target as HTMLInputElement;
      checkValidity(target.value);
    });
  if (validate) validate(value);
  return new Html("div")
    .class("input-group")
    .appendMany(new Html("label").attr({ for: id }).text(label), input, hint);
}
