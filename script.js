// Header shadow + scroll progress bar
const header = document.getElementById("header");
const progress = document.getElementById("progress");
function onScroll() {
  header.classList.toggle("scrolled", window.scrollY > 10);
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Scroll reveal with a small stagger between sibling cards
document.querySelectorAll(".grid-2, .grid-3, .stack, .contact-list, .chips").forEach(group => {
  group.querySelectorAll(":scope > .reveal").forEach((el, i) => el.style.setProperty("--d", i * 0.09 + "s"));
});
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

// Fade out before moving to another page of the site
document.querySelectorAll("a[href]").forEach(a => {
  const href = a.getAttribute("href");
  const isPage = href.endsWith(".html") || href.includes(".html#");
  const samePage = href.startsWith("#") || (href.includes("#") && href.split("#")[0] === location.pathname.split("/").pop());
  if (!isPage || samePage) return;
  a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    e.preventDefault();
    document.body.classList.add("leaving");
    setTimeout(() => { window.location.href = href; }, 250);
  });
});
// If the browser's Back button restores a faded page, bring it back
window.addEventListener("pageshow", () => document.body.classList.remove("leaving"));

// Project filters (only exists on projects.html)
const chips = document.querySelectorAll(".chip-btn");
const items = document.querySelectorAll(".project-item");
chips.forEach(btn => btn.addEventListener("click", () => {
  chips.forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  const f = btn.dataset.filter;
  items.forEach(item => {
    const match = f === "all" || item.dataset.cat.split(" ").includes(f);
    if (match) {
      item.classList.remove("gone");
      requestAnimationFrame(() => item.classList.remove("hide"));
    } else {
      item.classList.add("hide");
      setTimeout(() => { if (item.classList.contains("hide")) item.classList.add("gone"); }, 350);
    }
  });
}));

// Contact form (only exists on about.html): sends the message to your inbox via FormSubmit
const form = document.getElementById("contactForm");
if (form) {
  const status = document.getElementById("formStatus");
  const submitBtn = form.querySelector("button[type=submit]");
  const ENDPOINT = "https://formsubmit.co/ajax/abdullahfaris4838@gmail.com";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("input, textarea").forEach(f => {
      const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) { status.textContent = "Please fill in all fields correctly."; return; }

    submitBtn.disabled = true;
    status.textContent = "Sending…";
    const data = Object.fromEntries(new FormData(form));
    data._subject = "Portfolio enquiry from " + data.name;
    data._replyto = data.email;
    data._captcha = "false";
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        status.textContent = "Thank you! Your message has been sent.";
        form.reset();
      } else {
        status.textContent = "Something went wrong. Please email me directly.";
      }
    } catch (err) {
      status.textContent = "Network error. Please email me directly.";
    }
    submitBtn.disabled = false;
  });
}
