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

const editor = document.querySelector("#editor");
const backdrop = document.querySelector("#editorBackdrop");
const editorForm = document.querySelector("#editorForm");
const openEditor = document.querySelector("#openEditor");

function openEditorPanel() {
  editor.classList.add("open");
  backdrop.classList.add("open");
  editor.setAttribute("aria-hidden", "false");
  openEditor.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  editor.querySelector("input").focus();
}

function closeEditorPanel() {
  editor.classList.remove("open");
  backdrop.classList.remove("open");
  editor.setAttribute("aria-hidden", "true");
  openEditor.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
  openEditor.focus();
}

openEditor.addEventListener("click", openEditorPanel);
document.querySelector("#closeEditor").addEventListener("click", closeEditorPanel);
backdrop.addEventListener("click", closeEditorPanel);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && editor.classList.contains("open")) closeEditorPanel();
});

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

  Object.entries(invitation).forEach(([key, value]) => {
    if (editorForm.elements[key]) editorForm.elements[key].value = value;
  });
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

editorForm.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(editorForm);
  invitation = Object.fromEntries(formData.entries());
  localStorage.setItem(storageKey, JSON.stringify(invitation));
  applyInvitation();
  closeEditorPanel();
});

document.querySelector("#resetEditor").addEventListener("click", () => {
  invitation = { ...defaults };
  localStorage.removeItem(storageKey);
  applyInvitation();
});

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
let savedPhotos = {};
try {
  savedPhotos = JSON.parse(localStorage.getItem(photoStorageKey) || "{}");
} catch {
  savedPhotos = {};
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
