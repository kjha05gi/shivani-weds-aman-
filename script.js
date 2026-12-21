const defaults = {
  brideName: "Shivani",
  groomName: "Aman",
  weddingDate: "2027-01-18",
  ghanaDate: "16 January 2027",
  ghanaTime: "11:00 AM onwards",
  ghanaVenue: "Chungi Chowki",
  haldiDate: "17 January 2027",
  haldiTime: "11:00 AM onwards",
  haldiVenue: "Chungi Chowki",
  ceremonyTime: "Baraat 7:30 PM onwards",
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
