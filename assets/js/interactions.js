/**
 * Quản lý Menu góc trên bên phải, Copy Username/URL, Share API + clipboard fallback,
 * đồng hồ ICT và reveal-on-scroll an toàn khi JS lỗi.
 */
(function initInteractions() {
  const cfg = window.NEXTGEN_CONFIG;
  if (!cfg) return;

  const toastEl = document.getElementById("toast-banner");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMsg, failMsg) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch {
      // Fallback sang execCommand
    }

    try {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(helper);
      showToast(ok ? successMsg : failMsg);
    } catch {
      showToast(failMsg);
    }
  }

  // Menu điều hướng góc trên bên phải
  const menuBtn = document.getElementById("nav-menu-toggle");
  const drawer = document.getElementById("nav-drawer");

  function setMenuOpen(open) {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    drawer.hidden = !open;
  }

  menuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  drawer?.querySelectorAll(".drawer-link").forEach((link) => {
    link.addEventListener("click", () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener("click", (e) => {
    if (!drawer || drawer.hidden) return;
    if (!drawer.contains(e.target) && e.target !== menuBtn) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer && !drawer.hidden) {
      setMenuOpen(false);
      menuBtn?.focus();
    }
  });

  // Đánh dấu mục menu đang hiển thị khi cuộn
  const navTargets = drawer ? Array.from(drawer.querySelectorAll(".drawer-link")) : [];
  const sectionIds = ["overview", "about", "expertise", "audio", "connections"];
  const observedSections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length > 0) {
    const secObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.id;
            navTargets.forEach((a) => {
              a.classList.toggle("is-active", a.dataset.navTarget === activeId);
            });
          }
        });
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.05 }
    );
    observedSections.forEach((sec) => secObserver.observe(sec));
  }

  // Copy Username & URL
  document.getElementById("copy-username-btn")?.addEventListener("click", () => {
    copyText(
      cfg.brand.username,
      `Đã sao chép ${cfg.brand.username}`,
      "Không thể sao chép username."
    );
  });

  document.getElementById("copy-url-btn")?.addEventListener("click", () => {
    copyText(
      window.location.href,
      "Đã sao chép liên kết trang.",
      "Không thể sao chép liên kết."
    );
  });

  // Share API với fallback clipboard
  document.getElementById("share-btn")?.addEventListener("click", async () => {
    const shareData = {
      title: `${cfg.brand.name} — ${cfg.brand.sanctuaryName}`,
      text: cfg.brand.bio,
      url: window.location.href
    };

    if (navigator.share && typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        showToast("Đã mở hộp thoại chia sẻ.");
        return;
      } catch (err) {
        if (err && err.name === "AbortError") {
          return;
        }
      }
    }

    await copyText(
      window.location.href,
      "Trình duyệt không hỗ trợ Share trực tiếp — đã sao chép URL.",
      "Không thể chia sẻ hoặc sao chép URL."
    );
  });

  // Đồng hồ Việt Nam (Asia/Ho_Chi_Minh) & lời chào theo thời gian địa phương
  const tz = cfg.brand.timezone || "Asia/Ho_Chi_Minh";
  const heroClockEl = document.getElementById("ict-clock-hero");
  const footerClockEl = document.getElementById("ict-clock-footer");
  const greetingEls = [
    document.getElementById("welcome-greeting"),
    document.getElementById("hero-greeting")
  ].filter(Boolean);

  function getGreetingByHour(hour) {
    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 18) return "Good afternoon";
    return "Good evening";
  }

  function tickClockAndGreeting() {
    const now = new Date();
    const timeFormatted = new Intl.DateTimeFormat("vi-VN", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(now);

    const ictLabel = `${timeFormatted} ICT`;
    if (heroClockEl) heroClockEl.textContent = ictLabel;
    if (footerClockEl) footerClockEl.textContent = ictLabel;

    const hourPart = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      hour12: false
    }).format(now);

    const greeting = getGreetingByHour(Number.parseInt(hourPart, 10) || 0);
    greetingEls.forEach((el) => {
      el.textContent = greeting;
    });
  }

  tickClockAndGreeting();
  window.setInterval(tickClockAndGreeting, 1000);

  // Reveal-on-scroll an toàn (mặc định hiển thị, chỉ ẩn nhẹ nếu IO sẵn sàng và chưa vào viewport)
  const reveals = Array.from(document.querySelectorAll(".reveal-item"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reducedMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-pending");
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    reveals.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        item.classList.add("reveal-pending");
        io.observe(item);
      } else {
        item.classList.add("is-revealed");
      }
    });
  } else {
    reveals.forEach((item) => item.classList.add("is-revealed"));
  }
})();
