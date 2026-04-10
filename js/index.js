const storageKeys = {
  theme: "sio-theme",
  til: "sio-til-entries",
};

const defaultTilEntries = [
  {
    id: "seed-2026-03-18-01",
    date: "2026-03-18",
    title: "시맨틱 태그로 문서의 역할을 더 분명하게 나누기",
    content:
      "header, nav, main, section, article, footer를 용도에 맞게 나누니 페이지 구조가 훨씬 읽기 쉬워졌다. CSS를 적용할 때도 영역의 책임이 뚜렷해져서 작업 속도가 좋아졌다.",
  },
  {
    id: "seed-2026-03-17-02",
    date: "2026-03-17",
    title: "정사각형 갤러리는 CSS Grid가 특히 잘 맞는다",
    content:
      "같은 크기의 카드가 반복되는 레이아웃에서는 Grid가 더 직관적이었다. 열 개수와 간격을 한 번에 제어할 수 있어서 3 x 3 갤러리를 안정적으로 만들 수 있었다.",
  },
  {
    id: "seed-2026-03-16-03",
    date: "2026-03-16",
    title: "DOM에 새 항목을 추가할 때는 textContent가 안전하다",
    content:
      "innerHTML로 문자열을 직접 넣는 대신 createElement와 textContent를 사용하면 구조가 더 분명하고 예상치 못한 HTML 주입 위험도 줄일 수 있다.",
  },
];

const tilForm = document.querySelector("#til-form");
const tilDateInput = document.querySelector("#til-date");
const tilTitleInput = document.querySelector("#til-title");
const tilContentInput = document.querySelector("#til-content");
const tilList = document.querySelector("#til-list");

const themeToggle = document.querySelector("#theme-toggle");

const galleryButtons = document.querySelectorAll(".gallery-button");
const galleryDialog = document.querySelector("#gallery-dialog");
const dialogImage = document.querySelector("#dialog-image");
const dialogLabel = document.querySelector("#dialog-label");
const dialogCaption = document.querySelector("#dialog-caption");
const youtubeEmbeds = document.querySelectorAll("[data-youtube-embed]");

let tilEntries = loadTilEntries();

function getTodayValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateValue) {
  const [year, month, day] = dateValue.split("-");
  return `${year}.${month}.${day}`;
}

function compareEntries(a, b) {
  return b.date.localeCompare(a.date);
}

function loadTilEntries() {
  try {
    const savedEntries = localStorage.getItem(storageKeys.til);

    if (!savedEntries) {
      return [...defaultTilEntries].sort(compareEntries);
    }

    const parsedEntries = JSON.parse(savedEntries);
    if (!Array.isArray(parsedEntries)) {
      return [...defaultTilEntries].sort(compareEntries);
    }

    return parsedEntries.sort(compareEntries);
  } catch (error) {
    return [...defaultTilEntries].sort(compareEntries);
  }
}

function saveTilEntries() {
  try {
    localStorage.setItem(storageKeys.til, JSON.stringify(tilEntries));
  } catch (error) {
    // 브라우저 저장소가 막혀 있어도 기본 기능은 계속 동작하게 둔다.
  }
}

function createTilItem(entry) {
  const article = document.createElement("article");
  article.className = "til-item";

  const time = document.createElement("time");
  time.dateTime = entry.date;
  time.textContent = formatDate(entry.date);

  const title = document.createElement("h3");
  title.textContent = entry.title;

  const content = document.createElement("p");
  content.textContent = entry.content;

  article.append(time, title, content);
  return article;
}

function renderTilEntries() {
  tilList.textContent = "";

  if (tilEntries.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "til-empty";
    emptyState.textContent = "아직 기록된 TIL이 없습니다. 오늘 배운 첫 내용을 남겨보세요.";
    tilList.append(emptyState);
    return;
  }

  tilEntries
    .slice()
    .sort(compareEntries)
    .forEach((entry) => {
      tilList.append(createTilItem(entry));
    });
}

function setInitialDate() {
  tilDateInput.value = getTodayValue();
}

function applyTheme(theme) {
  const nextTheme = theme === "night" ? "night" : "day";
  const isNight = nextTheme === "night";

  document.body.dataset.theme = nextTheme;
  themeToggle.setAttribute("aria-pressed", String(isNight));
  themeToggle.textContent = isNight ? "Light" : "Night";
}

function loadTheme() {
  try {
    const savedTheme = localStorage.getItem(storageKeys.theme);
    if (savedTheme === "day" || savedTheme === "night") {
      return savedTheme;
    }
  } catch (error) {
    // 저장된 테마를 읽을 수 없으면 시스템 설정을 따른다.
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day";
}

function openGalleryDialog(button) {
  if (!galleryDialog || typeof galleryDialog.showModal !== "function") {
    return;
  }

  const image = button.querySelector("img");
  if (!image) {
    return;
  }

  dialogImage.src = image.src;
  dialogImage.alt = image.alt;
  dialogLabel.textContent = button.dataset.label ?? "";
  dialogCaption.textContent = button.dataset.caption ?? "";
  galleryDialog.showModal();
}

function initializeThemeToggle() {
  applyTheme(loadTheme());

  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "night" ? "day" : "night";
    applyTheme(nextTheme);

    try {
      localStorage.setItem(storageKeys.theme, nextTheme);
    } catch (error) {
      // 테마 저장이 불가능해도 화면 전환은 유지한다.
    }
  });
}

function initializeGalleryDialog() {
  if (!galleryDialog) {
    return;
  }

  galleryButtons.forEach((button) => {
    button.addEventListener("click", () => openGalleryDialog(button));
  });

  galleryDialog.addEventListener("click", (event) => {
    const dialogBounds = galleryDialog.getBoundingClientRect();
    const clickedOutside =
      event.clientX < dialogBounds.left ||
      event.clientX > dialogBounds.right ||
      event.clientY < dialogBounds.top ||
      event.clientY > dialogBounds.bottom;

    if (clickedOutside) {
      galleryDialog.close();
    }
  });

  galleryDialog.addEventListener("close", () => {
    dialogImage.removeAttribute("src");
    dialogImage.removeAttribute("alt");
    dialogLabel.textContent = "";
    dialogCaption.textContent = "";
  });
}

function createYouTubeIframe(embedShell) {
  const iframe = document.createElement("iframe");
  const videoId = embedShell.dataset.videoId;
  const videoTitle = embedShell.dataset.videoTitle ?? "YouTube video player";

  iframe.src = `https://www.youtube.com/embed/${videoId}`;
  iframe.title = videoTitle;
  iframe.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";

  embedShell.replaceChildren(iframe);
}

function createYouTubeFallback(embedShell) {
  const fallback = document.createElement("div");
  fallback.className = "youtube-fallback";

  const badge = document.createElement("span");
  badge.className = "youtube-badge";
  badge.textContent = "YouTube";

  const title = document.createElement("h4");
  title.textContent = embedShell.dataset.videoTitle ?? "트레일러 보기";

  const description = document.createElement("p");
  description.textContent =
    "로컬 파일(file://)로 열면 YouTube가 필요한 Referer 정보를 받지 못해 플레이어가 보이지 않을 수 있습니다.";

  const link = document.createElement("a");
  link.className = "youtube-open-link";
  link.href = embedShell.dataset.watchUrl ?? "#";
  link.target = "_blank";
  link.rel = "noreferrer noopener";
  link.textContent = "YouTube에서 보기";

  fallback.append(badge, title, description, link);
  embedShell.replaceChildren(fallback);
}

function initializeYouTubeEmbeds() {
  youtubeEmbeds.forEach((embedShell) => {
    if (window.location.protocol === "file:") {
      createYouTubeFallback(embedShell);
      return;
    }

    createYouTubeIframe(embedShell);
  });
}

function initializeTilForm() {
  setInitialDate();
  renderTilEntries();

  tilForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nextEntry = {
      id: `til-${Date.now()}`,
      date: tilDateInput.value,
      title: tilTitleInput.value.trim(),
      content: tilContentInput.value.trim(),
    };

    tilEntries = [nextEntry, ...tilEntries].sort(compareEntries);
    saveTilEntries();
    renderTilEntries();

    tilForm.reset();
    setInitialDate();
    tilTitleInput.focus();
  });

  tilForm.addEventListener("reset", () => {
    window.requestAnimationFrame(setInitialDate);
  });
}

initializeThemeToggle();
initializeGalleryDialog();
initializeYouTubeEmbeds();
initializeTilForm();
