"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import gsap from "gsap";

const MACHINES = [
  { id: 0, code: "01", label: "Samsung V8 USG", subtitle: "Premium Ultrasound System" },
  { id: 1, code: "02", label: "Digital X-Ray (DR)", subtitle: "Flat-Panel Radiography Suite" },
] as const;

/* -------------------------------------------------------------------------- */
/*  PROCEDURAL STUDIO TEXTURES (LIVE USG SCREEN, TOUCHSCREEN, X-RAY HUD)      */
/* -------------------------------------------------------------------------- */

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, "rgba(15, 26, 61, 0.26)");
  grad.addColorStop(0.55, "rgba(15, 26, 61, 0.10)");
  grad.addColorStop(1, "rgba(15, 26, 61, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createV8MonitorTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const update = (time: number) => {
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, 512, 300);

    // Top Samsung Header Bar
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 512, 26);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 11px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("SAMSUNG V8", 12, 17);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px ui-monospace, monospace";
    ctx.fillText("SHREE IMAGING CENTRE  •  CA1-7S ABD  •  MI 0.8  TIs 0.4", 102, 17);

    // Left Thumbnail Strip
    ctx.fillStyle = "#0b1220";
    ctx.fillRect(0, 26, 66, 274);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#111c30";
      ctx.fillRect(8, 36 + i * 60, 50, 48);
      ctx.strokeStyle = i === 0 ? "#4c9da0" : "#1e293b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(8, 36 + i * 60, 50, 48);
      ctx.beginPath();
      ctx.moveTo(33, 42 + i * 60);
      ctx.arc(33, 42 + i * 60, 32, 1.05, 2.09);
      ctx.closePath();
      ctx.fillStyle = "rgba(120, 175, 190, 0.28)";
      ctx.fill();
    }

    // Center Live B-Mode Curvilinear Ultrasound Cone
    const ox = 278;
    const oy = 18;
    const innerR = 46;
    const outerR = 258;
    const half = 0.62;

    ctx.save();
    ctx.beginPath();
    ctx.arc(ox, oy, outerR, Math.PI / 2 - half, Math.PI / 2 + half);
    ctx.arc(ox, oy, innerR, Math.PI / 2 + half, Math.PI / 2 - half, true);
    ctx.closePath();
    ctx.clip();

    const grad = ctx.createRadialGradient(ox, oy, innerR, ox, oy, outerR);
    grad.addColorStop(0, "#7f9ca8");
    grad.addColorStop(0.25, "#46606d");
    grad.addColorStop(0.65, "#263844");
    grad.addColorStop(1, "#0a121b");
    ctx.fillStyle = grad;
    ctx.fillRect(70, 26, 400, 274);

    const breath = Math.sin(time * 1.6) * 2.5;
    ctx.fillStyle = "rgba(180, 224, 236, 0.22)";
    ctx.beginPath();
    ctx.moveTo(234, 152 + breath);
    ctx.lineTo(286, 146 + breath);
    ctx.lineTo(304, 280);
    ctx.lineTo(212, 280);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(258, 146 + breath);
    ctx.rotate(-0.22);
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 21, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#040910";
    ctx.fill();
    ctx.strokeStyle = "rgba(215, 240, 248, 0.68)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(328, 186 + breath * 0.7);
    ctx.rotate(0.2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 22, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(16, 28, 38, 0.68)";
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(200, 232, 244, 0.52)";
    ctx.fill();
    ctx.restore();

    const sweep = Math.PI / 2 + Math.sin(time * 1.8) * (half * 0.92);
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.arc(ox, oy, outerR, sweep - 0.08, sweep + 0.08);
    ctx.closePath();
    ctx.fillStyle = "rgba(94, 234, 212, 0.22)";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(ox + Math.cos(sweep) * innerR, oy + Math.sin(sweep) * innerR);
    ctx.lineTo(ox + Math.cos(sweep) * outerR, oy + Math.sin(sweep) * outerR);
    ctx.strokeStyle = "rgba(165, 243, 252, 0.72)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = "#5eead4";
    ctx.lineWidth = 1.3;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(226, 152 + breath);
    ctx.lineTo(290, 140 + breath);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.fillStyle = "#64748b";
    ctx.font = "9px ui-monospace, monospace";
    for (let cm = 0; cm <= 16; cm += 4) {
      const y = 46 + (cm / 16) * 224;
      ctx.fillRect(466, y, 7, 1.5);
      ctx.fillText(`${cm}cm`, 478, y + 3);
    }

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}

function createV8TouchscreenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#0c1322";
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = "#162238";
  ctx.fillRect(0, 0, 512, 34);
  const tabs = ["2D B-Mode", "Color", "PW Doppler", "3D / 4D", "ElastoScan", "Measure"];
  tabs.forEach((label, idx) => {
    const x = 10 + idx * 82;
    ctx.fillStyle = idx === 0 ? "#4c9da0" : "#1e293b";
    ctx.fillRect(x, 6, 76, 22);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 9px ui-sans-serif, sans-serif";
    ctx.fillText(label, x + 8, 20);
  });

  const keys = [
    "ClearVision", "S-Harmonic", "HQ-Vision", "Focus Pos",
    "Freq: Gen", "Dynamic Rng", "Gray Map", "Persistence",
    "Dual Live", "Biopsy", "Auto IMT", "QuickScan",
  ];
  keys.forEach((k, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 14 + col * 122;
    const y = 48 + row * 52;
    ctx.fillStyle = i === 0 || i === 11 ? "#1b3a4b" : "#131e33";
    ctx.fillRect(x, y, 112, 42);
    ctx.strokeStyle = i === 0 || i === 11 ? "#4c9da0" : "#26354d";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, 112, 42);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 10px ui-sans-serif, sans-serif";
    ctx.fillText(k, x + 10, y + 25);
  });

  for (let i = 0; i < 6; i++) {
    const x = 44 + i * 84;
    ctx.beginPath();
    ctx.arc(x, 226, 15, 0, Math.PI * 2);
    ctx.strokeStyle = "#5ca7d4";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#94a3b8";
    ctx.font = "9px ui-monospace, monospace";
    ctx.fillText(`G${i + 1}`, x - 7, 229);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createXrayTubeDisplayTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#081224";
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = "#4c9da0";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 152);

  ctx.fillStyle = "#5ca7d4";
  ctx.font = "bold 14px ui-monospace, monospace";
  ctx.fillText("DR SYSTEM READY", 18, 30);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px ui-monospace, monospace";
  ctx.fillText("110", 18, 78);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 14px ui-monospace, monospace";
  ctx.fillText("kVp", 88, 78);

  ctx.fillStyle = "#5eead4";
  ctx.font = "bold 32px ui-monospace, monospace";
  ctx.fillText("2.4", 142, 78);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 14px ui-monospace, monospace";
  ctx.fillText("mAs", 204, 78);

  ctx.fillStyle = "#162440";
  ctx.fillRect(16, 102, 224, 40);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 13px ui-monospace, monospace";
  ctx.fillText("SID: 100 cm   ANGLE: 0.0°", 26, 127);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDetectorGridTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#dce6ef";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#243673";
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, 220, 220);

  ctx.strokeStyle = "rgba(36, 54, 115, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(128, 18);
  ctx.lineTo(128, 238);
  ctx.moveTo(18, 128);
  ctx.lineTo(238, 128);
  ctx.stroke();

  [
    [76, 86],
    [180, 86],
    [128, 166],
  ].forEach(([x, y]) => {
    ctx.strokeStyle = "#4c9da0";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x - 16, y - 22, 32, 44);
  });

  ctx.fillStyle = "#243673";
  ctx.font = "bold 11px ui-monospace, monospace";
  ctx.fillText("17x17 FPD DIGITAL", 68, 248);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  SHARED INDUSTRIAL PBR MATERIALS                                           */
/* -------------------------------------------------------------------------- */

function createMedicalMaterials() {
  return {
    medicalWhite: new THREE.MeshPhysicalMaterial({
      color: 0xf4f7fb,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
    }),
    pearlSilver: new THREE.MeshPhysicalMaterial({
      color: 0xdbe3ec,
      roughness: 0.3,
      metalness: 0.25,
      clearcoat: 0.35,
    }),
    darkChassis: new THREE.MeshPhysicalMaterial({
      color: 0x1c2536,
      roughness: 0.42,
      metalness: 0.22,
      clearcoat: 0.2,
    }),
    matteCharcoal: new THREE.MeshStandardMaterial({
      color: 0x111722,
      roughness: 0.68,
      metalness: 0.1,
    }),
    brushedMetal: new THREE.MeshStandardMaterial({
      color: 0xb9c5d4,
      roughness: 0.22,
      metalness: 0.88,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe6eef6,
      roughness: 0.1,
      metalness: 0.96,
    }),
    carbonTable: new THREE.MeshPhysicalMaterial({
      color: 0x161f2e,
      roughness: 0.32,
      metalness: 0.15,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x0d1117,
      roughness: 0.85,
      metalness: 0.05,
    }),
    accentTeal: new THREE.MeshStandardMaterial({
      color: 0x4c9da0,
      emissive: 0x266568,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.1,
    }),
    accentNavy: new THREE.MeshPhysicalMaterial({
      color: 0x243673,
      roughness: 0.3,
      metalness: 0.2,
      clearcoat: 0.5,
    }),
    keyBacklight: new THREE.MeshStandardMaterial({
      color: 0x263248,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.22,
      roughness: 0.4,
    }),
  };
}

/* -------------------------------------------------------------------------- */
/*  MODEL 1: SAMSUNG V8 ULTRASOUND SYSTEM                                     */
/* -------------------------------------------------------------------------- */

function buildSamsungV8(
  mats: ReturnType<typeof createMedicalMaterials>,
  monitorTex: THREE.CanvasTexture,
  touchTex: THREE.CanvasTexture
): THREE.Group {
  const root = new THREE.Group();

  const basePlate = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.16, 1.32, 3, 0.05),
    mats.darkChassis
  );
  basePlate.position.set(0, -1.16, 0.04);
  root.add(basePlate);

  const baseSkirt = new THREE.Mesh(
    new RoundedBoxGeometry(1.08, 0.12, 1.18, 3, 0.04),
    mats.medicalWhite
  );
  baseSkirt.position.set(0, -1.04, 0.02);
  root.add(baseSkirt);

  const casterCoords: [number, number][] = [
    [-0.46, 0.52],
    [0.46, 0.52],
    [-0.46, -0.44],
    [0.46, -0.44],
  ];
  casterCoords.forEach(([cx, cz]) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(cx, -1.32, cz);

    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.07, 20),
      mats.rubber
    );
    wheel.rotation.z = Math.PI / 2;
    wheelGroup.add(wheel);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.076, 14),
      mats.brushedMetal
    );
    hub.rotation.z = Math.PI / 2;
    wheelGroup.add(hub);

    const fork = new THREE.Mesh(
      new RoundedBoxGeometry(0.11, 0.13, 0.11, 2, 0.02),
      mats.brushedMetal
    );
    fork.position.y = 0.07;
    wheelGroup.add(fork);

    if (cz > 0) {
      const pedal = new THREE.Mesh(
        new RoundedBoxGeometry(0.06, 0.022, 0.11, 2, 0.008),
        mats.accentTeal
      );
      pedal.position.set(0, 0.04, 0.08);
      pedal.rotation.x = 0.25;
      wheelGroup.add(pedal);
    }

    root.add(wheelGroup);
  });

  const coreBody = new THREE.Mesh(
    new RoundedBoxGeometry(0.84, 1.18, 0.92, 4, 0.08),
    mats.medicalWhite
  );
  coreBody.position.set(0, -0.42, -0.05);
  root.add(coreBody);

  const frontBay = new THREE.Mesh(
    new RoundedBoxGeometry(0.68, 0.78, 0.12, 3, 0.03),
    mats.darkChassis
  );
  frontBay.position.set(0, -0.5, 0.39);
  root.add(frontBay);

  for (let i = 0; i < 4; i++) {
    const port = new THREE.Mesh(
      new RoundedBoxGeometry(0.11, 0.2, 0.05, 2, 0.015),
      mats.matteCharcoal
    );
    port.position.set(-0.225 + i * 0.15, -0.34, 0.45);
    root.add(port);

    const portLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.012, 0.02),
      mats.accentTeal
    );
    portLed.position.set(-0.225 + i * 0.15, -0.22, 0.46);
    root.add(portLed);
  }

  ([-1, 1] as const).forEach((side) => {
    const trim = new THREE.Mesh(
      new RoundedBoxGeometry(0.06, 1.04, 0.74, 3, 0.025),
      mats.pearlSilver
    );
    trim.position.set(side * 0.42, -0.42, -0.04);
    root.add(trim);
  });

  const liftColumn = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, 0.56, 0.34, 3, 0.04),
    mats.brushedMetal
  );
  liftColumn.position.set(0, 0.22, -0.06);
  root.add(liftColumn);

  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0, 0.36, 0.28);
  root.add(consoleGroup);

  const consoleShell = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 0.13, 0.86, 3, 0.05),
    mats.medicalWhite
  );
  consoleGroup.add(consoleShell);

  const deckPlate = new THREE.Mesh(
    new RoundedBoxGeometry(1.26, 0.03, 0.68, 2, 0.02),
    mats.darkChassis
  );
  deckPlate.position.set(0, 0.062, 0.02);
  consoleGroup.add(deckPlate);

  const handleBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.96, 14),
    mats.chrome
  );
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, -0.01, 0.5);
  consoleGroup.add(handleBar);

  ([-0.46, 0.46] as const).forEach((hx) => {
    const strut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.14, 12),
      mats.chrome
    );
    strut.rotation.x = Math.PI / 2;
    strut.position.set(hx, -0.01, 0.43);
    consoleGroup.add(strut);
  });

  const trackball = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 20, 20),
    mats.pearlSilver
  );
  trackball.position.set(0.02, 0.075, 0.16);
  consoleGroup.add(trackball);

  const trackballRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.01, 10, 28),
    mats.accentTeal
  );
  trackballRing.rotation.x = Math.PI / 2;
  trackballRing.position.set(0.02, 0.08, 0.16);
  consoleGroup.add(trackballRing);

  const dialPositions: [number, number, number][] = [
    [-0.18, 0.095, 0.14],
    [0.22, 0.095, 0.14],
    [0.36, 0.095, 0.18],
    [0.36, 0.095, 0.02],
    [-0.36, 0.095, 0.18],
  ];
  dialPositions.forEach(([dx, dy, dz]) => {
    const knob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.04, 0.036, 16),
      mats.brushedMetal
    );
    knob.position.set(dx, dy, dz);
    consoleGroup.add(knob);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.008, 16),
      mats.matteCharcoal
    );
    cap.position.set(dx, dy + 0.019, dz);
    consoleGroup.add(cap);
  });

  for (let s = 0; s < 8; s++) {
    const sz = -0.08 + s * 0.036;
    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.006, 0.008),
      mats.matteCharcoal
    );
    slot.position.set(-0.47, 0.08, sz);
    consoleGroup.add(slot);

    const sliderKnob = new THREE.Mesh(
      new RoundedBoxGeometry(0.032, 0.022, 0.018, 2, 0.005),
      mats.pearlSilver
    );
    sliderKnob.position.set(-0.47 + Math.sin(s * 0.65) * 0.032, 0.09, sz);
    consoleGroup.add(sliderKnob);
  }

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      const key = new THREE.Mesh(
        new RoundedBoxGeometry(0.052, 0.018, 0.038, 2, 0.005),
        mats.keyBacklight
      );
      key.position.set(-0.28 + col * 0.068, 0.084, -0.02 + row * 0.056);
      consoleGroup.add(key);
    }
  }

  const touchFrame = new THREE.Group();
  touchFrame.position.set(0, 0.21, -0.22);
  touchFrame.rotation.x = -0.48;
  consoleGroup.add(touchFrame);

  const touchBezel = new THREE.Mesh(
    new RoundedBoxGeometry(0.92, 0.44, 0.04, 3, 0.018),
    mats.darkChassis
  );
  touchFrame.add(touchBezel);

  const touchScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.37),
    new THREE.MeshBasicMaterial({ map: touchTex })
  );
  touchScreen.position.z = 0.022;
  touchFrame.add(touchScreen);

  const probeConfigs = [
    { x: -0.78, z: 0.16, type: "convex" as const, portX: -0.225 },
    { x: -0.78, z: -0.1, type: "linear" as const, portX: -0.075 },
    { x: 0.78, z: 0.16, type: "convex" as const, portX: 0.075 },
    { x: 0.78, z: -0.1, type: "endo" as const, portX: 0.225 },
  ];

  probeConfigs.forEach((cfg) => {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.055, 0.12, 16, 1, true),
      mats.pearlSilver
    );
    cup.position.set(cfg.x, 0.01, cfg.z);
    consoleGroup.add(cup);

    const probe = new THREE.Group();
    probe.position.set(cfg.x, 0.14, cfg.z);
    probe.rotation.z = cfg.x < 0 ? 0.14 : -0.14;

    if (cfg.type === "convex") {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.034, 0.022, 0.18, 14),
        mats.medicalWhite
      );
      probe.add(handle);
      const lens = new THREE.Mesh(
        new RoundedBoxGeometry(0.11, 0.06, 0.042, 2, 0.02),
        mats.darkChassis
      );
      lens.position.y = 0.1;
      probe.add(lens);
    } else if (cfg.type === "linear") {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.02, 0.17, 14),
        mats.medicalWhite
      );
      probe.add(handle);
      const head = new THREE.Mesh(
        new RoundedBoxGeometry(0.1, 0.042, 0.028, 2, 0.01),
        mats.darkChassis
      );
      head.position.y = 0.095;
      probe.add(head);
    } else {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.022, 0.14, 12),
        mats.medicalWhite
      );
      probe.add(base);
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.013, 0.016, 0.28, 12),
        mats.pearlSilver
      );
      shaft.position.y = 0.19;
      probe.add(shaft);
    }
    consoleGroup.add(probe);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cfg.x, 0.32, cfg.z + 0.28),
      new THREE.Vector3(cfg.x * 0.92, -0.32, cfg.z + 0.36),
      new THREE.Vector3(cfg.portX * 1.45, -0.68, 0.56),
      new THREE.Vector3(cfg.portX, -0.36, 0.46),
    ]);
    const cable = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.013, 7, false),
      mats.rubber
    );
    root.add(cable);
  });

  const gelBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.042, 0.16, 14),
    mats.accentTeal
  );
  gelBottle.position.set(0.68, 0.13, 0.32);
  consoleGroup.add(gelBottle);

  const armBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 0.32, 16),
    mats.brushedMetal
  );
  armBase.position.set(0, 0.62, -0.14);
  root.add(armBase);

  const armUpper = new THREE.Mesh(
    new RoundedBoxGeometry(0.11, 0.44, 0.08, 2, 0.025),
    mats.medicalWhite
  );
  armUpper.position.set(0, 0.9, -0.19);
  armUpper.rotation.x = 0.2;
  root.add(armUpper);

  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0, 1.15, -0.02);
  monitorGroup.rotation.x = -0.06;
  root.add(monitorGroup);

  const monitorHousing = new THREE.Mesh(
    new RoundedBoxGeometry(1.56, 0.94, 0.065, 3, 0.022),
    mats.darkChassis
  );
  monitorGroup.add(monitorHousing);

  const monitorBack = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 0.86, 0.035, 3, 0.02),
    mats.medicalWhite
  );
  monitorBack.position.z = -0.035;
  monitorGroup.add(monitorBack);

  const displayPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.46, 0.84),
    new THREE.MeshBasicMaterial({ map: monitorTex })
  );
  displayPlane.position.z = 0.035;
  monitorGroup.add(displayPlane);

  const monitorLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.012, 0.01),
    mats.accentTeal
  );
  monitorLed.position.set(0, -0.445, 0.035);
  monitorGroup.add(monitorLed);

  return root;
}

/* -------------------------------------------------------------------------- */
/*  MODEL 2: DIGITAL RADIOGRAPHY (DR) X-RAY SUITE                             */
/* -------------------------------------------------------------------------- */

function buildDigitalXraySuite(
  mats: ReturnType<typeof createMedicalMaterials>,
  tubeHudTex: THREE.CanvasTexture,
  detectorTex: THREE.CanvasTexture
): { group: THREE.Group; beamMesh: THREE.Mesh } {
  const root = new THREE.Group();

  const trackRail = new THREE.Mesh(
    new RoundedBoxGeometry(2.65, 0.045, 0.42, 2, 0.01),
    mats.brushedMetal
  );
  trackRail.position.set(-0.08, -1.24, -0.52);
  root.add(trackRail);

  const tableGroup = new THREE.Group();
  tableGroup.position.set(-0.22, -0.52, 0.16);
  root.add(tableGroup);

  const tableBase = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.11, 0.68, 3, 0.03),
    mats.darkChassis
  );
  tableBase.position.set(0, -0.68, 0);
  tableGroup.add(tableBase);

  ([-0.24, 0, 0.24] as const).forEach((px) => {
    const pedal = new THREE.Mesh(
      new RoundedBoxGeometry(0.14, 0.03, 0.12, 2, 0.01),
      mats.brushedMetal
    );
    pedal.position.set(px, -0.68, 0.36);
    tableGroup.add(pedal);
  });

  const pedestal = new THREE.Mesh(
    new RoundedBoxGeometry(0.76, 0.68, 0.52, 3, 0.05),
    mats.medicalWhite
  );
  pedestal.position.set(0, -0.29, 0);
  tableGroup.add(pedestal);

  const pedestalStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.77, 0.035, 0.53),
    mats.accentNavy
  );
  pedestalStripe.position.set(0, -0.1, 0);
  tableGroup.add(pedestalStripe);

  const buckyCabinet = new THREE.Mesh(
    new RoundedBoxGeometry(0.78, 0.11, 0.64, 2, 0.02),
    mats.pearlSilver
  );
  buckyCabinet.position.set(0.06, 0.07, 0);
  tableGroup.add(buckyCabinet);

  const tabletop = new THREE.Mesh(
    new RoundedBoxGeometry(2.05, 0.065, 0.78, 3, 0.022),
    mats.carbonTable
  );
  tabletop.position.set(0.05, 0.17, 0);
  tableGroup.add(tabletop);

  ([-0.395, 0.395] as const).forEach((rz) => {
    const rail = new THREE.Mesh(
      new RoundedBoxGeometry(2.02, 0.032, 0.022, 2, 0.008),
      mats.chrome
    );
    rail.position.set(0.05, 0.165, rz);
    tableGroup.add(rail);
  });

  const laserMat = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.78,
  });
  const laserX = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.008), laserMat);
  laserX.rotation.x = -Math.PI / 2;
  laserX.position.set(0.06, 0.205, 0);
  tableGroup.add(laserX);

  const laserZ = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.42), laserMat);
  laserZ.rotation.x = -Math.PI / 2;
  laserZ.position.set(0.06, 0.205, 0);
  tableGroup.add(laserZ);

  const colX = -0.16;
  const colZ = -0.52;

  const colCarriage = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.18, 0.46, 2, 0.03),
    mats.darkChassis
  );
  colCarriage.position.set(colX, -1.12, colZ);
  root.add(colCarriage);

  const mainColumn = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 2.38, 0.26, 3, 0.04),
    mats.medicalWhite
  );
  mainColumn.position.set(colX, 0.09, colZ);
  root.add(mainColumn);

  ([-0.075, 0.075] as const).forEach((rx) => {
    const guide = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 2.26, 10),
      mats.chrome
    );
    guide.position.set(colX + rx, 0.09, colZ + 0.135);
    root.add(guide);
  });

  const vertSlide = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.36, 0.34, 2, 0.035),
    mats.pearlSilver
  );
  vertSlide.position.set(colX, 0.76, colZ + 0.04);
  root.add(vertSlide);

  const crossArm = new THREE.Mesh(
    new RoundedBoxGeometry(0.16, 0.16, 0.76, 2, 0.03),
    mats.medicalWhite
  );
  crossArm.position.set(colX, 0.76, colZ + 0.46);
  root.add(crossArm);

  const tubeHead = new THREE.Group();
  tubeHead.position.set(colX, 0.76, 0.16);
  root.add(tubeHead);

  const tubeBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.165, 0.62, 24),
    mats.medicalWhite
  );
  tubeBarrel.rotation.z = Math.PI / 2;
  tubeHead.add(tubeBarrel);

  ([-0.32, 0.32] as const).forEach((ex) => {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.165, 0.05, 20),
      mats.darkChassis
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.x = ex;
    tubeHead.add(cap);

    const socket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.08, 14),
      mats.brushedMetal
    );
    socket.position.set(ex * 0.72, 0.16, -0.02);
    tubeHead.add(socket);
  });

  for (let f = -3; f <= 3; f++) {
    const fin = new THREE.Mesh(
      new THREE.TorusGeometry(0.166, 0.006, 8, 24),
      mats.brushedMetal
    );
    fin.rotation.y = Math.PI / 2;
    fin.position.x = f * 0.065;
    tubeHead.add(fin);
  }

  const hudBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.34, 0.22, 0.07, 2, 0.02),
    mats.darkChassis
  );
  hudBox.position.set(0, 0.03, 0.18);
  tubeHead.add(hudBox);

  const hudScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.17),
    new THREE.MeshBasicMaterial({ map: tubeHudTex })
  );
  hudScreen.position.set(0, 0.03, 0.217);
  tubeHead.add(hudScreen);

  ([-0.24, 0.24] as const).forEach((hx) => {
    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.017, 0.017, 0.24, 12),
      mats.chrome
    );
    grip.position.set(hx, -0.02, 0.2);
    tubeHead.add(grip);

    ([-0.1, 0.1] as const).forEach((hy) => {
      const mount = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.09, 10),
        mats.darkChassis
      );
      mount.rotation.x = Math.PI / 2;
      mount.position.set(hx, hy - 0.02, 0.16);
      tubeHead.add(mount);
    });
  });

  const collimator = new THREE.Mesh(
    new RoundedBoxGeometry(0.27, 0.2, 0.27, 2, 0.025),
    mats.pearlSilver
  );
  collimator.position.set(0, -0.23, 0);
  tubeHead.add(collimator);

  ([-0.08, 0.08] as const).forEach((kx) => {
    const knob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.032, 0.032, 14),
      mats.darkChassis
    );
    knob.rotation.x = Math.PI / 2;
    knob.position.set(kx, -0.22, 0.145);
    tubeHead.add(knob);
  });

  const beamGeo = new THREE.ConeGeometry(0.32, 0.96, 4, 1, true);
  beamGeo.rotateY(Math.PI / 4);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x4c9da0,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.set(0, -0.81, 0);
  tubeHead.add(beamMesh);

  ([-0.22, 0.22] as const).forEach((cx) => {
    const hvCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(colX + cx, 0.96, 0.14),
      new THREE.Vector3(colX + cx * 1.4, 1.36, -0.14),
      new THREE.Vector3(colX + cx * 0.7, 1.24, -0.58),
      new THREE.Vector3(colX + cx * 0.35, 0.84, -0.62),
    ]);
    const hvCable = new THREE.Mesh(
      new THREE.TubeGeometry(hvCurve, 22, 0.022, 8, false),
      mats.rubber
    );
    root.add(hvCable);
  });

  const wallGroup = new THREE.Group();
  wallGroup.position.set(1.28, -0.05, -0.06);
  wallGroup.rotation.y = -0.35;
  root.add(wallGroup);

  const wallBase = new THREE.Mesh(
    new RoundedBoxGeometry(0.52, 0.09, 0.56, 2, 0.025),
    mats.darkChassis
  );
  wallBase.position.set(0, -1.16, 0);
  wallGroup.add(wallBase);

  const wallColumn = new THREE.Mesh(
    new RoundedBoxGeometry(0.2, 2.28, 0.2, 2, 0.03),
    mats.medicalWhite
  );
  wallColumn.position.set(0, 0.01, -0.12);
  wallGroup.add(wallColumn);

  const detectorFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.68, 0.72, 0.12, 2, 0.025),
    mats.darkChassis
  );
  detectorFrame.position.set(0, 0.28, 0.05);
  wallGroup.add(detectorFrame);

  const detectorFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.64),
    new THREE.MeshStandardMaterial({
      map: detectorTex,
      roughness: 0.32,
      metalness: 0.08,
    })
  );
  detectorFace.position.set(0, 0.28, 0.112);
  wallGroup.add(detectorFace);

  const patientGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.54, 12),
    mats.chrome
  );
  patientGrip.rotation.z = Math.PI / 2;
  patientGrip.position.set(0, 0.74, 0.12);
  wallGroup.add(patientGrip);

  return { group: root, beamMesh };
}

/* -------------------------------------------------------------------------- */
/*  OPTIMIZED INTERACTIVE 3D STAGE COMPONENT                                  */
/* -------------------------------------------------------------------------- */

export function MedicalMachines3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const switchFnRef = useRef<((idx: number) => void) | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const getAdaptiveDpr = () =>
      Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);

    // 1. Renderer with Studio Tone Mapping & Locked CSS Containment
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(getAdaptiveDpr());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    // 2. Scene & Studio RoomEnvironment (disposing temporary envScene immediately)
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTarget = pmrem.fromScene(envScene, 0.04);
    envScene.dispose();
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;

    // 3. Telephoto Studio Camera
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0.6, 7.55);
    camera.lookAt(0, 0.06, 0);

    // 4. Studio 3-Point + Brand Rim Lighting
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(4.5, 6.5, 5.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.75);
    fillLight.position.set(-5.0, 2.5, 4.0);
    scene.add(fillLight);

    const tealRim = new THREE.DirectionalLight(0x4c9da0, 1.1);
    tealRim.position.set(-3.5, 3.0, -5.0);
    scene.add(tealRim);

    const skyRim = new THREE.DirectionalLight(0x5ca7d4, 0.85);
    skyRim.position.set(4.0, 1.5, -4.5);
    scene.add(skyRim);

    // 5. Build Both Machines + Floating Contact Shadow
    const mats = createMedicalMaterials();
    const v8Monitor = createV8MonitorTexture();
    const v8TouchTex = createV8TouchscreenTexture();
    const xrayHudTex = createXrayTubeDisplayTexture();
    const detectorTex = createDetectorGridTexture();
    const shadowTex = createContactShadowTexture();

    const stagePivot = new THREE.Group();
    scene.add(stagePivot);

    const v8Machine = buildSamsungV8(mats, v8Monitor.texture, v8TouchTex);
    v8Machine.scale.setScalar(0.88);
    v8Machine.rotation.y = -0.45;
    stagePivot.add(v8Machine);

    const { group: xrayMachine, beamMesh } = buildDigitalXraySuite(
      mats,
      xrayHudTex,
      detectorTex
    );
    xrayMachine.scale.setScalar(0.0001);
    xrayMachine.visible = false;
    xrayMachine.rotation.y = -0.55;
    stagePivot.add(xrayMachine);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 2.7),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.36;
    scene.add(shadowPlane);

    // 6. Lifecycle & Visibility Controls (Zero CPU/GPU use when off-screen or tab hidden)
    let isInView = true;
    let isTabVisible = !document.hidden;
    let isContextLost = false;
    let animId = 0;
    let time = 0;
    let lastFrameTime = performance.now();
    let lastMonitorUpdate = 0;
    let isDragging = false;
    let lastX = 0;
    let dragRotY = 0;
    const hoverTarget = { x: 0, y: 0 };
    const hoverCurrent = { x: 0, y: 0 };

    const renderFrame = (now: number) => {
      if (isContextLost) return;

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      time += dt;

      const damp = 1 - Math.exp(-4.2 * dt);
      hoverCurrent.x += (hoverTarget.x - hoverCurrent.x) * damp;
      hoverCurrent.y += (hoverTarget.y - hoverCurrent.y) * damp;

      if (!reducedMotion) {
        stagePivot.position.y = Math.sin(time * 1.35) * 0.095;
        const idleSpin = Math.sin(time * 0.42) * 0.34;
        stagePivot.rotation.y = idleSpin + dragRotY + hoverCurrent.x;
        stagePivot.rotation.x = hoverCurrent.y;

        const shadowScale = 1 - Math.sin(time * 1.35) * 0.05;
        shadowPlane.scale.set(shadowScale, shadowScale, 1);

        // Throttle 2D -> WebGL monitor texture upload to ~15 FPS (75% less GPU traffic)
        if (v8Machine.visible && time - lastMonitorUpdate >= 0.065) {
          v8Monitor.update(time);
          lastMonitorUpdate = time;
        }

        if (xrayMachine.visible) {
          const mat = beamMesh.material as THREE.MeshBasicMaterial;
          mat.opacity = 0.1 + Math.sin(time * 2.4) * 0.035;
        }
      } else {
        stagePivot.rotation.y = dragRotY;
      }

      renderer.render(scene, camera);

      if (isInView && isTabVisible && !reducedMotion && !isContextLost) {
        animId = requestAnimationFrame(renderFrame);
      } else {
        animId = 0;
      }
    };

    const syncLoop = () => {
      const shouldRun =
        isInView && isTabVisible && !reducedMotion && !isContextLost;
      if (shouldRun && animId === 0) {
        lastFrameTime = performance.now();
        animId = requestAnimationFrame(renderFrame);
      } else if (!shouldRun && animId !== 0) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    // 7. Smooth Cinematic Machine Switcher
    const models = [v8Machine, xrayMachine];
    const baseScales = [0.88, 0.78];
    const baseRotY = [-0.45, -0.32];
    let currentIdx = 0;

    const switchTo = (nextIdx: number) => {
      if (nextIdx === currentIdx) return;
      const outObj = models[currentIdx];
      const inObj = models[nextIdx];
      currentIdx = nextIdx;
      setActiveIndex(nextIdx);

      gsap.killTweensOf([outObj.scale, outObj.rotation, outObj.position]);
      gsap.killTweensOf([inObj.scale, inObj.rotation, inObj.position]);

      if (reducedMotion) {
        outObj.visible = false;
        outObj.scale.setScalar(0.0001);
        inObj.visible = true;
        inObj.scale.setScalar(baseScales[nextIdx]);
        inObj.rotation.y = baseRotY[nextIdx];
        inObj.position.y = 0;
        renderer.render(scene, camera);
        return;
      }

      gsap.to(outObj.scale, {
        x: 0.0001,
        y: 0.0001,
        z: 0.0001,
        duration: 0.55,
        ease: "power3.in",
        onComplete: () => {
          outObj.visible = false;
        },
      });
      gsap.to(outObj.rotation, {
        y: outObj.rotation.y + 0.85,
        duration: 0.55,
        ease: "power3.in",
      });

      inObj.visible = true;
      inObj.scale.setScalar(0.0001);
      inObj.rotation.y = baseRotY[nextIdx] - 0.9;
      inObj.position.y = -0.3;

      const targetScale = baseScales[nextIdx];
      gsap.to(inObj.scale, {
        x: targetScale,
        y: targetScale,
        z: targetScale,
        duration: 0.8,
        delay: 0.22,
        ease: "power3.out",
      });
      gsap.to(inObj.rotation, {
        y: baseRotY[nextIdx],
        duration: 0.9,
        delay: 0.22,
        ease: "power3.out",
      });
      gsap.to(inObj.position, {
        y: 0,
        duration: 0.85,
        delay: 0.22,
        ease: "power3.out",
      });
    };

    let autoTimer = window.setInterval(() => {
      if (!reducedMotion && isInView && isTabVisible && !isDragging) {
        switchTo(currentIdx === 0 ? 1 : 0);
      }
    }, 8000);

    switchFnRef.current = (idx: number) => {
      clearInterval(autoTimer);
      autoTimer = window.setInterval(() => {
        if (!reducedMotion && isInView && isTabVisible && !isDragging) {
          switchTo(currentIdx === 0 ? 1 : 0);
        }
      }, 8000);
      switchTo(idx);
    };

    // 8. Touch-Safe Hover Parallax & 360° Drag Inspection
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      // Only capture mouse pointers so touch vertical page-scrolling is never blocked
      if (e.pointerType === "mouse") {
        renderer.domElement.setPointerCapture(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        const rect = renderer.domElement.getBoundingClientRect();
        hoverTarget.x = ((e.clientX - rect.left) / rect.width - 0.5) * 0.42;
        hoverTarget.y = ((e.clientY - rect.top) / rect.height - 0.5) * 0.22;
      }

      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        dragRotY += dx * 0.0085;
        if (reducedMotion) {
          stagePivot.rotation.y = dragRotY;
          renderer.render(scene, camera);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (
        e.pointerType === "mouse" &&
        renderer.domElement.hasPointerCapture(e.pointerId)
      ) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoverTarget.x = 0;
      hoverTarget.y = 0;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      syncLoop();
    };

    const onContextRestored = () => {
      isContextLost = false;
      syncLoop();
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove, { passive: true });
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Pause WebGL completely when Hero scrolls out of view
    const io = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        syncLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    // 9. Debounced Responsive Resize
    let resizeRaf = 0;
    const applyResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 20 || h < 20) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getAdaptiveDpr());
      renderer.setSize(w, h, false);
      renderer.render(scene, camera);
    };

    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(applyResize);
    });
    ro.observe(container);

    applyResize();
    syncLoop();

    // 10. Full GPU Resource Cleanup on Unmount
    return () => {
      cancelAnimationFrame(animId);
      cancelAnimationFrame(resizeRaf);
      clearInterval(autoTimer);
      io.disconnect();
      ro.disconnect();

      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      document.removeEventListener("visibilitychange", onVisibilityChange);

      const disposedMaterials = new Set<THREE.Material>();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const list = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          list.forEach((m) => {
            if (!disposedMaterials.has(m)) {
              disposedMaterials.add(m);
              m.dispose();
            }
          });
        }
      });

      v8Monitor.texture.dispose();
      v8TouchTex.dispose();
      xrayHudTex.dispose();
      detectorTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center w-full">
      {/* 3D Floating Machine Stage */}
      <div
        ref={mountRef}
        className="w-full h-80 sm:h-96 lg:h-104 overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing select-none"
        aria-label="Interactive 3D models of Samsung V8 Ultrasound System and Digital X-Ray Machine"
      />

      {/* Minimal Machine Switcher */}
      <div className="relative z-10 mt-2 flex items-center justify-center gap-6 sm:gap-8">
        {MACHINES.map((m) => {
          const isActive = activeIndex === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => switchFnRef.current?.(m.id)}
              className={`cursor-pointer pb-1.5 text-left transition-all border-b-2 ${
                isActive
                  ? "border-brand-teal text-brand-navy"
                  : "border-transparent text-slate-400 hover:text-brand-navy"
              }`}
            >
              <span className="block text-xs font-mono font-bold tracking-wide">
                <span className="text-brand-teal mr-1.5">{m.code}</span>
                {m.label}
              </span>
              <span className="block text-[10px] text-slate-500 font-medium">
                {m.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}