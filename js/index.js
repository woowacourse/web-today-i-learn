const easterEggInput = document.querySelector("#easter-egg-input");

easterEggInput.addEventListener("input", function () {
  const value = this.value.replace(/\s/g, "");
  if (value === "표고버섯") {
    const container = document.createElement("div");
    container.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:9999;display:flex;flex-direction:column;align-items:center;gap:24px;";

    const img = document.createElement("img");
    img.src = "./images/img_1.png";
    img.id = "easter-egg-img";
    img.style.cssText = "max-width:40vw;max-height:40vh;border-radius:12px;cursor:pointer;";
    let clickCount = 0;
    img.addEventListener("click", function () {
      clickCount++;
      if (clickCount === 20) {
        container.remove();
        alert("사악한 표고버섯을/를 물리쳤습니다!!!!!!!!\n세상은 평화로워졌습니다...");
      }
    });

    const escapeBtn = document.createElement("button");
    escapeBtn.textContent = "🏃 도망가기";
    escapeBtn.style.cssText = "padding:10px 24px;background-color:#e74c3c;color:#fff;border:none;border-radius:24px;font-size:1rem;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(231,76,60,0.4);transition:transform 0.1s;";
    escapeBtn.addEventListener("click", function () {
      container.remove();
    });

    container.appendChild(img);
    container.appendChild(escapeBtn);
    document.body.appendChild(container);
    this.value = "";
  }
});

const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const date = document.querySelector("#til-date").value;
  const title = document.querySelector("#til-title").value;
  const content = document.querySelector("#til-content").value;

  const article = document.createElement("article");
  article.classList.add("til-item");

  const time = document.createElement("time");
  time.textContent = date;

  const h3 = document.createElement("h3");
  h3.textContent = title;

  const p = document.createElement("p");
  p.textContent = content;

  article.appendChild(time);
  article.appendChild(h3);
  article.appendChild(p);

  tilList.prepend(article);

  tilForm.reset();
});
