const tilForm = document.querySelector('#til-form');
const tilList = document.querySelector('#til-list');

tilForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const dateValue = document.querySelector('#til-date').value;
  const titleValue = document.querySelector('#til-title').value;
  const contentValue = document.querySelector('#til-content').value;

  const newTilItem = document.createElement('article');
  newTilItem.classList.add('til-item');

  newTilItem.innerHTML = `
    <time>${dateValue}</time>
    <h3>${titleValue}</h3>
    <p>${contentValue}</p>
  `;

  tilList.prepend(newTilItem);

  tilForm.reset();
});
