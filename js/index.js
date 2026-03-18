// TODO: TIL 폼 등록 기능을 구현하세요
// 1. 폼 요소와 목록 요소를 querySelector로 선택합니다.
// 2. 폼의 submit 이벤트를 감지하여 새 TIL 항목을 목록에 추가합니다.

const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");
const TIL_STORAGE_KEY = "til-items";

function createTilElement(item) {
  const tilItem = document.createElement("article");
  tilItem.className = "til-item";

  const timeElement = document.createElement("time");
  timeElement.textContent = item.date;

  const titleElement = document.createElement("h3");
  titleElement.textContent = item.title;

  const contentElement = document.createElement("p");
  contentElement.textContent = item.content;

  tilItem.append(timeElement, titleElement, contentElement);

  return tilItem;
}

function saveTilItems(items) {
  localStorage.setItem(TIL_STORAGE_KEY, JSON.stringify(items));
}

function loadTilItems() {
  const raw = localStorage.getItem(TIL_STORAGE_KEY);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const tilItems = loadTilItems();

if (tilItems.length > 0) {
  tilList.innerHTML = "";
  tilItems.forEach((item) => {
    tilList.append(createTilElement(item));
  });
}

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const formData = new FormData(tilForm);
  const date = String(formData.get("date") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();

  if (!date || !title || !content) {
    return;
  }

  const newItem = { date, title, content };
  const tilItem = createTilElement(newItem);

  tilList.prepend(tilItem);

  tilItems.unshift(newItem);
  saveTilItems(tilItems);

  tilForm.reset();
});
