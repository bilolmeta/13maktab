"use strict";

/* ===== O'ZGARTIRISH MUMKIN BO'LGAN MA'LUMOTLAR =====
   O'qituvchilar soni noma'lum: null qoldirilgan.
   Keyin raqam yozing, masalan: teacherCount: 64              */
const SCHOOL = {
  teacherCount: null,   // o'qituvchilar soni
  studentCount: null,   // o'quvchilar soni (ixtiyoriy)
  classCount: null      // sinflar soni (ixtiyoriy)
};

/* O'qituvchi kartochkalari. name, role, photo ni to'ldiring.
   photo: rasm yo'li, masalan "img/ali.jpg" (bo'sh qolsa belgi chiqadi) */
const TEACHERS = [
  { name: "F.I.Sh. kiritiladi", role: "Fan o‘qituvchisi", info: "O‘qituvchi haqida ma’lumot shu yerda bo‘ladi.", photo: "" },
  { name: "F.I.Sh. kiritiladi", role: "Fan o‘qituvchisi", info: "O‘qituvchi haqida ma’lumot shu yerda bo‘ladi.", photo: "" },
  { name: "F.I.Sh. kiritiladi", role: "Sinf rahbari", info: "O‘qituvchi haqida ma’lumot shu yerda bo‘ladi.", photo: "" },
  { name: "F.I.Sh. kiritiladi", role: "Futbol murabbiyi", info: "Spartak futbol maktabi murabbiyi haqida ma’lumot.", photo: "" },
  { name: "F.I.Sh. kiritiladi", role: "Maker Center ustozi", info: "Maker Center ustozi haqida ma’lumot.", photo: "" },
  { name: "F.I.Sh. kiritiladi", role: "Fan o‘qituvchisi", info: "O‘qituvchi haqida ma’lumot shu yerda bo‘ladi.", photo: "" }
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const fmt = n => n.toLocaleString("ru-RU").replace(/\u00a0/g, " ");

/* ===== Zaxira rasm (rasm yuklanmasa) ===== */
function fallbackSrc(emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="700" height="460" viewBox="0 0 700 460">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a2a5e"/><stop offset="1" stop-color="#2fa35b"/></linearGradient></defs>
    <rect width="700" height="460" fill="url(#g)"/>
    <text x="350" y="270" font-size="150" text-anchor="middle">${emoji || "🏫"}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
function protectImages(root = document) {
  $$("img", root).forEach(img => {
    if (img.dataset.guard) return;
    img.dataset.guard = "1";
    img.loading = img.closest(".hero") ? "eager" : "lazy";
    if (img.classList.contains("photo")) {
      const ok = () => img.classList.add("ok");
      img.addEventListener("load", ok);
      img.addEventListener("error", () => img.remove());
      if (img.complete && img.naturalWidth > 0) ok();
      return;
    }
    const swap = () => {
      if (img.dataset.failed) return;
      img.dataset.failed = "1";
      img.src = fallbackSrc(img.dataset.emoji);
    };
    img.addEventListener("error", swap);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) swap();
  });
}

/* ===== Statistika ===== */
function renderStats() {
  const items = [
    { key: "teacherCount", label: "O‘qituvchilar" },
    { key: "studentCount", label: "O‘quvchilar" },
    { key: "classCount", label: "Sinflar" }
  ];
  $("#stats").innerHTML = items.map(i => {
    const v = SCHOOL[i.key];
    return v == null
      ? `<div class="stat pending"><b>Tez orada</b><span>${i.label} soni</span></div>`
      : `<div class="stat"><b data-count="${v}">0</b><span>${i.label}</span></div>`;
  }).join("");
}
function animateCounters() {
  $$("[data-count]").forEach(el => {
    const end = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* ===== O'qituvchilar ===== */
function renderTeachers() {
  $("#teachers").innerHTML = TEACHERS.map(t => `
    <article class="card teacher reveal">
      <div class="avatar">${t.photo ? `<img src="${t.photo}" data-emoji="👩‍🏫" alt="${t.name}">` : "👤"}</div>
      <span class="role">${t.role}</span>
      <h4>${t.name}</h4>
      <p>${t.info}</p>
    </article>`).join("");
}

/* ===== Navbar ===== */
const nav = $("#nav"), burger = $("#burger"), menu = $("#menu"), toTop = $("#toTop");
function closeMenu() {
  menu.classList.remove("open");
  burger.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
}
burger.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
});
$$("[data-link]").forEach(a => a.addEventListener("click", e => {
  const target = $(a.getAttribute("href"));
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: "smooth" });
  history.replaceState(null, "", a.getAttribute("href"));
  closeMenu();
}));
$$(".brand").forEach(a => a.addEventListener("click", e => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
  closeMenu();
}));
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* Scroll holati va faol bo'lim */
const sections = $$("main section[id]");
const links = $$(".menu a");
function onScroll() {
  nav.classList.toggle("scrolled", window.scrollY > 10);
  toTop.classList.toggle("show", window.scrollY > 600);
  let current = sections[0].id;
  const y = window.scrollY + window.innerHeight * 0.35;
  sections.forEach(s => { if (s.offsetTop <= y) current = s.id; });
  links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + current));
}
window.addEventListener("scroll", onScroll, { passive: true });

/* ===== Paydo bo'lish animatsiyasi ===== */
function setupReveal() {
  const els = $$(".reveal:not(.in)");
  if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      if (en.target.id === "stats") animateCounters();
      io.unobserve(en.target);
    });
  }, { threshold: 0.12 });
  els.forEach(e => io.observe(e));
}

/* ===== Ishga tushirish ===== */
renderStats();
renderTeachers();
protectImages();
setupReveal();
onScroll();
$("#year").textContent = new Date().getFullYear();
window.addEventListener("resize", () => { if (innerWidth > 900) closeMenu(); });