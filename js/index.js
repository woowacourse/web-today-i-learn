const galleryGrid = document.querySelector(".gallery-grid");

const modalOverlay = document.createElement("div");
modalOverlay.classList.add("modal-overlay");

const modalImg = document.createElement("img");
modalImg.classList.add("modal-img");
modalImg.alt = "";

const modalClose = document.createElement("button");
modalClose.classList.add("modal-close");
modalClose.textContent = "✕";

modalOverlay.append(modalClose, modalImg);
document.body.append(modalOverlay);

galleryGrid.addEventListener("click", function (event) {
  const clickedImg = event.target.closest("img");
  if (!clickedImg) return;

  modalImg.src = clickedImg.src;
  modalImg.alt = clickedImg.alt;

  modalOverlay.classList.add("is-open");
  document.body.classList.add("modal-open");
});

modalClose.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", function (event) {
  if (event.target === modalOverlay) closeModal();
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") closeModal();
});

function closeModal() {
  modalOverlay.classList.remove("is-open");
  document.body.classList.remove("modal-open");
}

const tilForm = document.querySelector("#til-form");
const tilList = document.querySelector("#til-list");

tilForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const dateValue = document.querySelector("#til-date").value;
  const titleValue = document.querySelector("#til-title").value;
  const contentValue = document.querySelector("#til-content").value;

  const newTil = document.createElement("article");
  newTil.classList.add("til-item");

  const timeEl = document.createElement("time");
  timeEl.textContent = dateValue;

  const h3El = document.createElement("h3");
  h3El.textContent = titleValue;

  const pEl = document.createElement("p");
  pEl.textContent = contentValue;

  newTil.append(timeEl, h3El, pEl);

  tilList.prepend(newTil);

  tilForm.reset();
});
