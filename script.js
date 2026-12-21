const defaults = {
  brideName: "Shivani",
  groomName: "Aman",
  weddingDate: "2027-01-18",
  ghanaDate: "16 January 2027",
  ghanaTime: "Time to be announced",
  ghanaVenue: "Venue to be announced",
  haldiDate: "17 January 2027",
  haldiTime: "11:00 AM onwards",
  haldiVenue: "Chungi Chowki",
  ceremonyTime: "Baraat 6:30 PM",
  ceremonyName: "Shree Ram Marriage Garden",
  venueAddress: "Aadhartal",
  welcomeText: "“Jab se jude hain do dil, zindagi rangin ho gayi.”"
};

const storageKey = "shivani-aman-wedding";
let invitation = { ...defaults, ...JSON.parse(localStorage.getItem(storageKey) || "{}") };

function formatDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function applyInvitation() {
  document.querySelectorAll("[data-edit]").forEach(element => {
    const key = element.dataset.edit;
    if (invitation[key]) element.textContent = invitation[key];
  });

  const date = formatDate(invitation.weddingDate);
  if (date) {
    document.querySelector("#weekday").textContent = date.toLocaleDateString("en-US", { weekday: "long" });
    document.querySelector("#dateDay").textContent = String(date.getDate()).padStart(2, "0");
    document.querySelector("#dateMonth").textContent = date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    document.querySelector("#footerDate").textContent = `${String(date.getDate()).padStart(2, "0")} · ${String(date.getMonth() + 1).padStart(2, "0")} · ${date.getFullYear()}`;
  }

  document.title = `${invitation.brideName} & ${invitation.groomName} | Wedding Invitation`;
  updateCountdown();
}

function updateCountdown() {
  const date = formatDate(invitation.weddingDate);
  if (!date) return;
  const target = date.getTime();
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const minutes = Math.floor((diff / 60000) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  document.querySelector("#days").textContent = String(days).padStart(2, "0");
  document.querySelector("#hours").textContent = String(hours).padStart(2, "0");
  document.querySelector("#minutes").textContent = String(minutes).padStart(2, "0");
  document.querySelector("#seconds").textContent = String(seconds).padStart(2, "0");
}

document.querySelectorAll("[data-scroll]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(button.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelector("#rsvpForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = new FormData(form).get("name").trim();
  const success = document.querySelector("#formSuccess");
  success.textContent = `Thank you, ${name}. Your response has been received.`;
  form.reset();
});

const photoStorageKey = "shivani-aman-wedding-photos";
const defaultPhotos = {
  photo1: "assets/photos/IMG-20261221-WA0010.jpg",
  photo2: "assets/photos/IMG-20261221-WA0011.jpg",
  photo3: "assets/photos/IMG-20261221-WA0012.jpg",
  photo4: "assets/photos/IMG-20261221-WA0014.jpg",
  photo5: "assets/photos/IMG-20261221-WA0015.jpg",
  photo6: "assets/photos/IMG-20261221-WA0019.jpg"
};
let savedPhotos = { ...defaultPhotos };
try {
  const storedPhotos = JSON.parse(localStorage.getItem(photoStorageKey) || "{}");
  savedPhotos = { ...defaultPhotos, ...storedPhotos };
} catch {
  savedPhotos = { ...defaultPhotos };
}

function setPhoto(slot, dataUrl) {
  const key = slot.dataset.photo;
  slot.style.backgroundImage = `url("${dataUrl}")`;
  slot.classList.add("has-photo");
  savedPhotos[key] = dataUrl;
  try {
    localStorage.setItem(photoStorageKey, JSON.stringify(savedPhotos));
  } catch {
    // Large images may exceed browser storage; keep them for this page session.
  }
}

document.querySelectorAll(".photo-slot").forEach(slot => {
  const input = slot.querySelector("input");
  const saved = savedPhotos[slot.dataset.photo];
  if (saved) setPhoto(slot, saved);

  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(slot, reader.result);
    reader.readAsDataURL(file);
  });

  slot.addEventListener("dragover", event => {
    event.preventDefault();
    slot.classList.add("dragging");
  });
  slot.addEventListener("dragleave", () => slot.classList.remove("dragging"));
  slot.addEventListener("drop", event => {
    event.preventDefault();
    slot.classList.remove("dragging");
    const file = event.dataTransfer.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(slot, reader.result);
    reader.readAsDataURL(file);
  });

  slot.querySelector(".remove-photo").addEventListener("click", event => {
    event.stopPropagation();
    delete savedPhotos[slot.dataset.photo];
    slot.style.backgroundImage = "";
    slot.classList.remove("has-photo");
    input.value = "";
    try {
      localStorage.setItem(photoStorageKey, JSON.stringify(savedPhotos));
    } catch {
      localStorage.removeItem(photoStorageKey);
    }
  });

  slot.querySelector(".photo-placeholder").addEventListener("click", () => input.click());
});

const galleryUpload = document.querySelector("#galleryUpload");
const galleryFiles = document.querySelector("#galleryFiles");
galleryUpload.addEventListener("click", () => galleryFiles.click());
galleryFiles.addEventListener("change", () => {
  const slots = [...document.querySelectorAll(".photo-slot")];
  [...galleryFiles.files].slice(0, slots.length).forEach((file, index) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(slots[index], reader.result);
    reader.readAsDataURL(file);
  });
  galleryFiles.value = "";
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

applyInvitation();
setInterval(updateCountdown, 1000);

const cinematicTargets = document.querySelectorAll(".arch, .hero-copy, .story-frame");
window.addEventListener("pointermove", event => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const x = (event.clientX / window.innerWidth - 0.5) * 12;
  const y = (event.clientY / window.innerHeight - 0.5) * 8;
  cinematicTargets.forEach((target, index) => {
    const strength = index === 0 ? 1 : 0.45;
    target.style.setProperty("--parallax-x", `${x * strength}px`);
    target.style.setProperty("--parallax-y", `${y * strength}px`);
  });
});
