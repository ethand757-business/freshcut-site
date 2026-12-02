/* =========================================================
   Fresh Cut: site settings
   Edit this block to update contact info, towns and photos.
   ========================================================= */
const CONFIG = {
  phone: "(555) 555-0123",            // shown on the site
  phoneDigits: "+15555550123",        // used for tap-to-call / text links
  email: "hello@yourdomain.com",
  region: "Your Town & nearby",
  towns: ["Your Town", "Town Two", "Town Three", "Town Four", "Town Five", "Town Six"],

  // Optional: a form service URL (for example a Formspree endpoint like
  // "https://formspree.io/f/xxxxxxx"). Leave empty to send requests by email instead.
  formEndpoint: "",

  // Real job photos for the "Recent work" section. Put the files in
  // assets/img/work/ and list them here. The section stays hidden while empty.
  // Example: { src: "assets/img/work/oak-street.jpg", caption: "Weekly mowing, Oak St." }
  gallery: []
};

/* ---------- Fill contact details ---------- */
(function applyConfig(){
  const map = { phone: CONFIG.phone, email: CONFIG.email, region: CONFIG.region };
  document.querySelectorAll("[data-cfg]").forEach(el => {
    const v = map[el.dataset.cfg]; if (v) el.textContent = v;
  });
  const hrefs = { tel: "tel:" + CONFIG.phoneDigits, sms: "sms:" + CONFIG.phoneDigits, mail: "mailto:" + CONFIG.email };
  document.querySelectorAll("[data-cfg-href]").forEach(el => { el.href = hrefs[el.dataset.cfgHref]; });

  const chips = document.getElementById("areaChips");
  if (chips) chips.innerHTML = CONFIG.towns.map(t => `<li>${escapeHtml(t)}</li>`).join("");

  const work = document.getElementById("work");
  if (work && CONFIG.gallery.length) {
    document.getElementById("workGrid").innerHTML = CONFIG.gallery.map(g =>
      `<figure class="work-item"><img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.caption || "Fresh Cut project")}" loading="lazy">${g.caption ? `<figcaption>${escapeHtml(g.caption)}</figcaption>` : ""}</figure>`
    ).join("");
    work.hidden = false;
  }
  const yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();
})();

function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Header state + floating button ---------- */
(function header(){
  const hdr = document.getElementById("hdr");
  const film = document.getElementById("film");
  const fab = document.querySelector(".fab");
  const quote = document.getElementById("quote");
  const onScroll = () => {
    const y = window.scrollY;
    hdr.classList.toggle("is-solid", y > film.offsetTop + film.offsetHeight - 70);
    const q = quote.getBoundingClientRect();
    const f = document.querySelector(".ftr").getBoundingClientRect();
    const nearQuote = (q.top < window.innerHeight && q.bottom > 0) || f.top < window.innerHeight;
    fab.classList.toggle("is-on", y > film.offsetTop + film.offsetHeight - window.innerHeight * 0.5 && !nearQuote);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();

/* ---------- Scroll-scrubbed hero film ---------- */
(function film(){
  const section = document.getElementById("film");
  const video = document.getElementById("filmVideo");
  const bar = document.getElementById("filmBar");
  const chaps = [...section.querySelectorAll(".chap")];
  let target = 0, current = 0, duration = 0, ready = false;

  const progress = () => {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -r.top / (total || 1)));
  };

  const updateChapters = (p) => {
    chaps.forEach(c => {
      const on = p >= parseFloat(c.dataset.from) && p < parseFloat(c.dataset.to);
      c.classList.toggle("is-on", on);
    });
    if (bar) bar.style.transform = `scaleX(${p})`;
  };

  if (reduceMotion) { updateChapters(0); return; }

  // Load the film fully into memory so seeking is instant.
  const src = video.querySelector("source").src;
  fetch(src).then(r => r.ok ? r.blob() : Promise.reject()).then(b => {
    video.src = URL.createObjectURL(b);
    video.load();
  }).catch(() => { /* keep streaming source */ });

  video.addEventListener("loadedmetadata", () => {
    duration = video.duration || 0;
    ready = true;
    section.classList.add("is-ready");
  });
  // iOS: a muted play/pause unlocks seeking.
  const unlock = () => { video.play().then(() => video.pause()).catch(() => {}); window.removeEventListener("touchstart", unlock); };
  window.addEventListener("touchstart", unlock, { passive: true });

  const onScroll = () => { const p = progress(); target = p; updateChapters(p); };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  const tick = () => {
    current += (target - current) * 0.12;
    if (ready && duration) {
      const t = Math.min(duration - 0.05, current * duration);
      if (Math.abs(video.currentTime - t) > 0.016 && !video.seeking) video.currentTime = t;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();

/* ---------- Services: hover preview pinned beside the list + tap to open ---------- */
(function services(){
  const section = document.getElementById("services");
  const list = document.getElementById("svcList");
  const rows = document.querySelectorAll(".svc-row");
  const float = document.getElementById("svcFloat");
  const img = document.getElementById("svcFloatImg");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const placeAt = row => {
    const s = section.getBoundingClientRect();
    const l = list.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    float.style.left = (l.right - s.left - float.offsetWidth - 96) + "px";
    float.style.top = (r.top - s.top + r.height / 2) + "px";
  };
  const show = row => {
    const src = row.dataset.img;
    if (!float.classList.contains("is-on")) {
      img.src = src; float.style.transition = "none"; placeAt(row);
      void float.offsetWidth; float.style.transition = "";
      float.classList.add("is-on");
    } else {
      placeAt(row);
      if (!img.src.endsWith(src)) {
        img.classList.add("is-swapping");
        setTimeout(() => { img.src = src; img.classList.remove("is-swapping"); }, 160);
      }
    }
  };

  rows.forEach(row => {
    if (fine) row.addEventListener("mouseenter", () => show(row));
    row.addEventListener("click", () => {
      const open = row.classList.contains("is-open");
      rows.forEach(r => r.classList.remove("is-open"));
      if (!open) row.classList.add("is-open");
    });
  });
  if (fine) list.addEventListener("mouseleave", () => float.classList.remove("is-on"));
})();

/* ---------- Before / after slider ---------- */
(function beforeAfter(){
  const ba = document.getElementById("ba");
  const range = document.getElementById("baRange");
  if (!ba || !range) return;
  const set = v => ba.style.setProperty("--pos", v + "%");
  range.addEventListener("input", () => set(range.value));
  // Direct pointer dragging (smoother than the native range on touch)
  let dragging = false;
  const fromEvent = e => {
    const r = ba.getBoundingClientRect();
    const v = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
    range.value = v; set(v);
  };
  ba.addEventListener("pointerdown", e => { dragging = true; fromEvent(e); });
  window.addEventListener("pointermove", e => { if (dragging) fromEvent(e); });
  window.addEventListener("pointerup", () => { dragging = false; });

  // A gentle hint sweep the first time the slider comes into view
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const anim = now => {
        const t = Math.min(1, (now - start) / 1800);
        const v = 50 + Math.sin(t * Math.PI * 2) * 18 * (1 - t);
        if (!dragging) { set(v); range.value = v; }
        if (t < 1) requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    }, { threshold: 0.5 });
    io.observe(ba);
  }
})();

/* ---------- Seasons tabs ---------- */
(function seasons(){
  const tabs = document.querySelectorAll(".seasons-tabs button");
  const panels = document.querySelectorAll(".season");
  tabs.forEach(tab => tab.addEventListener("click", () => {
    tabs.forEach(t => t.setAttribute("aria-selected", String(t === tab)));
    panels.forEach(p => p.classList.toggle("is-on", p.dataset.s === tab.dataset.s));
  }));
})();

/* ---------- Quote form ---------- */
(function quoteForm(){
  const form = document.getElementById("qform");
  const status = document.getElementById("qStatus");
  const btn = form.querySelector(".q-send");
  const label = form.querySelector(".q-send-label");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (form._gotcha.value) return;
    let ok = true;
    ["name", "phone"].forEach(n => {
      const f = form[n]; const bad = !f.value.trim();
      f.closest(".q-field").classList.toggle("is-bad", bad);
      if (bad) ok = false;
    });
    status.classList.remove("is-err");
    if (!ok) { status.textContent = "Please add your name and phone so we can reach you."; status.classList.add("is-err"); return; }

    const services = [...form.querySelectorAll('input[name="services"]:checked')].map(i => i.value);
    const data = {
      name: form.name.value.trim(), phone: form.phone.value.trim(),
      address: form.address.value.trim(), message: form.message.value.trim(),
      services: services.join(", ") || "Not specified"
    };

    if (CONFIG.formEndpoint) {
      btn.disabled = true; label.textContent = "Sending...";
      try {
        const res = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error();
        form.reset(); label.textContent = "Request sent";
        status.textContent = "Thanks! We'll be in touch soon to set up your walkthrough.";
      } catch {
        label.textContent = "Send my request";
        status.textContent = `Something went wrong. Please call or text ${CONFIG.phone}.`; status.classList.add("is-err");
      } finally { btn.disabled = false; }
      return;
    }

    const body = `Name: ${data.name}\nPhone: ${data.phone}\nAddress: ${data.address}\nServices: ${data.services}\n\n${data.message}`;
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Free quote request: " + data.name)}&body=${encodeURIComponent(body)}`;
    status.textContent = "Opening your email app to send the request...";
  });
})();
