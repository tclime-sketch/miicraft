import Html from "@datkat21/html";
import { AddButtonSounds } from "../../util/AddButtonSounds";
import { playSound } from "../../class/audio/SoundManager";

export type ModalButton = {
  text: string;
  callback?: (e: Event) => any | Promise<any>;
  type?: string;
};

export const buttonsOkCancel = [
  { callback() {}, text: "Cancel" },
  { callback() {}, text: "OK" },
];

export default {
  modal: function (
    title: string,
    content: string | Html,
    parent = "body",
    ...buttons: ModalButton[]
  ) {
    if (content === undefined && title) {
      content = "" + title;
      title = "Alert";
    }

    let modalContent = new Html("div").class("modal-content");
    let modalHeader = new Html("div").class("modal-header");
    let modalBody = new Html("div").class("modal-body");
    modalContent.appendMany(modalHeader, modalBody);

    const opener = document.activeElement as HTMLElement | null;
    const x = new Html("div").class("modal").attr({
      role: "dialog", "aria-modal": "true", "aria-label": title, tabindex: "-1",
    }).append(modalContent);

    new Html("span").text(title).appendTo(modalHeader);
    if (content instanceof Html === false) {
      new Html("span").text(content).appendTo(modalBody);
    } else {
      content.appendTo(modalBody);
    }
    new Html("div").class("flex-group").appendTo(modalBody);

    for (let i = 0; i < buttons.length; i++) {
      let button = buttons[i];
      if (!button.text) throw new Error("Invalid button configuration");

      if (button.text === "Cancel") {
        let isClosing = false;
        const closeButtonHandler = (e: Event) => {
          // sometimes duplicated events
          const t = e.target as HTMLElement;
          if (t == null) return;
          if (
            t.closest(".modal-content") &&
            !t.classList.contains("close-button")
          )
            return;
          if (isClosing) return;
          playSound("back");
          isClosing = true;
          x.classOn("closing");
          setTimeout(() => {
            x.cleanup();
            if (opener?.isConnected) opener.focus();
            if (typeof button.callback === "function") button.callback(e);
          }, 350);
        };
        AddButtonSounds(
          new Html("button")
            .class("close-button")
            .attr({ "aria-label": `Close ${title}`, title: "Close (Esc)" })
            .appendTo(modalHeader)
            .on("click", closeButtonHandler),
          "hover",
          "back"
        );
        x.on("click", (e) => {
          closeButtonHandler(e);
        });
        continue;
      }
      const b = AddButtonSounds(
        new Html("button").text(button.text).on("click", (e: any) => {
          x.class("closing");
          closingCallback();
          setTimeout(() => {
            x.cleanup();
            if (opener?.isConnected) opener.focus();
            if (typeof button.callback === "function") button.callback(e);
          }, 350);
        })
      );

      if (button.type && button.type === "primary") b.class("primary");
      if (button.type && button.type === "danger") b.class("danger");

      b.appendTo(modalContent.elm.querySelector(".flex-group")! as HTMLElement);
    }

    function closingCallback() {
      x.qsa("a,button,div")!.forEach((a) =>
        a!.attr({ disabled: true, tabindex: "-1" })
      );
    }

    x.appendTo(parent);

    const focusable = () => Array.from(x.elm.querySelectorAll<HTMLElement>(
      'a[href], button, input, textarea, select, summary, [tabindex="0"]'
    )).filter(el => !el.matches(":disabled, [tabindex='-1']") && el.checkVisibility());
    x.elm.addEventListener("keydown", e => {
      if ((e.target as HTMLElement).closest(".modal") !== x.elm) return;
      if (e.key === "Escape") {
        x.elm.querySelector<HTMLButtonElement>(".close-button")?.click();
      } else if (e.key === "Tab") {
        const controls = focusable();
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!first || document.activeElement === (e.shiftKey ? first : last)) {
          e.preventDefault();
          (e.shiftKey ? last : first)?.focus();
        }
      }
    });
    requestAnimationFrame(() => {
      const controls = focusable();
      (controls.find(el => el.matches("input")) ?? controls[0] ?? x.elm).focus();
    });

    return x;
  },
  alert: function (
    title: any,
    content: any,
    parent = "body",
    selectable = false
  ) {
    return new Promise((res, _rej) => {
      let p = parent;
      if (selectable) {
        new Html("div").class("modal-selectable").appendTo("body");
        p = ".modal-selectable";
      }
      this.modal(
        title,
        content,
        p,
        {
          text: "OK",
          callback: (_: any) => {
            res(true);
            Html.qs(".modal-selectable")?.cleanup();
          },
        },
        {
          text: "Cancel",
          callback: (_: any) => {
            res(false);
            Html.qs(".modal-selectable")?.cleanup();
          },
        }
      );
    });
  },
  prompt: function (
    title: any,
    content: any,
    parent = "body",
    dangerous = false
  ) {
    return new Promise((res, _rej) => {
      var m = this.modal(
        title,
        content,
        parent,
        {
          text: "Yes",
          type: dangerous ? "danger" : "primary",
          callback: (_: any) => res(true),
        },
        {
          text: "No",
          callback: (_: any) => res(false),
        },
        {
          text: "Cancel",
          callback: (_: any) => res(false),
        }
      );
      m.qs(".modal-body")!.classOn("flex-group");
    });
  },
  input: function (
    title: any,
    description: any,
    placeholder: any,
    parent = "body",
    isPassword = false,
    value = ""
  ): Promise<string | false> {
    return new Promise((res, _rej) => {
      let wrapper = new Html("div").class("col");
      let modal = this.modal(
        title,
        wrapper,
        parent,
        {
          text: "OK",
          type: "primary",
          callback: (_: any) => {
            res((input.elm as HTMLInputElement).value);
          },
        },
        {
          text: "Cancel",
          callback: (_: any) => res(false),
        }
      );

      new Html("span").text(description).appendTo(wrapper);
      let input = new Html("input")
        .attr({
          placeholder,
          value,
          type: isPassword === true ? "password" : "text",
        })
        .on("keyup", (e) => {
          const ev = e as KeyboardEvent;
          if (ev.key === "Enter") {
            // submit modal
            modal.class("closing");
            setTimeout(() => {
              modal.cleanup();
              res((input.elm as HTMLInputElement).value);
            }, 350);
          }
        })
        .appendTo(wrapper);
    });
  },
};
