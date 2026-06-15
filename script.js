const chatGptText = "Guck mal ich habe hier mein erstes Docker-Image zum Laufen bekommen";

const screenshotButton = document.getElementById("screenshotButton");
const chatgptButton = document.getElementById("chatgptButton");
const doxisButton = document.getElementById("doxisButton");

function waitForImage(image) {
  if (image.complete && image.naturalWidth > 0) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    image.addEventListener("load", resolve, { once: true });
    image.addEventListener("error", reject, { once: true });
  });
}

function roundedRect(context, x, y, width, height, radius) {
  const safeRadius = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.lineTo(x + width - safeRadius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  context.lineTo(x + width, y + height - safeRadius);
  context.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  context.lineTo(x + safeRadius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  context.lineTo(x, y + safeRadius);
  context.quadraticCurveTo(x, y, x + safeRadius, y);
  context.closePath();
}

function relativeRect(element, rootRect) {
  const rect = element.getBoundingClientRect();

  return {
    x: rect.left - rootRect.left,
    y: rect.top - rootRect.top,
    width: rect.width,
    height: rect.height
  };
}

function parsePixels(value, fallback) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function fontFromStyle(style) {
  return `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
}

function wrapText(context, text, maxWidth) {
  const words = text.trim().split(/\s+/);
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const testLine = line ? `${line} ${word}` : word;

    if (context.measureText(testLine).width <= maxWidth || !line) {
      line = testLine;
    } else {
      lines.push(line);
      line = word;
    }
  });

  if (line) {
    lines.push(line);
  }

  return lines;
}

function drawTextBlock(context, text, rect, style, maxWidth = rect.width) {
  const fontSize = parsePixels(style.fontSize, 16);
  const lineHeight = parsePixels(style.lineHeight, fontSize * 1.2);
  context.font = fontFromStyle(style);

  const lines = wrapText(context, text, maxWidth);
  const totalHeight = lines.length * lineHeight;
  const startY = rect.y + (rect.height - totalHeight) / 2;

  context.fillStyle = style.color;
  context.textAlign = "center";
  context.textBaseline = "top";

  lines.forEach((line, index) => {
    context.fillText(line, rect.x + rect.width / 2, startY + index * lineHeight);
  });

  return {
    width: Math.max(...lines.map((line) => context.measureText(line).width), 0),
    height: totalHeight
  };
}

function drawPageBackground(context, width, height) {
  context.fillStyle = "#f5f7fb";
  context.fillRect(0, 0, width, height);

  const blueWash = context.createLinearGradient(0, 0, width, height);
  blueWash.addColorStop(0, "rgba(0, 130, 202, 0.16)");
  blueWash.addColorStop(0.48, "rgba(0, 130, 202, 0)");
  context.fillStyle = blueWash;
  context.fillRect(0, 0, width, height);

  const pinkWash = context.createLinearGradient(width, height, 0, 0);
  pinkWash.addColorStop(0, "rgba(230, 0, 126, 0.12)");
  pinkWash.addColorStop(0.42, "rgba(230, 0, 126, 0)");
  context.fillStyle = pinkWash;
  context.fillRect(0, 0, width, height);
}

async function createScreenshotCanvas() {
  const root = document.getElementById("website-content");
  const panel = document.querySelector(".panel");
  const hero = document.querySelector(".hero-image");
  const eyebrow = document.querySelector(".eyebrow");
  const headline = document.querySelector("h1");
  const subtitle = document.querySelector(".subtitle");
  const buttons = [...document.querySelectorAll("button")];
  const rootRect = root.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.ceil(rootRect.width);
  const height = Math.ceil(rootRect.height);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  context.scale(scale, scale);

  await Promise.all([hero, ...buttons.map((button) => button.querySelector("img"))].map(waitForImage));

  drawPageBackground(context, width, height);

  const panelRect = relativeRect(panel, rootRect);
  context.save();
  context.shadowColor = "rgba(24, 32, 51, 0.12)";
  context.shadowBlur = 60;
  context.shadowOffsetY = 22;
  roundedRect(context, panelRect.x, panelRect.y, panelRect.width, panelRect.height, 8);
  context.fillStyle = "rgba(255, 255, 255, 0.94)";
  context.fill();
  context.restore();

  roundedRect(context, panelRect.x + 0.5, panelRect.y + 0.5, panelRect.width - 1, panelRect.height - 1, 8);
  context.strokeStyle = "rgba(217, 224, 236, 0.9)";
  context.lineWidth = 1;
  context.stroke();

  const heroRect = relativeRect(hero, rootRect);
  context.drawImage(hero, heroRect.x, heroRect.y, heroRect.width, heroRect.height);

  [eyebrow, headline, subtitle].forEach((element) => {
    const rect = relativeRect(element, rootRect);
    const style = window.getComputedStyle(element);
    drawTextBlock(context, element.textContent, rect, style);
  });

  buttons.forEach((button) => {
    const rect = relativeRect(button, rootRect);
    const style = window.getComputedStyle(button);
    const icon = button.querySelector("img");
    const iconRect = relativeRect(icon, rootRect);
    const text = button.textContent.trim().replace(/\s+/g, " ");
    const textMaxWidth = rect.width - iconRect.width - 34;

    context.save();
    context.shadowColor = "rgba(24, 32, 51, 0.08)";
    context.shadowBlur = 18;
    context.shadowOffsetY = 8;
    roundedRect(context, rect.x, rect.y, rect.width, rect.height, 8);
    context.fillStyle = "#ffffff";
    context.fill();
    context.restore();

    roundedRect(context, rect.x + 0.5, rect.y + 0.5, rect.width - 1, rect.height - 1, 8);
    context.strokeStyle = "#d9e0ec";
    context.lineWidth = 1;
    context.stroke();

    context.font = fontFromStyle(style);
    const textLines = wrapText(context, text, textMaxWidth);
    const lineHeight = parsePixels(style.lineHeight, parsePixels(style.fontSize, 16) * 1.2);
    const textWidth = Math.max(...textLines.map((line) => context.measureText(line).width), 0);
    const textHeight = textLines.length * lineHeight;
    const gap = 10;
    const groupWidth = iconRect.width + gap + textWidth;
    const iconX = rect.x + (rect.width - groupWidth) / 2;
    const iconY = rect.y + (rect.height - iconRect.height) / 2;
    const textRect = {
      x: iconX + iconRect.width + gap,
      y: rect.y + (rect.height - textHeight) / 2,
      width: textWidth,
      height: textHeight
    };

    context.drawImage(icon, iconX, iconY, iconRect.width, iconRect.height);
    context.textAlign = "left";
    context.textBaseline = "top";
    context.fillStyle = style.color;
    textLines.forEach((line, index) => {
      context.fillText(line, textRect.x, textRect.y + index * lineHeight);
    });
  });

  return canvas;
}

function downloadCanvas(canvas) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("Der Screenshot konnte nicht als PNG erstellt werden."));
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = "mein-docker-image-screenshot.png";
        link.href = url;
        link.click();

        window.setTimeout(() => {
          URL.revokeObjectURL(url);
          resolve();
        }, 1000);
      }, "image/png");
    } catch (error) {
      reject(error);
    }
  });
}

screenshotButton.addEventListener("click", async () => {
  try {
    const canvas = await createScreenshotCanvas();
    await downloadCanvas(canvas);
  } catch (error) {
    console.error("Screenshot konnte nicht erstellt werden:", error);
    alert("Der Screenshot konnte leider nicht erstellt werden.");
  }
});

chatgptButton.addEventListener("click", () => {
  const encodedText = encodeURIComponent(chatGptText);
  window.open(`https://chatgpt.com/?q=${encodedText}`, "_blank", "noopener,noreferrer");
});

doxisButton.addEventListener("click", () => {
  window.open("https://doxis.com", "_blank", "noopener,noreferrer");
});
