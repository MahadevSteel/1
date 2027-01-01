/* ==========================================================================
   MAHADEV STEEL FABRICATION — LIVE INTERACTIVE ENGINE
   ========================================================================== */

(function () {
  "use strict";

  const state = {
    category: "All",
    search: "",
    selectedGrade: "Jindal SS 304",
    selectedFinish: "Mirror Polish",
    approxFeet: 30,
    selectedContactId: "dinesh",
    bag: [],
    activeProduct: null,
  };

  // DOM Elements
  const gridEl = document.getElementById("productGrid");
  const filtersEl = document.getElementById("categoryFilters");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const resultCountEl = document.getElementById("resultCount");
  const gradePillsEl = document.getElementById("gradePills");
  const finishPillsEl = document.getElementById("finishPills");
  const gradeLiveDescEl = document.getElementById("gradeLiveDesc");
  const bagNavBtn = document.getElementById("bagNavBtn");
  const bagCountEl = document.getElementById("bagCount");
  const bagDrawer = document.getElementById("bagDrawer");
  const drawerCloseBtn = document.getElementById("drawerCloseBtn");
  const drawerItemsEl = document.getElementById("drawerItems");
  const drawerRecipientEl = document.getElementById("drawerRecipient");
  const drawerSendBtn = document.getElementById("drawerSendBtn");
  const modalBackdrop = document.getElementById("productModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalImg = document.getElementById("modalImg");
  const modalCode = document.getElementById("modalCode");
  const modalCat = document.getElementById("modalCat");
  const modalTitle = document.getElementById("modalTitle");
  const modalSpecsBody = document.getElementById("modalSpecsBody");
  const modalCustomNote = document.getElementById("modalCustomNote");
  const modalWaBtn = document.getElementById("modalWaBtn");
  const modalBagBtn = document.getElementById("modalBagBtn");
  const quoteForm = document.getElementById("quoteForm");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getContact(id) {
    return (
      SHOP_CONFIG.contacts.find((c) => c.id === id) || SHOP_CONFIG.contacts[0]
    );
  }

  function openWhatsApp(phone, message, label) {
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    showToast(`Opening WhatsApp for ${label}...`);
  }

  function buildSingleProductMsg(product, extraNote) {
    const lines = [
      `Hello ${SHOP_CONFIG.name},`,
      "I am interested in buying / getting a quote for:",
      "",
      `• Design Code: ${product.id}`,
      `• Product: ${product.name}`,
      `• Category: ${product.category}`,
      `• Preferred Grade: ${state.selectedGrade}`,
      `• Preferred Finish: ${state.selectedFinish}`,
      `• Approx. Size: ~${state.approxFeet} ft`,
      `• Price Status: ${product.price}`,
    ];
    if (extraNote && extraNote.trim()) {
      lines.push(`• Size / Requirement: ${extraNote.trim()}`);
    }
    lines.push("", "Please share rate per sq.ft / running ft and availability.");
    return lines.join("\n");
  }

  // ── Live Jindal SS Grade & Finish Studio ───────────────────────────────────
  function renderConfigStudio() {
    if (!gradePillsEl || !finishPillsEl) return;
    gradePillsEl.innerHTML = Object.keys(SHOP_CONFIG.grades)
      .map(
        (g) => `
        <button type="button" class="config-pill ${state.selectedGrade === g ? "active" : ""}" data-grade="${escapeHtml(g)}">
          ${escapeHtml(g)}
        </button>`
      )
      .join("");

    finishPillsEl.innerHTML = SHOP_CONFIG.finishes
      .map(
        (f) => `
        <button type="button" class="config-pill ${state.selectedFinish === f ? "active" : ""}" data-finish="${escapeHtml(f)}">
          ${escapeHtml(f)}
        </button>`
      )
      .join("");

    if (gradeLiveDescEl) {
      gradeLiveDescEl.innerHTML = `<strong>${escapeHtml(state.selectedGrade)} · ${escapeHtml(state.selectedFinish)}:</strong> ${escapeHtml(
        SHOP_CONFIG.grades[state.selectedGrade]
      )}`;
    }
    updateLivePreview();
  }

  // Real-Time Live WhatsApp Order Preview + Size Slider
  const sizeSlider = document.getElementById("sizeSlider");
  const sizeReadout = document.getElementById("sizeReadout");
  const liveWaPreview = document.getElementById("liveWaPreview");
  const studioSendWaBtn = document.getElementById("studioSendWaBtn");

  function buildStudioConfigMessage() {
    const shortlistLine =
      state.bag.length > 0
        ? `• Shortlisted Designs: ${state.bag.join(", ")}`
        : "• Shortlisted Designs: Looking for recommendations";
    return [
      `Hello ${SHOP_CONFIG.name},`,
      "Live Custom Spec Inquiry:",
      `• Grade: ${state.selectedGrade}`,
      `• Finish: ${state.selectedFinish}`,
      `• Approx. Size: ~${state.approxFeet} ft`,
      shortlistLine,
      "Please share estimated rate & site visit availability.",
    ].join("\n");
  }

  function updateLivePreview() {
    if (sizeReadout) sizeReadout.textContent = `${state.approxFeet} ft`;
    if (liveWaPreview) liveWaPreview.textContent = buildStudioConfigMessage();
  }

  if (sizeSlider) {
    sizeSlider.addEventListener("input", () => {
      state.approxFeet = Number(sizeSlider.value);
      updateLivePreview();
    });
  }

  if (studioSendWaBtn) {
    studioSendWaBtn.addEventListener("click", () => {
      openWhatsApp(
        getContact("dinesh").whatsapp,
        buildStudioConfigMessage(),
        `${state.selectedGrade} (${state.approxFeet} ft)`
      );
    });
  }

  if (gradePillsEl) {
    gradePillsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-grade]");
      if (!btn) return;
      state.selectedGrade = btn.dataset.grade;
      renderConfigStudio();
      showToast(`Selected ${state.selectedGrade} for WhatsApp inquiries`);
    });
  }

  if (finishPillsEl) {
    finishPillsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-finish]");
      if (!btn) return;
      state.selectedFinish = btn.dataset.finish;
      renderConfigStudio();
    });
  }

  // ── Hero "...more" Toggle ──────────────────────────────────────────────────
  const heroDesc = document.getElementById("heroDesc");
  const heroDescToggle = document.getElementById("heroDescToggle");
  if (heroDesc && heroDescToggle) {
    heroDescToggle.addEventListener("click", () => {
      const expanded = heroDesc.classList.toggle("expanded");
      heroDescToggle.textContent = expanded ? "Show less" : "more";
      heroDescToggle.setAttribute("aria-expanded", String(expanded));
    });
  }

  // ── Hero Auto-Scrolling Featured Showcase ──────────────────────────────────
  const showcaseTrack = document.getElementById("heroShowcaseTrack");
  const showcaseBox = document.querySelector(".hero-showcase");
  const showcasePauseBtn = document.getElementById("showcasePauseBtn");

  function renderHeroShowcase() {
    if (!showcaseTrack) return;
    const featuredIds = [
      "MSF-01",
      "MSF-14",
      "MSF-15",
      "MSF-36",
      "MSF-42",
      "MSF-43",
      "MSF-53",
      "MSF-54",
      "MSF-60",
      "MSF-67",
    ];
    const items = featuredIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    const loop = [...items, ...items];
    showcaseTrack.innerHTML = loop
      .map(
        (p) => `
        <button type="button" class="showcase-card" data-showcase-id="${escapeHtml(p.id)}" aria-label="View ${escapeHtml(p.name)}">
          <div class="showcase-thumb">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
            <span class="showcase-code">${escapeHtml(p.id)}</span>
          </div>
          <div class="showcase-caption">
            <strong>${escapeHtml(p.name)}</strong>
          </div>
        </button>`
      )
      .join("");
  }

  if (showcaseTrack) {
    showcaseTrack.addEventListener("click", (e) => {
      const card = e.target.closest("[data-showcase-id]");
      if (card) openModal(card.dataset.showcaseId);
    });
  }

  if (showcasePauseBtn && showcaseBox) {
    showcasePauseBtn.addEventListener("click", () => {
      const paused = showcaseBox.classList.toggle("paused");
      showcasePauseBtn.textContent = paused ? "Play" : "Pause";
      showcasePauseBtn.setAttribute("aria-pressed", String(paused));
    });
  }

  // ── Category Pills & Product Grid ──────────────────────────────────────────
  function getCategories() {
    const counts = { All: PRODUCTS.length };
    PRODUCTS.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.entries(counts);
  }

  function renderCategoryPills() {
    filtersEl.innerHTML = getCategories()
      .map(
        ([cat, count]) => `
        <button type="button" class="cat-pill ${state.category === cat ? "active" : ""}" data-category="${escapeHtml(cat)}">
          ${escapeHtml(cat)} (${count})
        </button>`
      )
      .join("");
  }

  function getFiltered() {
    const q = state.search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const catOk = state.category === "All" || p.category === state.category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }

  function renderProducts() {
    const list = getFiltered();
    resultCountEl.textContent = `Showing ${list.length} of ${PRODUCTS.length} designs`;

    if (list.length === 0) {
      gridEl.innerHTML = `
        <div class="empty-state">
          <h3>No matching designs found</h3>
          <p>Try searching by code (e.g. MSF-54), gate, glass, or railing.</p>
          <button type="button" class="btn btn-crimson btn-sm" id="resetFiltersBtn">Reset Filters</button>
        </div>`;
      const rb = document.getElementById("resetFiltersBtn");
      if (rb) {
        rb.addEventListener("click", () => {
          state.category = "All";
          state.search = "";
          searchInput.value = "";
          clearSearchBtn.classList.remove("visible");
          renderCategoryPills();
          renderProducts();
        });
      }
      return;
    }

    gridEl.innerHTML = list
      .map((p) => {
        const inBag = state.bag.includes(p.id);
        return `
        <article class="product-card" data-id="${escapeHtml(p.id)}">
          <div class="card-media" data-action="view" data-id="${escapeHtml(p.id)}">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
            <span class="card-code">${escapeHtml(p.id)}</span>
            <button type="button" class="bag-chip-btn ${inBag ? "in-bag" : ""}" data-action="bag" data-id="${escapeHtml(p.id)}">
              ${inBag ? "✓ Shortlisted" : "+ Shortlist"}
            </button>
          </div>
          <div class="card-body">
            <div class="card-category">${escapeHtml(p.category)}</div>
            <h3 class="card-title">${escapeHtml(p.name)}</h3>
            <div class="card-meta">
              <div class="meta-item">
                <span>Price</span>
                <strong>${escapeHtml(p.price)}</strong>
              </div>
              <div class="meta-item">
                <span>Specs</span>
                <strong class="${p.material !== "Update Pending" ? "steel-val" : ""}">${escapeHtml(p.material)}</strong>
              </div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-glass btn-sm" data-action="view" data-id="${escapeHtml(p.id)}">
                Details
              </button>
              <button type="button" class="btn btn-whatsapp btn-sm" data-action="buy" data-id="${escapeHtml(p.id)}">
                Buy Now
              </button>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  // Subtle Desktop Spotlight Hover Glow + Gentle 3D Glass Tilt
  gridEl.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const card = e.target.closest(".product-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty("--mx", `${x}px`);
    card.style.setProperty("--my", `${y}px`);
    const rx = ((y / rect.height) - 0.5) * -5;
    const ry = ((x / rect.width) - 0.5) * 5;
    card.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
  });

  gridEl.addEventListener("pointerout", (e) => {
    const card = e.target.closest(".product-card");
    if (card && !card.contains(e.relatedTarget)) {
      card.style.transform = "";
    }
  });

  // Live Scroll Progress Laser Bar
  const scrollProgressEl = document.getElementById("scrollProgress");
  if (scrollProgressEl) {
    window.addEventListener(
      "scroll",
      () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        scrollProgressEl.style.width = `${pct.toFixed(1)}%`;
      },
      { passive: true }
    );
  }

  // Smooth Scroll-Reveal for Major Glass Sections
  if ("IntersectionObserver" in window) {
    const targets = document.querySelectorAll(".config-studio, .shop-gallery-card, .branch-card, .owners-panel, .quote-card");
    targets.forEach((el) => el.classList.add("reveal-ready"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    targets.forEach((el) => io.observe(el));
  }

  // ── Multi-Item Inquiry Bag Drawer ──────────────────────────────────────────
  function toggleBagItem(id) {
    const idx = state.bag.indexOf(id);
    if (idx >= 0) {
      state.bag.splice(idx, 1);
      showToast(`Removed ${id} from shortlist`);
    } else {
      state.bag.push(id);
      showToast(`Added ${id} to shortlist`);
    }
    updateBagUI();
    renderProducts();
    if (state.activeProduct && state.activeProduct.id === id) {
      updateModalBagBtn();
    }
  }

  function updateBagUI() {
    if (bagCountEl) bagCountEl.textContent = String(state.bag.length);
    updateLivePreview();
    if (!drawerItemsEl) return;
    if (state.bag.length === 0) {
      drawerItemsEl.innerHTML = `<p style="color: var(--steel-400); font-size: 0.9rem; padding: 1.5rem 0;">No designs shortlisted yet. Tap <strong>+ Shortlist</strong> on any product to send multiple designs together on WhatsApp.</p>`;
      if (drawerSendBtn) drawerSendBtn.disabled = true;
      return;
    }
    if (drawerSendBtn) drawerSendBtn.disabled = false;
    drawerItemsEl.innerHTML = state.bag
      .map((id) => {
        const p = PRODUCTS.find((x) => x.id === id);
        if (!p) return "";
        return `
          <div class="bag-item">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
            <div class="bag-item-info">
              <span>${escapeHtml(p.id)}</span>
              <strong>${escapeHtml(p.name)}</strong>
            </div>
            <button type="button" class="bag-remove-btn" data-remove-bag="${escapeHtml(p.id)}" aria-label="Remove">✕</button>
          </div>`;
      })
      .join("");
  }

  function openBagDrawer() {
    updateBagUI();
    bagDrawer.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeBagDrawer() {
    bagDrawer.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (bagNavBtn) bagNavBtn.addEventListener("click", openBagDrawer);
  if (drawerCloseBtn) drawerCloseBtn.addEventListener("click", closeBagDrawer);
  if (bagDrawer) {
    bagDrawer.addEventListener("click", (e) => {
      if (e.target === bagDrawer) closeBagDrawer();
      const rem = e.target.closest("[data-remove-bag]");
      if (rem) toggleBagItem(rem.dataset.removeBag);
    });
  }

  if (drawerSendBtn) {
    drawerSendBtn.addEventListener("click", () => {
      if (state.bag.length === 0) return;
      const contact = getContact(drawerRecipientEl ? drawerRecipientEl.value : "dinesh");
      const itemsText = state.bag
        .map((id, i) => {
          const p = PRODUCTS.find((x) => x.id === id);
          return p ? `${i + 1}. [${p.id}] ${p.name} (${p.category})` : "";
        })
        .filter(Boolean)
        .join("\n");

      const msg = [
        `Hello ${contact.name} (${SHOP_CONFIG.name}),`,
        "Please share a quote for these shortlisted designs:",
        "",
        itemsText,
        "",
        `• Preferred Grade: ${state.selectedGrade}`,
        `• Preferred Finish: ${state.selectedFinish}`,
      ].join("\n");

      openWhatsApp(contact.whatsapp, msg, `${state.bag.length} shortlisted designs`);
    });
  }

  // ── Product Detail Modal ───────────────────────────────────────────────────
  function formatSpec(val) {
    if (String(val).toLowerCase() === "update pending") {
      return '<span class="pending-badge">Update Pending</span>';
    }
    return escapeHtml(val);
  }

  function updateModalBagBtn() {
    if (!modalBagBtn || !state.activeProduct) return;
    const inBag = state.bag.includes(state.activeProduct.id);
    modalBagBtn.textContent = inBag ? "✓ In Shortlist Bag (Remove)" : "+ Add to Shortlist Bag";
  }

  function openModal(id) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    state.activeProduct = p;
    modalImg.src = p.image;
    modalImg.alt = p.name;
    modalCode.textContent = p.id;
    modalCat.textContent = p.category;
    modalTitle.textContent = p.name;
    modalCustomNote.value = "";

    const rows = [
      ["Price", p.price],
      ["Selected Grade", state.selectedGrade],
      ["Selected Finish", state.selectedFinish],
      ["Material", p.material],
      ["Thickness / Gauge", p.thickness],
      ["Custom Dimensions", p.dimensions],
      ["Details", p.description],
    ];
    modalSpecsBody.innerHTML = rows
      .map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${formatSpec(v)}</td></tr>`)
      .join("");

    updateModalBagBtn();
    modalBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modalBackdrop.classList.remove("open");
    document.body.style.overflow = "";
    state.activeProduct = null;
  }

  // Event Wiring
  filtersEl.addEventListener("click", (e) => {
    const pill = e.target.closest(".cat-pill");
    if (!pill) return;
    state.category = pill.dataset.category;
    renderCategoryPills();
    renderProducts();
  });

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    clearSearchBtn.classList.toggle("visible", state.search.length > 0);
    renderProducts();
  });

  clearSearchBtn.addEventListener("click", () => {
    state.search = "";
    searchInput.value = "";
    clearSearchBtn.classList.remove("visible");
    renderProducts();
  });

  gridEl.addEventListener("click", (e) => {
    const trig = e.target.closest("[data-action]");
    if (!trig) return;
    e.stopPropagation();
    const { action, id } = trig.dataset;
    if (action === "view") openModal(id);
    else if (action === "bag") toggleBagItem(id);
    else if (action === "buy") {
      const p = PRODUCTS.find((x) => x.id === id);
      if (p) openWhatsApp(getContact("dinesh").whatsapp, buildSingleProductMsg(p, ""), p.id);
    }
  });

  modalCloseBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modalBackdrop.classList.contains("open")) closeModal();
      if (bagDrawer.classList.contains("open")) closeBagDrawer();
    }
  });

  modalWaBtn.addEventListener("click", () => {
    if (!state.activeProduct) return;
    const msg = buildSingleProductMsg(state.activeProduct, modalCustomNote.value);
    openWhatsApp(getContact("dinesh").whatsapp, msg, state.activeProduct.id);
  });

  modalBagBtn.addEventListener("click", () => {
    if (!state.activeProduct) return;
    toggleBagItem(state.activeProduct.id);
  });

  // ── Shop Details Photo Switcher (Last 2 PDF Photos ONLY) ───────────────────
  const shopMainImg = document.getElementById("shopMainImg");
  const shopThumbRow = document.getElementById("shopThumbRow");
  if (shopMainImg && shopThumbRow) {
    shopThumbRow.addEventListener("click", (e) => {
      const btn = e.target.closest(".shop-thumb-btn");
      if (!btn) return;
      shopMainImg.src = btn.dataset.src;
      shopThumbRow.querySelectorAll(".shop-thumb-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  }

  // Copy Branch Addresses
  document.querySelectorAll("[data-copy-branch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const branch = SHOP_CONFIG.branches.find((b) => b.id === btn.dataset.copyBranch);
      if (!branch) return;
      const text = branch.address;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast("Branch address copied!"))
          .catch(() => fallbackCopy(text));
      } else {
        fallbackCopy(text);
      }
    });
  });

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Branch address copied!");
    } catch (_) {
      showToast("Please select and copy the address manually.");
    }
    document.body.removeChild(ta);
  }

  // Quick Quote WhatsApp Form
  if (quoteForm) {
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const contact = getContact(document.getElementById("qOwner").value);
      const name = document.getElementById("qName").value.trim();
      const area = document.getElementById("qArea").value.trim();
      const cat = document.getElementById("qCategory").value;
      const msgText = document.getElementById("qMessage").value.trim();

      const lines = [
        `Hello ${contact.name} (${SHOP_CONFIG.name}),`,
        "I want to request a quote / site measurement:",
        "",
        `• Name: ${name || "Not provided"}`,
        `• Location: ${area || "Bengaluru"}`,
        `• Work Type: ${cat}`,
        `• Preferred Grade: ${state.selectedGrade}`,
        `• Preferred Finish: ${state.selectedFinish}`,
      ];
      if (msgText) lines.push(`• Details: ${msgText}`);

      openWhatsApp(contact.whatsapp, lines.join("\n"), contact.name);
    });
  }

  // Mobile Menu
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        mobileDrawer.classList.remove("open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Init
  renderConfigStudio();
  renderHeroShowcase();
  renderCategoryPills();
  renderProducts();
  updateBagUI();
})();
