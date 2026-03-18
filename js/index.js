document.addEventListener("DOMContentLoaded", () => {
  const tilForm = document.querySelector("#til-form");
  const tilList = document.querySelector("#til-list");
  const body = document.body;

  // 1. TIL 등록 기능 (기존 유지)
  if (tilForm) {
    tilForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const date = document.querySelector("#til-date").value;
      const title = document.querySelector("#til-title").value;
      const content = document.querySelector("#til-content").value;

      const newArticle = document.createElement("article");
      newArticle.classList.add("til-item");
      newArticle.innerHTML = `<time>${date}</time><h3>${title}</h3><p>${content}</p>`;
      
      tilList.prepend(newArticle);
      tilForm.reset();
    });
  }

  // 2. 화면 충격 효과 (크랙 이미지 + 흔들림)
  document.addEventListener("click", (event) => {
    // 버튼이나 입력창 클릭 시에는 효과 무시
    const ignoreTags = ['BUTTON', 'INPUT', 'TEXTAREA', 'A', 'IFRAME'];
    if (ignoreTags.includes(event.target.tagName) || event.target.closest('button')) return;

    // 클릭 좌표 (스크롤 포함)
    const x = event.pageX;
    const y = event.pageY;

    // 크랙 이미지 생성 (images/woowa-crack.png 사용)
    const crack = document.createElement("img");
    crack.src = "./images/woowa-crack.png";
    crack.classList.add("crack-mark");
    crack.style.left = x + "px";
    crack.style.top = y + "px";

    body.appendChild(crack);

    // 화면 흔들림 효과 적용
    body.classList.remove("shake-animation");
    void body.offsetWidth; // 애니메이션 리셋을 위한 코드
    body.classList.add("shake-animation");

    // 0.4초 후 흔들림 클래스만 제거 (다음 클릭을 위해)
    setTimeout(() => {
      body.classList.remove("shake-animation");
    }, 400);
  });
});
