const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const date = document.querySelector("#til-date").value;
  const title = document.querySelector("#til-title").value;
  const content = document.querySelector("#til-content").value;

  const article = document.createElement("article");
  article.classList.add("til-item");

  const timeEl = document.createElement("time");
  timeEl.textContent = date;

  const h3 = document.createElement("h3");
  h3.textContent = title;

  const p = document.createElement("p");
  p.textContent = content;

  article.appendChild(timeEl);
  article.appendChild(h3);
  article.appendChild(p);

  tilList.prepend(article);
  tilForm.reset();
});

// 갤러리 이미지 클릭 시 확대 (라이트박스)
(function () {
  const overlay = document.createElement("div");
  overlay.id = "lightbox-overlay";
  const expandedImg = document.createElement("img");
  overlay.appendChild(expandedImg);
  document.body.appendChild(overlay);

  document.querySelectorAll(".gallery-grid img").forEach(function (img) {
    img.style.cursor = "pointer";
    img.addEventListener("click", function () {
      expandedImg.src = img.src;
      expandedImg.alt = img.alt;
      overlay.classList.add("active");
    });
  });

  overlay.addEventListener("click", function () {
    overlay.classList.remove("active");
  });
})();

// 뽈뽈 돌아다니는 강아지
(function () {
  const dog = document.createElement("div");
  dog.id = "running-dog";
  dog.textContent = "🐶";
  document.body.appendChild(dog);

  let x = Math.random() * (window.innerWidth - 60);
  let y = Math.random() * (window.innerHeight - 60);
  let vx = 2;
  let vy = 1.5;
  let mouseX = -100;
  let mouseY = -100;
  const fleeDistance = 150;
  const fleeSpeed = 6;

  dog.style.left = x + "px";
  dog.style.top = y + "px";

  document.addEventListener("mousemove", function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function update() {
    const dx = x - mouseX;
    const dy = y - mouseY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < fleeDistance && dist > 0) {
      vx = (dx / dist) * fleeSpeed;
      vy = (dy / dist) * fleeSpeed;
    }

    x += vx;
    y += vy;

    const maxX = window.innerWidth - 50;
    const maxY = window.innerHeight - 50;

    if (x <= 0 || x >= maxX) {
      vx = -vx;
      x = Math.max(0, Math.min(x, maxX));
    }
    if (y <= 0 || y >= maxY) {
      vy = -vy;
      y = Math.max(0, Math.min(y, maxY));
    }

    vx *= 0.99;
    vy *= 0.99;

    if (Math.abs(vx) < 0.5) vx = (Math.random() - 0.5) * 3;
    if (Math.abs(vy) < 0.5) vy = (Math.random() - 0.5) * 3;

    dog.style.left = x + "px";
    dog.style.top = y + "px";
    dog.style.transform = vx < 0 ? "scaleX(-1)" : "scaleX(1)";

    requestAnimationFrame(update);
  }

  update();
})();
