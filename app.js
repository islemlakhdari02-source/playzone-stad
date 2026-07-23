import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  doc,
  getDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import {
  getAuth,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA2SeBPOdkywdjZzpuUG2P7M8fl1D5rFx0",
  authDomain: "play-zone-6ab4d.firebaseapp.com",
  projectId: "play-zone-6ab4d",
  storageBucket: "play-zone-6ab4d.firebasestorage.app",
  messagingSenderId: "1022071915817",
  appId: "1:1022071915817:web:978fe91ec7b33f2f4ae338",
  measurementId: "G-5DJDZBLYT7",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

let currentUser = null;

onAuthStateChanged(auth, (user) => {
  currentUser = user;
});

document.getElementById("bookBtn").addEventListener("click", async () => {
  try {
    if (!currentUser) {
      alert("Please login first.");
      location.href = "login.html";
      return;
    }

    if (!dateInput.value) {
      alert("Please select a date.");
      return;
    }

    if (selected.length === 0) {
      alert("Please select a time.");
      return;
    }

    const userRef = doc(db, "users", currentUser.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      alert("User data not found.");
      return;
    }

    const user = userSnap.data();

    const times = selected.map((i) => buttons[i].textContent.trim());

    await addDoc(collection(db, "bookings"), {
      uid: currentUser.uid,
      name: `${user.firstName} ${user.lastName}`,
      email: currentUser.email,

      stadium: "Alger Football Club",

      date: dateInput.value,

      time: times.join(" → "),

      duration: selected.length,

      total: `${selected.length * pricePerHour} DA`,

      status: "Pending",

      createdAt: serverTimestamp(),
    });

    alert("Booking created successfully!");

    location.reload();
  } catch (error) {
    console.error(error);
    alert(error.message);
  }
});

const pricePerHour = 1000;

const buttons = [...document.querySelectorAll(".time-grid button")];
const total = document.querySelector(".booking-total strong");
const bookBtn = document.querySelector(".book-btn");
const dateInput = document.getElementById("date");
const plus = document.querySelector(".plus");
const minus = document.querySelector(".minus");
const hoursText = document.querySelector(".hours");

let selected = [];

function updateAvailability() {
  buttons.forEach((btn) => (btn.disabled = false));

  if (dateInput.value) {
    const day = new Date(dateInput.value).getDay();

    if (day === 5) {
      ["11:00", "12:00", "13:00"].forEach((time) => {
        const btn = buttons.find((b) => b.textContent.trim() === time);

        if (btn) btn.disabled = true;
      });
    }
  }

  selected = selected.filter((i) => !buttons[i].disabled);

  updateTotal();
}

function updateTotal() {
  buttons.forEach((btn) => btn.classList.remove("active", "selected-range"));

  selected.forEach((i, index) => {
    if (index === 0) {
      buttons[i].classList.add("active");
    } else {
      buttons[i].classList.add("selected-range");
    }
  });

  hoursText.textContent = selected.length;

  total.textContent = `${selected.length * pricePerHour}.00 DA`;

  bookBtn.disabled = selected.length === 0 || !dateInput.value;
}

buttons.forEach((btn, index) => {
  btn.addEventListener("click", () => {
    if (btn.disabled) return;

    selected = [index];

    updateTotal();
  });
});

plus.addEventListener("click", () => {
  if (selected.length === 0) return;

  const next = selected[selected.length - 1] + 1;

  if (!buttons[next]) return;
  if (buttons[next].disabled) return;

  selected.push(next);

  updateTotal();
});

minus.addEventListener("click", () => {
  if (selected.length <= 1) return;

  selected.pop();

  updateTotal();
});

dateInput.addEventListener("change", () => {
  selected = [];
  updateAvailability();
});

bookBtn.addEventListener("click", async () => {
  if (!dateInput.value) {
    alert("Please select a date.");
    return;
  }

  if (selected.length === 0) {
    alert("Please select a time.");
    return;
  }

  const times = selected.map((i) => buttons[i].textContent.trim());

  try {
    if (!currentUser) {
      alert("Please login first.");
      location.href = "login.html";
      return;
    }

    const userRef = doc(db, "users", currentUser.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      alert("User data not found.");
      return;
    }

    const user = userSnap.data();

    await addDoc(collection(db, "bookings"), {
      uid: currentUser.uid,

      name: `${user.firstName} ${user.lastName}`,

      email: currentUser.email,

      stadium: "Alger Football Club",

      date: dateInput.value,

      time: times.join(" → "),

      duration: selected.length,

      total: `${selected.length * pricePerHour} DA`,

      status: "Pending",

      createdAt: serverTimestamp(),
    });

    alert("Booking created successfully!");
  } catch (err) {
    console.error(err);

    alert(err.message);
  }
});

updateAvailability();   