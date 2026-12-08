/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  BrowserWindowTracker: "resource:///modules/BrowserWindowTracker.sys.mjs",
});

/**
 * Attribute set on a tab when the same (synced) tab is currently on screen
 * in another window. Selecting it here would move its page away from that
 * other window, so the tab strip gives a hint about it.
 * The look (a small "two windows" icon) is in vertical-tabs.css, behind the
 * "zen.window-sync.indicate-tabs-in-other-windows" pref.
 */
export const SHOWN_IN_OTHER_WINDOW_ATTR = "zen-shown-in-other-window";

// Events after which the set of on-screen tabs may have changed.
const WINDOW_EVENTS = [
  "TabSelect",
  "TabOpen",
  "TabClose",
  "ZenSplitViewTabsSplit",
  "ZenTabRemovedFromSplit",
  "SSWindowClosing",
];

class nsZenTabsInOtherWindows {
  #initialized = false;
  #updateScheduled = false;

  init() {
    if (this.#initialized) {
      return;
    }
    this.#initialized = true;
    Services.obs.addObserver(this, "browser-window-before-show");
  }

  uninit() {
    if (!this.#initialized) {
      return;
    }
    this.#initialized = false;
    Services.obs.removeObserver(this, "browser-window-before-show");
  }

  observe(aSubject, aTopic) {
    if (aTopic === "browser-window-before-show") {
      this.#onWindowBeforeShow(aSubject);
    }
  }

  handleEvent() {
    this.#scheduleUpdate();
  }

  #onWindowBeforeShow(aWindow) {
    for (const eventName of WINDOW_EVENTS) {
      aWindow.addEventListener(eventName, this);
    }
    aWindow.addEventListener(
      "unload",
      () => {
        for (const eventName of WINDOW_EVENTS) {
          aWindow.removeEventListener(eventName, this);
        }
        this.#scheduleUpdate();
      },
      { once: true }
    );
    aWindow.gZenStartup?.promiseInitialized.then(() => this.#scheduleUpdate());
  }

  /**
   * Coalesces bursts of events (a split view selects several tabs, a sync
   * mirrors a tab into every window...) into a single update.
   */
  #scheduleUpdate() {
    if (this.#updateScheduled) {
      return;
    }
    this.#updateScheduled = true;
    Services.tm.dispatchToMainThread(() => {
      this.#updateScheduled = false;
      try {
        this.#update();
      } catch (e) {
        console.error("ZenTabsInOtherWindows:", e);
      }
    });
  }

  /**
   * @returns {Array<Window>} The open windows taking part in window sync.
   */
  get #syncedWindows() {
    return lazy.BrowserWindowTracker.orderedWindows.filter(
      win =>
        !win.closed &&
        !win._zenClosingWindow &&
        win.gZenWindowSync &&
        win.gBrowser
    );
  }

  /**
   * @param {Window} aWindow
   * @returns {Set<string>} Sync ids of the tabs on screen in the window
   *   (several of them for a split view).
   */
  #getShownTabIds(aWindow) {
    const ids = new Set();
    for (const browser of aWindow.gBrowser.selectedBrowsers) {
      const tab = aWindow.gBrowser.getTabForBrowser(browser);
      if (tab?.id && !tab.hasAttribute("zen-empty-tab")) {
        ids.add(tab.id);
      }
    }
    return ids;
  }

  #getAllTabs(aWindow) {
    return aWindow.gZenWorkspaces?.allStoredTabs ?? aWindow.gBrowser.tabs;
  }

  #update() {
    const windows = this.#syncedWindows;
    const shownIdsByWindow = new Map(
      windows.map(win => [win, this.#getShownTabIds(win)])
    );
    for (const win of windows) {
      const shownElsewhere = new Set();
      for (const [otherWin, ids] of shownIdsByWindow) {
        if (otherWin !== win) {
          for (const id of ids) {
            shownElsewhere.add(id);
          }
        }
      }
      for (const tab of this.#getAllTabs(win)) {
        tab.toggleAttribute(
          SHOWN_IN_OTHER_WINDOW_ATTR,
          shownElsewhere.has(tab.id)
        );
      }
    }
  }
}

export const ZenTabsInOtherWindows = new nsZenTabsInOtherWindows();
