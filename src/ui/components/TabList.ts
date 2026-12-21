import Html from "@datkat21/html";
import { AddButtonSounds } from "../../util/AddButtonSounds";

export interface Tab {
  label?: string;
  icon: string;
  select: (content: Html) => any | Promise<any>;
  update?: boolean;
  type?: string;
}

export enum TabListType {
  Square,
  NotSquare,
}
export function TabList(tabs: Tab[], type: TabListType = TabListType.Square) {
  // const tabContainer = new Html("div").class("tab-container");
  const tabList = new Html("div").class("tab-list");
  const tabContent = new Html("div").class("tab-content");

  function selectTab(
    tabElm: Html,
    tabSelect: (tabContent: Html) => any,
    update: boolean = true
  ) {
    if (update !== false) {
      tabList.qsa(".active")?.forEach((tab) => tab?.classOff("active").attr({ "aria-pressed": "false" }));
      tabElm.classOn("active").attr({ "aria-pressed": "true" });
      tabContent.clear();
      if (type === TabListType.Square && tabElm.elm.title) {
        new Html("h2").class("editor-section-title").text(tabElm.elm.title).appendTo(tabContent);
      }
    }
    tabSelect(tabContent);
  }

  for (const tab of tabs) {
    let tabElm = AddButtonSounds(
      new Html("button")
        .classOn("tab")
        .html(tab.icon)
        .on("click", async () => {
          selectTab(tabElm, tab.select, tab.update!);
        })
        .appendTo(tabList),
      "hover",
      "select_tab"
    );
    if (tab.label) tabElm.attr({ title: tab.label, "aria-label": tab.label });
    if (tab.update !== false) tabElm.attr({ "aria-pressed": "false" });
    switch (type) {
      case TabListType.Square:
        tabElm.classOn("tab-square");
        break;
      case TabListType.NotSquare:
        tabElm.classOn("tab-rectangle");
        break;
    }
    if (typeof tab.type !== "undefined") {
      tabElm.classOn(tab.type);
    }
  }

  selectTab(
    Html.from(tabList.elm.children[0]! as HTMLElement)!,
    tabs[0].select
  );
  // (tabList.elm.children[0]! as HTMLElement).click();

  return { list: tabList, content: tabContent };
}
