// Paste your free key from https://web3forms.com to receive messages by email.
// While it is empty, the form opens the visitor's email app instead.
const WEB3FORMS_KEY = "";
const EMAIL = "ujjwalsharan82@gmail.com";
const ROLES = ["Full-stack web developer", "Computer Science student"];

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text || "" });
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Theme
const root = document.documentElement;
function paintIcon() { $("#theme i").className = root.dataset.theme === "dark" ? "fas fa-sun" : "fas fa-moon"; }
$("#theme").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  paintIcon();
});
paintIcon();

// Mobile menu
function setMenu(open) {
  $("#nav-links").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
}
$("#menu").addEventListener("click", () => setMenu(!$("#nav-links").classList.contains("open")));
$$(".nav-link").forEach((a) => a.addEventListener("click", () => setMenu(false)));

function toggleButton() {
  const b = el("button", "more", "Show more");
  b.type = "button";
  b.setAttribute("aria-expanded", "false");
  return b;
}

// Projects
const grid = $("#projects-grid");
(window.PROJECTS || []).forEach((p) => {
  const card = el("article", "project-card reveal");
  card.dataset.tags = JSON.stringify(p.tags);
  const img = el("img", "project-img");
  img.src = p.image; img.alt = p.title; img.loading = "lazy";
  const body = el("div", "project-body");
  const tags = el("div", "project-tags");
  p.tags.forEach((t) => tags.append(el("span", "tag", "#" + t)));
  body.append(el("h3", "project-title", p.title), el("p", "project-desc", p.description), toggleButton(), tags);
  if (p.url) {
    const a = el("a", "btn btn-primary project-view", "View project");
    a.href = p.url; a.target = "_blank"; a.rel = "noopener";
    body.append(a);
  }
  card.append(img, body);
  grid.append(card);
});

document.addEventListener("click", (e) => {
  const b = e.target.closest(".more");
  if (!b) return;
  const open = b.previousElementSibling.classList.toggle("open");
  b.textContent = open ? "Show less" : "Show more";
  b.setAttribute("aria-expanded", open);
});

// Filters
const allTags = ["All", ...new Set((window.PROJECTS || []).flatMap((p) => p.tags))];
allTags.forEach((tag) => {
  const b = el("button", "filter", tag);
  b.type = "button";
  b.setAttribute("aria-pressed", tag === "All");
  b.addEventListener("click", () => {
    $$(".filter").forEach((f) => f.setAttribute("aria-pressed", f === b));
    $$(".project-card").forEach((c) => {
      c.hidden = tag !== "All" && !JSON.parse(c.dataset.tags).includes(tag);
      if (!c.hidden) c.classList.add("shown");
    });
  });
  $("#filters").append(b);
});

// Reveal on scroll
if ("IntersectionObserver" in window) {
  const seen = new IntersectionObserver((list) => list.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add("shown"); seen.unobserve(x.target); }
  }), { threshold: 0.05 });
  $$(".reveal").forEach((n) => seen.observe(n));
} else {
  $$(".reveal").forEach((n) => n.classList.add("shown"));
}

// Highlight the section in view
const spy = () => {
  let current = "about";
  $$("section[id], footer[id]").forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) current = "contact";
  $$(".nav-link").forEach((a) => a.classList.toggle("active", a.hash === "#" + current));
};
addEventListener("scroll", spy, { passive: true });
spy();

// Typing effect
if (!calm) {
  let role = 0, len = 0, step = 1;
  (function type() {
    len += step;
    $("#typed").textContent = ROLES[role].slice(0, len);
    let wait = step > 0 ? 80 : 40;
    if (len === ROLES[role].length) { step = -1; wait = 1600; }
    else if (len === 0) { step = 1; role = (role + 1) % ROLES.length; }
    setTimeout(type, wait);
  })();
}

// Contact form
$("#contact-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target, status = $("#form-status"), button = form.querySelector("button");
  const data = Object.fromEntries(new FormData(form));
  if (!WEB3FORMS_KEY) {
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Portfolio message from " + data.name)}&body=${encodeURIComponent(data.message + "\n\n" + data.email)}`;
    status.textContent = "Your email app should open. If it doesn’t, write to " + EMAIL + ".";
    return;
  }
  button.disabled = true;
  status.textContent = "Sending…";
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...data, access_key: WEB3FORMS_KEY }),
    });
    if (!(await res.json()).success) throw new Error();
    form.reset();
    status.textContent = "Message sent.";
  } catch (err) {
    status.textContent = "Message not sent. Please email " + EMAIL + ".";
  }
  button.disabled = false;
});
