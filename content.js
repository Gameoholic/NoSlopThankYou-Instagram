// run once
removeReelsButton();
removeAlsoFromMetaButton();
removeCaughtUp();
removePostCaughtUp();
removeSuggestedForYou();
// handle React re-renders
const observer = new MutationObserver(() => {
  removeReelsButton();
  removeAlsoFromMetaButton();
  removeCaughtUp();
  removePostCaughtUp();
  removeSuggestedForYou();
});
observer.observe(document.body, {
  childList: true,
  subtree: true
});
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
      if (buttonDiv) {
        buttonDiv.style.display = "none";
      }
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

  // Walk up until we find a div that has BOTH the "Suggested for you" header
  // AND the accounts list (identified by a Follow button) as descendants
  let container = suggestedSpan.closest('div');
  while (container && container.parentElement) {
    const hasFollowButton = container.querySelector('button');
    const hasSuggestedText = container.querySelector('span');
    if (hasFollowButton && hasSuggestedText) {
      break;
    }
    container = container.parentElement;
  }
  if (container) {
    container.style.display = "none";
  }
}