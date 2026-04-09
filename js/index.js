// 1. 폼 요소와 목록 요소를 querySelector로 선택합니다.
const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

// 2. 폼의 submit 이벤트를 감지하여 새 TIL 항목을 목록에 추가합니다.
tilForm.addEventListener("submit", function (event) {
    // 폼 제출 시 페이지가 새로고침되는 것을 방지합니다.
    event.preventDefault();

    // 입력값을 가져옵니다.
    const dateValue = document.querySelector("#til-date").value;
    const titleValue = document.querySelector("#til-title").value;
    const contentValue = document.querySelector("#til-content").value;

    // 새 TIL 항목을 위한 HTML 문자열을 구성합니다.
    const newTilHtml = `
    <article class="til-item">
      <time>${dateValue}</time>
      <h3>${titleValue}</h3>
      <p>${contentValue.replace(/\n/g, '<br>')}</p>
    </article>
  `;

    // 기존 목록의 맨 앞에 새로운 요소를 추가합니다.
    tilList.insertAdjacentHTML('afterbegin', newTilHtml);

    // 등록 후 폼 입력 칸을 초기화합니다.
    tilForm.reset();
});

// 페이지 로드 시 날짜 입력 칸의 기본값을 오늘 날짜로 세팅합니다.
document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("#til-date").value = new Date().toISOString().split('T')[0];
});