const musicDBName = "shivani-aman-music";
const musicStoreName = "tracks";
const musicSettingKey = "shivani-aman-music-enabled";

let customTrackUrl = "";
let customTrackBlob = null;
let htmlAudio = null;
let ambientNodes = [];
const defaultTrackUrl = "assets/music/sab-tera-instrumental.mp3";

function openMusicDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(musicDBName, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(musicStoreName);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveCustomTrack(file) {
  const db = await openMusicDB();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(musicStoreName, "readwrite");
    tx.objectStore(musicStoreName).put(file, "selected-track");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function loadCustomTrack() {
  const db = await openMusicDB();
  const blob = await new Promise((resolve, reject) => {
    const tx = db.transaction(musicStoreName, "readonly");
    const request = tx.objectStore(musicStoreName).get("selected-track");
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return blob;
}

function updateMusicUI(playing) {
  const toggle = document.querySelector("#musicToggle");
  const label = document.querySelector("#musicLabel");
  if (!toggle) return;
  toggle.classList.toggle("playing", playing);
  toggle.setAttribute("aria-pressed", String(playing));
  toggle.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
  if (label) label.textContent = playing ? "Pause" : "Music";
}

function stopAmbient() {
  ambientNodes.forEach(node => {
    try { node.stop(); } catch {}
  });
  ambientNodes = [];
}

async function startCustomTrack() {
  if (!customTrackUrl) {
    customTrackBlob = await loadCustomTrack();
    if (customTrackBlob) {
      customTrackUrl = URL.createObjectURL(customTrackBlob);
    } else {
      customTrackUrl = defaultTrackUrl;
    }
  }
  if (!customTrackUrl) return false;
  if (!htmlAudio) {
    htmlAudio = new Audio(customTrackUrl);
    htmlAudio.loop = true;
    htmlAudio.addEventListener("loadedmetadata", () => {
      const savedTime = Number(sessionStorage.getItem("shivani-aman-music-time") || "0");
      if (savedTime > 0 && Number.isFinite(savedTime)) {
        htmlAudio.currentTime = savedTime % htmlAudio.duration || savedTime;
      }
    });
  }
  htmlAudio.src = customTrackUrl;
  await htmlAudio.play();
  stopAmbient();
  return true;
}

async function startAmbientMusic() {
  if (!window.AudioContext && !window.webkitAudioContext) return false;
  const context = window.__weddingMusicContext || new (window.AudioContext || window.webkitAudioContext)();
  window.__weddingMusicContext = context;
  if (context.state === "suspended") await context.resume();

  stopAmbient();
  const master = context.createGain();
  master.gain.value = 0.055;
  master.connect(context.destination);

  const notes = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23];
  let index = 0;
  const playNote = () => {
    if (ambientNodes.length === 0) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = notes[index % notes.length];
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.28, context.currentTime + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 2.8);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start();
    oscillator.stop(context.currentTime + 3);
    index += 1;
  };
  playNote();
  const interval = setInterval(playNote, 1800);
  ambientNodes = [master, { stop: () => clearInterval(interval) }];
  return true;
}

async function playMusic() {
  try {
    const playedCustom = await startCustomTrack();
    if (!playedCustom) await startAmbientMusic();
    localStorage.setItem(musicSettingKey, "enabled");
    updateMusicUI(true);
  } catch {
    updateMusicUI(false);
  }
}

function pauseMusic() {
  if (htmlAudio) htmlAudio.pause();
  stopAmbient();
  localStorage.setItem(musicSettingKey, "paused");
  updateMusicUI(false);
}

async function uploadMusic(file) {
  if (!file || !file.type.startsWith("audio/")) return;
  await saveCustomTrack(file);
  if (customTrackUrl) URL.revokeObjectURL(customTrackUrl);
  customTrackUrl = URL.createObjectURL(file);
  customTrackBlob = file;
  if (htmlAudio) htmlAudio.pause();
  htmlAudio = new Audio(customTrackUrl);
  htmlAudio.loop = true;
  htmlAudio.addEventListener("loadedmetadata", () => {
    const savedTime = Number(sessionStorage.getItem("shivani-aman-music-time") || "0");
    if (savedTime > 0 && Number.isFinite(savedTime)) {
      htmlAudio.currentTime = savedTime % htmlAudio.duration || savedTime;
    }
  });
  try {
    await htmlAudio.play();
    stopAmbient();
    localStorage.setItem(musicSettingKey, "enabled");
    updateMusicUI(true);
  } catch {
    updateMusicUI(false);
  }
}

async function loadPage(path) {
  if (htmlAudio && !htmlAudio.paused) {
    sessionStorage.setItem("shivani-aman-music-time", String(htmlAudio.currentTime || 0));
  }

  const url = new URL(path || "index.html", window.location.href);
  const response = await fetch(url.pathname + url.search);
  if (!response.ok) throw new Error("Page could not be loaded");
  const html = await response.text();
  const parsed = new DOMParser().parseFromString(html, "text/html");

  document.title = parsed.title.textContent;
  document.body.className = parsed.body.className;

  const oldHeader = document.querySelector("header");
  const newHeader = parsed.querySelector("header");
  if (oldHeader && newHeader) oldHeader.replaceWith(document.importNode(newHeader, true));

  const oldMain = document.querySelector("main");
  const newMain = parsed.querySelector("main");
  if (oldMain && newMain) oldMain.replaceWith(document.importNode(newMain, true));

  const oldFooter = document.querySelector("footer");
  const newFooter = parsed.querySelector("footer");
  if (oldFooter && newFooter) oldFooter.replaceWith(document.importNode(newFooter, true));
  else if (!newFooter) oldFooter?.remove();

  if (parsed.querySelector("#rsvpForm")) {
    const scriptText = await fetch("script.js").then(result => result.text()).catch(() => "");
    if (scriptText) {
      try { new Function(scriptText)(); } catch (error) { console.error(error); }
    }
  }

  for (const inlineScript of parsed.querySelectorAll("body script:not([src])")) {
    try { new Function(inlineScript.textContent)(); } catch (error) { console.error(error); }
  }

  bindPageNavigation();
  bindMusicToggle();
  updateMusicUI(localStorage.getItem(musicSettingKey) !== "paused");

  if (url.hash) {
    requestAnimationFrame(() => document.querySelector(url.hash)?.scrollIntoView({ behavior: "smooth" }));
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

function bindPageNavigation() {
  document.querySelectorAll('a[href$=".html"], a[href^="index.html#"]').forEach(link => {
    link.addEventListener("click", event => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("http") || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      const url = new URL(href, window.location.href);
      history.pushState({}, "", url.pathname + url.hash);
      loadPage(url.pathname + url.hash).catch(() => {
        window.location.href = href;
      });
    });
  });
}

function bindMusicToggle() {
  const toggle = document.querySelector("#musicToggle");
  if (!toggle || toggle.dataset.musicBound) return;
  toggle.dataset.musicBound = "true";
  toggle.addEventListener("click", () => {
    if (toggle.classList.contains("playing")) pauseMusic();
    else playMusic();
  });
}

function createMusicWelcome() {
  if (sessionStorage.getItem("shivani-aman-welcome-opened") === "yes") return;
  if (localStorage.getItem(musicSettingKey) === "paused") return;
  if (document.querySelector("#musicWelcome")) return;

  const welcome = document.createElement("div");
  welcome.id = "musicWelcome";
  welcome.className = "music-welcome";
  welcome.innerHTML = `
    <div class="music-welcome-card" role="dialog" aria-modal="true" aria-label="Play wedding music">
      <span class="music-welcome-symbol" aria-hidden="true">ॐ</span>
      <p>Shivani &amp; Aman</p>
      <h2>Welcome to our celebration</h2>
      <button type="button" id="enterWithMusic">Play music &amp; enter <span>♪</span></button>
    </div>
  `;
  document.body.appendChild(welcome);

  document.querySelector("#enterWithMusic").addEventListener("click", async () => {
    await playMusic();
    sessionStorage.setItem("shivani-aman-welcome-opened", "yes");
    welcome.classList.add("closing");
    setTimeout(() => welcome.remove(), 650);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  bindPageNavigation();
  bindMusicToggle();
  createMusicWelcome();
  window.addEventListener("popstate", () => {
    loadPage(window.location.pathname + window.location.hash).catch(() => {
      window.location.reload();
    });
  });

  const musicFile = document.querySelector("#musicFile");
  if (musicFile) {
    musicFile.addEventListener("change", event => {
      uploadMusic(event.target.files[0]).finally(() => {
        if (document.querySelector("#editor")) {
          document.querySelector("#editor").classList.remove("open");
          document.querySelector("#editorBackdrop")?.classList.remove("open");
        }
      });
    });
  }

  if (localStorage.getItem(musicSettingKey) !== "paused") {
    playMusic().catch(() => {});
  }

  const unlock = () => {
    if (localStorage.getItem(musicSettingKey) !== "paused") playMusic();
    document.removeEventListener("pointerdown", unlock);
    document.removeEventListener("keydown", unlock);
  };
  document.addEventListener("pointerdown", unlock, { once: true });
  document.addEventListener("keydown", unlock, { once: true });
  setInterval(() => {
    if (htmlAudio && !htmlAudio.paused) {
      sessionStorage.setItem("shivani-aman-music-time", String(htmlAudio.currentTime || 0));
    }
  }, 1000);
  window.addEventListener("beforeunload", () => {
    if (htmlAudio && !htmlAudio.paused) {
      sessionStorage.setItem("shivani-aman-music-time", String(htmlAudio.currentTime || 0));
    }
  });
});
