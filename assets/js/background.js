/**
 * Quản lý 6 ảnh background toàn trang:
 * - Chọn ngẫu nhiên khi tải trang
 * - Preload ảnh kế tiếp
 * - Crossfade mượt mỗi 60 giây, không làm tối bệt hay nháy màn hình
 */
(function initBackgroundManager() {
  const cfg = window.NEXTGEN_CONFIG;
  if (!cfg || !Array.isArray(cfg.media?.backgrounds) || cfg.media.backgrounds.length === 0) {
    return;
  }

  const images = cfg.media.backgrounds;
  const intervalMs = Number(cfg.media.backgroundIntervalMs) || 60000;

  const primaryEl = document.getElementById("bg-layer-primary");
  const secondaryEl = document.getElementById("bg-layer-secondary");
  if (!primaryEl || !secondaryEl) return;

  let activeEl = primaryEl;
  let standbyEl = secondaryEl;
  let currentIndex = Math.floor(Math.random() * images.length);
  const preloadedCache = new Set();

  function preloadUrl(url) {
    if (!url || preloadedCache.has(url)) return Promise.resolve(url);
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        preloadedCache.add(url);
        resolve(url);
      };
      img.onerror = () => resolve(url);
      img.src = url;
    });
  }

  function getNextIndex(fromIdx) {
    if (images.length <= 1) return 0;
    let next = Math.floor(Math.random() * images.length);
    if (next === fromIdx) {
      next = (fromIdx + 1) % images.length;
    }
    return next;
  }

  function applyBackgroundImmediate(url) {
    activeEl.style.backgroundImage = `url("${url}")`;
    activeEl.classList.add("is-visible");
    standbyEl.classList.remove("is-visible");
  }

  async function crossfadeToIndex(targetIdx) {
    const nextUrl = images[targetIdx];
    await preloadUrl(nextUrl);

    standbyEl.style.backgroundImage = `url("${nextUrl}")`;
    void standbyEl.offsetWidth;

    standbyEl.classList.add("is-visible");
    activeEl.classList.remove("is-visible");

    const prevActive = activeEl;
    activeEl = standbyEl;
    standbyEl = prevActive;
    currentIndex = targetIdx;

    const upcomingIdx = getNextIndex(currentIndex);
    preloadUrl(images[upcomingIdx]);
  }

  // Khởi tạo ảnh đầu tiên
  const firstUrl = images[currentIndex];
  preloadUrl(firstUrl).then(() => {
    applyBackgroundImmediate(firstUrl);
    preloadUrl(images[getNextIndex(currentIndex)]);
  });

  window.setInterval(() => {
    crossfadeToIndex(getNextIndex(currentIndex));
  }, intervalMs);
})();
