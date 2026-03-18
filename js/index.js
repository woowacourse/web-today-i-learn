// TIL 폼 등록 기능
// 1. 폼 요소와 목록 요소를 querySelector로 선택
const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  // 2. 입력값 가져오기
  const date = document.querySelector("#til-date").value;
  const title = document.querySelector("#til-title").value;
  const content = document.querySelector("#til-content").value;

  // 3. 새 TIL 항목 생성
  const tilItem = document.createElement("article");
  tilItem.classList.add("til-item");
  tilItem.innerHTML = `
    <time>${date}</time>
    <h3>${title}</h3>
    <p>${content}</p>
  `;

  // 4. 목록 맨 위에 추가
  tilList.prepend(tilItem);

  // 5. 폼 초기화
  tilForm.reset();
});

// 추가 기능 1: 갤러리 이미지 클릭 시 확대
const galleryImages = document.querySelectorAll(".gallery-grid img");

// 오버레이 생성
const overlay = document.createElement("div");
overlay.id = "gallery-overlay";
overlay.innerHTML = `<img id="overlay-img" src="" alt="확대 이미지" />`;
document.body.appendChild(overlay);

overlay.style.cssText = `
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 100;
  justify-content: center;
  align-items: center;
  cursor: pointer;
`;

const overlayImg = document.querySelector("#overlay-img");
overlayImg.style.cssText = `
  max-width: 90vw;
  max-height: 90vh;
  border-radius: 8px;
  object-fit: contain;
`;

galleryImages.forEach(function (img) {
  img.style.cursor = "pointer";
  img.addEventListener("click", function () {
    overlayImg.src = img.src;
    overlayImg.alt = img.alt;
    overlay.style.display = "flex";
  });
});

overlay.addEventListener("click", function () {
  overlay.style.display = "none";
});

// 추가 기능 2: 다크 모드 토글
const nav = document.querySelector(".top-nav");
const darkToggle = document.createElement("button");
darkToggle.textContent = "🌙";
darkToggle.title = "다크 모드 토글";
darkToggle.style.cssText = `
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px 8px;
`;
nav.appendChild(darkToggle);

darkToggle.addEventListener("click", function () {
  document.body.classList.toggle("dark-mode");
  darkToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
});

// 다크 모드 CSS 변수 동적 적용
const darkStyle = document.createElement("style");
darkStyle.textContent = `
  body.dark-mode {
    --nav-bg-color: #1e1e1e;
    --hero-bg-color: #2a2a2a;
    --card-bg-color: #2e2e2e;
    --divider-color: #444;
    --font-default-color: #e0e0e0;
    background-color: #1a1a1a;
    color: #e0e0e0;
  }

  body.dark-mode .profile-info .tagline,
  body.dark-mode .content-section > p,
  body.dark-mode .section-desc,
  body.dark-mode .work-info p,
  body.dark-mode .til-item p,
  body.dark-mode .comment-item p {
    color: #bbb;
  }

  body.dark-mode .info-table td {
    color: #ddd;
  }

  body.dark-mode .info-table th {
    color: #aaa;
  }

  body.dark-mode .til-item time {
    color: #888;
  }

  body.dark-mode .til-form input,
  body.dark-mode .til-form textarea {
    background-color: #3a3a3a;
    color: #e0e0e0;
    border-color: #555;
  }

  body.dark-mode .til-form label {
    color: #bbb;
  }

  body.dark-mode footer {
    color: #666;
  }
`;
document.head.appendChild(darkStyle);