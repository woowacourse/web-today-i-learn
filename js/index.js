const firebaseConfig = {
  apiKey: "AIzaSyCePtmLOKw_eXM0yp_z29tKW-cWHCGlQ0s",
  authDomain: "less-guestbook.firebaseapp.com",
  projectId: "less-guestbook",
  storageBucket: "less-guestbook.firebasestorage.app",
  messagingSenderId: "616230754174",
  appId: "1:616230754174:web:b5ea1d9a48a068830e052f",
  measurementId: "G-E9TRGMTCH2"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const guestbookForm = document.querySelector("#guestbook-form");
const guestbookList = document.querySelector("#guestbook-list");

function addGuestbookItem(name, message, timestamp) {
  const article = document.createElement("article");
  article.classList.add("til-item");

  const strong = document.createElement("strong");
  strong.textContent = name;

  const p = document.createElement("p");
  p.textContent = message;

  const time = document.createElement("time");
  if (timestamp) {
    const date = timestamp.toDate();
    time.textContent = date.toLocaleDateString("ko-KR");
  }

  article.appendChild(strong);
  article.appendChild(time);
  article.appendChild(p);

  guestbookList.prepend(article);
}

function loadGuestbook() {
  db.collection("guestbook")
    .orderBy("createdAt", "asc")
    .onSnapshot(function (snapshot) {
      guestbookList.innerHTML = "";
      snapshot.forEach(function (doc) {
        const data = doc.data();
        addGuestbookItem(data.name, data.message, data.createdAt);
      });
    });
}

guestbookForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const nameInput = document.querySelector("#guest-name");
  const messageInput = document.querySelector("#guest-message");

  const name = nameInput.value.trim() || "익명";
  const message = messageInput.value;

  db.collection("guestbook").add({
    name: name,
    message: message,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  guestbookForm.reset();
});

loadGuestbook();
