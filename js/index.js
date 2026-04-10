// 1. 폼 요소와 목록 요소를 querySelector로 선택합니다.
const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

// 폼의 submit 이벤트를 감지합니다.
tilForm.addEventListener("submit", function (event) {
  event.preventDefault(); // 폼 제출 시 페이지 새로고침 방지

  // 2. 입력값(날짜, 제목, 내용)을 가져옵니다.
  const dateValue = document.querySelector("#til-date").value;
  const titleValue = document.querySelector("#til-title").value;
  const contentValue = document.querySelector("#til-content").value;

  // 3. 새 TIL 항목(article) 요소를 생성합니다.
  const newArticle = document.createElement("article");
  newArticle.classList.add("til-item"); // 기존 스타일 적용을 위해 클래스 추가

  // 4. 내부 HTML 구조를 작성합니다.
  newArticle.innerHTML = `
    <time>${dateValue}</time>
    <h3>${titleValue}</h3>
    <p>${contentValue}</p>
  `;

  // 5. TIL 목록의 가장 아래에 추가합니다.
  tilList.appendChild(newArticle);

  // 6. 입력이 끝난 후 폼을 초기화합니다.
  tilForm.reset();
});