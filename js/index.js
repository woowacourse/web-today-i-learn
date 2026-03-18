const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");
const tilDateInput = document.querySelector("#til-date");
const tilTitleInput = document.querySelector("#til-title");
const tilContentInput = document.querySelector("#til-content");

function formatToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const date = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${date}`;
}

function createTilItem(date, title, content) {
  const item = document.createElement("article");
  item.className = "til-item";

  const time = document.createElement("time");
  time.dateTime = date;
  time.textContent = date;

  const heading = document.createElement("h3");
  heading.textContent = title;

  const paragraph = document.createElement("p");
  paragraph.textContent = content;

  item.append(time, heading, paragraph);
  return item;
}

if (tilDateInput) {
  tilDateInput.value = formatToday();
}

if (tilForm && tilList) {
  tilForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const date = tilDateInput.value;
    const title = tilTitleInput.value.trim();
    const content = tilContentInput.value.trim();

    if (!date || !title || !content) {
      return;
    }

    const newTilItem = createTilItem(date, title, content);
    tilList.prepend(newTilItem);
    tilForm.reset();
    tilDateInput.value = formatToday();
    tilTitleInput.focus();
  });
}
