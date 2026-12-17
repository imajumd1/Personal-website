document.addEventListener("DOMContentLoaded", async () => {
  // Bind expanders on the static fallback cards immediately so Read More works
  // even if content.json fails to load.
  bindImpactExpanders(document.getElementById("impact-grid"));

  try {
    const content = await loadContent();
    await bootChrome(content);
    const h = content.home || {};
    const site = content.site || {};

    const eyebrow = document.querySelector(".hero .eyebrow");
    const nameEl = document.querySelector(".hero-name");
    const roleEl = document.querySelector(".hero-role");
    const headline = document.querySelector(".hero h1");
    const pitch = document.querySelector(".hero .pitch");
    if (eyebrow) eyebrow.textContent = h.eyebrow || "Builder Executive - Product and Tech";
    if (nameEl) nameEl.textContent = h.name || site.brand || "Ishita Majumdar";
    if (roleEl) {
      const roleLine = (h.roleLine || "").trim();
      if (roleLine) {
        roleEl.textContent = roleLine;
        roleEl.hidden = false;
      } else {
        roleEl.textContent = "";
        roleEl.hidden = true;
      }
    }
    if (headline) headline.textContent = h.headline || "";
    if (pitch) {
      pitch.classList.add("rich-text");
      pitch.innerHTML = richHtml(h.pitch || "");
    }

    const hero = document.querySelector(".hero-image");
    if (hero) {
      if (h.heroImage) {
        hero.style.backgroundImage = `url('${h.heroImage}')`;
        hero.style.backgroundSize = "cover";
        hero.style.backgroundPosition = "center";
        hero.setAttribute("aria-label", h.heroLabel || "Portrait of Ishita Majumdar");
      }
    }

    const primary = document.querySelector(".hero .btn-primary");
    const secondary = document.querySelector(".hero .btn-row a.btn-ghost");
    if (primary && h.ctaPrimary) {
      primary.textContent = h.ctaPrimary.label || primary.textContent;
      primary.href = h.ctaPrimary.href || primary.href;
    }
    if (secondary && h.ctaSecondary) {
      secondary.textContent = h.ctaSecondary.label || secondary.textContent;
      secondary.href = h.ctaSecondary.href || secondary.href;
    }

    const whatHead = document.getElementById("what-i-do-head");
    if (whatHead) {
      const headEyebrow = whatHead.querySelector(".eyebrow");
      const title = whatHead.querySelector("h2");
      if (headEyebrow && h.whatIDoEyebrow) headEyebrow.textContent = h.whatIDoEyebrow;
      if (title && h.whatIDoTitle) title.textContent = h.whatIDoTitle;
    }

    renderProof(h.proofMetrics || []);
    renderWhatIDo(h.whatIDo || []);
    renderMyValues(content.biography?.humanValues);
    renderImpact((h.selectedImpact || []).slice(0, 6));
  } catch (err) {
    console.error(err);
  }
});

const DEFAULT_HUMAN_VALUES = [
  { title: "Influence & Consensus", text: "Leading by influence and bringing people to a shared decision." },
  { title: "Resolving Conflicts", text: "Finding the real issue and a path both sides can accept." },
  { title: "Learning from Mistakes", text: "Battle-scarred and wiser, turning every setback into team wisdom." },
  { title: "Being a Connector", text: "Connecting people and ideas around a common purpose." }
];

function renderProof(items) {
  const el = document.getElementById("proof-metrics");
  if (!el || !items.length) return;
  // Do NOT add class "reveal" on dynamically injected nodes.
  // main.js only observes .reveal at DOMContentLoaded; late nodes would stay opacity:0 forever.
  el.innerHTML = items.map(m => `
    <div class="proof-item">
      <span class="proof-value">${escapeHtml(m.value || "")}</span>
      <span class="proof-label">${escapeHtml(m.label || "")}</span>
    </div>
  `).join("");
}

function renderWhatIDo(items) {
  const el = document.getElementById("what-i-do-grid");
  if (!el || !items.length) return;
  // Always keep the leverage section as a 4-column row (stacks on mobile via CSS).
  el.classList.remove("pillars-3", "pillars-5");
  el.classList.add("pillars-4");
  el.innerHTML = items.map((p, i) => `
    <article class="pillar-card">
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <h3>${escapeHtml(p.title || "")}</h3>
      <p>${escapeHtml(p.text || "")}</p>
    </article>
  `).join("");
}

function renderMyValues(items) {
  const el = document.getElementById("my-values-grid");
  if (!el) return;
  const list = Array.isArray(items) && items.length ? items : DEFAULT_HUMAN_VALUES;
  el.classList.remove("pillars-3", "pillars-5");
  el.classList.add("pillars-4");
  el.innerHTML = list.map((p, i) => `
    <article class="pillar-card">
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <h3>${escapeHtml(p.title || "")}</h3>
      <p>${escapeHtml(p.text || "")}</p>
    </article>
  `).join("");
}

function impactTeaser(item) {
  const raw = item.teaser || item.challenge || item.impact || "";
  return truncateWords(raw, 18);
}

function bindImpactExpanders(el) {
  if (!el || el.dataset.expandBound === "1") return;
  el.dataset.expandBound = "1";
  el.addEventListener("click", e => {
    const btn = e.target.closest(".impact-read-more");
    if (!btn || !el.contains(btn)) return;
    const detail = document.getElementById(btn.getAttribute("aria-controls"));
    if (!detail) return;
    const open = detail.hasAttribute("hidden");
    if (open) {
      detail.removeAttribute("hidden");
      btn.setAttribute("aria-expanded", "true");
      btn.textContent = "Show less";
      btn.closest(".impact-card")?.classList.add("is-expanded");
    } else {
      detail.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = "Read More";
      btn.closest(".impact-card")?.classList.remove("is-expanded");
    }
  });
}

function renderImpact(items) {
  const el = document.getElementById("impact-grid");
  if (!el || !items.length) return;
  el.innerHTML = items.map((item, i) => {
    const teaser = impactTeaser(item);
    const id = `impact-detail-${i}`;
    const mediaStyle = item.image
      ? ` style="background-image:url('${escapeHtml(item.image)}')"`
      : "";
    const mediaAttrs = item.image
      ? ` role="img" aria-label="${escapeHtml(item.title || item.org || "Case study")}"`
      : ` aria-hidden="true"`;
    return `
    <article class="impact-card impact-card-compact">
      <div class="impact-media"${mediaStyle}${mediaAttrs}></div>
      <div class="impact-body">
        <span class="tag">${escapeHtml(item.org || "")}</span>
        <h3>${escapeHtml(item.title || "")}</h3>
        <p class="impact-teaser">${escapeHtml(teaser.preview)}</p>
        <button type="button" class="btn btn-ghost btn-small impact-read-more" aria-expanded="false" aria-controls="${id}">
          Read More
        </button>
        <div class="impact-detail" id="${id}" hidden>
          <dl class="impact-dl">
            <div><dt>Challenge</dt><dd>${escapeHtml(item.challenge || "")}</dd></div>
            <div><dt>Build</dt><dd>${escapeHtml(item.action || "")}</dd></div>
            <div><dt>Impact</dt><dd>${escapeHtml(item.impact || "")}</dd></div>
          </dl>
        </div>
      </div>
    </article>
  `;
  }).join("");
}
