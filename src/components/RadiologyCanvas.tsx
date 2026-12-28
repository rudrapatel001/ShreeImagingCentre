"use client";

import { useEffect, useRef } from "react";

/**
 * Generates an anatomically proportional Digital Chest PA Radiograph
 * onto an offscreen canvas (built lazily once near viewport).
 */
function buildChestXrayBuffer(w: number, h: number): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  const cx = w * 0.5;
  const cy = h * 0.5;
  const s = Math.min(w * 0.82, h * 0.92);

  // 1. Radiographic obsidian background
  const bg = ctx.createRadialGradient(cx, cy * 0.95, s * 0.08, cx, cy, s * 0.85);
  bg.addColorStop(0, "#101b2e");
  bg.addColorStop(0.55, "#070c17");
  bg.addColorStop(1, "#03060c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 2. Soft-tissue body contour
  ctx.save();
  const bodyGrad = ctx.createLinearGradient(cx, cy - s * 0.52, cx, cy + s * 0.52);
  bodyGrad.addColorStop(0, "rgba(180, 210, 238, 0.14)");
  bodyGrad.addColorStop(0.3, "rgba(165, 200, 232, 0.22)");
  bodyGrad.addColorStop(1, "rgba(140, 180, 218, 0.18)");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.11, cy - s * 0.52);
  ctx.quadraticCurveTo(cx - s * 0.14, cy - s * 0.36, cx - s * 0.44, cy - s * 0.28);
  ctx.quadraticCurveTo(cx - s * 0.52, cy - s * 0.18, cx - s * 0.46, cy + s * 0.05);
  ctx.quadraticCurveTo(cx - s * 0.41, cy + s * 0.3, cx - s * 0.39, cy + s * 0.52);
  ctx.lineTo(cx + s * 0.39, cy + s * 0.52);
  ctx.quadraticCurveTo(cx + s * 0.41, cy + s * 0.3, cx + s * 0.46, cy + s * 0.05);
  ctx.quadraticCurveTo(cx + s * 0.52, cy - s * 0.18, cx + s * 0.44, cy - s * 0.28);
  ctx.quadraticCurveTo(cx + s * 0.14, cy - s * 0.36, cx + s * 0.11, cy - s * 0.52);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Radiolucent Lung Fields + Pulmonary Vascular Markings
  const drawLungPath = (side: -1 | 1) => {
    const isLeftPatient = side === 1;
    ctx.beginPath();
    ctx.moveTo(cx + side * s * 0.045, cy - s * 0.33);
    ctx.bezierCurveTo(
      cx + side * s * 0.24,
      cy - s * 0.35,
      cx + side * s * 0.35,
      cy - s * 0.1,
      cx + side * s * 0.34,
      cy + s * (isLeftPatient ? 0.25 : 0.21)
    );
    ctx.quadraticCurveTo(
      cx + side * s * 0.2,
      cy + s * (isLeftPatient ? 0.16 : 0.11),
      cx + side * s * (isLeftPatient ? 0.09 : 0.055),
      cy + s * (isLeftPatient ? 0.2 : 0.16)
    );
    ctx.quadraticCurveTo(
      cx + side * s * (isLeftPatient ? 0.07 : 0.055),
      cy - s * 0.06,
      cx + side * s * 0.045,
      cy - s * 0.33
    );
    ctx.closePath();
  };

  ([-1, 1] as const).forEach((side) => {
    ctx.save();
    drawLungPath(side);
    const lungGrad = ctx.createRadialGradient(
      cx + side * s * 0.18,
      cy - s * 0.04,
      s * 0.02,
      cx + side * s * 0.19,
      cy - s * 0.02,
      s * 0.32
    );
    lungGrad.addColorStop(0, "#050912");
    lungGrad.addColorStop(0.7, "#070e1c");
    lungGrad.addColorStop(1, "#122138");
    ctx.fillStyle = lungGrad;
    ctx.fill();

    ctx.clip();
    const hilumX = cx + side * s * 0.09;
    const hilumY = cy - s * 0.04;
    const vessels = [
      [-0.75, 0.22],
      [-0.45, 0.27],
      [-0.12, 0.29],
      [0.18, 0.31],
      [0.48, 0.29],
      [0.72, 0.24],
    ];
    vessels.forEach(([angle, len]) => {
      const dx = side * Math.cos(angle) * s * len;
      const dy = Math.sin(angle) * s * len;
      ctx.beginPath();
      ctx.moveTo(hilumX, hilumY);
      ctx.quadraticCurveTo(
        hilumX + dx * 0.5,
        hilumY + dy * 0.45 - s * 0.02,
        hilumX + dx,
        hilumY + dy
      );
      ctx.strokeStyle = "rgba(186, 220, 245, 0.16)";
      ctx.lineWidth = Math.max(1.2, s * 0.009);
      ctx.stroke();

      [-0.28, 0.28].forEach((branchOffset) => {
        const bx = hilumX + dx * 0.55;
        const by = hilumY + dy * 0.55;
        const bAng = angle + branchOffset;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(
          bx + side * Math.cos(bAng) * s * 0.11,
          by + Math.sin(bAng) * s * 0.11
        );
        ctx.strokeStyle = "rgba(186, 220, 245, 0.09)";
        ctx.lineWidth = Math.max(0.7, s * 0.004);
        ctx.stroke();
      });
    });

    const hilumGlow = ctx.createRadialGradient(
      hilumX,
      hilumY,
      0,
      hilumX,
      hilumY,
      s * 0.11
    );
    hilumGlow.addColorStop(0, "rgba(210, 232, 248, 0.28)");
    hilumGlow.addColorStop(1, "rgba(210, 232, 248, 0)");
    ctx.fillStyle = hilumGlow;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  });

  // 4. Scapular borders
  ([-1, 1] as const).forEach((side) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + side * s * 0.35, cy - s * 0.24);
    ctx.lineTo(cx + side * s * 0.42, cy - s * 0.12);
    ctx.lineTo(cx + side * s * 0.33, cy + s * 0.03);
    ctx.closePath();
    ctx.fillStyle = "rgba(205, 228, 248, 0.10)";
    ctx.fill();
    ctx.strokeStyle = "rgba(220, 238, 255, 0.18)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  });

  // 5. Thoracic Vertebral Column
  ctx.save();
  for (let i = 0; i < 12; i++) {
    const vy = cy - s * 0.44 + i * (s * 0.072);
    const vw = s * (0.072 + i * 0.0025);
    const vh = s * 0.056;
    const vGrad = ctx.createLinearGradient(cx - vw / 2, vy, cx + vw / 2, vy);
    vGrad.addColorStop(0, "rgba(215, 234, 250, 0.36)");
    vGrad.addColorStop(0.5, "rgba(240, 248, 255, 0.56)");
    vGrad.addColorStop(1, "rgba(215, 234, 250, 0.36)");
    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.roundRect(cx - vw / 2, vy, vw, vh, 4);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
    ctx.beginPath();
    ctx.ellipse(cx, vy + vh * 0.65, vw * 0.13, vh * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6. Posterior & Anterior Ribs
  ctx.save();
  ctx.lineCap = "round";
  for (let r = 0; r < 10; r++) {
    const t = r / 9;
    const ry = cy - s * 0.33 + r * (s * 0.062);
    const spanX = s * (0.19 + Math.sin(t * Math.PI * 0.85) * 0.17);
    const archUp = s * (0.036 - t * 0.012);
    const dropOut = s * (0.018 + t * 0.045);

    ([-1, 1] as const).forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(cx + side * s * 0.03, ry);
      ctx.bezierCurveTo(
        cx + side * spanX * 0.52,
        ry - archUp,
        cx + side * spanX * 0.96,
        ry - archUp * 0.25,
        cx + side * spanX,
        ry + dropOut
      );
      ctx.strokeStyle = `rgba(215, 236, 252, ${0.32 - t * 0.08})`;
      ctx.lineWidth = Math.max(2.5, s * 0.021);
      ctx.stroke();

      ctx.strokeStyle = `rgba(242, 250, 255, ${0.26 - t * 0.07})`;
      ctx.lineWidth = Math.max(1, s * 0.007);
      ctx.stroke();

      if (r >= 1 && r <= 7) {
        ctx.beginPath();
        ctx.moveTo(cx + side * spanX, ry + dropOut);
        ctx.quadraticCurveTo(
          cx + side * spanX * 0.65,
          ry + dropOut + s * 0.055,
          cx + side * s * (0.1 + t * 0.07),
          ry + dropOut + s * 0.095
        );
        ctx.strokeStyle = "rgba(185, 218, 242, 0.15)";
        ctx.lineWidth = Math.max(2, s * 0.017);
        ctx.stroke();
      }
    });
  }
  ctx.restore();

  // 7. Tracheal Air Column & Carina
  ctx.save();
  ctx.fillStyle = "rgba(4, 8, 16, 0.52)";
  ctx.fillRect(cx - s * 0.022, cy - s * 0.48, s * 0.044, s * 0.32);
  ctx.strokeStyle = "rgba(4, 8, 16, 0.45)";
  ctx.lineWidth = Math.max(3, s * 0.026);
  ctx.beginPath();
  ctx.moveTo(cx, cy - s * 0.16);
  ctx.lineTo(cx - s * 0.07, cy - s * 0.08);
  ctx.moveTo(cx, cy - s * 0.16);
  ctx.lineTo(cx + s * 0.085, cy - s * 0.075);
  ctx.stroke();
  ctx.restore();

  // 8. Cardiac Silhouette & Mediastinum
  ctx.save();
  const heartGrad = ctx.createRadialGradient(
    cx + s * 0.05,
    cy + s * 0.06,
    s * 0.02,
    cx + s * 0.04,
    cy + s * 0.05,
    s * 0.24
  );
  heartGrad.addColorStop(0, "rgba(235, 246, 255, 0.72)");
  heartGrad.addColorStop(0.65, "rgba(195, 222, 246, 0.58)");
  heartGrad.addColorStop(1, "rgba(150, 190, 224, 0.25)");
  ctx.fillStyle = heartGrad;

  ctx.beginPath();
  ctx.moveTo(cx - s * 0.048, cy - s * 0.24);
  ctx.bezierCurveTo(
    cx - s * 0.055,
    cy - s * 0.08,
    cx - s * 0.095,
    cy + s * 0.06,
    cx - s * 0.065,
    cy + s * 0.18
  );
  ctx.lineTo(cx + s * 0.185, cy + s * 0.2);
  ctx.bezierCurveTo(
    cx + s * 0.225,
    cy + s * 0.12,
    cx + s * 0.165,
    cy - s * 0.03,
    cx + s * 0.085,
    cy - s * 0.08
  );
  ctx.bezierCurveTo(
    cx + s * 0.09,
    cy - s * 0.14,
    cx + s * 0.1,
    cy - s * 0.21,
    cx + s * 0.045,
    cy - s * 0.24
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 9. Subdiaphragmatic Density & Gastric Air Bubble
  ctx.save();
  const abdGrad = ctx.createLinearGradient(cx, cy + s * 0.12, cx, cy + s * 0.5);
  abdGrad.addColorStop(0, "rgba(218, 238, 255, 0.65)");
  abdGrad.addColorStop(0.5, "rgba(190, 218, 242, 0.50)");
  abdGrad.addColorStop(1, "rgba(140, 175, 210, 0.30)");
  ctx.fillStyle = abdGrad;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.38, cy + s * 0.24);
  ctx.quadraticCurveTo(cx - s * 0.2, cy + s * 0.11, cx, cy + s * 0.17);
  ctx.quadraticCurveTo(cx + s * 0.2, cy + s * 0.16, cx + s * 0.38, cy + s * 0.27);
  ctx.lineTo(cx + s * 0.39, cy + s * 0.52);
  ctx.lineTo(cx - s * 0.39, cy + s * 0.52);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(cx + s * 0.18, cy + s * 0.26, s * 0.055, s * 0.032, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(8, 16, 28, 0.55)";
  ctx.fill();
  ctx.restore();

  // 10. S-Curved Clavicles
  ctx.save();
  ctx.lineCap = "round";
  ([-1, 1] as const).forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(cx + side * s * 0.035, cy - s * 0.26);
    ctx.bezierCurveTo(
      cx + side * s * 0.15,
      cy - s * 0.295,
      cx + side * s * 0.26,
      cy - s * 0.25,
      cx + side * s * 0.39,
      cy - s * 0.285
    );
    ctx.strokeStyle = "rgba(230, 245, 255, 0.72)";
    ctx.lineWidth = Math.max(4, s * 0.028);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
    ctx.lineWidth = Math.max(1.4, s * 0.009);
    ctx.stroke();
  });
  ctx.restore();

  // 11. Subtle Radiographic Quantum Mottle
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const noise = (Math.random() - 0.5) * 10;
    d[i] = Math.min(255, Math.max(0, d[i] + noise));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + noise));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + noise * 1.15));
  }
  ctx.putImageData(imgData, 0, 0);

  // 12. PA Orientation Marker
  ctx.save();
  ctx.font = `700 ${Math.max(11, Math.round(s * 0.055))}px ui-monospace, monospace`;
  ctx.fillStyle = "rgba(235, 247, 255, 0.75)";
  ctx.fillText("L", cx + s * 0.38, cy - s * 0.35);
  ctx.restore();

  return off;
}

/**
 * Generates an Abdominal RUQ B-Mode Ultrasound (Curvilinear Sector)
 * with acoustic speckle, gallbladder + posterior acoustic enhancement, and kidney contour.
 */
function buildUltrasoundBuffer(w: number, h: number): {
  canvas: HTMLCanvasElement;
  originX: number;
  originY: number;
  innerR: number;
  outerR: number;
  halfAngle: number;
} {
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d");

  const originX = w * 0.5;
  const originY = -h * 0.14;
  const innerR = h * 0.24;
  const outerR = h * 1.04;
  const halfAngle = 0.58;

  if (!ctx) return { canvas: off, originX, originY, innerR, outerR, halfAngle };

  ctx.fillStyle = "#03070d";
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.beginPath();
  ctx.arc(originX, originY, outerR, Math.PI / 2 - halfAngle, Math.PI / 2 + halfAngle);
  ctx.arc(originX, originY, innerR, Math.PI / 2 + halfAngle, Math.PI / 2 - halfAngle, true);
  ctx.closePath();
  ctx.clip();

  const tissueGrad = ctx.createRadialGradient(
    originX,
    originY,
    innerR,
    originX,
    originY,
    outerR
  );
  tissueGrad.addColorStop(0, "#75919c");
  tissueGrad.addColorStop(0.12, "#4d6773");
  tissueGrad.addColorStop(0.45, "#3b525e");
  tissueGrad.addColorStop(0.78, "#253844");
  tissueGrad.addColorStop(1, "#0d1720");
  ctx.fillStyle = tissueGrad;
  ctx.fillRect(0, 0, w, h);

  [0.025, 0.055, 0.09].forEach((offset, idx) => {
    ctx.beginPath();
    ctx.arc(
      originX,
      originY,
      innerR + (outerR - innerR) * offset,
      Math.PI / 2 - halfAngle,
      Math.PI / 2 + halfAngle
    );
    ctx.strokeStyle =
      idx === 1 ? "rgba(215, 240, 248, 0.42)" : "rgba(170, 208, 222, 0.22)";
    ctx.lineWidth = idx === 1 ? 3 : 2;
    ctx.stroke();
  });

  const gbX = originX - w * 0.06;
  const gbY = h * 0.45;
  ctx.save();
  const enhGrad = ctx.createLinearGradient(gbX, gbY, gbX - w * 0.04, h * 0.92);
  enhGrad.addColorStop(0, "rgba(180, 225, 236, 0.34)");
  enhGrad.addColorStop(0.6, "rgba(145, 200, 216, 0.16)");
  enhGrad.addColorStop(1, "rgba(120, 180, 198, 0)");
  ctx.fillStyle = enhGrad;
  ctx.beginPath();
  ctx.moveTo(gbX - w * 0.075, gbY + h * 0.03);
  ctx.lineTo(gbX + w * 0.075, gbY + h * 0.02);
  ctx.lineTo(gbX + w * 0.11, h * 0.94);
  ctx.lineTo(gbX - w * 0.13, h * 0.94);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(gbX, gbY);
  ctx.rotate(-0.26);
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.088, h * 0.068, 0, 0, Math.PI * 2);
  const gbGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 0.09);
  gbGrad.addColorStop(0, "#020508");
  gbGrad.addColorStop(0.75, "#050b12");
  gbGrad.addColorStop(1, "#182834");
  ctx.fillStyle = gbGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(218, 242, 248, 0.65)";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  const kidX = originX + w * 0.11;
  const kidY = h * 0.61;
  ctx.save();
  ctx.translate(kidX, kidY);
  ctx.rotate(0.22);
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.11, h * 0.082, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(18, 30, 39, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(195, 228, 238, 0.45)";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.058, h * 0.032, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(205, 236, 245, 0.56)";
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(originX + w * 0.02, h * 0.34, w * 0.035, h * 0.014, 0.35, 0, Math.PI * 2);
  ctx.fillStyle = "#060c13";
  ctx.fill();
  ctx.strokeStyle = "rgba(225, 245, 250, 0.72)";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(originX - w * 0.06, h * 0.52, w * 0.25, 2.35, 3.35);
  ctx.strokeStyle = "rgba(235, 250, 255, 0.62)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Acoustic speckle noise
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (d[idx + 2] > 10) {
        const grain =
          (Math.random() - 0.48) * 42 +
          Math.sin(x * 0.45 + y * 0.18) * 8;
        d[idx] = Math.min(255, Math.max(0, d[idx] + grain * 0.85));
        d[idx + 1] = Math.min(255, Math.max(0, d[idx + 1] + grain * 0.98));
        d[idx + 2] = Math.min(255, Math.max(0, d[idx + 2] + grain));
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";
  ctx.lineWidth = 1;
  for (let a = -halfAngle; a <= halfAngle; a += 0.045) {
    const rad = Math.PI / 2 + a;
    ctx.beginPath();
    ctx.moveTo(originX + Math.cos(rad) * innerR, originY + Math.sin(rad) * innerR);
    ctx.lineTo(originX + Math.cos(rad) * outerR, originY + Math.sin(rad) * outerR);
    ctx.stroke();
  }

  ctx.restore();

  ctx.beginPath();
  ctx.arc(originX, originY, outerR, Math.PI / 2 - halfAngle, Math.PI / 2 + halfAngle);
  ctx.arc(originX, originY, innerR, Math.PI / 2 + halfAngle, Math.PI / 2 - halfAngle, true);
  ctx.closePath();
  ctx.strokeStyle = "rgba(76, 157, 160, 0.35)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  return { canvas: off, originX, originY, innerR, outerR, halfAngle };
}

function drawUltrasoundLiveHUD(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  meta: {
    originX: number;
    originY: number;
    innerR: number;
    outerR: number;
    halfAngle: number;
  }
) {
  const { originX, originY, innerR, outerR, halfAngle } = meta;

  ctx.save();
  ctx.beginPath();
  ctx.arc(originX, originY, outerR, Math.PI / 2 - halfAngle, Math.PI / 2 + halfAngle);
  ctx.arc(originX, originY, innerR, Math.PI / 2 + halfAngle, Math.PI / 2 - halfAngle, true);
  ctx.closePath();
  ctx.clip();

  const sweepAngle = Math.PI / 2 + Math.sin(time * 1.45) * (halfAngle * 0.92);
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.arc(originX, originY, outerR, sweepAngle - 0.08, sweepAngle + 0.08);
  ctx.closePath();
  const beamGrad = ctx.createRadialGradient(
    originX,
    originY,
    innerR,
    originX,
    originY,
    outerR
  );
  beamGrad.addColorStop(0, "rgba(116, 224, 228, 0.24)");
  beamGrad.addColorStop(0.7, "rgba(76, 157, 160, 0.10)");
  beamGrad.addColorStop(1, "rgba(76, 157, 160, 0)");
  ctx.fillStyle = beamGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(originX + Math.cos(sweepAngle) * innerR, originY + Math.sin(sweepAngle) * innerR);
  ctx.lineTo(originX + Math.cos(sweepAngle) * outerR, originY + Math.sin(sweepAngle) * outerR);
  ctx.strokeStyle = "rgba(165, 243, 252, 0.5)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const breathY = Math.sin(time * 1.5) * 2.2;
  const p1x = originX - w * 0.135;
  const p1y = h * 0.475 + breathY;
  const p2x = originX + w * 0.015;
  const p2y = h * 0.425 + breathY;

  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = "rgba(94, 234, 212, 0.78)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.stroke();
  ctx.setLineDash([]);

  [
    [p1x, p1y],
    [p2x, p2y],
  ].forEach(([px, py]) => {
    ctx.strokeStyle = "#5eead4";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px - 4.5, py);
    ctx.lineTo(px + 4.5, py);
    ctx.moveTo(px, py - 4.5);
    ctx.lineTo(px, py + 4.5);
    ctx.stroke();
  });

  ctx.font = "600 10px ui-monospace, monospace";
  ctx.fillStyle = "#5eead4";
  ctx.fillText("D1 6.42 cm", p2x + 8, p2y + 3);
  ctx.restore();

  const scaleX = w - 16;
  ctx.fillStyle = "rgba(148, 198, 212, 0.55)";
  ctx.font = "500 9px ui-monospace, monospace";
  for (let cm = 0; cm <= 16; cm += 2) {
    const ty = h * 0.12 + (cm / 16) * (h * 0.76);
    const major = cm % 4 === 0;
    ctx.fillRect(scaleX - (major ? 7 : 4), ty, major ? 7 : 4, 1);
    if (major) {
      ctx.fillText(`${cm}`, scaleX - 22, ty + 3);
    }
  }
  const focusY = h * 0.46;
  ctx.fillStyle = "#4c9da0";
  ctx.beginPath();
  ctx.moveTo(scaleX - 10, focusY);
  ctx.lineTo(scaleX - 3, focusY - 3.5);
  ctx.lineTo(scaleX - 3, focusY + 3.5);
  ctx.closePath();
  ctx.fill();

  const barX = 12;
  const barTop = h * 0.18;
  const barH = h * 0.56;
  const barGrad = ctx.createLinearGradient(0, barTop, 0, barTop + barH);
  barGrad.addColorStop(0, "#e2f3f7");
  barGrad.addColorStop(0.5, "#5e7f8c");
  barGrad.addColorStop(1, "#070e15");
  ctx.fillStyle = barGrad;
  ctx.fillRect(barX, barTop, 4, barH);
}

/* -------------------------------------------------------------------------- */
/*  OPTIMIZED SPLIT-BEAM COMPARISON LENS (LAZY-BUILT + OFF-SCREEN PAUSED)     */
/* -------------------------------------------------------------------------- */

interface SplitRadiologyCanvasProps {
  splitPercent: number;
}

export function SplitRadiologyCanvas({
  splitPercent,
}: SplitRadiologyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const splitRef = useRef(splitPercent);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    splitRef.current = splitPercent;
    redrawRef.current?.();
  }, [splitPercent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    let resizeTimer = 0;
    let isInView = false;
    let isTabVisible = !document.hidden;
    let w = 0;
    let h = 0;
    let xrayBuf: HTMLCanvasElement | null = null;
    let usgMeta: ReturnType<typeof buildUltrasoundBuffer> | null = null;
    let time = 0;
    let lastFrameTime = performance.now();

    const rebuildBuffers = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.floor(rect.width);
      const nextH = Math.floor(rect.height);
      if (nextW < 20 || nextH < 20) return;

      w = nextW;
      h = nextH;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Cap offscreen noise generation width to keep builds fast on ultrawide displays
      const bufScale = Math.min(1, 960 / w);
      const bw = Math.max(20, Math.round(w * bufScale));
      const bh = Math.max(20, Math.round(h * bufScale));

      xrayBuf = buildChestXrayBuffer(bw, bh);
      usgMeta = buildUltrasoundBuffer(bw, bh);
    };

    const drawCurrentFrame = () => {
      if (w < 20 || h < 20 || !xrayBuf || !usgMeta) return;

      const splitX = (splitRef.current / 100) * w;

      // 1. Right Base: Digital Chest PA X-Ray
      ctx.drawImage(xrayBuf, 0, 0, w, h);

      // 2. Clipped Left Layer: Live B-Mode Ultrasound
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, h);
      ctx.clip();

      const breathY = reducedMotion ? 0 : Math.sin(time * 1.4) * 2.2;
      ctx.fillStyle = "#03070d";
      ctx.fillRect(0, 0, splitX, h);
      ctx.drawImage(usgMeta.canvas, 0, breathY, w, h);

      // Scale HUD coordinates back to display space
      const scaleX = w / usgMeta.canvas.width;
      const scaleY = h / usgMeta.canvas.height;
      drawUltrasoundLiveHUD(ctx, w, h, time, {
        originX: usgMeta.originX * scaleX,
        originY: usgMeta.originY * scaleY,
        innerR: usgMeta.innerR * scaleY,
        outerR: usgMeta.outerR * scaleY,
        halfAngle: usgMeta.halfAngle,
      });
      ctx.restore();
    };

    redrawRef.current = () => {
      if (reducedMotion || !isInView) {
        drawCurrentFrame();
      }
    };

    const renderLoop = (now: number) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      time += dt;

      drawCurrentFrame();

      if (isInView && isTabVisible && !reducedMotion) {
        animId = requestAnimationFrame(renderLoop);
      } else {
        animId = 0;
      }
    };

    const syncLoop = () => {
      if (isInView && (!xrayBuf || !usgMeta)) {
        rebuildBuffers();
        drawCurrentFrame();
      }

      const shouldRun = isInView && isTabVisible && !reducedMotion;
      if (shouldRun && animId === 0) {
        lastFrameTime = performance.now();
        animId = requestAnimationFrame(renderLoop);
      } else if (!shouldRun && animId !== 0) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    // Pre-build 300px before viewport so it's ready before scroll hits, paused off-screen
    const io = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        syncLoop();
      },
      { rootMargin: "300px 0px" }
    );
    io.observe(canvas);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Debounce resize so pixel noise isn't regenerated on every pixel of window drag
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!isInView && !xrayBuf) return;
        rebuildBuffers();
        drawCurrentFrame();
      }, 140);
    });
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(resizeTimer);
      redrawRef.current = null;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
}