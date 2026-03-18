(function () {
  const tilForm = document.querySelector("#til-form");
  const tilList = document.querySelector("#til-list");

  if (!tilForm || !tilList) return;

  tilForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const dateInput = document.querySelector("#til-date");
    const titleInput = document.querySelector("#til-title");
    const contentInput = document.querySelector("#til-content");

    const date = dateInput.value;
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!date || !title || !content) return;

    const article = document.createElement("article");
    article.className = "til-item";

    const timeEl = document.createElement("time");
    timeEl.setAttribute("datetime", date);
    timeEl.textContent = date;

    const h3 = document.createElement("h3");
    h3.textContent = title;

    const p = document.createElement("p");
    p.textContent = content;

    article.appendChild(timeEl);
    article.appendChild(h3);
    article.appendChild(p);

    tilList.appendChild(article);

    tilForm.reset();
  });
})();
