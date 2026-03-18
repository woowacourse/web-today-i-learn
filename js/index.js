const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");
const dateInput = document.querySelector("#til-date");
const titleInput = document.querySelector("#til-title");
const contentInput = document.querySelector("#til-content");
const splash = document.querySelector("#splash");
const splashStartButton = document.querySelector("#splash-start");
let splashAutoTimer;

const hideSplash = () => {
  if (
    !splash ||
    splash.classList.contains("is-hidden") ||
    splash.classList.contains("is-hiding")
  ) {
    return;
  }

  if (splashAutoTimer) {
    clearTimeout(splashAutoTimer);
    splashAutoTimer = null;
  }

  splash.classList.add("is-hiding");
  splash.setAttribute("aria-hidden", "true");
  document.body.classList.remove("splash-open");

  try {
    localStorage.setItem("tilSplashSeen", "true");
  } catch (error) {}

  const finalize = () => {
    splash.classList.remove("is-hiding");
    splash.classList.add("is-hidden");
    document.documentElement.classList.add("splash-skip");
  };

  const handleTransitionEnd = (event) => {
    if (event.target === splash && event.propertyName === "opacity") {
      splash.removeEventListener("transitionend", handleTransitionEnd);
      finalize();
    }
  };

  splash.addEventListener("transitionend", handleTransitionEnd);
  setTimeout(() => {
    if (!splash.classList.contains("is-hidden")) {
      finalize();
    }
  }, 600);
};

if (splash) {
  let hasSeenSplash = false;
  try {
    hasSeenSplash = localStorage.getItem("tilSplashSeen") === "true";
  } catch (error) {}

  if (!hasSeenSplash) {
    document.body.classList.add("splash-open");
    splash.setAttribute("aria-hidden", "false");
    splashStartButton?.focus();
    splashAutoTimer = setTimeout(() => {
      hideSplash();
    }, 1000);
  } else {
    splash.classList.add("is-hidden");
    splash.setAttribute("aria-hidden", "true");
    document.documentElement.classList.add("splash-skip");
  }

  splashStartButton?.addEventListener("click", hideSplash);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === "Escape") {
      hideSplash();
    }
  });
}

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const dateValue = dateInput.value;
  const titleValue = titleInput.value.trim();
  const contentValue = contentInput.value.trim();

  if (!dateValue || !titleValue || !contentValue) {
    return;
  }

  const tilItem = document.createElement("article");
  tilItem.className = "til-item";

  const timeEl = document.createElement("time");
  timeEl.dateTime = dateValue;
  timeEl.textContent = dateValue;

  const titleEl = document.createElement("h3");
  titleEl.textContent = titleValue;

  const contentEl = document.createElement("p");
  contentEl.textContent = contentValue;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "til-delete";
  deleteButton.textContent = "삭제";
  deleteButton.setAttribute("aria-label", "TIL 기록 삭제");

  tilItem.append(timeEl, titleEl, contentEl, deleteButton);
  tilList.prepend(tilItem);

  tilForm.reset();
  dateInput.focus();
});

tilList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".til-delete");
  if (!deleteButton) {
    return;
  }

  const tilItem = deleteButton.closest(".til-item");
  if (tilItem) {
    tilItem.remove();
  }
});
