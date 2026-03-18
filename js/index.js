const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");
const dateInput = document.querySelector("#til-date");
const titleInput = document.querySelector("#til-title");
const contentInput = document.querySelector("#til-content");

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const dateValue = dateInput.value;
  const titleValue = titleInput.value.trim();
  const contentValue = contentInput.value.trim();

  if (!dateValue || !titleValue || !contentValue) {
    return;
  }

  const tilItem = document.createElement("article");
  tilItem.className = "til-item";

  const timeEl = document.createElement("time");
  timeEl.dateTime = dateValue;
  timeEl.textContent = dateValue;

  const titleEl = document.createElement("h3");
  titleEl.textContent = titleValue;

  const contentEl = document.createElement("p");
  contentEl.textContent = contentValue;

  tilItem.append(timeEl, titleEl, contentEl);
  tilList.prepend(tilItem);

  tilForm.reset();
  dateInput.focus();
});
