const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");
const themeToggle = document.querySelector("#theme-toggle");

// [기능 1] TIL 등록 기능
tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const date = document.querySelector("#til-date").value;
  const title = document.querySelector("#til-title").value;
  const content = document.querySelector("#til-content").value;

  const newTilItem = document.createElement("article");
  newTilItem.classList.add("til-item");

  const time = document.createElement("time");
  time.textContent = date;

  const h3 = document.createElement("h3");
  h3.textContent = title;

  const p = document.createElement("p");
  p.textContent = content;

  newTilItem.append(time, h3, p);
  tilList.prepend(newTilItem);

  tilForm.reset();
  console.log("새로운 TIL이 등록되었습니다!");
});

// [추가 기능] 부드러운 스크롤 이동
document.querySelectorAll(".nav-links a").forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const targetId = this.getAttribute("href");
    document.querySelector(targetId).scrollIntoView({
      behavior: "smooth",
    });
  });
});

// [추가 기능] 다크 모드 토글
themeToggle.addEventListener("click", function () {
  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    themeToggle.textContent = "라이트 모드";
  } else {
    themeToggle.textContent = "다크 모드";
  }
});