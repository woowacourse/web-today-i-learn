/* ===========================
   로딩 화면
   =========================== */
window.addEventListener("load", function () {
  const loader = document.querySelector("#page-loader");
  if (loader) {
    setTimeout(function () {
      loader.classList.add("hidden");
    }, 1500);
  }
});

/* ===========================
   스크롤 페이드인
   =========================== */
const fadeEls = document.querySelectorAll(".content-section, .hero");
const observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

fadeEls.forEach(function (el) {
  el.classList.add("fade-in");
  observer.observe(el);
});

/* ===========================
   갤러리 모달 (인스타 스타일)
   =========================== */
// 갤러리 아이템에 data-caption 속성 세팅 (CSS ::after 에서 읽음)
document.querySelectorAll(".gallery-item").forEach(function (item) {
  const caption = item.querySelector(".gallery-caption");
  if (caption) {
    item.setAttribute("data-caption", caption.textContent);
    caption.style.display = "none"; // HTML 캡션 숨김, CSS hover로 표시
  }
});

// 모달 생성
const modal = document.createElement("div");
modal.id = "gallery-modal";
modal.innerHTML = `
  <button class="modal-close" id="modal-close-btn">✕</button>
  <div class="modal-inner">
    <div class="modal-img-wrap">
      <img id="modal-img" src="" alt="" />
    </div>
    <div class="modal-info">
      <p class="modal-user">@handa</p>
      <p class="modal-caption" id="modal-caption"></p>
      <p class="modal-tag">#베이킹 #홈카페 #한다</p>
    </div>
  </div>
`;
document.body.appendChild(modal);

const modalImg     = document.querySelector("#modal-img");
const modalCaption = document.querySelector("#modal-caption");

document.querySelectorAll(".gallery-item").forEach(function (item) {
  item.addEventListener("click", function () {
    const img     = item.querySelector("img");
    const caption = item.getAttribute("data-caption") || img.alt;
    modalImg.src        = img.src;
    modalImg.alt        = img.alt;
    modalCaption.textContent = caption;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  });
});

function closeModal() {
  modal.classList.remove("open");
  document.body.style.overflow = "";
}

document.querySelector("#modal-close-btn").addEventListener("click", closeModal);
modal.addEventListener("click", function (e) {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeModal();
});

/* ===========================
   🍪 쿠키 클리커 미니게임
   화면 오른쪽 하단 고정 버튼으로 실행
   =========================== */
(function () {
  const style = document.createElement("style");
  style.textContent = `
    #cookie-open-btn {
      position: fixed;
      bottom: 28px;
      right: 28px;
      width: 52px;
      height: 52px;
      border-radius: 50%;
      border: none;
      background: linear-gradient(135deg, #874C62, #D4B483);
      font-size: 1.6rem;
      cursor: pointer;
      z-index: 900;
      box-shadow: 0 4px 18px rgba(135,76,98,0.35);
      transition: transform 0.2s, box-shadow 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    #cookie-open-btn:hover {
      transform: scale(1.12) rotate(-8deg);
      box-shadow: 0 8px 28px rgba(135,76,98,0.45);
    }
    #cookie-open-btn .ck-tooltip {
      position: absolute;
      right: 60px;
      bottom: 10px;
      background: #2E2218;
      color: #F2E8DC;
      font-size: 0.72rem;
      padding: 5px 10px;
      border-radius: 6px;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s;
      font-family: "Noto Sans KR", sans-serif;
    }
    #cookie-open-btn:hover .ck-tooltip { opacity: 1; }

    #cookie-game-overlay {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(20, 14, 10, 0.88);
      backdrop-filter: blur(6px);
      z-index: 9990;
      align-items: center;
      justify-content: center;
    }
    #cookie-game-overlay.open { display: flex; }

    #cookie-game-box {
      background: #FAF6EE;
      border-radius: 20px;
      padding: 36px 40px 32px;
      max-width: 420px;
      width: 92vw;
      box-shadow: 0 24px 80px rgba(0,0,0,0.55);
      position: relative;
      font-family: "Noto Sans KR", sans-serif;
      animation: cgIn 0.3s ease;
      text-align: center;
    }
    body.dark-mode #cookie-game-box { background: #2A211A; }
    @keyframes cgIn {
      from { opacity:0; transform: scale(0.9) translateY(20px); }
      to   { opacity:1; transform: scale(1) translateY(0); }
    }

    #cookie-game-close {
      position: absolute; top: 14px; right: 16px;
      background: none; border: none;
      font-size: 1.2rem; cursor: pointer;
      color: #874C62; opacity: 0.6;
      transition: opacity 0.2s;
    }
    #cookie-game-close:hover { opacity: 1; }

    #cg-title {
      font-family: "Jua", serif;
      font-size: 1.5rem;
      color: #874C62;
      margin-bottom: 4px;
    }
    #cg-subtitle {
      font-size: 0.78rem;
      color: #B09A82;
      margin-bottom: 20px;
    }
    #cg-score-area {
      margin-bottom: 16px;
    }
    #cg-score {
      font-size: 2rem;
      font-weight: 700;
      color: #874C62;
      display: block;
    }
    #cg-cps {
      font-size: 0.78rem;
      color: #B09A82;
      margin-top: 2px;
    }

    #cg-cookie-btn {
      display: block;
      margin: 0 auto 24px;
      font-size: 5rem;
      background: none;
      border: none;
      cursor: pointer;
      line-height: 1;
      transition: transform 0.08s ease;
      user-select: none;
      filter: drop-shadow(0 4px 10px rgba(135,76,98,0.25));
      position: relative;
    }
    #cg-cookie-btn:active { transform: scale(0.86); }
    #cg-cookie-btn.pop { animation: cookiePop 0.12s ease; }
    @keyframes cookiePop {
      0%   { transform: scale(1); }
      50%  { transform: scale(1.2); }
      100% { transform: scale(1); }
    }

    #cg-upgrades {
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
    }
    .cg-upgrade-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid #E6D9C4;
      background: #FDF9F3;
      cursor: pointer;
      transition: background 0.2s, border-color 0.2s, transform 0.15s;
      font-family: inherit;
    }
    body.dark-mode .cg-upgrade-btn { background: #3A2F26; border-color: #4A3C30; }
    .cg-upgrade-btn:hover:not(:disabled) {
      background: #F5EDE0;
      border-color: #D4B483;
      transform: translateX(3px);
    }
    body.dark-mode .cg-upgrade-btn:hover:not(:disabled) { background: #4A3C30; }
    .cg-upgrade-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .cg-upg-name { font-size: 0.88rem; font-weight: 700; color: #2E2218; }
    body.dark-mode .cg-upg-name { color: #F2E8DC; }
    .cg-upg-desc { font-size: 0.74rem; color: #B09A82; margin-top: 2px; }
    .cg-upg-owned { font-size: 0.7rem; color: #A4A16A; margin-top: 2px; }
    .cg-upg-cost { font-size: 0.85rem; font-weight: 700; color: #874C62; white-space: nowrap; margin-left: 12px; }

    .ck-particle {
      position: fixed;
      pointer-events: none;
      z-index: 9999;
      font-size: 1rem;
      font-weight: 700;
      color: #874C62;
      animation: ckFloat 0.7s ease forwards;
    }
    @keyframes ckFloat {
      0%   { opacity: 1; transform: translateY(0) scale(1); }
      100% { opacity: 0; transform: translateY(-52px) scale(0.7); }
    }
  `;
  document.head.appendChild(style);

  // 고정 버튼
  const openBtn = document.createElement("button");
  openBtn.id = "cookie-open-btn";
  openBtn.innerHTML = `🍪<span class="ck-tooltip">쿠키 클리커</span>`;
  document.body.appendChild(openBtn);

  // 게임 상태
  let cookies = 0;
  let cps = 0;
  let clickPower = 1;

  const upgrades = [
    { id: "cursor",  name: "🖱️ 자동 클릭",    desc: "초당 쿠키 1개 자동 생산",    cost: 15,   owned: 0, cpsAdd: 1,  cpAdd: 0 },
    { id: "click2",  name: "✨ 황금 손",       desc: "클릭당 +2 추가",             cost: 50,   owned: 0, cpsAdd: 0,  cpAdd: 2 },
    { id: "oven",    name: "🔥 미니 오븐",     desc: "초당 쿠키 5개 자동 생산",    cost: 80,   owned: 0, cpsAdd: 5,  cpAdd: 0 },
    { id: "click3",  name: "💎 마스터 베이커", desc: "클릭당 +5 추가",             cost: 200,  owned: 0, cpsAdd: 0,  cpAdd: 5 },
    { id: "bakery",  name: "🏠 베이커리",      desc: "초당 쿠키 20개 자동 생산",   cost: 400,  owned: 0, cpsAdd: 20, cpAdd: 0 },
    { id: "factory", name: "🏭 쿠키 공장",     desc: "초당 쿠키 100개 자동 생산",  cost: 2000, owned: 0, cpsAdd: 100,cpAdd: 0 },
  ];

  // 오버레이 생성
  const overlay = document.createElement("div");
  overlay.id = "cookie-game-overlay";
  overlay.innerHTML = `
    <div id="cookie-game-box">
      <button id="cookie-game-close">✕</button>
      <div id="cg-title">🍪 쿠키 클리커</div>
      <div id="cg-subtitle">쿠키를 눌러서 나만의 베이커리를 키워봐요!</div>
      <div id="cg-score-area">
        <span id="cg-score">0 🍪</span>
        <div id="cg-cps">초당 0개 생산 중</div>
      </div>
      <button id="cg-cookie-btn">🍪</button>
      <div id="cg-upgrades"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  const scoreEl   = document.querySelector("#cg-score");
  const cpsEl     = document.querySelector("#cg-cps");
  const cookieBtn = document.querySelector("#cg-cookie-btn");
  const upgradesEl= document.querySelector("#cg-upgrades");

  function updateScore() {
    scoreEl.textContent = Math.floor(cookies) + " 🍪";
    cpsEl.textContent   = "초당 " + cps + "개 생산 중";
  }

  function renderUpgrades() {
    upgradesEl.innerHTML = "";
    upgrades.forEach(function (u) {
      const btn = document.createElement("button");
      btn.classList.add("cg-upgrade-btn");
      btn.disabled = Math.floor(cookies) < u.cost;
      btn.innerHTML = `
        <div>
          <div class="cg-upg-name">${u.name}</div>
          <div class="cg-upg-desc">${u.desc}</div>
          ${u.owned > 0 ? '<div class="cg-upg-owned">보유 ' + u.owned + '개</div>' : ''}
        </div>
        <div class="cg-upg-cost">${u.cost} 🍪</div>
      `;
      btn.addEventListener("click", function () {
        if (Math.floor(cookies) >= u.cost) {
          cookies -= u.cost;
          u.owned++;
          u.cost = Math.floor(u.cost * 1.5);
          cps += u.cpsAdd;
          clickPower += u.cpAdd;
          updateScore();
          renderUpgrades();
        }
      });
      upgradesEl.appendChild(btn);
    });
  }

  // 쿠키 클릭
  cookieBtn.addEventListener("click", function (e) {
    cookies += clickPower;
    updateScore();
    renderUpgrades();

    cookieBtn.classList.remove("pop");
    void cookieBtn.offsetWidth;
    cookieBtn.classList.add("pop");

    const p = document.createElement("span");
    p.classList.add("ck-particle");
    p.textContent = "+" + clickPower;
    p.style.left = (e.clientX - 10) + "px";
    p.style.top  = (e.clientY - 20) + "px";
    document.body.appendChild(p);
    setTimeout(function () { p.remove(); }, 700);
  });

  // 자동 생산
  setInterval(function () {
    if (cps > 0 && overlay.classList.contains("open")) {
      cookies += cps / 20;
      updateScore();
      renderUpgrades();
    }
  }, 50);

  // 열기 / 닫기
  function openGame() {
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    renderUpgrades();
  }
  function closeGame() {
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  openBtn.addEventListener("click", openGame);
  document.querySelector("#cookie-game-close").addEventListener("click", closeGame);
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) closeGame();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && overlay.classList.contains("open")) closeGame();
  });
})();







/* ===========================
   TIL 폼 등록
   =========================== */
const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const date    = document.querySelector("#til-date").value;
  const title   = document.querySelector("#til-title").value;
  const content = document.querySelector("#til-content").value;

  const tilItem = document.createElement("article");
  tilItem.classList.add("til-item");

  // textContent 사용 - 띄어쓰기/줄바꿈 보존
  const timeEl = document.createElement("time");
  timeEl.textContent = date;

  const titleEl = document.createElement("h3");
  titleEl.textContent = title;

  const contentEl = document.createElement("p");
  contentEl.style.whiteSpace = "pre-wrap";
  contentEl.textContent = content;

  tilItem.appendChild(timeEl);
  tilItem.appendChild(titleEl);
  tilItem.appendChild(contentEl);

  // 등록 애니메이션
  tilItem.style.opacity = "0";
  tilItem.style.transform = "translateX(-12px)";
  tilList.prepend(tilItem);
  requestAnimationFrame(function () {
    tilItem.style.transition = "opacity 0.4s ease, transform 0.4s ease";
    tilItem.style.opacity = "1";
    tilItem.style.transform = "translateX(0)";
  });

  tilForm.reset();
});