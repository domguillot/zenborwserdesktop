// ==UserScript==
// @name           Zen : onglets affichés dans une autre fenêtre
// @description    Avec la synchronisation des fenêtres, marque d'une icône les onglets affichés en ce moment dans une autre fenêtre.
// ==/UserScript==

/* Mod pour fx-autoconfig (https://github.com/MrOtherGuy/fx-autoconfig).
 * Chargé une seule fois, avant la première fenêtre, comme tout fichier .sys.mjs
 * du dossier chrome/JS. L'apparence est dans CSS/zenTabsInOtherWindows.uc.css.
 *
 * Avec la synchronisation des fenêtres de Zen, toutes les fenêtres listent les
 * mêmes onglets, mais une page ne vit que dans une fenêtre à la fois :
 * sélectionner un onglet affiché ailleurs déplace la page. Ce module pose
 * l'attribut zen-shown-in-other-window sur les onglets dans ce cas. */

const ATTR = "zen-shown-in-other-window";

// Événements après lesquels les onglets affichés peuvent avoir changé.
const WINDOW_EVENTS = [
  "TabSelect",
  "TabOpen",
  "TabClose",
  "ZenSplitViewTabsSplit",
  "ZenTabRemovedFromSplit",
  "SSWindowClosing",
];

const ZenTabsInOtherWindows = {
  _windows: new WeakSet(),
  _updateScheduled: false,

  init() {
    Services.obs.addObserver(this, "browser-window-before-show");
    // Au cas où une fenêtre serait déjà ouverte au chargement du module.
    for (const win of Services.wm.getEnumerator("navigator:browser")) {
      this._watchWindow(win);
    }
  },

  observe(aSubject, aTopic) {
    if (aTopic === "browser-window-before-show") {
      this._watchWindow(aSubject);
    }
  },

  handleEvent() {
    this._scheduleUpdate();
  },

  _watchWindow(aWindow) {
    if (this._windows.has(aWindow)) {
      return;
    }
    this._windows.add(aWindow);
    for (const eventName of WINDOW_EVENTS) {
      aWindow.addEventListener(eventName, this);
    }
    aWindow.addEventListener(
      "unload",
      () => {
        for (const eventName of WINDOW_EVENTS) {
          aWindow.removeEventListener(eventName, this);
        }
        this._scheduleUpdate();
      },
      { once: true }
    );
    const ready = aWindow.gZenStartup?.promiseInitialized;
    if (ready) {
      ready.then(() => this._scheduleUpdate());
    } else {
      aWindow.addEventListener("load", () => this._scheduleUpdate(), {
        once: true,
      });
    }
  },

  // Regroupe les rafales d'événements en une seule mise à jour.
  _scheduleUpdate() {
    if (this._updateScheduled) {
      return;
    }
    this._updateScheduled = true;
    Services.tm.dispatchToMainThread(() => {
      this._updateScheduled = false;
      try {
        this._update();
      } catch (e) {
        console.error("zenTabsInOtherWindows:", e);
      }
    });
  },

  // Fenêtres ouvertes qui participent à la synchronisation.
  _syncedWindows() {
    const windows = [];
    for (const win of Services.wm.getEnumerator("navigator:browser")) {
      if (
        !win.closed &&
        !win._zenClosingWindow &&
        win.gZenWindowSync &&
        win.gBrowser
      ) {
        windows.push(win);
      }
    }
    return windows;
  },

  // Identifiants des onglets à l'écran dans la fenêtre (plusieurs en split view).
  _shownTabIds(aWindow) {
    const ids = new Set();
    const browsers = aWindow.gBrowser.selectedBrowsers ?? [
      aWindow.gBrowser.selectedBrowser,
    ];
    for (const browser of browsers) {
      const tab = aWindow.gBrowser.getTabForBrowser(browser);
      if (tab?.id && !tab.hasAttribute("zen-empty-tab")) {
        ids.add(tab.id);
      }
    }
    return ids;
  },

  _allTabs(aWindow) {
    return aWindow.gZenWorkspaces?.allStoredTabs ?? aWindow.gBrowser.tabs;
  },

  _update() {
    const windows = this._syncedWindows();
    const shownIdsByWindow = new Map(
      windows.map(win => [win, this._shownTabIds(win)])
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
      for (const tab of this._allTabs(win)) {
        tab.toggleAttribute(ATTR, shownElsewhere.has(tab.id));
      }
    }
  },
};

ZenTabsInOtherWindows.init();
