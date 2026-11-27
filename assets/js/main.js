/**
 * Khởi tạo nội dung tĩnh từ NEXTGEN_CONFIG và điều khiển Welcome Overlay.
 */
(function initNextGenSanctuary() {
  const cfg = window.NEXTGEN_CONFIG;
  if (!cfg) return;

  function applyImageWithFallback(imgEl, url, fallbackText) {
    if (!imgEl) return;
    imgEl.src = url;
    imgEl.addEventListener(
      "error",
      () => {
        imgEl.alt = `${fallbackText} (ảnh tạm thời chưa tải được)`;
        imgEl.style.backgroundColor = "#111827";
      },
      { once: true }
    );
  }

  // Gán Avatar & Cover đúng vai trò
  applyImageWithFallback(
    document.getElementById("welcome-avatar"),
    cfg.media.avatarUrl,
    "Ảnh đại diện NextGen"
  );
  applyImageWithFallback(
    document.getElementById("hero-avatar"),
    cfg.media.avatarUrl,
    "Ảnh đại diện NextGen"
  );
  applyImageWithFallback(
    document.getElementById("hero-cover"),
    cfg.media.coverUrl,
    "Ảnh bìa trang trí NextGen"
  );

  // Thông tin định danh NextGen
  const nameEl = document.getElementById("hero-name");
  const usernameEl = document.getElementById("hero-username");
  const bioEl = document.getElementById("hero-bio");

  if (nameEl) nameEl.textContent = cfg.brand.name;
  if (usernameEl) usernameEl.textContent = cfg.brand.username;
  if (bioEl) bioEl.textContent = cfg.brand.bio;

  // Discord static/demo status
  const discordActivityEl = document.getElementById("discord-activity-text");
  const discordPillEl = document.getElementById("discord-state-pill");
  if (discordActivityEl) {
    discordActivityEl.textContent = `${cfg.discord.statusText} — ${cfg.discord.note}`;
  }
  if (discordPillEl) {
    discordPillEl.textContent = cfg.discord.statusText;
  }

  // Section 02 — Dossier
  const dossierSummaryEl = document.getElementById("dossier-summary");
  const dossierMetaList = document.getElementById("dossier-meta-list");

  if (dossierSummaryEl) {
    dossierSummaryEl.textContent = cfg.dossier.summary;
  }
  if (dossierMetaList && Array.isArray(cfg.dossier.metadata)) {
    dossierMetaList.innerHTML = "";
    cfg.dossier.metadata.forEach((row) => {
      const wrapper = document.createElement("div");
      wrapper.className = "dossier-row";

      const dt = document.createElement("dt");
      dt.textContent = row.term;

      const dd = document.createElement("dd");
      dd.textContent = row.detail;

      wrapper.appendChild(dt);
      wrapper.appendChild(dd);
      dossierMetaList.appendChild(wrapper);
    });
  }

  // Section 03 — Expertise Cards
  const expertiseGrid = document.getElementById("expertise-grid");
  if (expertiseGrid && Array.isArray(cfg.expertise)) {
    expertiseGrid.innerHTML = "";
    cfg.expertise.forEach((item) => {
      const card = document.createElement("article");
      card.className = "expertise-card surface-card reveal-item";

      const top = document.createElement("div");
      top.className = "expertise-top";

      const glyph = document.createElement("span");
      glyph.className = "expertise-glyph";
      glyph.setAttribute("aria-hidden", "true");
      glyph.textContent = item.glyph;

      const meta = document.createElement("span");
      meta.className = "expertise-meta mono";
      meta.textContent = item.meta;

      top.appendChild(glyph);
      top.appendChild(meta);

      const title = document.createElement("h3");
      title.className = "expertise-title";
      title.textContent = item.title;

      const desc = document.createElement("p");
      desc.className = "expertise-desc";
      desc.textContent = item.description;

      card.appendChild(top);
      card.appendChild(title);
      card.appendChild(desc);
      expertiseGrid.appendChild(card);
    });
  }

  // Section 05 — Connections
  const connectionsGrid = document.getElementById("connections-grid");
  if (connectionsGrid && Array.isArray(cfg.connections)) {
    connectionsGrid.innerHTML = "";
    cfg.connections.forEach((conn) => {
      const isPlaceholder = typeof conn.url !== "string" || conn.url.startsWith("YOUR_");
      const link = document.createElement("a");
      link.className = "connection-card surface-card";
      link.href = isPlaceholder ? "#connections" : conn.url;

      if (!isPlaceholder) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      } else {
        link.setAttribute("aria-disabled", "true");
        link.addEventListener("click", (ev) => {
          ev.preventDefault();
          const toast = document.getElementById("toast-banner");
          if (toast) {
            toast.textContent = `Cần cập nhật ${conn.url} trong assets/js/config.js`;
            toast.hidden = false;
            window.setTimeout(() => {
              toast.hidden = true;
            }, 2800);
          }
        });
      }

      const content = document.createElement("div");

      const nameRow = document.createElement("div");
      nameRow.className = "connection-name-line";

      const nameSpan = document.createElement("span");
      nameSpan.className = "connection-name";
      nameSpan.textContent = conn.name;

      const handleSpan = document.createElement("span");
      handleSpan.className = "connection-handle mono";
      handleSpan.textContent = conn.handle;

      nameRow.appendChild(nameSpan);
      nameRow.appendChild(handleSpan);

      const descP = document.createElement("p");
      descP.className = "connection-desc";
      descP.textContent = conn.description;

      content.appendChild(nameRow);
      content.appendChild(descP);

      const arrow = document.createElement("span");
      arrow.className = "connection-arrow mono";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";

      link.appendChild(content);
      link.appendChild(arrow);
      connectionsGrid.appendChild(link);
    });
  }

  // Section 00 — Welcome Overlay
  const welcomeOverlay = document.getElementById("welcome-overlay");
  const enterBtn = document.getElementById("enter-sanctuary-btn");
  const skipBtn = document.getElementById("skip-welcome-btn");

  function dismissWelcome() {
    if (!welcomeOverlay) return;
    welcomeOverlay.classList.add("is-dismissed");
    window.setTimeout(() => {
      welcomeOverlay.hidden = true;
    }, 440);
  }

  enterBtn?.addEventListener("click", dismissWelcome);
  skipBtn?.addEventListener("click", dismissWelcome);
})();
  
