
const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

window.addEventListener("load", () => loadData());

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();
  console.log("submit");

  const dateInput = document.getElementById('til-date');
  const titleInput = document.getElementById('til-title');
  const contentInput = document.getElementById('til-content');

  const date = dateInput.value;
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!date || !title || !content) {
      alert('모든 필드를 빠짐없이 입력해주세요! 🌾');
      return;
  }

  const data = JSON.parse(localStorage.getItem('til')) ?? [];

  const til = { date, title, content };
  data.push(til);

  localStorage.setItem("til", JSON.stringify(data));

  renderData(til);
  
  tilForm.reset();
});

const renderData = (til) => {
  const newArticle = document.createElement('article');
  newArticle.classList.add('til-item');
  newArticle.innerHTML = `
          <time>${til.date}</time>
          <h3>${til.title}</h3>
          <p>${til.content.replace(/\n/g, '<br>')}</p>
      `;

  tilList.prepend(newArticle);
}

const loadData = () => {
  const data = JSON.parse(localStorage.getItem('til'));
  console.log(data);
  data.forEach((til) => renderData(til));
}
