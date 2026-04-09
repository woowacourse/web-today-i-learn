const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");
const tilDateInput = document.querySelector("#til-date");
const tilTitleInput = document.querySelector("#til-title");
const tilContentInput = document.querySelector("#til-content");
const scrollToTilButton = document.querySelector("#scroll-to-til");
const TIL_STORAGE_KEY = "today-i-learn-items";

// 1. 날짜 유틸리티: 오늘 날짜를 YYYY-MM-DD 형식으로 반환
function getTodayText() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

// 2. DOM 요소 생성: 새로운 TIL 카드를 HTML로 조립
function createTilItem(date, title, content) {
  const article = document.createElement("article");
  article.className = "til-item";

  const time = document.createElement("time");
  time.dateTime = date;
  time.textContent = date;

  const heading = document.createElement("h3");
  heading.textContent = title;

  const paragraph = document.createElement("p");
  paragraph.textContent = content;

  article.append(time, heading, paragraph);
  return article;
}

// 3. 빈 상태 UI: 데이터가 없을 때 안내 문구 표시
function renderEmptyStateIfNeeded() {
  if (!tilList || tilList.children.length > 0) {
    return;
  }

  const empty = document.createElement("p");
  empty.className = "til-empty";
  empty.textContent = "첫 TIL을 등록해보세요.";
  tilList.appendChild(empty);
}

// 4. HTML 파싱: HTML에 하드코딩된 기존 TIL 데이터가 있다면 읽어옴
function readTilItemsFromMarkup() {
  if (!tilList) {
    return [];
  }

  return Array.from(tilList.querySelectorAll(".til-item"))
    .map((item) => {
      const time = item.querySelector("time");
      const heading = item.querySelector("h3");
      const paragraph = item.querySelector("p");

      const date = (time?.dateTime || time?.textContent || "").trim();
      const title = (heading?.textContent || "").trim();
      const content = (paragraph?.textContent || "").trim();

      if (!date || !title || !content) {
        return null;
      }

      return { date, title, content };
    })
    .filter(Boolean);
}

// 5. 데이터 정규화: 스토리지에서 가져온 데이터를 안전하게 다듬음
function normalizeTilItems(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      date: typeof item.date === "string" ? item.date.trim() : "",
      title: typeof item.title === "string" ? item.title.trim() : "",
      content: typeof item.content === "string" ? item.content.trim() : "",
    }))
    .filter((item) => item.date && item.title && item.content);
}

// 6. 데이터 로드: 로컬 스토리지에서 데이터를 불러옴
function loadTilItems() {
  if (!tilList) {
    return [];
  }

  try {
    const saved = localStorage.getItem(TIL_STORAGE_KEY);
    if (saved) {
      return normalizeTilItems(JSON.parse(saved));
    }
  } catch (_error) {
    return readTilItemsFromMarkup();
  }

  const initialItems = readTilItemsFromMarkup();
  if (initialItems.length > 0) {
    saveTilItems(initialItems);
  }
  return initialItems;
}

// 7. 데이터 저장: 브라우저 로컬 스토리지에 데이터 저장
function saveTilItems(items) {
  try {
    localStorage.setItem(TIL_STORAGE_KEY, JSON.stringify(items));
  } catch (_error) {
    // 저장소 접근이 제한된 환경에서는 메모리 렌더만 유지
  }
}

// 8. 화면 렌더링: 데이터를 바탕으로 화면에 리스트를 다시 그림
function renderTilItems(items) {
  if (!tilList) {
    return;
  }

  tilList.innerHTML = "";

  if (items.length === 0) {
    renderEmptyStateIfNeeded();
    return;
  }

  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    fragment.appendChild(createTilItem(item.date, item.title, item.content));
  });
  tilList.appendChild(fragment);
}


// ==========================================
// 🚀 앱 실행 로직 (이벤트 리스너 및 초기화)
// ==========================================

// 날짜 입력 칸이 있으면 무조건 오늘 날짜로 세팅
if (tilDateInput) {
  tilDateInput.value = getTodayText();
}

// 초기 데이터 로드 및 렌더링
let tilItems = [];
if (tilList) {
  tilItems = loadTilItems();
  renderTilItems(tilItems);
}

// 💡 메인 기능: 폼 제출(등록) 이벤트
if (tilForm && tilList && tilDateInput && tilTitleInput && tilContentInput) {
  tilForm.addEventListener("submit", (event) => {
    event.preventDefault(); // 새로고침 방지

    const date = tilDateInput.value;
    const title = tilTitleInput.value.trim();
    const content = tilContentInput.value.trim();

    // 입력값이 하나라도 비어있으면 무시
    if (!date || !title || !content) {
      return;
    }

    // 1. 새 데이터를 배열의 맨 앞(최신순)에 추가
    tilItems = [{ date, title, content }, ...tilItems];
    
    // 2. 스토리지에 저장하고 화면 다시 그리기
    saveTilItems(tilItems);
    renderTilItems(tilItems);

    // 3. 폼 비우기 (날짜는 다시 오늘로, 포커스는 제목 칸으로!)
    tilForm.reset();
    tilDateInput.value = getTodayText();
    tilTitleInput.focus();
  });
}

// 스무스 스크롤 버튼 이벤트
if (scrollToTilButton) {
  scrollToTilButton.addEventListener("click", () => {
    const tilSection = document.querySelector("#til");
    if (tilSection) {
      tilSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}
