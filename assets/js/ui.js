/* 한국어 · Мой тренажёр — общие UI-хелперы: иконки, звук, модалки, тосты. */
(function () {
  "use strict";

  const KO = (window.KO = window.KO || {});

  // ── Иконки (inline SVG, stroke = currentColor) ───────────────────────────
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z"/>',
    practice: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    cards: '<rect x="5" y="4" width="13" height="16" rx="2.5"/><path d="M9 2.8h8.5A2.5 2.5 0 0 1 20 5.3V17"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
    ear: '<path d="M7 9a5 5 0 0 1 10 0c0 2.8-1.8 4-3.2 5.2C12.6 15.3 12 16.4 12 18a3 3 0 0 1-5.7 1.3"/><path d="M10 9.5a2 2 0 0 1 4 0c0 1.3-.8 1.9-1.6 2.6"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    repeat: '<path d="M17 2.5 21 6.5l-4 4"/><path d="M3 11V9a2.5 2.5 0 0 1 2.5-2.5H21"/><path d="m7 21.5-4-4 4-4"/><path d="M21 13v2a2.5 2.5 0 0 1-2.5 2.5H3"/>',
    sparkles: '<path d="m12 3 1.6 4.9L18.5 9.5l-4.9 1.6L12 16l-1.6-4.9L5.5 9.5l4.9-1.6z"/><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7z"/><path d="m5 2 .5 1.5L7 4l-1.5.5L5 6l-.5-1.5L3 4l1.5-.5z"/>',
    speaker: '<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
    arrowRight: '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H4"/><path d="m10 6-6 6 6 6"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    x: '<path d="M5 5l14 14"/><path d="M19 5 5 19"/>',
    flame: '<path d="M12 22c4 0 7-2.8 7-6.7 0-3.2-2-5.2-3.4-6.7C14.4 7.3 13.6 5.4 13.7 3c-2.9 1.4-4.6 3.8-4.6 6.3 0 1.3.4 2.1.4 2.1S8.3 10 7.2 8.6C5.9 10.2 5 12.7 5 15.3 5 19.2 8 22 12 22z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.9-4"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.9 4"/><path d="M20 20v-5h-5"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 14h10l1-14"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 20h16"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    close: '<path d="M5 5l14 14"/><path d="M19 5 5 19"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    bookmark: '<path d="M6 3.5h12v17l-6-4-6 4z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r="1" fill="currentColor" stroke="none"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    chevronDown: '<path d="m5 9 7 7 7-7"/>',
    chevronLeft: '<path d="m15 5-7 7 7 7"/>',
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    volume: '<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="18" r="1" fill="currentColor" stroke="none"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.7 10.7c.8.7 1.2 1.6 1.2 2.6V17h5v-.7c0-1 .4-1.9 1.2-2.6A6 6 0 0 0 12 3z"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-1.5 4L16 12H5"/>',
    logout: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4"/><path d="M18 12H9"/>',
    volumeOff: '<path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7L16 9"/>',
    xCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6"/><path d="m15 9-6 6"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/>',
    hash: '<path d="M9 4 7 20"/><path d="M17 4l-2 16"/><path d="M4 9h16"/><path d="M3 15h16"/>',
    chat: '<path d="M21 11.5a8 8 0 0 1-8 8H6l-3 2v-2.5a8 8 0 0 1 8-7.5h2a8 8 0 0 1 8 8z"/><path d="M8.5 11.5h7"/><path d="M8.5 14.5h4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/>',
    code: '<path d="m8 6-6 6 6 6"/><path d="m16 6 6 6-6 6"/>',
    heart: '<path d="M12 21s-7.5-4.6-9.3-9.2A5.4 5.4 0 0 1 12 6.2a5.4 5.4 0 0 1 9.3 5.6C19.5 16.4 12 21 12 21z"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.8 6.2L12 17l5.3 2.7-1.8-6.2"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8"/><path d="M12 8v12"/><path d="M12 8C10 4 5 4 5 6.5S9 8 12 8z"/><path d="M12 8c2-4 7-4 7-1.5S15 8 12 8z"/>',
    crown: '<path d="M3 18h18l-1.5-9-4.5 4-3-6-3 6-4.5-4z"/>'
  };

  function icon(name, size = 20, className = "") {
    const body = ICONS[name] || ICONS.info;
    return `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  // ── Текст и утилиты ──────────────────────────────────────────────────────
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function normalizeText(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/[.,!?;:«»"'“”„()\[\]{}…—–\-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function plural(n, forms) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  }

  function formatDuration(ms) {
    const total = Math.max(0, Math.round(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function formatDue(due) {
    if (!due) return "—";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDay = new Date(due);
    dueDay.setHours(0, 0, 0, 0);
    const diff = Math.round((dueDay - today) / 86400000);
    if (diff < 0) return "просрочено";
    if (diff === 0) return "сегодня";
    if (diff === 1) return "завтра";
    if (diff < 5) return `через ${diff} ${plural(diff, ["день", "дня", "дней"])}`;
    return `через ${diff} ${plural(diff, ["день", "дня", "дней"])}`;
  }

  function downloadFile(filename, text, mime = "application/json") {
    const blob = new Blob([text], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ── Звук ─────────────────────────────────────────────────────────────────
  let currentAudio = null;
  let currentButton = null;
  let currentSpeech = null;

  function audioUrl(audio) {
    if (!audio) return null;
    if(audio.kind==='phoneme')return audio.id==="ra-medial"?'assets/audio/hangul/phoneme-'+audio.id+'.m4a':null;
    if(['speech','reading'].includes(audio.kind)&&window.WOORI_HANGUL_AUDIO?.[audio.text])return window.WOORI_HANGUL_AUDIO[audio.text];
    const corrected=window.KO_AUDIO_OVERRIDES?.[audio.kind+':'+audio.id];
    if(corrected)return corrected;
    if(window.KO_DATA?.unit147){
      const recorded=window.WOORI_YUNA;
      const isLesson=/^u147_|^g_(seyo|syeosseoyo)$/.test(audio.id) ||
        (audio.kind==='reading'&&KO_DATA.unit147.speechIds.has(audio.id+'-'+audio.index));
      if(isLesson||audio.kind==='speech'){
        return recorded?.[audio.kind+':'+audio.id]||recorded?.['text:'+audio.text]||null;
      }
    }
    switch (audio.kind) {
      case "word":
        return `assets/audio/words/${audio.id}.m4a`;
      case "example":
        return `assets/audio/examples/${audio.id}.m4a`;
      case "grammar":
        return `assets/audio/grammar/${audio.id}-${audio.index}.m4a`;
      case "reading":
        return `assets/audio/reading/${audio.id}-${audio.index}.m4a`;
      case "exercise":
        return `assets/audio/exercises/${audio.id}.m4a`;
      case "listening":
        return `assets/audio/listening/${audio.section}/${audio.id}.m4a`;
      default:
        return null;
    }
  }

  function clearPlaying() {
    if (currentButton) currentButton.classList.remove("is-playing");
    currentButton = null;
  }

  function stopAudio() {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (e) {
        /* ignore */
      }
      currentAudio = null;
    }
    if (window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        /* ignore */
      }
    }
    currentSpeech = null;
    clearPlaying();
  }

  function koreanVoice(){
    const voices=window.speechSynthesis?.getVoices().filter(v=>/^ko/i.test(v.lang))||[];
    return voices.find(v=>/yuna|유나/i.test(v.name+" "+v.voiceURI))||voices[0];
  }

  function speakKorean(text) {
    if (!text || !window.speechSynthesis) {
      toast("Не удалось воспроизвести аудио", "error");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "ko-KR";
      utter.rate = 0.9;
      const ko = koreanVoice();
      if (ko) utter.voice = ko;
      utter.onend = () => {
        if (currentSpeech === utter) currentSpeech = null;
        clearPlaying();
      };
      utter.onerror = () => {
        if (currentSpeech === utter) currentSpeech = null;
        clearPlaying();
      };
      currentSpeech = utter;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      toast("Не удалось воспроизвести аудио", "error");
    }
  }

  function playAudio(audio, button) {
    if (!audio) return;
    stopAudio();
    const url = audioUrl(audio);
    if (!url) {
      if(audio.kind==='phoneme'){toast('Не удалось загрузить звук согласной','error');return;}
      speakKorean(audio.text);
      return;
    }
    const el = new Audio(url);
    currentAudio = el;
    currentButton = button || null;
    if (currentButton) currentButton.classList.add("is-playing");
    el.onended = () => {
      if (currentAudio === el) {
        currentAudio = null;
        clearPlaying();
      }
    };
    el.onerror = () => {
      if (currentAudio === el) {
        currentAudio = null;
        clearPlaying();
      }
      // Для изолированного звука нельзя подставлять произнесённое название буквы.
      if(audio.kind==='phoneme'){toast('Не удалось загрузить звук согласной','error');return;}
      speakKorean(audio.text);
    };
    const promise = el.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {
        // Автозапуск мог быть заблокирован браузером — просто снимаем подсветку.
        if (currentAudio === el) {
          currentAudio = null;
          clearPlaying();
        }
      });
    }
  }

  function autoPlay(audio, buttonId) {
    if (!audio) return;
    setTimeout(() => {
      const btn = buttonId ? document.getElementById(buttonId) : null;
      playAudio(audio, btn || null);
    }, 220);
  }

  function audioButton(audio, { label = "Прослушать", id = "", small = false } = {}) {
    if (!audio) return "";
    const attrs = [
      `data-audio-kind="${esc(audio.kind)}"`,
      `data-audio-id="${esc(audio.id)}"`,
      audio.section ? `data-audio-section="${esc(audio.section)}"` : "",
      audio.index ? `data-audio-index="${esc(audio.index)}"` : "",
      audio.text ? `data-audio-text="${esc(audio.text)}"` : "",
      id ? `id="${esc(id)}"` : ""
    ]
      .filter(Boolean)
      .join(" ");
    return `<button type="button" class="audio-btn ${small ? "audio-btn--small" : ""}" ${attrs} aria-label="${esc(label)}" title="${esc(label)}">${icon("speaker", small ? 16 : 18)}<span class="audio-btn__label">${esc(label)}</span></button>`;
  }

  // ── Тосты ────────────────────────────────────────────────────────────────
  let toastTimer = null;

  function toast(message, type = "info") {
    if (window.KO?.Seoul && KO.UI.toast !== toast) return KO.UI.toast(message, type);
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.className = `toast toast--${type} is-visible`;
    el.innerHTML = `${icon(type === "error" ? "xCircle" : type === "success" ? "checkCircle" : "info", 18)}<span>${esc(message)}</span>`;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, 3200);
  }

  // ── Модальные окна ───────────────────────────────────────────────────────
  let modalCloser = null;
  let lastFocus = null;

  function modalRoot() {
    let root = document.getElementById("modal-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "modal-root";
      document.body.appendChild(root);
    }
    return root;
  }

  function openModal({ title = "", kicker = "", body = "", className = "", footer = "" }) {
    const root = modalRoot();
    lastFocus = document.activeElement;
    root.innerHTML = `
      <div class="modal-backdrop" data-modal-backdrop>
        <section class="modal-panel ${esc(className)}" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1">
          <button type="button" class="modal-x" data-close-modal aria-label="Закрыть">${icon("x", 20)}</button>
          <div class="modal-body">
            ${kicker ? `<div class="modal-kicker">${esc(kicker)}</div>` : ""}
            ${title ? `<h2 class="modal-title">${esc(title)}</h2>` : ""}
            ${body}
            ${footer ? `<div class="modal-footer">${footer}</div>` : ""}
          </div>
        </section>
      </div>`;
    document.body.classList.add("modal-open");
    const panel = root.querySelector(".modal-panel");
    if (panel) panel.focus({ preventScroll: true });
    modalCloser = () => closeModal();
  }

  function closeModal() {
    const root = document.getElementById("modal-root");
    if (!root) return;
    root.innerHTML = "";
    document.body.classList.remove("modal-open");
    modalCloser = null;
    if (lastFocus && typeof lastFocus.focus === "function") {
      try {
        lastFocus.focus({ preventScroll: true });
      } catch (e) {
        /* ignore */
      }
    }
    lastFocus = null;
  }

  function confirmDialog({ title, message, confirmLabel = "Подтвердить", cancelLabel = "Отмена", danger = false }) {
    return new Promise((resolve) => {
      const root = modalRoot();
      lastFocus = document.activeElement;
      root.innerHTML = `
        <div class="modal-backdrop" data-confirm-backdrop>
          <section class="modal-panel modal-panel--confirm" role="alertdialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1">
            <div class="modal-body">
              <div class="modal-kicker">${danger ? "Важное действие" : "Подтверждение"}</div>
              <h2 class="modal-title">${esc(title)}</h2>
              <p class="confirm-text">${esc(message)}</p>
              <div class="modal-footer">
                <button type="button" class="btn btn--ghost" data-confirm-cancel>${esc(cancelLabel)}</button>
                <button type="button" class="btn ${danger ? "btn--danger" : "btn--primary"}" data-confirm-ok>${esc(confirmLabel)}</button>
              </div>
            </div>
          </section>
        </div>`;
      document.body.classList.add("modal-open");
      const panel = root.querySelector(".modal-panel");
      if (panel) panel.focus({ preventScroll: true });

      let settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        document.removeEventListener("keydown", onKey, true);
        closeModal();
        resolve(value);
      }
      function onKey(e) {
        if (e.key === "Escape") {
          e.preventDefault();
          finish(false);
        }
      }
      document.addEventListener("keydown", onKey, true);
      root.querySelector("[data-confirm-ok]").addEventListener("click", () => finish(true));
      root.querySelector("[data-confirm-cancel]").addEventListener("click", () => finish(false));
      root.querySelector("[data-confirm-backdrop]").addEventListener("click", (e) => {
        if (e.target === e.currentTarget) finish(false);
      });
      const ok = root.querySelector("[data-confirm-ok]");
      if (ok) ok.focus({ preventScroll: true });
    });
  }

  // Глобальные обработчики: звук, закрытие модалок.
  document.addEventListener("click", (e) => {
    const audioBtn = e.target.closest("[data-audio-kind]");
    if (audioBtn) {
      e.preventDefault();
      e.stopPropagation();
      const audio = {
        kind: audioBtn.dataset.audioKind,
        id: audioBtn.dataset.audioId,
        section: audioBtn.dataset.audioSection || undefined,
        index: audioBtn.dataset.audioIndex ? Number(audioBtn.dataset.audioIndex) : undefined,
        text: audioBtn.dataset.audioText || ""
      };
      if (audioBtn.classList.contains("is-playing") && currentAudio) {
        stopAudio();
      } else {
        playAudio(audio, audioBtn);
      }
      return;
    }
    if (e.target.closest("[data-close-modal]")) {
      closeModal();
      return;
    }
    if (e.target.matches && e.target.matches("[data-modal-backdrop]")) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const root = document.getElementById("modal-root");
      if (root && root.querySelector("[data-modal-backdrop]")) {
        closeModal();
      }
    }
  });

  KO.UI = {
    icon,
    esc,
    shuffle,
    normalizeText,
    plural,
    formatDuration,
    formatDue,
    downloadFile,
    audioUrl,
    playAudio,
    autoPlay,
    stopAudio,
    speakKorean,
    koreanVoice,
    audioButton,
    toast,
    openModal,
    closeModal,
    confirmDialog
  };
})();
