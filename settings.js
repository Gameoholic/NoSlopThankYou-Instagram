const DEFAULT_SETTINGS = {
  removeReelsButton: true,
  removeAlsoFromMeta: true,
  removeCaughtUp: true,
  removePostCaughtUp: true,
  removeSuggestedForYou: true,
  blockedStoryUsers: [],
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
  const usernameInput = document.getElementById("username-input");
  const addBtn = document.getElementById("add-btn");
  const blockedList = document.getElementById("blocked-list");

  chrome.storage.local.get("settings", (result) => {
    const settings = { ...DEFAULT_SETTINGS, ...result.settings };

    // --- Toggles ---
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

    // --- Story blocker ---
    renderBlockedList(settings.blockedStoryUsers);

    function saveAndRefresh() {
      chrome.storage.local.set({ settings });
      renderBlockedList(settings.blockedStoryUsers);
    }

    function addUser() {
      const raw = usernameInput.value.trim().replace(/^@/, "").toLowerCase();
      if (!raw) return;
      if (!settings.blockedStoryUsers.includes(raw)) {
        settings.blockedStoryUsers.push(raw);
        saveAndRefresh();
      }
      usernameInput.value = "";
      usernameInput.focus();
    }

    addBtn.addEventListener("click", addUser);
    usernameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") addUser();
    });

    function renderBlockedList(users) {
      blockedList.innerHTML = "";
      if (!users || users.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "No users blocked yet.";
        blockedList.appendChild(empty);
        return;
      }
      users.forEach((username) => {
        const item = document.createElement("div");
        item.className = "blocked-user";

        const name = document.createElement("span");
        name.className = "blocked-username";
        name.textContent = username;

        const removeBtn = document.createElement("button");
        removeBtn.className = "remove-btn";
        removeBtn.title = "Remove";
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", () => {
          settings.blockedStoryUsers = settings.blockedStoryUsers.filter(u => u !== username);
          saveAndRefresh();
        });

        item.appendChild(name);
        item.appendChild(removeBtn);
        blockedList.appendChild(item);
      });
    }
  });
});