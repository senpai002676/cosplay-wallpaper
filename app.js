// CosplayWall — loads albums.json, renders album cards, album photo grid + lightbox.
let ALBUMS = [];
let currentAlbum = null;
let currentPhoto = 0;

const $ = s => document.querySelector(s);

async function init() {
  const res = await fetch("albums.json");
  ALBUMS = await res.json();
  const totalPhotos = ALBUMS.reduce((n, a) => n + (a.photos ? a.photos.length : 0), 0);
  $("#stat-count").textContent = ALBUMS.length;
  $("#stat-photos").textContent = totalPhotos;
  renderAlbums();
  const m = location.hash.match(/album=([\w-]+)/);
  if (m) { const a = ALBUMS.find(x => x.id === m[1]); if (a) openAlbum(a.id, false); }
}

function matches(a) {
  const q = $("#search").value.trim().toLowerCase();
  if (!q) return true;
  const hay = (a.title + " " + (a.cosplayer || "") + " " + (a.character || "") + " " + (a.series || "") + " " + (a.tags || []).join(" ")).toLowerCase();
  return hay.includes(q);
}

function sorted(list) {
  const mode = $("#sort").value;
  if (mode === "photos") return [...list].sort((a, b) => (b.photos || []).length - (a.photos || []).length);
  if (mode === "title") return [...list].sort((a, b) => a.title.localeCompare(b.title));
  return [...list].sort((a, b) => b.id - a.id); // newest = highest id first
}

function albumCard(a) {
  const el = document.createElement("article");
  el.className = "card album-card";
  const cover = a.cover || (a.photos && a.photos[0]) || "";
  const count = (a.photos || []).length;
  el.innerHTML = `
    <div class="album-cover-wrap"><img loading="lazy" src="${cover}" alt="${a.title} — ${a.character || ""} cosplay album">
    <span class="count-badge">${count} photos</span></div>
    <div class="card-body">
      <div class="card-title">${a.title}</div>
      <div class="card-meta"><span>${a.cosplayer || ""}</span><span>${a.character || ""}</span><span>${a.series || ""}</span></div>
    </div>`;
  el.addEventListener("click", () => openAlbum(a.id));
  return el;
}

function renderAlbums() {
  const list = sorted(ALBUMS.filter(matches));
  const grid = $("#grid-albums");
  grid.innerHTML = "";
  list.forEach(a => grid.appendChild(albumCard(a)));
  $("#no-results").hidden = list.length > 0;
  $("#albums").hidden = false;
  $("#album-view").hidden = true;
}

function openAlbum(id, push = true) {
  const a = ALBUMS.find(x => x.id === id);
  if (!a) return;
  currentAlbum = a;
  $("#albums").hidden = true;
  $("#album-view").hidden = false;
  $("#album-cover").src = a.cover || (a.photos && a.photos[0]) || "";
  $("#album-cover").alt = `${a.title} cover`;
  $("#album-title").textContent = a.title;
  $("#album-meta").textContent = `${a.cosplayer || ""} as ${a.character || ""} · ${a.series || ""} · ${(a.photos || []).length} photos`;
  $("#album-desc").textContent = a.description || "";
  const tags = $("#album-tags"); tags.innerHTML = "";
  (a.tags || []).forEach(t => { const s = document.createElement("span"); s.className = "tag"; s.textContent = t; tags.appendChild(s); });
  const grid = $("#grid-photos"); grid.innerHTML = "";
  (a.photos || []).forEach((src, i) => {
    const img = document.createElement("img");
    img.loading = "lazy"; img.src = src; img.alt = `${a.title} — photo ${i + 1}`;
    img.className = "photo-thumb";
    img.addEventListener("click", () => openPhoto(i));
    grid.appendChild(img);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (push) history.replaceState(null, "", "#album=" + a.id);
}

function openPhoto(i) {
  if (!currentAlbum) return;
  currentPhoto = i;
  const src = currentAlbum.photos[i];
  $("#modal-img").src = src;
  $("#modal-img").alt = `${currentAlbum.title} — photo ${i + 1}`;
  $("#modal-title").textContent = `${currentAlbum.title} — ${i + 1} / ${currentAlbum.photos.length}`;
  $("#modal-meta").textContent = `${currentAlbum.cosplayer || ""} as ${currentAlbum.character || ""} · ${currentAlbum.series || ""}`;
  const dl = $("#modal-download");
  dl.href = src; dl.setAttribute("download", src.split("/").pop());
  $("#modal-copy").onclick = () => {
    const url = location.origin + location.pathname + "#album=" + currentAlbum.id + "&photo=" + (i + 1);
    navigator.clipboard && navigator.clipboard.writeText(url);
    $("#modal-copy").textContent = "Link copied ✓";
    setTimeout(() => $("#modal-copy").textContent = "Copy photo link", 1500);
  };
  $("#modal").hidden = false;
}

function stepPhoto(d) {
  if (!currentAlbum) return;
  const n = currentAlbum.photos.length;
  openPhoto((currentPhoto + d + n) % n);
}
function closeModal() { $("#modal").hidden = true; }

document.addEventListener("DOMContentLoaded", () => {
  init();
  $("#search").addEventListener("input", renderAlbums);
  $("#sort").addEventListener("change", renderAlbums);
  $("#back-btn").addEventListener("click", () => { history.replaceState(null, "", location.pathname); renderAlbums(); window.scrollTo({ top: 0 }); });
  $("#home-link").addEventListener("click", e => { e.preventDefault(); history.replaceState(null, "", location.pathname); renderAlbums(); window.scrollTo({ top: 0 }); });
  $("#prev-btn").addEventListener("click", e => { e.stopPropagation(); stepPhoto(-1); });
  $("#next-btn").addEventListener("click", e => { e.stopPropagation(); stepPhoto(1); });
  document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", e => {
    if ($("#modal").hidden) { if (e.key === "Escape" && !$("#album-view").hidden) renderAlbums(); return; }
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") stepPhoto(-1);
    if (e.key === "ArrowRight") stepPhoto(1);
  });
  // Touch swipe in lightbox
  let touchX = null;
  $("#modal-img").addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
  $("#modal-img").addEventListener("touchend", e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) stepPhoto(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });
});
