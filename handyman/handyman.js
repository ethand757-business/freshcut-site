/* Fresh Cut Handyman page. Contact details come from ../assets/config.js */
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }

/* Contact details */
(function(){
  const map = { phone: CONFIG.phone, email: CONFIG.email };
  document.querySelectorAll("[data-cfg]").forEach(el => { const v = map[el.dataset.cfg]; if (v) el.textContent = v; });
  const hrefs = { tel: "tel:" + CONFIG.phoneDigits, mail: "mailto:" + CONFIG.email };
  document.querySelectorAll("[data-cfg-href]").forEach(el => { el.href = hrefs[el.dataset.cfgHref]; });
})();

/* Punch list: tickets toggle items on the notepad */
const picked = new Set();
const pad = document.getElementById("padItems");
const count = document.getElementById("padCount");
const tickets = [...document.querySelectorAll(".ticket")];

function decode(s){ const t = document.createElement("textarea"); t.innerHTML = s; return t.value; }

function renderPad(){
  count.textContent = picked.size + (picked.size === 1 ? " job" : " jobs");
  if (!picked.size) { pad.innerHTML = '<li class="pad-empty">Nothing yet. Tap jobs above, or just tell us below.</li>'; return; }
  pad.innerHTML = [...picked].map(j => `<li><span>${esc(j)}</span><button type="button" aria-label="Remove ${esc(j)}" data-rm="${esc(j)}">&times;</button></li>`).join("");
}
tickets.forEach(t => {
  t.setAttribute("aria-pressed", "false");
  t.addEventListener("click", () => {
    const job = decode(t.dataset.job);
    if (picked.has(job)) picked.delete(job); else picked.add(job);
    const on = picked.has(job);
    t.classList.toggle("is-on", on); t.setAttribute("aria-pressed", String(on));
    renderPad();
  });
});
pad.addEventListener("click", e => {
  const b = e.target.closest("[data-rm]"); if (!b) return;
  picked.delete(b.dataset.rm);
  tickets.forEach(t => { if (decode(t.dataset.job) === b.dataset.rm) { t.classList.remove("is-on"); t.setAttribute("aria-pressed", "false"); } });
  renderPad();
});

/* How it works: tick each box as it scrolls into view */
(function(){
  const items = document.querySelectorAll(".how-list li");
  if (!("IntersectionObserver" in window)) { items.forEach(i => i.classList.add("is-done")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-done"); io.unobserve(e.target); } }), { threshold: .6 });
  items.forEach(i => io.observe(i));
})();

/* Form */
(function(){
  const form = document.getElementById("hform");
  const status = document.getElementById("hStatus");
  const btn = form.querySelector(".h-send");
  const label = form.querySelector(".h-send-label");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (form._gotcha.value) return;
    let ok = true;
    ["name", "phone"].forEach(n => { const f = form[n]; const bad = !f.value.trim(); f.closest(".h-field").classList.toggle("is-bad", bad); if (bad) ok = false; });
    status.classList.remove("is-err");
    if (!ok) { status.textContent = "Please add your name and phone so we can reach you."; status.classList.add("is-err"); return; }
    const data = {
      service: "Handyman",
      name: form.name.value.trim(), phone: form.phone.value.trim(), address: form.address.value.trim(),
      jobs: [...picked].join(", ") || "Not specified", message: form.message.value.trim(),
      existingCustomer: form.customer.checked ? "Yes" : "No"
    };
    if (CONFIG.formEndpoint) {
      btn.disabled = true; label.textContent = "Sending...";
      try {
        const res = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error();
        form.reset(); picked.clear(); tickets.forEach(t => t.classList.remove("is-on")); renderPad();
        label.textContent = "List sent"; status.textContent = "Got it! We'll look over your list and get back to you with a price.";
      } catch {
        label.textContent = "Send my punch list";
        status.textContent = `Something went wrong. Please call or text ${CONFIG.phone}.`; status.classList.add("is-err");
      } finally { btn.disabled = false; }
      return;
    }
    const body = `HANDYMAN REQUEST\n\nName: ${data.name}\nPhone: ${data.phone}\nAddress: ${data.address}\nExisting lawn customer: ${data.existingCustomer}\n\nPunch list:\n- ${[...picked].join("\n- ") || "Not specified"}\n\nNotes:\n${data.message}`;
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Handyman punch list: " + data.name)}&body=${encodeURIComponent(body)}`;
    status.textContent = "Opening your email app to send your list...";
  });
})();
