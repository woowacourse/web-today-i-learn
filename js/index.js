// TODO: TIL 폼 등록 기능을 구현하세요
// 1. 폼 요소와 목록 요소를 querySelector로 선택합니다.
// 2. 폼의 submit 이벤트를 감지하여 새 TIL 항목을 목록에 추가합니다.

const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  // 입력값 가져오기
  const dateInput = document.querySelector("#til-date");
  const titleInput = document.querySelector("#til-title");
  const contentInput = document.querySelector("#til-content");

  const date = dateInput.value;
  const title = titleInput.value;
  const content = contentInput.value;

  // 새 TIL 항목 생성
  const newTilItem = document.createElement("article");
  newTilItem.className = "til-item";

  const timeElement = document.createElement("time");
  timeElement.textContent = date;

  const titleElement = document.createElement("h3");
  titleElement.textContent = title;

  const contentElement = document.createElement("p");
  contentElement.textContent = content;

  // 요소 조립
  newTilItem.appendChild(timeElement);
  newTilItem.appendChild(titleElement);
  newTilItem.appendChild(contentElement);

  // 목록 맨 위에 추가
  tilList.insertBefore(newTilItem, tilList.firstChild);

  // 폼 초기화
  tilForm.reset();
});
