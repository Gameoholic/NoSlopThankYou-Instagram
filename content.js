const DEFAULT_SETTINGS = {
  removeReelsButton: true,
  removeAlsoFromMeta: true,
  removeCaughtUp: true,
  removePostCaughtUp: true,
  removeSuggestedForYou: true,
  blockedStoryUsers: [],
};

chrome.storage.local.get("settings", (result) => {
  const settings = { ...DEFAULT_SETTINGS, ...result.settings };
  init(settings);
});

function init(settings) {
  run(settings);
  const observer = new MutationObserver(() => run(settings));
  observer.observe(document.body, { childList: true, subtree: true });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.settings) {
      const updated = { ...DEFAULT_SETTINGS, ...changes.settings.newValue };
      run(updated);
    }
  });
}

function run(settings) {
  if (settings.removeReelsButton) removeReelsButton();
  if (settings.removeAlsoFromMeta) removeAlsoFromMetaButton();
  if (settings.removeCaughtUp) removeCaughtUp();
  if (settings.removePostCaughtUp) removePostCaughtUp();
  if (settings.removeSuggestedForYou) removeSuggestedForYou();
  if (settings.blockedStoryUsers && settings.blockedStoryUsers.length > 0) {
    removeBlockedStories(settings.blockedStoryUsers);
  }
}

function removeBlockedStories(blockedUsers) {
  const normalized = blockedUsers.map(u => u.trim().toLowerCase());
  // Story items have aria-label="Story by USERNAME, ..."
  const storyDivs = document.querySelectorAll('[aria-label^="Story by "]');
  storyDivs.forEach(el => {
    const label = el.getAttribute("aria-label") || "";
    // Extract username from "Story by USERNAME, ..."
    const match = label.match(/^Story by ([^,]+)/i);
    if (match) {
      const username = match[1].trim().toLowerCase();
      if (normalized.includes(username)) {
        // Hide the parent <li> so the slot disappears entirely
        const li = el.closest("li");
        if (li) li.style.display = "none";
      }
    }
  });
}

function removeReelsButton() {
  const links = document.querySelectorAll("a");
  const linksToBlock = ["/reels/", "/explore/"];
  links.forEach(link => {
    if (link.href && linksToBlock.some(toBlock => link.href.includes(toBlock))) {
      link.style.display = "none";
    }
  });
}

function removeAlsoFromMetaButton() {
  const svgIcons = document.querySelectorAll('svg[aria-label="Also from Meta"]');
  svgIcons.forEach(svgIcon => {
    const parentLink = svgIcon.closest('a');
    if (parentLink) {
      parentLink.style.display = "none";
    } else {
      const buttonDiv = svgIcon.closest('div[role="button"]');
      if (buttonDiv) buttonDiv.style.display = "none";
    }
  });
}

function removeCaughtUp() {
  const spans = Array.from(document.querySelectorAll('span'));
  spans.forEach(span => {
    if (span.textContent.trim() === "You're all caught up") {
      let topDiv = span.closest('div');
      while (topDiv && !topDiv.querySelector('h3')) {
        topDiv = topDiv.parentElement;
      }
      if (topDiv) {
        topDiv.style.display = "none";
        topDiv.dataset.caughtUpBlock = "true";
      }
    }
  });
}

function removePostCaughtUp() {
  const spans = Array.from(document.querySelectorAll('span'));
  const caughtUpSpan = spans.find(span => span.textContent.trim() === "You're all caught up");
  if (!caughtUpSpan) return;
  let caughtUpBlock = caughtUpSpan.closest('div');
  while (caughtUpBlock && !caughtUpBlock.querySelector('h3')) {
    caughtUpBlock = caughtUpBlock.parentElement;
  }
  if (!caughtUpBlock) return;
  const feedContainer = caughtUpBlock.parentElement;
  if (!feedContainer) return;
  let sibling = caughtUpBlock.nextElementSibling;
  while (sibling) {
    sibling.style.display = "none";
    sibling = sibling.nextElementSibling;
  }
}

function removeSuggestedForYou() {
  const spans = Array.from(document.querySelectorAll('span'));
  const suggestedSpan = spans.find(span => span.textContent.trim() === "Suggested for you");
  if (!suggestedSpan) return;
  let container = suggestedSpan.closest('div');
  while (container && container.parentElement) {
    const hasFollowButton = container.querySelector('button');
    const hasSuggestedText = container.querySelector('span');
    if (hasFollowButton && hasSuggestedText) break;
    container = container.parentElement;
  }
  if (container) container.style.display = "none";
}