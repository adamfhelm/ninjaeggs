const SITE_TAB = "ninjaeggs-site";

/**
 * Brings the learner's own site to the front, in the tab it's already in. If that tab is closed, it opens a new one.
 * The names let the two tabs find each other: the site's "Back to Ninjaeggs" button looks for a tab called "ninjaeggs".
 */
export function goToSite(url: string) {
  window.name = "ninjaeggs";
  const tab = window.open("", SITE_TAB);
  if (!tab) return window.location.assign(url); // new tabs are blocked
  let isNew = false;
  try {
    isNew = tab.location.href === "about:blank";
  } catch { /* their site is already in it, and we're not allowed to look */ }
  if (isNew) tab.location.href = url;
}
