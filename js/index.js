const tilForm = document.querySelector("#til-form");
const tilDateInput = document.querySelector("#til-date");
const tilTitleInput = document.querySelector("#til-title");
const tilContentInput = document.querySelector("#til-content");
const tilList = document.querySelector("#til-list");

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const date = tilDateInput.value;
  const title = tilTitleInput.value.trim();
  const content = tilContentInput.value.trim();

  if (!date || !title || !content) {
    alert("모든 항목을 입력해주세요.");
    return;
  }

  const tilItem = document.createElement("article");
  tilItem.className = "til-item";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const dateParagraph = document.createElement("p");
  const timeElement = document.createElement("time");
  timeElement.setAttribute("datetime", date);
  timeElement.textContent = date;
  dateParagraph.appendChild(timeElement);

  const contentParagraph = document.createElement("p");
  contentParagraph.textContent = content;

  tilItem.appendChild(heading);
  tilItem.appendChild(dateParagraph);
  tilItem.appendChild(contentParagraph);

  tilList.prepend(tilItem);

  tilForm.reset();
});