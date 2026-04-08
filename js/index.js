const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

document.addEventListener("DOMContentLoaded", () => {
  const savedTils = JSON.parse(localStorage.getItem("tilData")) || [];

  savedTils.forEach(til => {
    renderTil(til.date, til.title, til.content);
  });
});

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const dateValue = document.querySelector('#til-date').value;
  const titleValue = document.querySelector('#til-title').value;
  const contentValue = document.querySelector('#til-content').value;

  const newTil = {
    date: dateValue,
    title: titleValue,
    content: contentValue
  };

  const currentTils = JSON.parse(localStorage.getItem("tilData")) || [];
  currentTils.push(newTil);
  localStorage.setItem("tilData", JSON.stringify(currentTils));

  renderTil(dateValue, titleValue, contentValue);

  tilForm.reset();
});

function renderTil(date, title, content) {
  const newArticle = document.createElement('article');
  newArticle.classList.add('til-item');

  newArticle.innerHTML = `
    <time>${date}</time>
    <h3>${title}</h3>
    <p>${content}</p>
  `;

  tilList.prepend(newArticle);
}
