document.addEventListener('DOMContentLoaded', () => {
  const tilForm = document.querySelector("#til-form");
  const tilList = document.querySelector("#til-list");

  const appendTilItem = (item, method = 'prepend') => {
    const article = document.createElement('article');
    article.className = 'til-item';
    
    const escapeHtml = (str) => {
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    };

    article.innerHTML = `
      <time>${escapeHtml(item.date)}</time>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.content).replace(/\n/g, '<br>')}</p>
    `;

    if (method === 'prepend') {
      tilList.prepend(article);
    } else {
      tilList.appendChild(article);
    }
  };

  tilForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const dateInput = document.querySelector("#til-date");
    const titleInput = document.querySelector("#til-title");
    const contentInput = document.querySelector("#til-content");

    const newItem = {
      date: dateInput.value,
      title: titleInput.value,
      content: contentInput.value,
      id: Date.now()
    };

    appendTilItem(newItem, 'prepend');

    tilForm.reset();
    
    alert('새로운 TIL이 등록되었습니다! 🎉');
  });
});

