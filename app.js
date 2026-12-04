// CosplayHub — loads albums.json, renders featured cosplayers, albums, latest uploads + lightbox.
let ALBUMS = [];
let currentAlbum = null;
let currentPhoto = 0;
let activeCosplayer = null;

const $ = s => document.querySelector(s);

async function init() {
  const res = await fetch("albums.json");
  ALBUMS = await res.json();
  renderAll();
  const m = location.hash.match(/album=([\w-]+)/);
  if (m) { const a = ALBUMS.find(x => String(x.id) === m[1]); if (a) openAlbum(a.id, false); }
}

function cosplayers() {
  const map = {};
  ALBUMS.forEach(a => {
    const name = a.cosplayer || "Unknown";
    if (!map[name]) map[name] = { name, albums: [], photos: 0, cover: a.cover || (a.photos && a.photos[0]) || "" };
    map[name].albums.push(a);
    map[name].photos += (a.photos || []).length;
    if (!map[name].cover) map[name].cover = a.cover || (a.photos && a.photos[0]) || "";
  });
  return Object.values(map).sort((x, y) => y.photos - x.photos);
}

function matches(a) {
  if (activeCosplayer && a.cosplayer !== activeCosplayer) return false;
  const q = $("#search").value.trim().toLowerCase();
  if (!q) return true;
  const hay = (a.title + " " + (a.cosplayer || "") + " " + (a.character || "") + " " + (a.series || "") + " " + (a.tags || []).join(" ")).toLowerCase();
  return hay.includes(q);
}

function sortedAlbums(list) {
  const mode = $("#sort").value;
  if (mode === "photos") return [...list].sort((a, b) => (b.photos || []).length - (a.photos || []).length);
  if (mode === "title") return [...list].sort((a, b) => a.title.localeCompare(b.title));
  return [...list].sort((a, b) => b.id - a.id);
}

function renderAll() {
  const cps = cosplayers();
  const totalPhotos = ALBUMS.reduce((n, a) => n + (a.photos || []).length, 0);
  $("#count-cosplayers").textContent = cps.length;
  $("#count-albums").textContent = ALBUMS.length;

  // Featured cosplayers
  const cg = $("#grid-cosplayers"); cg.innerHTML = "";
  const q = $("#search").value.trim().toLowerCase();
  const filteredCps = q ? cps.filter(c => c.name.toLowerCase().includes(q) || c.albums.some(a => (a.character + " " + a.series).toLowerCase().includes(q))) : cps;
  filteredCps.slice(0, 4).forEach(c => {
    const el = document.createElement("article");
    el.className = "card featured-card";
    el.innerHTML = `
      <img loading="lazy" src="${c.cover}" alt="${c.name} cosplay">
      <div class="featured-overlay">
        <img class="avatar" src="${c.cover}" alt="">
        <div><div class="featured-name">${c.name}</div>
        <div class="featured-meta">${c.albums.length} Album${c.albums.length === 1 ? "" : "s"} • ${c.photos} Photos</div></div>
        <span class="featured-arrow">›</span>
      </div>`;
    el.addEventListener("click", () => { activeCosplayer = c.name; renderAlbums(); document.querySelector("#albums").scrollIntoView({ behavior: "smooth" }); });
    cg.appendChild(el);
  });
  $("#no-cosplayers").hidden = filteredCps.length > 0;

  renderAlbums();

  // Latest uploads — newest photos first
  const lg = $("#grid-latest"); lg.innerHTML = "";
  const latest = [];
  [...ALBUMS].sort((a, b) => b.id - a.id).forEach(a => {
    (a.photos || []).slice().reverse().forEach(src => latest.push({ src, album: a }));
  });
  latest.slice(0, 6).forEach(item => {
    const img = document.createElement("img");
    img.loading = "lazy"; img.src = item.src; img.alt = `${item.album.title} — ${item.album.cosplayer || ""}`;
    img.className = "photo-thumb latest-thumb";
    img.addEventListener("click", () => { openAlbum(item.album.id); openPhoto(item.album.photos.indexOf(item.src)); });
    lg.appendChild(img);
  });
  $("#no-latest").hidden = latest.length > 0;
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
  const list = sortedAlbums(ALBUMS.filter(matches));
  const grid = $("#grid-albums");
  grid.innerHTML = "";
  list.forEach(a => grid.appendChild(albumCard(a)));
  $("#no-results").hidden = list.length > 0;
  $("#albums").hidden = false;
  $("#album-view").hidden = true;
  if (activeCosplayer) {
    const h = document.querySelector("#albums h2");
    if (h) h.innerHTML = `<span class="h-icon">🖼️</span> Albums — ${activeCosplayer} <button class="btn ghost" id="clear-filter" style="margin-left:.6rem">✕ Clear</button>`;
    const clear = $("#clear-filter");
    if (clear) clear.addEventListener("click", () => { activeCosplayer = null; renderAll(); });
  }
}

function openAlbum(id, push = true) {
  const a = ALBUMS.find(x => String(x.id) === String(id));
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
  $("#search").addEventListener("input", renderAll);
  $("#sort").addEventListener("change", renderAlbums);
  $("#back-btn").addEventListener("click", () => { history.replaceState(null, "", location.pathname); renderAlbums(); window.scrollTo({ top: 0 }); });
  $("#home-link").addEventListener("click", e => { e.preventDefault(); activeCosplayer = null; history.replaceState(null, "", location.pathname); renderAll(); window.scrollTo({ top: 0 }); });
  $("#browse-btn").addEventListener("click", e => { e.preventDefault(); document.querySelector("#albums").scrollIntoView({ behavior: "smooth" }); });
  $("#theme-toggle").addEventListener("click", () => {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    $("#theme-toggle").textContent = next === "dark" ? "☀️" : "🌙";
  });
  document.querySelectorAll(".main-nav a").forEach(a => a.addEventListener("click", () => {
    document.querySelectorAll(".main-nav a").forEach(x => x.classList.remove("active"));
    a.classList.add("active");
  }));
  $("#prev-btn").addEventListener("click", e => { e.stopPropagation(); stepPhoto(-1); });
  $("#next-btn").addEventListener("click", e => { e.stopPropagation(); stepPhoto(1); });
  document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", e => {
    if ($("#modal").hidden) { if (e.key === "Escape" && !$("#album-view").hidden) renderAlbums(); return; }
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") stepPhoto(-1);
    if (e.key === "ArrowRight") stepPhoto(1);
  });
  let touchX = null;
  $("#modal-img").addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
  $("#modal-img").addEventListener("touchend", e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) stepPhoto(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });
});
