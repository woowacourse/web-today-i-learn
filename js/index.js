const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const dateValue = document.querySelector("#til-date").value;
  const titleValue = document.querySelector("#til-title").value;
  const contentValue = document.querySelector("#til-content").value;

  if (!dateValue || !titleValue || !contentValue) {
    return;
  }

  const article = document.createElement("article");
  article.classList.add("til-item");

  const time = document.createElement("time");
  time.textContent = dateValue;

  const h3 = document.createElement("h3");
  h3.textContent = titleValue;

  const p = document.createElement("p");
  p.textContent = contentValue;

  article.appendChild(time);
  article.appendChild(h3);
  article.appendChild(p);

  tilList.prepend(article);

  tilForm.reset();
});
