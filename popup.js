let img;
let quote;

const openSound = document.getElementById("openSound");
const closeSound = document.getElementById("closeSound");
const favSound = document.getElementById("favSound");

let currentCat = null;
let soundEnabled = true;
let isLoading = false;

// AI QUOTES
const aiSubjects = [
  "filozof",
  "podróżnik snów",
  "strażnik ciszy",
  "mistyczna istota",
  "leniwy cesarz",
  "obserwator wszechświata",
  "mistrz drzemki",
  "kot kwantowy"
];

const aiActions = [
  "kontempluje sens istnienia",
  "ignoruje prawa fizyki",
  "analizuje ludzkie błędy",
  "osiągnął stan absolutnego spokoju",
  "rozważa kolejny sen",
  "patrzy w nieskończoność",
  "przepisuje rzeczywistość mrugnięciem"
];

const aiEndings = [
  "i nie zamierza się spieszyć.",
  "ponieważ czas nie ma znaczenia.",
  "bo już wszystko wie.",
  "ale nie zdradza szczegółów.",
  "i to wystarcza."
];

// AI generator
function generateAIQuote() {
  const s = aiSubjects[Math.floor(Math.random() * aiSubjects.length)];
  const a = aiActions[Math.floor(Math.random() * aiActions.length)];
  const e = aiEndings[Math.floor(Math.random() * aiEndings.length)];

  return `„Ten kot to ${s}, który ${a} ${e}”`;
}

// audio safe
function playSound(audio) {
  if (!soundEnabled || !audio) return;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

// save current
function saveCurrentCat(cat) {
  localStorage.setItem("currentCat", cat);
}

function getSavedCat() {
  return localStorage.getItem("currentCat");
}

// load cat (FIXED)
async function loadCat() {
  if (isLoading) return;
  isLoading = true;

  try {
    const res = await fetch("https://api.thecatapi.com/v1/images/search");
    const data = await res.json();

    const newCat = data?.[0]?.url;
    if (!newCat) return;

    currentCat = newCat;
    img.src = newCat;

    saveCurrentCat(newCat);

    showQuote(); // 🔥 WAŻNE: zawsze odświeżamy quote

  } catch (e) {
    console.error(e);
  } finally {
    isLoading = false;
  }
}

// quote FIXED
function showQuote() {
  if (!quote) return;

  quote.style.opacity = 0;

  setTimeout(() => {
    quote.innerText = generateAIQuote();
    quote.style.opacity = 1;
  }, 120);
}

// favs
function saveFav() {
  if (!currentCat) return;

  const favs = JSON.parse(localStorage.getItem("cats") || "[]");

  if (!favs.includes(currentCat)) {
    favs.push(currentCat);
    localStorage.setItem("cats", JSON.stringify(favs));

    playSound(favSound);
    renderFavs();
  }
}

function removeFav(index) {
  const favs = JSON.parse(localStorage.getItem("cats") || "[]");
  favs.splice(index, 1);
  localStorage.setItem("cats", JSON.stringify(favs));
  renderFavs();
}

function renderFavs() {
  const container = document.getElementById("favorites");
  container.innerHTML = "";

  const favs = JSON.parse(localStorage.getItem("cats") || "[]");

  favs.forEach((url, index) => {
    const wrap = document.createElement("div");
    wrap.className = "fav-item";

    const i = document.createElement("img");
    i.src = url;
    i.onclick = () => window.open(url, "_blank");

    const x = document.createElement("div");
    x.className = "remove";
    x.innerText = "X";
    x.onclick = () => removeFav(index);

    wrap.appendChild(i);
    wrap.appendChild(x);
    container.appendChild(wrap);
  });
}

// EVENTS
window.addEventListener("DOMContentLoaded", () => {
  img = document.getElementById("catImage");
  quote = document.getElementById("quote");

img.addEventListener("click", () => {
  if (currentCat) {
    window.open(currentCat, "_blank");
  }
});

  const saved = getSavedCat();

  if (saved) {
    currentCat = saved;
    img.src = saved;
    showQuote(); // 🔥 FIX: quote dla saved cat
  } else {
    loadCat();
  }

  renderFavs();
  playSound(openSound);
});

document.getElementById("newCat").addEventListener("click", loadCat);
document.getElementById("favCat").addEventListener("click", saveFav);

document.getElementById("soundToggle").addEventListener("click", (e) => {
  soundEnabled = !soundEnabled;
  e.target.innerText = soundEnabled
    ? "🔊 Dźwięki: ON"
    : "🔇 Dźwięki: OFF";
});

img?.addEventListener("click", () => {
  if (currentCat) window.open(currentCat, "_blank");
});

window.addEventListener("beforeunload", () => {
  playSound(closeSound);
});