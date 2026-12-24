(() => {
  "use strict";

  const CARD_W = 1011;
  const CARD_H = 638;
  const MAX_NAME_LEN = 30;
  const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
  const MAX_STICKERS = 5;
  const DEFAULT_EXPIRY_TEXT = "เมื่อออกจากกลุ่ม";
  const DISCLAIMER_TEXT = "บัตรนี้ทำขึ้นมาเพื่อตรวจคนเข้ากลุ่ม";

  const PHOTO_RECT = { x: 58, y: 142, w: 300, h: 374, r: 22 };
  const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
  const ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;

  // 28 polite, funny Thai nicknames (FR-10: >= 20, non-repeating)
  const RANDOM_NICKNAMES = [
    "ราชาไฟเขียว",
    "เจ้าพ่อทางลัด",
    "สายชิลไม่รีบ",
    "ยิ้มสู้ด่านตรวจ",
    "ขวัญใจคุณลุงยาม",
    "เทพแห่งที่จอดรถ",
    "ตำนานกาแฟแก้วที่สาม",
    "นักสืบส้มตำเด็ด",
    "กัปตันรถไม่ติด",
    "พี่ใหญ่ใจสปอร์ต",
    "น้องเล็กเสียงดัง",
    "สายกินประจำแก๊ง",
    "ตัวตึงสายฮา",
    "แชมป์มาสายแบบมีสไตล์",
    "ผู้เชี่ยวชาญชานม",
    "สายแบกมุกแป้ก",
    "เจ้าหญิงไฟเลี้ยว",
    "ราชาแห่งมีม",
    "กูรูหมูกระทะ",
    "คนดีศรีท้ายซอย",
    "สายตื่นเช้านาน ๆ ที",
    "ผู้คุมกฎกลุ่มแชต",
    "หน่วยเก็บกวาดของอร่อย",
    "นักเดินทางสายหลง",
    "พี่ชายใจละมุน",
    "มิตรแท้สายด่วน",
    "ตัวท็อปสายสุภาพ",
    "สายเปย์รอยยิ้ม",
  ];

  const LEVEL_META = {
    newbie: { label: "น้องใหม่", icon: "seed", bg: "#DCFCE7", fg: "#166534", border: "#4ADE80" },
    regular: { label: "ขาประจำ", icon: "star", bg: "#DBEAFE", fg: "#1E40AF", border: "#60A5FA" },
    legend: { label: "ตำนาน", icon: "crown", bg: "#FEF3C7", fg: "#92400E", border: "#F59E0B" },
  };

  const THEME_META = {
    playful: {
      name: "ตลกสดใส",
      headerBg: "#FF7A45",
      headerText: "#FFFFFF",
      headerSub: "#FFF3D9",
      cardBg: "#FFF4D6",
      border: "#FF7A45",
      ink: "#24304A",
      muted: "#64708C",
      divider: "rgba(36, 48, 74, 0.16)",
      photoFrameBg: "#FFE6B8",
      photoBorder: "#FF7A45",
      footerBg: "#24304A",
      footerText: "#FFF4D6",
      chipBg: "rgba(255, 255, 255, 0.22)",
      chipText: "#FFFFFF",
      fieldBg: "rgba(255, 255, 255, 0.65)",
      fieldBorder: "rgba(255, 122, 69, 0.35)",
    },
    vip: {
      name: "หรู VIP",
      headerBg: "#121216",
      headerText: "#F7D987",
      headerSub: "#D6B25E",
      cardBg: "#18181D",
      border: "#D8B45B",
      ink: "#F7D987",
      muted: "#C8B37D",
      divider: "rgba(216, 180, 91, 0.35)",
      photoFrameBg: "#26231C",
      photoBorder: "#E4C168",
      footerBg: "#0D0D10",
      footerText: "#E9C871",
      chipBg: "rgba(228, 193, 104, 0.16)",
      chipText: "#F7D987",
      fieldBg: "rgba(255, 255, 255, 0.04)",
      fieldBorder: "rgba(228, 193, 104, 0.42)",
    },
    gamer: {
      name: "เกมการ์ดตัวละคร",
      headerBg: "#2C1654",
      headerText: "#FFFFFF",
      headerSub: "#67E8F9",
      cardBg: "#190E33",
      border: "#A855F7",
      ink: "#FFFFFF",
      muted: "#C4B5FD",
      divider: "rgba(103, 232, 249, 0.35)",
      photoFrameBg: "#25154A",
      photoBorder: "#22D3EE",
      footerBg: "#110824",
      footerText: "#E9D5FF",
      chipBg: "rgba(34, 211, 238, 0.18)",
      chipText: "#67E8F9",
      fieldBg: "rgba(168, 85, 247, 0.14)",
      fieldBorder: "rgba(103, 232, 249, 0.45)",
    },
  };

  // 12 vector stickers drawn cleanly on Canvas (no missing emoji fonts!)
  const STICKER_DEFS = [
    {
      id: "sunglasses",
      label: "แว่นดำ",
      baseSize: 132,
      svg: `<svg viewBox="0 0 64 64"><rect x="6" y="23" width="22" height="16" rx="6" fill="#1e293b"/><rect x="36" y="23" width="22" height="16" rx="6" fill="#1e293b"/><path d="M28 28h8" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><path d="M11 27l6 8M41 27l6 8" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    },
    {
      id: "crown",
      label: "มงกุฎ",
      baseSize: 108,
      svg: `<svg viewBox="0 0 64 64"><path d="M10 46L6 20l15 11L32 12l11 19 15-11-4 26H10z" fill="#fbbf24" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/><rect x="10" y="45" width="44" height="7" rx="3" fill="#f59e0b" stroke="#b45309" stroke-width="2.5"/><circle cx="32" cy="36" r="3" fill="#ef4444"/></svg>`,
    },
    {
      id: "heart",
      label: "หัวใจ",
      baseSize: 82,
      svg: `<svg viewBox="0 0 64 64"><path d="M32 54C32 54 9 39 9 22c0-7.5 6-13 12.5-13 4.5 0 8.5 2.5 10.5 6 2-3.5 6-6 10.5-6C49 9 55 14.5 55 22c0 17-23 32-23 32z" fill="#fb7185" stroke="#be123c" stroke-width="3" stroke-linejoin="round"/><path d="M17 20a5 5 0 0 1 5-4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
    },
    {
      id: "star",
      label: "ดาว",
      baseSize: 84,
      svg: `<svg viewBox="0 0 64 64"><polygon points="32,7 39,24 57,25 43,37 47,55 32,45 17,55 21,37 7,25 25,24" fill="#fde047" stroke="#ca8a04" stroke-width="3" stroke-linejoin="round"/></svg>`,
    },
    {
      id: "bolt",
      label: "สายฟ้า",
      baseSize: 84,
      svg: `<svg viewBox="0 0 64 64"><polygon points="36,6 13,35 30,35 26,58 51,27 34,27" fill="#38bdf8" stroke="#0369a1" stroke-width="3" stroke-linejoin="round"/></svg>`,
    },
    {
      id: "catEars",
      label: "หูแมว",
      baseSize: 138,
      svg: `<svg viewBox="0 0 64 64"><polygon points="6,44 12,12 29,34" fill="#334155" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/><polygon points="12,38 14,22 23,34" fill="#fda4af"/><polygon points="58,44 52,12 35,34" fill="#334155" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/><polygon points="52,38 50,22 41,34" fill="#fda4af"/></svg>`,
    },
    {
      id: "partyHat",
      label: "หมวกปาร์ตี้",
      baseSize: 100,
      svg: `<svg viewBox="0 0 64 64"><polygon points="32,10 12,52 52,52" fill="#a855f7" stroke="#581c87" stroke-width="3" stroke-linejoin="round"/><path d="M21 34l22-5M17 44l30-6" stroke="#fde047" stroke-width="4"/><circle cx="32" cy="10" r="5" fill="#fb7185" stroke="#be123c" stroke-width="2"/></svg>`,
    },
    {
      id: "fire",
      label: "ไฟลุก",
      baseSize: 88,
      svg: `<svg viewBox="0 0 64 64"><path d="M33 6c3 12-8 16-8 26 0 4 2 7 5 8-3-6 1-11 6-15 1 7 12 10 12 21 0 9-7 14-16 14S16 54 16 44c0-14 14-19 17-38z" fill="#f97316" stroke="#9a3412" stroke-width="2.5"/><path d="M32 34c-5 5-6 9-6 12 0 5 3 8 7 8s7-3 7-8c0-5-5-8-8-12z" fill="#fde047"/></svg>`,
    },
    {
      id: "mustache",
      label: "หนวดเท่",
      baseSize: 120,
      svg: `<svg viewBox="0 0 64 64"><path d="M32 33c-5-8-16-9-20-1-3 6-7 6-7 2 0 11 10 15 19 11 4-2 6-4 8-7 2 3 4 5 8 7 9 4 19 0 19-11 0 4-4 4-7-2-4-8-15-7-20 1z" fill="#27272a"/></svg>`,
    },
    {
      id: "glasses",
      label: "แว่นเนิร์ด",
      baseSize: 132,
      svg: `<svg viewBox="0 0 64 64"><circle cx="19" cy="32" r="11" fill="rgba(255,255,255,0.45)" stroke="#dc2626" stroke-width="4"/><circle cx="45" cy="32" r="11" fill="rgba(255,255,255,0.45)" stroke="#dc2626" stroke-width="4"/><path d="M30 32h4" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/></svg>`,
    },
    {
      id: "sparkle",
      label: "วิ้งวับ",
      baseSize: 80,
      svg: `<svg viewBox="0 0 64 64"><path d="M32 8l5 19 19 5-19 5-5 19-5-19-19-5 19-5z" fill="#67e8f9" stroke="#0e7490" stroke-width="2.5" stroke-linejoin="round"/><circle cx="49" cy="15" r="4" fill="#fde047"/></svg>`,
    },
    {
      id: "flower",
      label: "ดอกไม้",
      baseSize: 86,
      svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="18" r="9" fill="#f472b6"/><circle cx="46" cy="28" r="9" fill="#f472b6"/><circle cx="40" cy="44" r="9" fill="#f472b6"/><circle cx="24" cy="44" r="9" fill="#f472b6"/><circle cx="18" cy="28" r="9" fill="#f472b6"/><circle cx="32" cy="32" r="8" fill="#fde047" stroke="#ca8a04" stroke-width="2"/></svg>`,
    },
  ];

  // App State (in-memory only — nothing saved or uploaded)
  const state = {
    name: "",
    nickname: "",
    expiry: DEFAULT_EXPIRY_TEXT,
    theme: "playful",
    level: "newbie",
    photo: null, // HTMLImageElement
    photoName: "",
    photoScale: 1,
    photoOffsetX: 0,
    photoOffsetY: 0,
    stickers: [], // [{ uid, type, x, y, scale, rotation }]
    selectedStickerUid: null,
    lastRandomIndex: -1,
    nextStickerUid: 1,
    fontsReady: false,
    canShareFiles: false,
  };

  // DOM References
  const canvas = document.getElementById("cardCanvas");
  const ctx = canvas.getContext("2d");

  const nameInput = document.getElementById("nameInput");
  const nicknameInput = document.getElementById("nicknameInput");
  const nameCount = document.getElementById("nameCount");
  const nicknameCount = document.getElementById("nicknameCount");
  const nameError = document.getElementById("nameError");
  const nicknameError = document.getElementById("nicknameError");
  const randomNicknameBtn = document.getElementById("randomNicknameBtn");

  const photoInput = document.getElementById("photoInput");
  const uploadDropzone = document.getElementById("uploadDropzone");
  const uploadLabel = document.getElementById("uploadLabel");
  const photoError = document.getElementById("photoError");
  const photoTools = document.getElementById("photoTools");
  const zoomSlider = document.getElementById("zoomSlider");
  const zoomValue = document.getElementById("zoomValue");
  const resetPhotoBtn = document.getElementById("resetPhotoBtn");
  const changePhotoBtn = document.getElementById("changePhotoBtn");

  const expiryButtons = Array.from(document.querySelectorAll(".expiry-option"));
  const themeButtons = Array.from(document.querySelectorAll(".theme-option"));
  const levelButtons = Array.from(document.querySelectorAll(".level-option"));

  const stickerPalette = document.getElementById("stickerPalette");
  const stickerCounter = document.getElementById("stickerCounter");
  const stickerNotice = document.getElementById("stickerNotice");
  const selectedStickerBar = document.getElementById("selectedStickerBar");
  const selectedStickerName = document.getElementById("selectedStickerName");
  const stickerScaleSlider = document.getElementById("stickerScaleSlider");
  const stickerScaleVal = document.getElementById("stickerScaleVal");
  const stickerRotateSlider = document.getElementById("stickerRotateSlider");
  const stickerRotateVal = document.getElementById("stickerRotateVal");
  const deleteStickerBtn = document.getElementById("deleteStickerBtn");

  const missingHint = document.getElementById("missingHint");
  const downloadBtn = document.getElementById("downloadBtn");
  const shareBtn = document.getElementById("shareBtn");
  const resetAllBtn = document.getElementById("resetAllBtn");
  const canvasHint = document.getElementById("canvasHint");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  // Helpers
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 2400);
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function countChars(str) {
    // Use Array.from for predictable maxlength sync with JS/UTF-16 input length capped at 30
    return str.length;
  }

  function getMissingItems() {
    const missing = [];
    if (!state.name.trim()) missing.push("ชื่อ");
    if (!state.nickname.trim()) missing.push("ฉายา");
    if (!state.photo) missing.push("รูปโปรไฟล์");
    return missing;
  }

  function isCardComplete() {
    return getMissingItems().length === 0;
  }

  function getStickerDef(type) {
    return STICKER_DEFS.find((s) => s.id === type);
  }

  function getSelectedSticker() {
    if (!state.selectedStickerUid) return null;
    return state.stickers.find((s) => s.uid === state.selectedStickerUid) || null;
  }

  function clampStickerInsideFrame(sticker) {
    const def = getStickerDef(sticker.type);
    const half = Math.max(18, (def ? def.baseSize : 80) * sticker.scale * 0.28);
    sticker.x = clamp(sticker.x, PHOTO_RECT.x + half * 0.35, PHOTO_RECT.x + PHOTO_RECT.w - half * 0.35);
    sticker.y = clamp(sticker.y, PHOTO_RECT.y + half * 0.35, PHOTO_RECT.y + PHOTO_RECT.h - half * 0.35);
  }

  function computePhotoDrawBounds() {
    if (!state.photo) return null;
    const iw = state.photo.naturalWidth || state.photo.width;
    const ih = state.photo.naturalHeight || state.photo.height;
    const baseScale = Math.max(PHOTO_RECT.w / iw, PHOTO_RECT.h / ih);
    const scale = baseScale * state.photoScale;
    const dw = iw * scale;
    const dh = ih * scale;
    const maxOffsetX = Math.max(0, (dw - PHOTO_RECT.w) / 2);
    const maxOffsetY = Math.max(0, (dh - PHOTO_RECT.h) / 2);

    state.photoOffsetX = clamp(state.photoOffsetX, -maxOffsetX, maxOffsetX);
    state.photoOffsetY = clamp(state.photoOffsetY, -maxOffsetY, maxOffsetY);

    const cx = PHOTO_RECT.x + PHOTO_RECT.w / 2 + state.photoOffsetX;
    const cy = PHOTO_RECT.y + PHOTO_RECT.h / 2 + state.photoOffsetY;
    return { x: cx - dw / 2, y: cy - dh / 2, w: dw, h: dh };
  }

  // Canvas Rounded Rect Helper
  function roundRectPath(c, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + radius, y);
    c.arcTo(x + w, y, x + w, y + h, radius);
    c.arcTo(x + w, y + h, x, y + h, radius);
    c.arcTo(x, y + h, x, y, radius);
    c.arcTo(x, y, x + w, y, radius);
    c.closePath();
  }

  // Draw Vector Stickers on Canvas
  function drawStickerGraphic(c, type, size) {
    const s = size / 64;
    c.save();
    c.scale(s, s);
    c.translate(-32, -32);

    switch (type) {
      case "sunglasses": {
        roundRectPath(c, 5, 22, 23, 17, 6);
        c.fillStyle = "#18181b";
        c.fill();
        c.lineWidth = 2.2;
        c.strokeStyle = "#3f3f46";
        c.stroke();

        roundRectPath(c, 36, 22, 23, 17, 6);
        c.fillStyle = "#18181b";
        c.fill();
        c.stroke();

        c.beginPath();
        c.moveTo(28, 27);
        c.quadraticCurveTo(32, 24, 36, 27);
        c.lineWidth = 4;
        c.lineCap = "round";
        c.strokeStyle = "#18181b";
        c.stroke();

        // Glare
        c.beginPath();
        c.moveTo(10, 26);
        c.lineTo(17, 35);
        c.moveTo(41, 26);
        c.lineTo(48, 35);
        c.lineWidth = 2.6;
        c.strokeStyle = "rgba(255,255,255,0.48)";
        c.stroke();
        break;
      }

      case "crown": {
        c.beginPath();
        c.moveTo(10, 45);
        c.lineTo(6, 19);
        c.lineTo(21, 31);
        c.lineTo(32, 11);
        c.lineTo(43, 31);
        c.lineTo(58, 19);
        c.lineTo(54, 45);
        c.closePath();
        c.fillStyle = "#fbbf24";
        c.fill();
        c.lineWidth = 3;
        c.lineJoin = "round";
        c.strokeStyle = "#b45309";
        c.stroke();

        roundRectPath(c, 10, 44, 44, 8, 3);
        c.fillStyle = "#f59e0b";
        c.fill();
        c.stroke();

        c.beginPath();
        c.arc(32, 35, 3.6, 0, Math.PI * 2);
        c.fillStyle = "#ef4444";
        c.fill();
        c.beginPath();
        c.arc(20, 38, 2.5, 0, Math.PI * 2);
        c.arc(44, 38, 2.5, 0, Math.PI * 2);
        c.fillStyle = "#38bdf8";
        c.fill();
        break;
      }

      case "heart": {
        c.beginPath();
        c.moveTo(32, 54);
        c.bezierCurveTo(32, 54, 8, 39, 8, 22);
        c.bezierCurveTo(8, 13, 15, 8, 21.5, 8);
        c.bezierCurveTo(26.5, 8, 30, 11, 32, 15);
        c.bezierCurveTo(34, 11, 37.5, 8, 42.5, 8);
        c.bezierCurveTo(49, 8, 56, 13, 56, 22);
        c.bezierCurveTo(56, 39, 32, 54, 32, 54);
        c.closePath();
        c.fillStyle = "#fb7185";
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = "#be123c";
        c.stroke();

        c.beginPath();
        c.arc(19, 19, 4.5, Math.PI, Math.PI * 1.5);
        c.lineWidth = 3;
        c.lineCap = "round";
        c.strokeStyle = "rgba(255,255,255,0.85)";
        c.stroke();
        break;
      }

      case "star": {
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 25 : 11;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const px = 32 + Math.cos(a) * r;
          const py = 32 + Math.sin(a) * r;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.fillStyle = "#fde047";
        c.fill();
        c.lineWidth = 3;
        c.lineJoin = "round";
        c.strokeStyle = "#ca8a04";
        c.stroke();
        break;
      }

      case "bolt": {
        c.beginPath();
        c.moveTo(36, 6);
        c.lineTo(13, 35);
        c.lineTo(30, 35);
        c.lineTo(26, 58);
        c.lineTo(51, 27);
        c.lineTo(34, 27);
        c.closePath();
        c.fillStyle = "#38bdf8";
        c.fill();
        c.lineWidth = 3;
        c.lineJoin = "round";
        c.strokeStyle = "#0369a1";
        c.stroke();
        break;
      }

      case "catEars": {
        // Left ear
        c.beginPath();
        c.moveTo(6, 44);
        c.lineTo(12, 11);
        c.lineTo(29, 34);
        c.closePath();
        c.fillStyle = "#334155";
        c.fill();
        c.lineWidth = 3;
        c.lineJoin = "round";
        c.strokeStyle = "#0f172a";
        c.stroke();

        c.beginPath();
        c.moveTo(12, 39);
        c.lineTo(14, 21);
        c.lineTo(23, 34);
        c.closePath();
        c.fillStyle = "#fda4af";
        c.fill();

        // Right ear
        c.beginPath();
        c.moveTo(58, 44);
        c.lineTo(52, 11);
        c.lineTo(35, 34);
        c.closePath();
        c.fillStyle = "#334155";
        c.fill();
        c.stroke();

        c.beginPath();
        c.moveTo(52, 39);
        c.lineTo(50, 21);
        c.lineTo(41, 34);
        c.closePath();
        c.fillStyle = "#fda4af";
        c.fill();
        break;
      }

      case "partyHat": {
        c.beginPath();
        c.moveTo(32, 11);
        c.lineTo(12, 52);
        c.lineTo(52, 52);
        c.closePath();
        c.fillStyle = "#a855f7";
        c.fill();
        c.lineWidth = 3;
        c.lineJoin = "round";
        c.strokeStyle = "#581c87";
        c.stroke();

        c.save();
        c.clip();
        c.strokeStyle = "#fde047";
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(14, 36);
        c.lineTo(50, 28);
        c.moveTo(12, 46);
        c.lineTo(54, 38);
        c.stroke();
        c.restore();

        c.beginPath();
        c.arc(32, 10, 5.5, 0, Math.PI * 2);
        c.fillStyle = "#fb7185";
        c.fill();
        c.lineWidth = 2.2;
        c.strokeStyle = "#be123c";
        c.stroke();
        break;
      }

      case "fire": {
        c.beginPath();
        c.moveTo(33, 6);
        c.bezierCurveTo(36, 18, 25, 22, 25, 32);
        c.bezierCurveTo(25, 36, 27, 39, 30, 40);
        c.bezierCurveTo(27, 34, 31, 29, 36, 25);
        c.bezierCurveTo(37, 32, 48, 35, 48, 46);
        c.bezierCurveTo(48, 55, 41, 60, 32, 60);
        c.bezierCurveTo(23, 60, 16, 54, 16, 44);
        c.bezierCurveTo(16, 30, 30, 25, 33, 6);
        c.closePath();
        c.fillStyle = "#f97316";
        c.fill();
        c.lineWidth = 2.6;
        c.strokeStyle = "#9a3412";
        c.stroke();

        c.beginPath();
        c.moveTo(32, 34);
        c.bezierCurveTo(27, 39, 26, 43, 26, 46);
        c.bezierCurveTo(26, 51, 29, 54, 33, 54);
        c.bezierCurveTo(37, 54, 40, 51, 40, 46);
        c.bezierCurveTo(40, 41, 35, 38, 32, 34);
        c.closePath();
        c.fillStyle = "#fde047";
        c.fill();
        break;
      }

      case "mustache": {
        c.beginPath();
        c.moveTo(32, 33);
        c.bezierCurveTo(27, 25, 16, 24, 12, 32);
        c.bezierCurveTo(9, 38, 5, 38, 5, 34);
        c.bezierCurveTo(5, 45, 15, 49, 24, 45);
        c.bezierCurveTo(28, 43, 30, 41, 32, 38);
        c.bezierCurveTo(34, 41, 36, 43, 40, 45);
        c.bezierCurveTo(49, 49, 59, 45, 59, 34);
        c.bezierCurveTo(59, 38, 55, 38, 52, 32);
        c.bezierCurveTo(48, 24, 37, 25, 32, 33);
        c.closePath();
        c.fillStyle = "#27272a";
        c.fill();
        break;
      }

      case "glasses": {
        c.beginPath();
        c.arc(19, 32, 11, 0, Math.PI * 2);
        c.fillStyle = "rgba(255,255,255,0.45)";
        c.fill();
        c.lineWidth = 4;
        c.strokeStyle = "#dc2626";
        c.stroke();

        c.beginPath();
        c.arc(45, 32, 11, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.beginPath();
        c.moveTo(30, 32);
        c.lineTo(34, 32);
        c.lineCap = "round";
        c.stroke();
        break;
      }

      case "sparkle": {
        c.beginPath();
        c.moveTo(32, 8);
        c.lineTo(37, 27);
        c.lineTo(56, 32);
        c.lineTo(37, 37);
        c.lineTo(32, 56);
        c.lineTo(27, 37);
        c.lineTo(8, 32);
        c.lineTo(27, 27);
        c.closePath();
        c.fillStyle = "#67e8f9";
        c.fill();
        c.lineWidth = 2.6;
        c.lineJoin = "round";
        c.strokeStyle = "#0e7490";
        c.stroke();

        c.beginPath();
        c.arc(49, 15, 4.2, 0, Math.PI * 2);
        c.fillStyle = "#fde047";
        c.fill();
        break;
      }

      case "flower": {
        const petals = [
          [32, 18],
          [46, 28],
          [40, 44],
          [24, 44],
          [18, 28],
        ];
        c.fillStyle = "#f472b6";
        petals.forEach(([px, py]) => {
          c.beginPath();
          c.arc(px, py, 9.2, 0, Math.PI * 2);
          c.fill();
        });
        c.beginPath();
        c.arc(32, 32, 8.2, 0, Math.PI * 2);
        c.fillStyle = "#fde047";
        c.fill();
        c.lineWidth = 2.4;
        c.strokeStyle = "#ca8a04";
        c.stroke();
        break;
      }
    }

    c.restore();
  }

  // Draw small badge icon inside tier pill
  function drawLevelIcon(c, icon, cx, cy, size, color) {
    c.save();
    c.translate(cx, cy);
    const r = size / 2;
    if (icon === "star") {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fillStyle = color;
      c.fill();
    } else if (icon === "crown") {
      c.beginPath();
      c.moveTo(-r, r * 0.65);
      c.lineTo(-r * 1.05, -r * 0.45);
      c.lineTo(-r * 0.35, r * 0.1);
      c.lineTo(0, -r * 0.7);
      c.lineTo(r * 0.35, r * 0.1);
      c.lineTo(r * 1.05, -r * 0.45);
      c.lineTo(r, r * 0.65);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    } else {
      // sprout / leaf
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(-r * 0.35, -r * 0.15, r * 0.42, r * 0.25, -0.6, 0, Math.PI * 2);
      c.ellipse(r * 0.35, -r * 0.15, r * 0.42, r * 0.25, 0.6, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(0, -r * 0.1);
      c.lineTo(0, r * 0.7);
      c.lineWidth = 2.6;
      c.lineCap = "round";
      c.strokeStyle = color;
      c.stroke();
    }
    c.restore();
  }

  // Fit Thai text cleanly inside maxWidth without clipping upper/lower vowels
  function drawFittedText(c, text, x, y, maxWidth, startSize, minSize, weight, color, fontFamily = '"Kanit", "Sarabun", sans-serif') {
    let size = startSize;
    c.textBaseline = "middle";
    c.textAlign = "left";
    while (size >= minSize) {
      c.font = `${weight} ${size}px ${fontFamily}`;
      if (c.measureText(text).width <= maxWidth) break;
      size -= 2;
    }
    c.fillStyle = color;
    c.fillText(text, x, y, maxWidth);
  }

  // Main Canvas Render (forExport = true hides selection outlines)
  function renderCard(forExport = false) {
    const theme = THEME_META[state.theme];
    const level = LEVEL_META[state.level];

    ctx.clearRect(0, 0, CARD_W, CARD_H);

    // 1. Card Background (rounded container)
    ctx.save();
    roundRectPath(ctx, 0, 0, CARD_W, CARD_H, 30);
    ctx.clip();

    if (state.theme === "vip") {
      const grad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
      grad.addColorStop(0, "#101014");
      grad.addColorStop(0.45, "#1E1A14");
      grad.addColorStop(1, "#0E0E12");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CARD_W, CARD_H);

      // Subtle luxury diagonal sheen
      ctx.fillStyle = "rgba(230, 194, 110, 0.06)";
      ctx.beginPath();
      ctx.moveTo(460, 0);
      ctx.lineTo(680, 0);
      ctx.lineTo(390, CARD_H);
      ctx.lineTo(170, CARD_H);
      ctx.closePath();
      ctx.fill();
    } else if (state.theme === "gamer") {
      const grad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
      grad.addColorStop(0, "#160B2E");
      grad.addColorStop(0.55, "#281353");
      grad.addColorStop(1, "#120A2A");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CARD_W, CARD_H);

      // Soft neon grid
      ctx.strokeStyle = "rgba(168, 85, 247, 0.14)";
      ctx.lineWidth = 1;
      for (let gx = 40; gx < CARD_W; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 108);
        ctx.lineTo(gx, 558);
        ctx.stroke();
      }
      for (let gy = 130; gy < 558; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CARD_W, gy);
        ctx.stroke();
      }

      // Corner glow orbs
      const orb1 = ctx.createRadialGradient(890, 150, 10, 890, 150, 220);
      orb1.addColorStop(0, "rgba(34, 211, 238, 0.25)");
      orb1.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = orb1;
      ctx.fillRect(600, 0, 411, 420);
    } else {
      // Playful default
      ctx.fillStyle = theme.cardBg;
      ctx.fillRect(0, 0, CARD_W, CARD_H);

      // Subtle playful confetti dots
      const dots = [
        [930, 150, 16, "rgba(255, 122, 69, 0.18)"],
        [960, 200, 8, "rgba(36, 48, 74, 0.10)"],
        [890, 505, 18, "rgba(255, 196, 77, 0.34)"],
        [430, 515, 10, "rgba(255, 122, 69, 0.20)"],
        [38, 360, 10, "rgba(255, 122, 69, 0.16)"],
      ];
      dots.forEach(([dx, dy, dr, dc]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fillStyle = dc;
        ctx.fill();
      });
    }

    // 2. Header Band (identical text & layout position for all 3 themes)
    ctx.fillStyle = theme.headerBg;
    ctx.fillRect(0, 0, CARD_W, 110);

    if (state.theme === "vip") {
      ctx.fillStyle = "#D8B45B";
      ctx.fillRect(0, 107, CARD_W, 3);
    } else if (state.theme === "gamer") {
      const hg = ctx.createLinearGradient(0, 106, CARD_W, 106);
      hg.addColorStop(0, "#22D3EE");
      hg.addColorStop(0.5, "#A855F7");
      hg.addColorStop(1, "#EC4899");
      ctx.fillStyle = hg;
      ctx.fillRect(0, 105, CARD_W, 5);
    }

    // Header text: “บัตรสมาชิกกลุ่ม / ขวัญใจด่านตรวจ”
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = '600 22px "Kanit", "Sarabun", sans-serif';
    ctx.fillStyle = theme.headerSub;
    ctx.fillText("บัตรสมาชิกกลุ่ม", 58, 37);

    ctx.font = '800 40px "Kanit", "Sarabun", sans-serif';
    ctx.fillStyle = theme.headerText;
    ctx.fillText("ขวัญใจด่านตรวจ", 58, 76);

    // Fun non-official pill on top right (no emblems/agency logos/ID numbers)
    roundRectPath(ctx, 796, 33, 157, 44, 22);
    ctx.fillStyle = theme.chipBg;
    ctx.fill();
    ctx.textAlign = "center";
    ctx.font = '700 20px "Kanit", "Sarabun", sans-serif';
    ctx.fillStyle = theme.chipText;
    ctx.fillText("★ FUN CARD", 874.5, 55.5);

    // 3. Left Photo Frame
    ctx.save();
    if (state.theme === "gamer") {
      ctx.shadowColor = "rgba(34, 211, 238, 0.55)";
      ctx.shadowBlur = 18;
    }
    roundRectPath(ctx, PHOTO_RECT.x, PHOTO_RECT.y, PHOTO_RECT.w, PHOTO_RECT.h, PHOTO_RECT.r);
    ctx.fillStyle = theme.photoFrameBg;
    ctx.fill();
    ctx.restore();

    // Clip to photo frame for photo + stickers (FR-12: stickers stay inside frame)
    ctx.save();
    roundRectPath(ctx, PHOTO_RECT.x, PHOTO_RECT.y, PHOTO_RECT.w, PHOTO_RECT.h, PHOTO_RECT.r);
    ctx.clip();

    if (state.photo) {
      const bounds = computePhotoDrawBounds();
      ctx.drawImage(state.photo, bounds.x, bounds.y, bounds.w, bounds.h);
    } else {
      // Friendly placeholder silhouette
      ctx.fillStyle = theme.photoFrameBg;
      ctx.fillRect(PHOTO_RECT.x, PHOTO_RECT.y, PHOTO_RECT.w, PHOTO_RECT.h);

      const cx = PHOTO_RECT.x + PHOTO_RECT.w / 2;
      const cy = PHOTO_RECT.y + PHOTO_RECT.h / 2;
      ctx.fillStyle = theme.muted;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(cx, cy - 38, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + 92, 92, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '600 22px "Kanit", "Sarabun", sans-serif';
      ctx.fillStyle = theme.muted;
      ctx.fillText("อัปโหลดรูปของคุณ", cx, PHOTO_RECT.y + PHOTO_RECT.h - 40);
    }

    // Draw Stickers clipped inside photo frame
    state.stickers.forEach((st) => {
      const def = getStickerDef(st.type);
      const size = (def ? def.baseSize : 84) * st.scale;
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.rotate((st.rotation * Math.PI) / 180);
      drawStickerGraphic(ctx, st.type, size);

      // Selection ring only for interactive preview (NOT exported PNG)
      if (!forExport && st.uid === state.selectedStickerUid) {
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 4;
        ctx.setLineDash([7, 5]);
        ctx.strokeRect(-size * 0.52, -size * 0.52, size * 1.04, size * 1.04);
        ctx.strokeStyle = "#FF7A45";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-size * 0.52, -size * 0.52, size * 1.04, size * 1.04);
        ctx.setLineDash([]);
      }
      ctx.restore();
    });

    ctx.restore(); // end photo clip

    // Photo frame border
    ctx.save();
    roundRectPath(ctx, PHOTO_RECT.x, PHOTO_RECT.y, PHOTO_RECT.w, PHOTO_RECT.h, PHOTO_RECT.r);
    ctx.lineWidth = state.theme === "vip" ? 5 : 4;
    ctx.strokeStyle = theme.photoBorder;
    ctx.stroke();
    ctx.restore();

    // 4. Right Info Area (identical field positions across all themes)
    const infoX = 398;
    const infoW = 555;

    // Tier Badge (FR-11)
    ctx.save();
    const badgeW = 196;
    const badgeH = 48;
    const badgeX = infoX;
    const badgeY = 144;
    roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 24);
    ctx.fillStyle = state.theme === "vip" ? "rgba(228, 193, 104, 0.18)" : level.bg;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = state.theme === "vip" ? "#E4C168" : level.border;
    ctx.stroke();

    const badgeTextColor = state.theme === "vip" ? "#F7D987" : level.fg;
    drawLevelIcon(ctx, level.icon, badgeX + 30, badgeY + 24, 24, badgeTextColor);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = '700 22px "Kanit", "Sarabun", sans-serif';
    ctx.fillStyle = badgeTextColor;
    ctx.fillText(`ระดับ: ${level.label}`, badgeX + 50, badgeY + 25);
    ctx.restore();

    // Helper for info field card
    const drawInfoField = (y, h, label, value, placeholder, valueSize, valueColor) => {
      roundRectPath(ctx, infoX, y, infoW, h, 16);
      ctx.fillStyle = theme.fieldBg;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = theme.fieldBorder;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = '600 18px "Sarabun", "Kanit", sans-serif';
      ctx.fillStyle = theme.muted;
      ctx.fillText(label, infoX + 22, y + 26);

      const display = value.trim() || placeholder;
      const color = value.trim() ? valueColor : theme.muted;
      drawFittedText(ctx, display, infoX + 22, y + h - 34, infoW - 44, valueSize, 20, 700, color);
    };

    drawInfoField(212, 92, "ชื่อสมาชิก", state.name, "กรอกชื่อของคุณ", 38, theme.ink);
    drawInfoField(320, 92, "ฉายาประจำตัว", state.nickname, "กรอกหรือสุ่มฉายา", 34, theme.ink);
    drawInfoField(428, 88, "วันหมดอายุ", state.expiry, DEFAULT_EXPIRY_TEXT, 29, theme.ink);

    // Subtle decorative divider above footer
    // 5. Bottom Disclaimer Band (FR / Section 4: uneditable & identical on all themes)
    ctx.fillStyle = theme.footerBg;
    ctx.fillRect(0, 558, CARD_W, 80);

    if (state.theme === "vip") {
      ctx.fillStyle = "#D8B45B";
      ctx.fillRect(0, 558, CARD_W, 3);
    } else if (state.theme === "gamer") {
      const fg = ctx.createLinearGradient(0, 558, CARD_W, 558);
      fg.addColorStop(0, "#EC4899");
      fg.addColorStop(0.5, "#A855F7");
      fg.addColorStop(1, "#22D3EE");
      ctx.fillStyle = fg;
      ctx.fillRect(0, 558, CARD_W, 4);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '600 22px "Sarabun", "Kanit", sans-serif';
    ctx.fillStyle = theme.footerText;
    ctx.fillText(DISCLAIMER_TEXT, CARD_W / 2, 598, CARD_W - 64);

    // Outer card border
    ctx.restore(); // end outer clip
    ctx.save();
    roundRectPath(ctx, 4, 4, CARD_W - 8, CARD_H - 8, 28);
    if (state.theme === "gamer") {
      const og = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
      og.addColorStop(0, "#22D3EE");
      og.addColorStop(0.5, "#A855F7");
      og.addColorStop(1, "#EC4899");
      ctx.strokeStyle = og;
      ctx.lineWidth = 8;
    } else {
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 8;
    }
    ctx.stroke();
    ctx.restore();
  }

  // Update UI states (counters, buttons, hints, selected sticker editor)
  function syncUI() {
    nameCount.textContent = `${countChars(state.name)}/${MAX_NAME_LEN}`;
    nicknameCount.textContent = `${countChars(state.nickname)}/${MAX_NAME_LEN}`;

    // Expiry buttons
    expiryButtons.forEach((btn) => {
      const active = btn.dataset.expiry === state.expiry;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    // Theme buttons
    expiryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.expiry = btn.dataset.expiry || DEFAULT_EXPIRY_TEXT;
      syncUI();
    });
  });

  themeButtons.forEach((btn) => {
      const active = btn.dataset.theme === state.theme;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    // Level buttons
    levelButtons.forEach((btn) => {
      const active = btn.dataset.level === state.level;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    // Photo tools
    const hasPhoto = Boolean(state.photo);
    photoTools.classList.toggle("hidden", !hasPhoto);
    zoomSlider.value = String(Math.round(state.photoScale * 100));
    zoomValue.textContent = `${Math.round(state.photoScale * 100)}%`;
    uploadLabel.textContent = hasPhoto
      ? `รูปที่เลือก: ${state.photoName || "อัปโหลดเรียบร้อย"}`
      : "กดเพื่อเลือกรูป หรือลากรูปมาวางที่นี่";

    // Sticker counter & buttons
    stickerCounter.textContent = `${state.stickers.length}/${MAX_STICKERS}`;
    const stickerFull = state.stickers.length >= MAX_STICKERS;
    stickerPalette.querySelectorAll(".sticker-btn").forEach((btn) => {
      btn.disabled = stickerFull;
    });
    if (stickerFull) {
      stickerNotice.textContent = `ใส่สติกเกอร์ครบ ${MAX_STICKERS} ชิ้นแล้ว หากต้องการเปลี่ยน ให้ลบชิ้นเดิมก่อนนะ`;
      stickerNotice.classList.remove("hidden");
    } else {
      stickerNotice.classList.add("hidden");
    }

    // Selected sticker bar
    const sel = getSelectedSticker();
    if (sel) {
      const def = getStickerDef(sel.type);
      selectedStickerBar.classList.remove("hidden");
      selectedStickerName.textContent = `กำลังปรับ: ${def ? def.label : "สติกเกอร์"}`;
      const scalePct = Math.round(sel.scale * 100);
      stickerScaleSlider.value = String(scalePct);
      stickerScaleVal.textContent = `${scalePct}%`;
      const rot = Math.round(sel.rotation);
      stickerRotateSlider.value = String(rot);
      stickerRotateVal.textContent = `${rot}°`;
    } else {
      selectedStickerBar.classList.add("hidden");
    }

    // Missing hint & action buttons
    const missing = getMissingItems();
    const ready = missing.length === 0;
    downloadBtn.disabled = !ready;
    shareBtn.disabled = !ready;

    if (ready) {
      missingHint.textContent = "✅ ข้อมูลครบแล้ว พร้อมดาวน์โหลดบัตรขนาด 1011×638 px ได้เลย!";
      missingHint.classList.add("ready");
    } else {
      missingHint.textContent = `กรุณากรอกข้อมูลให้ครบก่อนดาวน์โหลด: ${missing.join(", ")}`;
      missingHint.classList.remove("ready");
    }

    // Dynamic canvas hint
    if (sel) {
      canvasHint.textContent = "💡 ลากสติกเกอร์เพื่อย้ายตำแหน่ง (อยู่ในกรอบรูป) • ปรับขนาดหรือหมุนได้ที่แถบด้านล่าง";
    } else if (hasPhoto) {
      canvasHint.textContent = "💡 ลากรูปในกรอบเพื่อขยับ • เลื่อนลูกกลิ้งหรือบีบนิ้วเพื่อซูม • แตะสติกเกอร์เพื่อปรับแต่ง";
    } else {
      canvasHint.textContent = "💡 อัปโหลดรูปแล้วลากในกรอบเพื่อปรับตำแหน่ง • เลือกสติกเกอร์ได้สูงสุด 5 ชิ้น";
    }

    renderCard(false);
  }

  // Validation Helpers
  function validateTextField(inputEl, errorEl, label) {
    const val = inputEl.value;
    if (!val.trim()) {
      errorEl.textContent = `กรุณากรอก${label}`;
      errorEl.classList.remove("hidden");
    } else {
      errorEl.classList.add("hidden");
    }
  }

  function handlePhotoFile(file) {
    photoError.classList.add("hidden");
    if (!file) return;

    const validType = ALLOWED_TYPES.has(file.type) || (!file.type && ALLOWED_EXT.test(file.name));
    if (!validType) {
      photoError.textContent = "ไฟล์ไม่รองรับ กรุณาเลือกไฟล์รูป JPG, PNG หรือ WebP เท่านั้น";
      photoError.classList.remove("hidden");
      photoInput.value = "";
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      photoError.textContent = `ไฟล์ใหญ่เกินไป (${sizeMB} MB) กรุณาใช้รูปขนาดไม่เกิน 5 MB`;
      photoError.classList.remove("hidden");
      photoInput.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.photo = img;
        state.photoName = file.name;
        state.photoScale = 1;
        state.photoOffsetX = 0;
        state.photoOffsetY = 0;
        photoError.classList.add("hidden");
        syncUI();
        showToast("อัปโหลดรูปเรียบร้อย ลากปรับตำแหน่งได้เลย");
      };
      img.onerror = () => {
        photoError.textContent = "ไม่สามารถอ่านไฟล์รูปนี้ได้ กรุณาลองเลือกไฟล์รูปอื่น";
        photoError.classList.remove("hidden");
      };
      img.src = reader.result;
    };
    reader.onerror = () => {
      photoError.textContent = "เกิดข้อผิดพลาดขณะเปิดไฟล์รูป กรุณาลองใหม่อีกครั้ง";
      photoError.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  }

  // Random Nickname (FR-10: non-repeating from previous)
  function pickRandomNickname() {
    let idx = Math.floor(Math.random() * RANDOM_NICKNAMES.length);
    if (RANDOM_NICKNAMES.length > 1 && idx === state.lastRandomIndex) {
      idx = (idx + 1 + Math.floor(Math.random() * (RANDOM_NICKNAMES.length - 1))) % RANDOM_NICKNAMES.length;
    }
    state.lastRandomIndex = idx;
    const chosen = RANDOM_NICKNAMES[idx];
    state.nickname = chosen;
    nicknameInput.value = chosen;
    nicknameError.classList.add("hidden");
    syncUI();
    showToast(`สุ่มได้ฉายา “${chosen}”`);
  }

  // Build Sticker Palette Buttons
  function buildStickerPalette() {
    stickerPalette.innerHTML = "";
    STICKER_DEFS.forEach((def) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sticker-btn";
      btn.dataset.sticker = def.id;
      btn.innerHTML = `${def.svg}<span>${def.label}</span>`;
      btn.addEventListener("click", () => addSticker(def.id));
      stickerPalette.appendChild(btn);
    });
  }

  function addSticker(type) {
    if (state.stickers.length >= MAX_STICKERS) {
      showToast(`ติดสติกเกอร์ได้สูงสุด ${MAX_STICKERS} ชิ้น`);
      return;
    }
    const def = getStickerDef(type);
    // Stagger new sticker position nicely inside photo frame
    const offset = (state.stickers.length - 1) * 18;
    const sticker = {
      uid: state.nextStickerUid++,
      type,
      x: PHOTO_RECT.x + PHOTO_RECT.w / 2 + (state.stickers.length % 2 === 0 ? offset : -offset),
      y: PHOTO_RECT.y + PHOTO_RECT.h * (type === "crown" || type === "partyHat" || type === "catEars" ? 0.25 : 0.48),
      scale: 1,
      rotation: 0,
    };
    clampStickerInsideFrame(sticker);
    state.stickers.push(sticker);
    state.selectedStickerUid = sticker.uid;
    syncUI();
    if (def) showToast(`เพิ่มสติกเกอร์ “${def.label}” แล้ว`);
  }

  // Pointer / Touch Coordinate Mapping
  function clientToCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CARD_W,
      y: ((clientY - rect.top) / rect.height) * CARD_H,
    };
  }

  function isInsidePhotoFrame(px, py) {
    return (
      px >= PHOTO_RECT.x &&
      px <= PHOTO_RECT.x + PHOTO_RECT.w &&
      py >= PHOTO_RECT.y &&
      py <= PHOTO_RECT.y + PHOTO_RECT.h
    );
  }

  function hitTestSticker(px, py) {
    for (let i = state.stickers.length - 1; i >= 0; i--) {
      const st = state.stickers[i];
      const def = getStickerDef(st.type);
      const half = Math.max(28, ((def ? def.baseSize : 84) * st.scale) / 2);
      const dx = px - st.x;
      const dy = py - st.y;
      const rad = (-st.rotation * Math.PI) / 180;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      if (Math.abs(lx) <= half && Math.abs(ly) <= half) {
        return st;
      }
    }
    return null;
  }

  // Interactive Canvas Drag + Pinch-to-Zoom (FR-04 & FR-12)
  const activePointers = new Map();
  let dragMode = null; // "sticker" | "photo" | null
  let dragStart = null;
  let pinchState = null;

  function getPointerDistance() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return 0;
    const dx = pts[0].x - pts[1].x;
    const dy = pts[0].y - pts[1].y;
    return Math.hypot(dx, dy);
  }

  canvas.addEventListener("pointerdown", (e) => {
    const pt = clientToCanvas(e.clientX, e.clientY);
    activePointers.set(e.pointerId, pt);
    canvas.setPointerCapture(e.pointerId);

    if (activePointers.size === 2) {
      // Pinch zoom start
      const sel = getSelectedSticker();
      pinchState = {
        target: sel ? "sticker" : "photo",
        startDist: getPointerDistance(),
        startScale: sel ? sel.scale : state.photoScale,
      };
      dragMode = null;
      return;
    }

    const hitSticker = hitTestSticker(pt.x, pt.y);
    if (hitSticker) {
      state.selectedStickerUid = hitSticker.uid;
      // Move selected sticker to top of stack
      state.stickers = state.stickers.filter((s) => s.uid !== hitSticker.uid);
      state.stickers.push(hitSticker);
      dragMode = "sticker";
      dragStart = { x: pt.x, y: pt.y, origX: hitSticker.x, origY: hitSticker.y };
      canvas.classList.add("dragging");
      syncUI();
      return;
    }

    // Clicked outside any sticker: deselect
    if (state.selectedStickerUid !== null) {
      state.selectedStickerUid = null;
    }

    if (state.photo && isInsidePhotoFrame(pt.x, pt.y)) {
      dragMode = "photo";
      dragStart = {
        x: pt.x,
        y: pt.y,
        origX: state.photoOffsetX,
        origY: state.photoOffsetY,
      };
      canvas.classList.add("dragging");
    }

    syncUI();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;
    const pt = clientToCanvas(e.clientX, e.clientY);
    activePointers.set(e.pointerId, pt);

    if (activePointers.size === 2 && pinchState && pinchState.startDist > 10) {
      const ratio = getPointerDistance() / pinchState.startDist;
      if (pinchState.target === "sticker") {
        const sel = getSelectedSticker();
        if (sel) {
          sel.scale = clamp(pinchState.startScale * ratio, 0.45, 1.8);
          clampStickerInsideFrame(sel);
          syncUI();
        }
      } else if (state.photo) {
        state.photoScale = clamp(pinchState.startScale * ratio, 1, 3);
        syncUI();
      }
      return;
    }

    if (!dragMode || !dragStart) return;
    const dx = pt.x - dragStart.x;
    const dy = pt.y - dragStart.y;

    if (dragMode === "sticker") {
      const sel = getSelectedSticker();
      if (sel) {
        sel.x = dragStart.origX + dx;
        sel.y = dragStart.origY + dy;
        clampStickerInsideFrame(sel);
        renderCard(false);
      }
    } else if (dragMode === "photo" && state.photo) {
      state.photoOffsetX = dragStart.origX + dx;
      state.photoOffsetY = dragStart.origY + dy;
      renderCard(false);
    }
  });

  function endPointer(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchState = null;
    if (activePointers.size === 0) {
      dragMode = null;
      dragStart = null;
      canvas.classList.remove("dragging");
    }
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  // Mouse Wheel Zoom inside photo frame
  canvas.addEventListener(
    "wheel",
    (e) => {
      const pt = clientToCanvas(e.clientX, e.clientY);
      if (!isInsidePhotoFrame(pt.x, pt.y) || !state.photo) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      state.photoScale = clamp(state.photoScale + delta, 1, 3);
      syncUI();
    },
    { passive: false }
  );

  // Export clean PNG (exact 1011×638 px without selection guides)
  function createExportBlob() {
    return new Promise((resolve) => {
      renderCard(true);
      canvas.toBlob(
        (blob) => {
          renderCard(false);
          resolve(blob);
        },
        "image/png",
        1
      );
    });
  }

  function makeSafeFilename() {
    const clean = state.name.trim().replace(/[\\/:*?"<>|]+/g, "").slice(0, 20) || "member";
    return `checkpoint-card-${clean}.png`;
  }

  async function handleDownload() {
    if (!isCardComplete()) {
      validateTextField(nameInput, nameError, "ชื่อ");
      validateTextField(nicknameInput, nicknameError, "ฉายา");
      if (!state.photo) {
        photoError.textContent = "กรุณาอัปโหลดรูปโปรไฟล์";
        photoError.classList.remove("hidden");
      }
      return;
    }

    const blob = await createExportBlob();
    if (!blob) {
      showToast("สร้างไฟล์รูปไม่สำเร็จ กรุณาลองอีกครั้ง");
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = makeSafeFilename();
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("ดาวน์โหลดบัตรเรียบร้อย (1011×638 px)");
  }

  // Web Share API detection & handler (FR-13)
  function detectShareSupport() {
    try {
      if (!navigator.share || !navigator.canShare) {
        state.canShareFiles = false;
        return;
      }
      const dummy = new File([new Uint8Array([0])], "card.png", { type: "image/png" });
      state.canShareFiles = Boolean(navigator.canShare({ files: [dummy] }));
    } catch {
      state.canShareFiles = false;
    }
    shareBtn.classList.toggle("hidden", !state.canShareFiles);
  }

  async function handleShare() {
    if (!state.canShareFiles || !isCardComplete()) return;
    try {
      const blob = await createExportBlob();
      if (!blob) return;
      const file = new File([blob], makeSafeFilename(), { type: "image/png" });
      if (!navigator.canShare({ files: [file] })) {
        showToast("อุปกรณ์นี้ไม่รองรับการแชร์ไฟล์ กรุณาใช้ปุ่มดาวน์โหลดแทน");
        return;
      }
      await navigator.share({
        title: "บัตรสมาชิกกลุ่ม ขวัญใจด่านตรวจ",
        text: `บัตรสมาชิกของ ${state.name} (${state.nickname}) — ทำเล่นเพื่อความฮา`,
        files: [file],
      });
    } catch (err) {
      // User cancelled share dialog silently
      if (err && err.name !== "AbortError") {
        showToast("ไม่สามารถแชร์ได้ กรุณาลองดาวน์โหลดแทน");
      }
    }
  }

  // Reset All (FR-08)
  function handleResetAll() {
    state.name = "";
    state.nickname = "";
    state.expiry = DEFAULT_EXPIRY_TEXT;
    state.theme = "playful";
    state.level = "newbie";
    state.photo = null;
    state.photoName = "";
    state.photoScale = 1;
    state.photoOffsetX = 0;
    state.photoOffsetY = 0;
    state.stickers = [];
    state.selectedStickerUid = null;

    nameInput.value = "";
    nicknameInput.value = "";
    photoInput.value = "";
    nameError.classList.add("hidden");
    nicknameError.classList.add("hidden");
    photoError.classList.add("hidden");

    syncUI();
    showToast("ล้างข้อมูลเรียบร้อยแล้ว");
  }

  // Bind Events
  nameInput.addEventListener("input", () => {
    state.name = nameInput.value.slice(0, MAX_NAME_LEN);
    if (nameInput.value !== state.name) nameInput.value = state.name;
    validateTextField(nameInput, nameError, "ชื่อ");
    syncUI();
  });

  nicknameInput.addEventListener("input", () => {
    state.nickname = nicknameInput.value.slice(0, MAX_NAME_LEN);
    if (nicknameInput.value !== state.nickname) nicknameInput.value = state.nickname;
    validateTextField(nicknameInput, nicknameError, "ฉายา");
    syncUI();
  });

  randomNicknameBtn.addEventListener("click", pickRandomNickname);

  photoInput.addEventListener("change", () => {
    const file = photoInput.files && photoInput.files[0];
    handlePhotoFile(file);
  });

  // Drag & drop upload
  ["dragenter", "dragover"].forEach((evt) => {
    uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadDropzone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach((evt) => {
    uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      uploadDropzone.classList.remove("dragover");
    });
  });

  uploadDropzone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    handlePhotoFile(file);
  });

  zoomSlider.addEventListener("input", () => {
    state.photoScale = clamp(Number(zoomSlider.value) / 100, 1, 3);
    syncUI();
  });

  resetPhotoBtn.addEventListener("click", () => {
    state.photoScale = 1;
    state.photoOffsetX = 0;
    state.photoOffsetY = 0;
    syncUI();
  });

  changePhotoBtn.addEventListener("click", () => {
    photoInput.click();
  });

  expiryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.expiry = btn.dataset.expiry || DEFAULT_EXPIRY_TEXT;
      syncUI();
    });
  });

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.theme = btn.dataset.theme;
      syncUI();
    });
  });

  levelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.level = btn.dataset.level;
      syncUI();
    });
  });

  stickerScaleSlider.addEventListener("input", () => {
    const sel = getSelectedSticker();
    if (!sel) return;
    sel.scale = clamp(Number(stickerScaleSlider.value) / 100, 0.45, 1.8);
    clampStickerInsideFrame(sel);
    syncUI();
  });

  stickerRotateSlider.addEventListener("input", () => {
    const sel = getSelectedSticker();
    if (!sel) return;
    sel.rotation = clamp(Number(stickerRotateSlider.value), -180, 180);
    syncUI();
  });

  deleteStickerBtn.addEventListener("click", () => {
    if (!state.selectedStickerUid) return;
    state.stickers = state.stickers.filter((s) => s.uid !== state.selectedStickerUid);
    state.selectedStickerUid = null;
    syncUI();
    showToast("ลบสติกเกอร์แล้ว");
  });

  downloadBtn.addEventListener("click", handleDownload);
  shareBtn.addEventListener("click", handleShare);
  resetAllBtn.addEventListener("click", handleResetAll);

  // Wait for Thai fonts before initial final draw (Section 5)
  async function waitFontsAndRender() {
    renderCard(false);
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.allSettled([
          document.fonts.load('700 40px "Kanit"'),
          document.fonts.load('600 22px "Kanit"'),
          document.fonts.load('600 22px "Sarabun"'),
          document.fonts.ready,
        ]);
      } catch {
        // Ignore font load errors offline and keep fallback fonts
      }
    }
    state.fontsReady = true;
    renderCard(false);
  }

  // Expose tiny read-only helper for automated smoke testing if needed
  window.__checkpointCardApp = {
    getState: () => ({
      name: state.name,
      nickname: state.nickname,
      expiry: state.expiry,
      theme: state.theme,
      level: state.level,
      stickerCount: state.stickers.length,
      hasPhoto: Boolean(state.photo),
      fontsReady: state.fontsReady,
    }),
  };

  // Init
  buildStickerPalette();
  detectShareSupport();
  syncUI();
  waitFontsAndRender();
})();
