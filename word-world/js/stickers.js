window.StickerFactory = (function () {
  const dataUrlCache = {};

  function drawIllustration(ctx, word, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    const s = r / 54;
    ctx.scale(s, s);

    switch (word) {
      case "tree":
        ctx.fillStyle = "#8D5524";
        ctx.fillRect(-9, 8, 18, 30);
        ctx.fillStyle = "#2E9E5B";
        ctx.beginPath(); ctx.arc(0, -10, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#41B870";
        ctx.beginPath(); ctx.arc(-15, 2, 18, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(16, 2, 18, 0, Math.PI * 2); ctx.fill();
        break;

      case "flower":
        ctx.strokeStyle = "#2E9E5B"; ctx.lineWidth = 6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 36); ctx.stroke();
        ctx.fillStyle = "#FF6B9D";
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 17, -6 + Math.sin(a) * 17, 12, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#FFD43B";
        ctx.beginPath(); ctx.arc(0, -6, 11, 0, Math.PI * 2); ctx.fill();
        break;

      case "apple":
        ctx.fillStyle = "#E63946";
        ctx.beginPath();
        ctx.arc(-9, 4, 21, 0, Math.PI * 2);
        ctx.arc(9, 4, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FF758F";
        ctx.beginPath(); ctx.ellipse(-12, -3, 5, 10, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#6B4423"; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(3, -27, 8, -30); ctx.stroke();
        ctx.fillStyle = "#40C057";
        ctx.beginPath(); ctx.ellipse(13, -22, 11, 6, -0.4, 0, Math.PI * 2); ctx.fill();
        break;

      case "fish":
        ctx.fillStyle = "#FF8C42";
        ctx.beginPath();
        ctx.moveTo(16, 0); ctx.lineTo(36, -18); ctx.lineTo(36, 18); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#3182F6";
        ctx.beginPath(); ctx.ellipse(-4, 0, 26, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(-15, -4, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#191F28";
        ctx.beginPath(); ctx.arc(-16, -4, 2.5, 0, Math.PI * 2); ctx.fill();
        break;

      case "bird":
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath(); ctx.ellipse(0, 6, 23, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-14, -12, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0284C7";
        ctx.beginPath(); ctx.ellipse(6, 6, 14, 9, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(-37, -7); ctx.lineTo(-26, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#191F28";
        ctx.beginPath(); ctx.arc(-18, -14, 2.8, 0, Math.PI * 2); ctx.fill();
        break;

      case "frog":
        ctx.fillStyle = "#40C057";
        ctx.beginPath(); ctx.ellipse(0, 8, 26, 19, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-14, -12, 10, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(14, -12, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(-14, -12, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(14, -12, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#191F28";
        ctx.beginPath(); ctx.arc(-14, -12, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(14, -12, 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#1B5E20"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(0, 6, 12, 0.2, Math.PI - 0.2); ctx.stroke();
        break;

      case "sun":
        ctx.strokeStyle = "#FFB703"; ctx.lineWidth = 5; ctx.lineCap = "round";
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
          ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
          ctx.stroke();
        }
        ctx.fillStyle = "#FFD166";
        ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();
        break;

      case "cloud":
        ctx.fillStyle = "#E0F2FE";
        ctx.beginPath();
        ctx.arc(-16, 6, 16, 0, Math.PI * 2);
        ctx.arc(0, -4, 21, 0, Math.PI * 2);
        ctx.arc(18, 6, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-16, 6, 34, 16);
        break;

      case "jump":
        ctx.strokeStyle = "#3182F6"; ctx.lineWidth = 5; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(-26, 22); ctx.quadraticCurveTo(0, -28, 26, 22); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#3182F6";
        ctx.beginPath(); ctx.arc(0, -8, 12, 0, Math.PI * 2); ctx.fill();
        break;

      case "swim":
        ctx.strokeStyle = "#0EA5E9"; ctx.lineWidth = 6; ctx.lineCap = "round";
        for (let y of [-6, 12]) {
          ctx.beginPath();
          ctx.moveTo(-28, y); ctx.quadraticCurveTo(-14, y - 10, 0, y);
          ctx.quadraticCurveTo(14, y + 10, 28, y);
          ctx.stroke();
        }
        break;

      case "small":
        ctx.fillStyle = "#94A3B8";
        ctx.beginPath(); ctx.arc(-14, 0, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#7C3AED";
        ctx.beginPath(); ctx.arc(20, 8, 8, 0, Math.PI * 2); ctx.fill();
        break;

      case "hot":
        ctx.fillStyle = "#F97316";
        ctx.beginPath();
        ctx.moveTo(0, -30);
        ctx.bezierCurveTo(22, -6, 24, 24, 0, 28);
        ctx.bezierCurveTo(-24, 24, -22, -6, 0, -30);
        ctx.fill();
        ctx.fillStyle = "#FDE047";
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.bezierCurveTo(10, 6, 10, 20, 0, 22);
        ctx.bezierCurveTo(-10, 20, -10, 6, 0, -6);
        ctx.fill();
        break;

      case "happy":
        ctx.fillStyle = "#FDE047";
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#191F28";
        ctx.beginPath(); ctx.arc(-9, -6, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(9, -6, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#191F28"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(0, 2, 12, 0.2, Math.PI - 0.2); ctx.stroke();
        break;

      case "behind":
      case "under":
      case "on":
        ctx.fillStyle = "#F59E0B";
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
          const a2 = a1 + Math.PI / 5;
          ctx.lineTo(Math.cos(a1) * 26, Math.sin(a1) * 26);
          ctx.lineTo(Math.cos(a2) * 11, Math.sin(a2) * 11);
        }
        ctx.closePath();
        ctx.fill();
        break;

      default:
        ctx.fillStyle = "#3182F6";
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function createCardCanvas(wordObj, status) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 296;
    const ctx = canvas.getContext("2d");

    // Outer glow for wrong (golden aura)
    if (status === "wrong") {
      ctx.save();
      ctx.shadowColor = "#FF9F0A";
      ctx.shadowBlur = 24;
      ctx.fillStyle = "rgba(255, 196, 61, 0.35)";
      roundRect(ctx, 14, 14, 228, 254, 42);
      ctx.fill();
      ctx.restore();
    }

    // Card background
    ctx.save();
    ctx.fillStyle = "#FFFFFF";
    ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, 22, 22, 212, 238, 36);
    ctx.fill();
    ctx.restore();

    // Border color by status
    ctx.lineWidth = 10;
    if (status === "mastered") {
      ctx.strokeStyle = "#00C471";
    } else if (status === "wrong") {
      ctx.strokeStyle = "#FF9F0A";
    } else {
      ctx.strokeStyle = "#3182F6";
    }
    roundRect(ctx, 22, 22, 212, 238, 36);
    ctx.stroke();

    // Illustration
    drawIllustration(ctx, wordObj.word, 128, 114, 62);

    // Word text pill
    ctx.fillStyle = status === "mastered" ? "#E6F9F0" : status === "wrong" ? "#FFF5E5" : "#E8F3FF";
    roundRect(ctx, 42, 196, 172, 46, 20);
    ctx.fill();

    ctx.fillStyle = "#191F28";
    ctx.font = "800 30px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(wordObj.word, 128, 220);

    // Mastered checkmark badge
    if (status === "mastered") {
      ctx.fillStyle = "#00C471";
      ctx.beginPath(); ctx.arc(214, 42, 22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(204, 42); ctx.lineTo(211, 49); ctx.lineTo(224, 34); ctx.stroke();
    }

    return canvas;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function getTexture(wordObj, status) {
    const canvas = createCardCanvas(wordObj, status);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function getIconDataUrl(word) {
    if (dataUrlCache[word]) return dataUrlCache[word];
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext("2d");
    drawIllustration(ctx, word, 80, 80, 62);
    dataUrlCache[word] = c.toDataURL("image/png");
    return dataUrlCache[word];
  }

  return { getTexture, getIconDataUrl };
})();
