import * as THREE from "three";

export function createLanyardTexture() {
  const canvas = document.createElement("canvas");

  canvas.width = 128;
  canvas.height = 1600;

  const ctx = canvas.getContext("2d")!;

  const w = canvas.width;
  const h = canvas.height;

  // Blue-purple fabric gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, h);

  gradient.addColorStop(0, "#071d65");
  gradient.addColorStop(0.42, "#173bc2");
  gradient.addColorStop(0.62, "#17165e");
  gradient.addColorStop(1, "#5914a8");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  // Fine woven fabric texture
  ctx.lineWidth = 1;

  for (let y = -w; y < h; y += 5) {
    ctx.strokeStyle = "rgba(255,255,255,0.09)";
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + w);
    ctx.stroke();

    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.beginPath();
    ctx.moveTo(0, y + 2);
    ctx.lineTo(w, y + w + 2);
    ctx.stroke();
  }

  // Satin highlights
  const highlight = ctx.createLinearGradient(0, 0, w, 0);

  highlight.addColorStop(0, "rgba(0,0,0,0.30)");
  highlight.addColorStop(0.4, "rgba(255,255,255,0.08)");
  highlight.addColorStop(0.7, "rgba(255,255,255,0.03)");
  highlight.addColorStop(1, "rgba(0,0,0,0.25)");

  ctx.fillStyle = highlight;
  ctx.fillRect(0, 0, w, h);

  // Edge stitching
  ctx.strokeStyle = "rgba(220,230,255,0.35)";
  ctx.setLineDash([4, 5]);

  [6, w - 6].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  });

  ctx.setLineDash([]);

  // Premium silver curves
  [h * 0.45, h * 0.84].forEach((y) => {
    ctx.strokeStyle = "#c4cbdc";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(12, y + 70);
    ctx.bezierCurveTo(
      35, y + 5,
      105, y + 10,
      118, y - 80
    );
    ctx.stroke();
  });

  // Vertical branding
  ctx.save();

  ctx.translate(w / 2, h * 0.65);
  ctx.rotate(Math.PI / 2);

  ctx.font = "400 37px Arial";
  ctx.fillStyle = "#e2e8f0";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillText("D E H E M I", 0, 0);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  return texture;
}