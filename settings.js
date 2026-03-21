const DEFAULT_SETTINGS = {
  removeReelsButton: true,
  removeAlsoFromMeta: true,
  removeCaughtUp: true,
  removePostCaughtUp: true,
  removeSuggestedForYou: true,
};

const LABELS = {
  removeReelsButton:    { label: "Hide Reels & Explore buttons", desc: "Hide Reels & Explore buttons from the left sidebar" },
  removeAlsoFromMeta:   { label: "Hide 'Also from Meta' button", desc: "Removes the 'Also from Meta' button from the bottom left" },
  removeCaughtUp:       { label: "Hide 'You're all caught up'", desc: "Removes the caught-up banner that appears right before the suggested reels/posts" },
  removePostCaughtUp:   { label: "Hide suggested reels/posts", desc: "Hides all reels and posts below the caught-up banner, AKA from accounts you don't follow" },
  removeSuggestedForYou:{ label: "Hide suggested accounts", desc: "Removes the 'Suggested For You' suggested accounts sidebar panel to the right" },
};

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("toggles");

  chrome.storage.local.get("settings", (result) => {
    const settings = { ...DEFAULT_SETTINGS, ...result.settings };

    Object.entries(LABELS).forEach(([key, { label, desc }]) => {
      const row = document.createElement("div");
      row.className = "row";

      const text = document.createElement("div");
      text.className = "text";
      text.innerHTML = `<div class="label">${label}</div><div class="desc">${desc}</div>`;

      const toggle = document.createElement("label");
      toggle.className = "toggle";

      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = settings[key];
      input.addEventListener("change", () => {
        settings[key] = input.checked;
        chrome.storage.local.set({ settings });
        row.classList.toggle("disabled", !input.checked);
      });

      const slider = document.createElement("span");
      slider.className = "slider";

      toggle.appendChild(input);
      toggle.appendChild(slider);
      row.appendChild(text);
      row.appendChild(toggle);
      if (!settings[key]) row.classList.add("disabled");
      container.appendChild(row);
    });
  });
});