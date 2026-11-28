// src/utils/myanmarPdfText.js

/**
 * Myanmar Unicode cleanup
 * - Normalize Unicode
 * - Remove invisible characters that can corrupt names
 * - Preserve Myanmar characters, English characters and digits
 */
export function normalizeMyanmarText(value) {
  if (value == null) return '';

  return String(value)
    .normalize('NFC')
    .replace(/[\u200B\u200C\uFEFF]/g, '')
    .trim();
}

/**
 * Render Myanmar text through the browser's text engine.
 * Return PNG bytes and PDF placement dimensions.
 */
export async function renderMyanmarTextToPng(
  text,
  {
    fontFamily = 'Pyidaungsu',
    fontSize = 11,
    scale = 3,
  } = {}
) {
  const cleanText = normalizeMyanmarText(text);

  if (!cleanText) {
    return null;
  }

  // Wait until the selected font is ready.
  await document.fonts.load(
    `${fontSize * scale}px "${fontFamily}"`,
    cleanText
  );

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas rendering is unavailable.');
  }

  ctx.font = `${fontSize * scale}px "${fontFamily}"`;
  ctx.textBaseline = 'alphabetic';

  const metrics = ctx.measureText(cleanText);

  const padding = 8 * scale;

  const ascent =
    metrics.actualBoundingBoxAscent || fontSize * scale;

  const descent =
    metrics.actualBoundingBoxDescent || fontSize * scale * 0.3;

  canvas.width = Math.ceil(metrics.width + padding * 2);

  canvas.height = Math.ceil(ascent + descent + padding * 2);

  // Reapply font after changing canvas dimensions.
  ctx.font = `${fontSize * scale}px "${fontFamily}"`;
  ctx.textBaseline = 'alphabetic';

  // Transparent background.
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // PDF text color: black.
  ctx.fillStyle = '#000000';

  ctx.fillText(
    cleanText,
    padding,
    padding + ascent
  );

  const dataUrl = canvas.toDataURL('image/png');

  const base64 = dataUrl.split(',')[1];

  const binary = atob(base64);

  const pngBytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    pngBytes[i] = binary.charCodeAt(i);
  }

  return {
    pngBytes,

    width: canvas.width / scale,

    height: canvas.height / scale,

    descent: descent / scale,

    scale,
  };
}

/**
 * Embed rendered Myanmar text into pdf-lib.
 *
 * x,y are PDF coordinates.
 * y represents the text baseline.
 */
export async function drawMyanmarText(
  pdfPage,
  pdfDoc,
  text,
  {
    x,
    y,
    fontFamily = 'Pyidaungsu',
    fontSize = 11,
  } = {}
) {
  const rendered = await renderMyanmarTextToPng(text, {
    fontFamily,
    fontSize,
  });

  if (!rendered) return;

  const image = await pdfDoc.embedPng(rendered.pngBytes);

  pdfPage.drawImage(image, {
    x,
    y: y - rendered.descent,
    width: rendered.width,
    height: rendered.height,
  });
}