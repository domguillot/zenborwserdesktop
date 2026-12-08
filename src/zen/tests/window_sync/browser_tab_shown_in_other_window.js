/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const ATTR = "zen-shown-in-other-window";

add_task(async function test_TabShownInOtherWindowIsMarked() {
  await withNewTabAndWindow(async (newTab, win) => {
    const otherCopy = gZenWindowSync.getItemFromWindow(win, newTab.id);
    const originalTab = gBrowser.selectedTab;

    Assert.ok(
      !otherCopy.hasAttribute(ATTR),
      "A background tab is not marked in the other window"
    );

    gBrowser.selectedTab = newTab;
    await TestUtils.waitForCondition(
      () => otherCopy.hasAttribute(ATTR),
      "The copy in the other window is marked once the tab is shown here"
    );
    Assert.ok(
      !newTab.hasAttribute(ATTR),
      "The tab is not marked in the window that shows it"
    );

    gBrowser.selectedTab = originalTab;
    await TestUtils.waitForCondition(
      () => !otherCopy.hasAttribute(ATTR),
      "The mark goes away once the tab is no longer shown"
    );
  });
});

add_task(async function test_MarkClearedWhenOtherWindowCloses() {
  const newTab = gBrowser.addTrustedTab("https://example.com/", {
    inBackground: true,
  });
  await withNewSyncedWindow(async win => {
    let otherCopy;
    await TestUtils.waitForCondition(
      () => (otherCopy = gZenWindowSync.getItemFromWindow(win, newTab.id)),
      "The tab is mirrored into the new window"
    );
    win.gBrowser.selectedTab = otherCopy;
    await TestUtils.waitForCondition(
      () => newTab.hasAttribute(ATTR),
      "The tab is marked here while the other window shows it"
    );
  });
  await TestUtils.waitForCondition(
    () => !newTab.hasAttribute(ATTR),
    "The mark goes away once the other window is closed"
  );
  const tabClosing = BrowserTestUtils.waitForTabClosing(newTab);
  BrowserTestUtils.removeTab(newTab);
  await tabClosing;
});
