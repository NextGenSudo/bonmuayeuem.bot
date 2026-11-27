/**
 * Audio Engine duy nhất cho cả Mini-Player và Expanded Player:
 * - Dùng HTMLAudioElement cho 5 file .m4a trong NEXTGEN_CONFIG.playlist
 * - Đồng bộ trạng thái loading, playing, paused, ended, error + retry
 * - Lưu volume và trackIndex vào localStorage
 * - Web Audio API analyser chỉ kích hoạt khi user tương tác phát và có fallback an toàn
 */
(function initAudioPlayer() {
  const cfg = window.NEXTGEN_CONFIG;
  if (!cfg || !Array.isArray(cfg.playlist) || cfg.playlist.length === 0) return;

  const tracks = cfg.playlist;
  const volKey = cfg.storageKeys?.volume || "nextgen_sanctuary_volume_v1";
  const idxKey = cfg.storageKeys?.trackIndex || "nextgen_sanctuary_track_index_v1";

  const els = {
    miniTitle: document.getElementById("mini-track-title"),
    miniIndex: document.getElementById("mini-track-index"),
    miniPrev: document.getElementById("mini-prev-btn"),
    miniPlay: document.getElementById("mini-play-btn"),
    miniPlayLabel: document.getElementById("mini-play-label"),
    miniNext: document.getElementById("mini-next-btn"),
    miniExpand: document.getElementById("mini-expand-btn"),
    miniProgressFill: document.getElementById("mini-progress-fill"),

    expandedCard: document.getElementById("expanded-player-card"),
    expandedTitle: document.getElementById("expanded-track-title"),
    expandedMeta: document.getElementById("expanded-track-meta"),
    statusBadge: document.getElementById("audio-status-badge"),
    currentTime: document.getElementById("audio-current-time"),
    durationTime: document.getElementById("audio-duration-time"),
    seekInput: document.getElementById("audio-seek-input"),
    prevBtn: document.getElementById("audio-prev-btn"),
    playToggleBtn: document.getElementById("audio-play-toggle-btn"),
    playToggleLabel: document.getElementById("play-toggle-label"),
    nextBtn: document.getElementById("audio-next-btn"),
    volumeInput: document.getElementById("audio-volume-input"),
    volumePercent: document.getElementById("audio-volume-percent"),
    playlistContainer: document.getElementById("audio-playlist-container"),

    errorBox: document.getElementById("audio-error-box"),
    errorMsg: document.getElementById("audio-error-message"),
    retryBtn: document.getElementById("audio-retry-btn"),
    skipBtn: document.getElementById("audio-skip-btn"),

    canvas: document.getElementById("audio-visualizer-canvas"),
    visualizerNote: document.getElementById("visualizer-note")
  };

  function readSavedIndex() {
    try {
      const raw = window.localStorage.getItem(idxKey);
      const parsed = Number.parseInt(raw, 10);
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed < tracks.length) {
        return parsed;
      }
    } catch {
      // Bỏ qua lỗi storage
    }
    return 0;
  }

  function readSavedVolume() {
    try {
      const raw = window.localStorage.getItem(volKey);
      const parsed = Number.parseFloat(raw);
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 1) {
        return parsed;
      }
    } catch {
      // Bỏ qua lỗi storage
    }
    return 0.7;
  }

  function saveVolume(val) {
    try {
      window.localStorage.setItem(volKey, String(val));
    } catch {
      // Bỏ qua lỗi storage
    }
  }

  function saveIndex(idx) {
    try {
      window.localStorage.setItem(idxKey, String(idx));
    } catch {
      // Bỏ qua lỗi storage
    }
  }

  const audio = new Audio();
  audio.preload = "metadata";
  audio.crossOrigin = "anonymous";

  let currentIndex = readSavedIndex();
  let currentVolume = readSavedVolume();
  let isSeeking = false;
  let lifecycleState = "paused"; // loading | playing | paused | ended | error

  // Web Audio API visualizer state
  let audioCtx = null;
  let analyserNode = null;
  let freqData = null;
  let sourceConnected = false;
  let visualizerFailed = false;
  let rafId = null;

  audio.volume = currentVolume;
  if (els.volumeInput) {
    els.volumeInput.value = String(currentVolume);
  }
  updateVolumeReadout(currentVolume);

  function formatDuration(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const totalSec = Math.floor(sec);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateVolumeReadout(vol) {
    if (els.volumePercent) {
      els.volumePercent.textContent = `${Math.round(vol * 100)}%`;
    }
  }

  function setLifecycle(nextState, errorText) {
    lifecycleState = nextState;

    const playing = nextState === "playing";
    const labelText = playing ? "PAUSE" : "PLAY";

    if (els.miniPlayLabel) els.miniPlayLabel.textContent = labelText;
    if (els.playToggleLabel) els.playToggleLabel.textContent = labelText;

    if (els.statusBadge) {
      els.statusBadge.textContent = nextState.toUpperCase();
      els.statusBadge.classList.toggle("is-playing", playing);
      els.statusBadge.classList.toggle("is-error", nextState === "error");
    }

    if (els.errorBox) {
      if (nextState === "error") {
        els.errorBox.hidden = false;
        if (els.errorMsg) {
          els.errorMsg.textContent =
            errorText || "Không thể tải hoặc phát tệp âm thanh này. Vui lòng thử lại hoặc chuyển track khác.";
        }
      } else {
        els.errorBox.hidden = true;
      }
    }

    if (playing) {
      startVisualizerLoop();
    } else {
      stopVisualizerLoop();
      drawIdleWaveform();
    }

    renderPlaylistHighlight();
  }

  function drawIdleWaveform() {
    if (!els.canvas) return;
    const ctx = els.canvas.getContext("2d");
    if (!ctx) return;

    const w = els.canvas.width;
    const h = els.canvas.height;
    ctx.clearRect(0, 0, w, h);

    const barCount = 36;
    const gap = 4;
    const barWidth = Math.max(2, (w - gap * (barCount - 1)) / barCount);

    ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
    for (let i = 0; i < barCount; i++) {
      const x = i * (barWidth + gap);
      const barH = 4;
      ctx.fillRect(x, h - barH, barWidth, barH);
    }
  }

  function setupWebAudioAnalyser() {
    if (sourceConnected || visualizerFailed) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      visualizerFailed = true;
      if (els.visualizerNote) {
        els.visualizerNote.textContent = "Trình duyệt không hỗ trợ Web Audio API analyser.";
      }
      return;
    }

    try {
      if (!audioCtx) {
        audioCtx = new AudioCtx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      analyserNode = audioCtx.createAnalyser();
      analyserNode.fftSize = 128;
      const trackSource = audioCtx.createMediaElementSource(audio);
      trackSource.connect(analyserNode);
      analyserNode.connect(audioCtx.destination);
      freqData = new Uint8Array(analyserNode.frequencyBinCount);
      sourceConnected = true;
      if (els.visualizerNote) {
        els.visualizerNote.textContent = "Đang phân tích tín hiệu âm thanh thực tế.";
      }
    } catch {
      visualizerFailed = true;
      if (els.visualizerNote) {
        els.visualizerNote.textContent = "Không thể kết nối Web Audio analyser cho nguồn này; hiển thị thanh tiến trình.";
      }
    }
  }

  function renderVisualizerFrame() {
    if (lifecycleState !== "playing" || !els.canvas) return;
    const ctx = els.canvas.getContext("2d");
    if (!ctx) return;

    const w = els.canvas.width;
    const h = els.canvas.height;
    ctx.clearRect(0, 0, w, h);

    const barCount = 36;
    const gap = 4;
    const barWidth = Math.max(2, (w - gap * (barCount - 1)) / barCount);

    if (sourceConnected && analyserNode && freqData) {
      analyserNode.getByteFrequencyData(freqData);
      for (let i = 0; i < barCount; i++) {
        const binVal = freqData[i % freqData.length] || 0;
        const norm = binVal / 255;
        const barH = Math.max(3, norm * (h - 6));
        const x = i * (barWidth + gap);
        ctx.fillStyle = norm > 0.55 ? "#38bdf8" : "rgba(139, 92, 246, 0.85)";
        ctx.fillRect(x, h - barH, barWidth, barH);
      }
    } else {
      // Fallback dựa trên tiến độ thực tế của audio element (không giả lập sóng âm khi tạm dừng)
      const ratio = audio.duration > 0 ? audio.currentTime / audio.duration : 0;
      const activeBars = Math.round(ratio * barCount);
      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + gap);
        const barH = i <= activeBars ? Math.max(8, (h - 14) * 0.65) : 4;
        ctx.fillStyle = i <= activeBars ? "#38bdf8" : "rgba(148, 163, 184, 0.25)";
        ctx.fillRect(x, h - barH, barWidth, barH);
      }
    }

    rafId = window.requestAnimationFrame(renderVisualizerFrame);
  }

  function startVisualizerLoop() {
    stopVisualizerLoop();
    rafId = window.requestAnimationFrame(renderVisualizerFrame);
  }

  function stopVisualizerLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function updateTrackLabels() {
    const track = tracks[currentIndex];
    const indexStr = String(currentIndex + 1).padStart(2, "0");
    const totalStr = String(tracks.length).padStart(2, "0");

    if (els.miniTitle) els.miniTitle.textContent = track.displayName;
    if (els.miniIndex) els.miniIndex.textContent = `${indexStr} / ${totalStr}`;

    if (els.expandedTitle) els.expandedTitle.textContent = track.displayName;
    if (els.expandedMeta) {
      els.expandedMeta.textContent = `TRACK ${indexStr} / ${totalStr} // ${track.sourceLabel}`;
    }
  }

  function renderPlaylistList() {
    if (!els.playlistContainer) return;
    els.playlistContainer.innerHTML = "";

    tracks.forEach((track, idx) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "playlist-item-btn";
      btn.dataset.trackIndex = String(idx);

      const left = document.createElement("div");
      const titleSpan = document.createElement("span");
      titleSpan.className = "playlist-track-main";
      titleSpan.textContent = `${String(idx + 1).padStart(2, "0")}. ${track.displayName}`;

      const subSpan = document.createElement("span");
      subSpan.className = "playlist-track-sub mono";
      subSpan.style.display = "block";
      subSpan.textContent = track.sourceLabel;

      left.appendChild(titleSpan);
      left.appendChild(subSpan);

      const stateSpan = document.createElement("span");
      stateSpan.className = "playlist-state-tag mono";
      stateSpan.textContent = idx === currentIndex ? lifecycleState.toUpperCase() : "SELECT";

      btn.appendChild(left);
      btn.appendChild(stateSpan);

      btn.addEventListener("click", () => {
        loadTrack(idx, true);
      });

      li.appendChild(btn);
      els.playlistContainer.appendChild(li);
    });
  }

  function renderPlaylistHighlight() {
    if (!els.playlistContainer) return;
    const buttons = els.playlistContainer.querySelectorAll(".playlist-item-btn");
    buttons.forEach((btn) => {
      const idx = Number.parseInt(btn.dataset.trackIndex, 10);
      const isCurrent = idx === currentIndex;
      btn.classList.toggle("is-current", isCurrent);
      const tag = btn.querySelector(".playlist-state-tag");
      if (tag) {
        tag.textContent = isCurrent ? lifecycleState.toUpperCase() : "SELECT";
      }
    });
  }

  function resetProgressUI() {
    if (els.currentTime) els.currentTime.textContent = "00:00";
    if (els.durationTime) els.durationTime.textContent = "00:00";
    if (els.seekInput) els.seekInput.value = "0";
    if (els.miniProgressFill) els.miniProgressFill.style.width = "0%";
  }

  function loadTrack(index, autoPlay) {
    const normalized = ((index % tracks.length) + tracks.length) % tracks.length;
    currentIndex = normalized;
    saveIndex(currentIndex);

    const track = tracks[currentIndex];
    updateTrackLabels();
    resetProgressUI();

    setLifecycle(autoPlay ? "loading" : "paused");
    audio.src = track.url;
    audio.load();

    if (autoPlay) {
      playCurrentTrack();
    }
  }

  async function playCurrentTrack() {
    setupWebAudioAnalyser();
    if (audioCtx && audioCtx.state === "suspended") {
      try {
        await audioCtx.resume();
      } catch {
        // Vẫn tiếp tục thử phát audio
      }
    }

    setLifecycle("loading");
    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        await playPromise;
      }
      setLifecycle("playing");
    } catch (err) {
      const isBlocked = err && err.name === "NotAllowedError";
      setLifecycle(
        isBlocked ? "paused" : "error",
        isBlocked
          ? "Trình duyệt yêu cầu thao tác trực tiếp để phát âm thanh."
          : "Không thể phát track này. Có thể do mạng, định dạng hoặc chính sách truy cập file nguồn."
      );
    }
  }

  function pauseCurrentTrack() {
    audio.pause();
    setLifecycle("paused");
  }

  function togglePlayPause() {
    if (lifecycleState === "playing") {
      pauseCurrentTrack();
    } else {
      playCurrentTrack();
    }
  }

  // Gắn sự kiện HTMLAudioElement
  audio.addEventListener("loadedmetadata", () => {
    if (els.durationTime) {
      els.durationTime.textContent = formatDuration(audio.duration);
    }
  });

  audio.addEventListener("timeupdate", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const ratio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));

    if (!isSeeking && els.seekInput) {
      els.seekInput.value = String(Math.round(ratio * 1000));
    }
    if (els.currentTime) {
      els.currentTime.textContent = formatDuration(audio.currentTime);
    }
    if (els.miniProgressFill) {
      els.miniProgressFill.style.width = `${(ratio * 100).toFixed(2)}%`;
    }
  });

  audio.addEventListener("play", () => {
    setLifecycle("playing");
  });

  audio.addEventListener("pause", () => {
    if (!audio.ended && lifecycleState !== "error") {
      setLifecycle("paused");
    }
  });

  audio.addEventListener("ended", () => {
    setLifecycle("ended");
    loadTrack(currentIndex + 1, true);
  });

  audio.addEventListener("error", () => {
    setLifecycle(
      "error",
      "Lỗi tải tệp âm thanh từ nguồn. Bạn có thể bấm Thử lại hoặc chuyển sang track tiếp theo."
    );
  });

  // Điều khiển từ Mini & Expanded Player
  els.miniPlay?.addEventListener("click", togglePlayPause);
  els.playToggleBtn?.addEventListener("click", togglePlayPause);

  els.miniPrev?.addEventListener("click", () => loadTrack(currentIndex - 1, true));
  els.prevBtn?.addEventListener("click", () => loadTrack(currentIndex - 1, true));

  els.miniNext?.addEventListener("click", () => loadTrack(currentIndex + 1, true));
  els.nextBtn?.addEventListener("click", () => loadTrack(currentIndex + 1, true));

  els.miniExpand?.addEventListener("click", () => {
    const target = document.getElementById("audio");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    els.playToggleBtn?.focus();
  });

  els.retryBtn?.addEventListener("click", () => {
    loadTrack(currentIndex, true);
  });

  els.skipBtn?.addEventListener("click", () => {
    loadTrack(currentIndex + 1, true);
  });

  // Seek
  els.seekInput?.addEventListener("pointerdown", () => {
    isSeeking = true;
  });

  els.seekInput?.addEventListener("input", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const ratio = Number(els.seekInput.value) / 1000;
    if (els.currentTime) {
      els.currentTime.textContent = formatDuration(ratio * audio.duration);
    }
  });

  els.seekInput?.addEventListener("change", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      const ratio = Number(els.seekInput.value) / 1000;
      audio.currentTime = ratio * audio.duration;
    }
    isSeeking = false;
  });

  // Volume
  els.volumeInput?.addEventListener("input", () => {
    const vol = Math.min(1, Math.max(0, Number(els.volumeInput.value)));
    currentVolume = vol;
    audio.volume = vol;
    updateVolumeReadout(vol);
    saveVolume(vol);
  });

  renderPlaylistList();
  drawIdleWaveform();
  loadTrack(currentIndex, false);
})();
      
