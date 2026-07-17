"use client";

import { useEffect, useRef } from "react";
import type { StageId } from "@/lib/typing/stages";
import type { EncounterKind, EngineSnapshot } from "@/lib/typing/engine";

type Props = {
  stage: StageId;
  snap: EngineSnapshot;
  started: boolean;
  paused?: boolean;
  reducedMotion: boolean;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  color: string;
};

type Bullet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  fromHero: boolean;
  color: string;
};

type FxMode = "idle" | "heroAttack" | "enemyAttack" | "clearObstacle";

const SKINS: Record<
  StageId,
  { nebulaA: string; nebulaB: string; accent: string; accent2: string; label: string }
> = {
  ground: {
    nebulaA: "#0b1e4a",
    nebulaB: "#12081f",
    accent: "#5cf0ff",
    accent2: "#ff8a1f",
    label: "ORBIT LETTERS",
  },
  deep: {
    nebulaA: "#062a3d",
    nebulaB: "#0a1630",
    accent: "#67e8f9",
    accent2: "#a78bfa",
    label: "NEBULA WORDS",
  },
  tunnel: {
    nebulaA: "#1a0820",
    nebulaB: "#0a0410",
    accent: "#fb7185",
    accent2: "#ff8a1f",
    label: "VOID SENTENCES",
  },
  drill: {
    nebulaA: "#0f172a",
    nebulaB: "#020617",
    accent: "#5cf0ff",
    accent2: "#94a3b8",
    label: "DRILL SECTOR",
  },
};

const MAX_PARTICLES = 60;

export function StageCanvas({ stage, snap, started, paused = false, reducedMotion }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snapRef = useRef(snap);
  const pausedRef = useRef(paused);
  const particlesRef = useRef<Particle[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const scrollRef = useRef(0);
  const shakeRef = useRef(0);
  const flashRef = useRef(0);
  const tRef = useRef(0);
  const lastPulseRef = useRef(0);
  const lastResolveRef = useRef(0);
  const lastErrorRef = useRef(0);
  const fxRef = useRef<{ mode: FxMode; t: number; encounter: EncounterKind }>({
    mode: "idle",
    t: 0,
    encounter: "monster",
  });
  const enemyAliveRef = useRef(true);
  const enemyHitRef = useRef(1);
  const respawnAtRef = useRef(0);
  const displayEncounterRef = useRef<EncounterKind>("monster");
  const lastFrameRef = useRef(0);

  snapRef.current = snap;
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let running = true;

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent?.clientWidth ?? 960;
      const h = Math.min(520, Math.max(360, Math.floor(w * 0.5)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const pushP = (p: Particle) => {
      particlesRef.current.push(p);
      if (particlesRef.current.length > MAX_PARTICLES) {
        particlesRef.current.splice(0, particlesRef.current.length - MAX_PARTICLES);
      }
    };

    const burst = (x: number, y: number, color: string, n: number) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 2.5 + Math.random() * 8;
        pushP({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 0.65 + Math.random() * 0.45,
          size: 2 + Math.random() * 4,
          color,
        });
      }
    };

    /** Vista starfighter — larger, layered silhouette */
    const drawShip = (x: number, y: number, t: number, thrusting: boolean, accent: string) => {
      const bob = thrusting && !reducedMotion ? Math.sin(t * 0.05) * 2.5 : 0;
      const yy = y + bob;
      const S = 1.95;

      ctx.save();
      ctx.translate(x, yy);
      ctx.scale(S, S);

      if (thrusting) {
        const eg = ctx.createRadialGradient(-40, 0, 2, -40, 0, 52);
        eg.addColorStop(0, "rgba(255,210,80,1)");
        eg.addColorStop(0.35, "rgba(255,120,30,0.55)");
        eg.addColorStop(1, "transparent");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(-40, 0, 52, 0, Math.PI * 2);
        ctx.fill();

        const flicker = reducedMotion ? 0 : Math.sin(t * 0.55) * 5;
        ctx.fillStyle = "rgba(255,240,160,0.95)";
        ctx.beginPath();
        ctx.moveTo(-24, -10);
        ctx.lineTo(-56 - flicker, 0);
        ctx.lineTo(-24, 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,140,40,0.75)";
        ctx.beginPath();
        ctx.moveTo(-24, -5);
        ctx.lineTo(-44 - flicker * 0.5, 0);
        ctx.lineTo(-24, 5);
        ctx.closePath();
        ctx.fill();

        if (!reducedMotion && t % 2 === 0) {
          pushP({
            x: x - 70,
            y: yy + (Math.random() - 0.5) * 18,
            vx: -5 - Math.random() * 3,
            vy: (Math.random() - 0.5) * 2,
            life: 0.45,
            size: 3 + Math.random() * 3,
            color: Math.random() > 0.5 ? "#ff8a1f" : "#fde68a",
          });
        }
      }

      // ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.ellipse(6, 34, 48, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // rear stabilizer
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.moveTo(-28, -4);
      ctx.lineTo(-38, -22);
      ctx.lineTo(-18, -8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-28, 4);
      ctx.lineTo(-38, 22);
      ctx.lineTo(-18, 8);
      ctx.closePath();
      ctx.fill();

      // swept wings
      const wingGrad = ctx.createLinearGradient(-8, 0, 20, 40);
      wingGrad.addColorStop(0, "#0ea5e9");
      wingGrad.addColorStop(1, "#0f172a");
      ctx.fillStyle = wingGrad;
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.lineTo(-14, 38);
      ctx.lineTo(28, 12);
      ctx.lineTo(10, 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-2, -2);
      ctx.lineTo(-14, -38);
      ctx.lineTo(28, -12);
      ctx.lineTo(10, -4);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(2, 10);
      ctx.lineTo(-8, 32);
      ctx.moveTo(2, -10);
      ctx.lineTo(-8, -32);
      ctx.stroke();

      // wing tip lights
      ctx.fillStyle = "#ff8a1f";
      ctx.shadowColor = "#ff8a1f";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(-12, 36, 3.5, 0, Math.PI * 2);
      ctx.arc(-12, -36, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // main fuselage
      const body = ctx.createLinearGradient(-36, 0, 56, 0);
      body.addColorStop(0, "#075985");
      body.addColorStop(0.25, "#06b6d4");
      body.addColorStop(0.55, "#67e8f9");
      body.addColorStop(0.85, "#e0f2fe");
      body.addColorStop(1, "#ffffff");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(54, 0);
      ctx.lineTo(-16, -18);
      ctx.lineTo(-40, -8);
      ctx.lineTo(-40, 8);
      ctx.lineTo(-16, 18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // belly plate
      ctx.fillStyle = "rgba(15,23,42,0.35)";
      ctx.beginPath();
      ctx.moveTo(20, 4);
      ctx.lineTo(-20, 10);
      ctx.lineTo(-20, 14);
      ctx.lineTo(16, 8);
      ctx.closePath();
      ctx.fill();

      // armor seams
      ctx.strokeStyle = "rgba(15,23,42,0.4)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8, -12);
      ctx.lineTo(32, -5);
      ctx.moveTo(-8, 12);
      ctx.lineTo(32, 5);
      ctx.moveTo(8, -14);
      ctx.lineTo(8, 14);
      ctx.stroke();

      // canopy
      const canopy = ctx.createRadialGradient(14, -5, 2, 14, -2, 18);
      canopy.addColorStop(0, "#f0f9ff");
      canopy.addColorStop(0.4, accent);
      canopy.addColorStop(1, "#0e7490");
      ctx.fillStyle = canopy;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.ellipse(14, -2, 16, 10, -0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // dorsal fin
      ctx.fillStyle = "#ff8a1f";
      ctx.beginPath();
      ctx.moveTo(-6, -16);
      ctx.lineTo(2, -34);
      ctx.lineTo(14, -14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fdba74";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // nose cone + beacon
      ctx.fillStyle = "#ff8a1f";
      ctx.shadowColor = "#ff8a1f";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(52, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff7ed";
      ctx.beginPath();
      ctx.arc(52, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawAlien = (x: number, y: number, t: number, accent: string, deadScale: number) => {
      if (deadScale <= 0.05) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(deadScale * 1.85, deadScale * 1.85);
      const wob = reducedMotion ? 0 : Math.sin(t * 0.06) * 5;

      const ag = ctx.createRadialGradient(0, wob, 6, 0, wob, 70);
      ag.addColorStop(0, "rgba(192,132,252,0.55)");
      ag.addColorStop(1, "transparent");
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(0, wob, 70, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#c4b5fd";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 9, wob + 10);
        ctx.quadraticCurveTo(
          i * 16,
          wob + 36 + Math.sin(t * 0.12 + i) * 8,
          i * 11,
          wob + 52,
        );
        ctx.stroke();
      }

      const body = ctx.createRadialGradient(0, wob - 8, 6, 0, wob, 36);
      body.addColorStop(0, "#faf5ff");
      body.addColorStop(0.45, "#d8b4fe");
      body.addColorStop(1, "#6d28d9");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(0, wob, 38, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // horns
      ctx.fillStyle = "#a78bfa";
      ctx.beginPath();
      ctx.moveTo(-18, wob - 24);
      ctx.lineTo(-28, wob - 48);
      ctx.lineTo(-8, wob - 28);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(18, wob - 24);
      ctx.lineTo(28, wob - 48);
      ctx.lineTo(8, wob - 28);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(-14, wob - 4, 9, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(14, wob - 4, 9, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(-12, wob - 6, 3, 0, Math.PI * 2);
      ctx.arc(16, wob - 6, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#ff4d6d";
      ctx.beginPath();
      ctx.ellipse(0, wob + 14, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawAsteroid = (x: number, y: number, t: number, accent: string, deadScale: number) => {
      if (deadScale <= 0.05) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(reducedMotion ? 0 : t * 0.012);
      ctx.scale(deadScale * 1.9, deadScale * 1.9);

      const ag = ctx.createRadialGradient(0, 0, 8, 0, 0, 60);
      ag.addColorStop(0, "rgba(255,138,31,0.4)");
      ag.addColorStop(1, "transparent");
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(0, 0, 60, 0, Math.PI * 2);
      ctx.fill();

      const rock = ctx.createRadialGradient(-8, -8, 4, 0, 0, 36);
      rock.addColorStop(0, "#94a3b8");
      rock.addColorStop(0.6, "#475569");
      rock.addColorStop(1, "#1e293b");
      ctx.fillStyle = rock;
      ctx.beginPath();
      ctx.moveTo(36, 0);
      for (let i = 1; i <= 9; i++) {
        const ang = (i / 9) * Math.PI * 2;
        const r = 26 + ((i * 11) % 9);
        ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-8, -6, 7, 0, Math.PI * 2);
      ctx.arc(10, 8, 5, 0, Math.PI * 2);
      ctx.arc(4, -12, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawPromptPlate = (
      x: number,
      y: number,
      text: string,
      accent: string,
      progress: number,
      softShadows: boolean,
    ) => {
      const label = text.length > 14 ? `${text.slice(0, 12)}…` : text || "?";
      ctx.font = "800 24px 'VT323', monospace";
      const tw = Math.max(90, ctx.measureText(label).width + 36);
      const th = 44;
      ctx.fillStyle = "rgba(2,6,23,0.9)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.shadowColor = accent;
      ctx.shadowBlur = softShadows ? 0 : 12;
      ctx.beginPath();
      ctx.roundRect(x - tw / 2, y - th / 2, tw, th, 10);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = `${accent}40`;
      ctx.fillRect(x - tw / 2, y - th / 2, tw * Math.min(1, Math.max(0, progress)), th);

      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x, y + 1);
    };

    const loop = (now: number) => {
      if (!running) return;
      const s = snapRef.current;
      const isPaused = pausedRef.current;
      const idle = !started || isPaused || s.finished;
      // Throttle when idle/paused/finished; full rate while playing
      const minDelta = idle ? 80 : 0;
      if (now - lastFrameRef.current < minDelta) {
        raf = requestAnimationFrame(loop);
        return;
      }
      lastFrameRef.current = now;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const skin = SKINS[stage];
      if (!idle) tRef.current += 1;
      const t = tRef.current;
      const softFx = reducedMotion || idle;

      if (s.advancePulse && s.advancePulse !== lastPulseRef.current) {
        lastPulseRef.current = s.advancePulse;
        scrollRef.current += 12;
      }

      if (s.errorFlashUntil > Date.now() && s.errorFlashUntil !== lastErrorRef.current) {
        lastErrorRef.current = s.errorFlashUntil;
        flashRef.current = 0.28;
        if (!reducedMotion) shakeRef.current = 7;
      }

      if (s.resolvePulse && s.resolvePulse !== lastResolveRef.current && s.lastResolve) {
        lastResolveRef.current = s.resolvePulse;
        const { encounter, success } = s.lastResolve;
        displayEncounterRef.current = encounter;
        enemyAliveRef.current = true;
        enemyHitRef.current = 1;
        respawnAtRef.current = 0;

        if (success && encounter === "monster") {
          fxRef.current = { mode: "heroAttack", t: 0, encounter };
          bulletsRef.current.push({
            x: w * 0.26,
            y: h * 0.56,
            vx: 16,
            vy: 0,
            life: 1,
            fromHero: true,
            color: skin.accent,
          });
        } else if (success && encounter === "obstacle") {
          fxRef.current = { mode: "clearObstacle", t: 0, encounter };
          bulletsRef.current.push({
            x: w * 0.26,
            y: h * 0.56,
            vx: 15,
            vy: 0,
            life: 1,
            fromHero: true,
            color: skin.accent2,
          });
        } else {
          fxRef.current = { mode: "enemyAttack", t: 0, encounter };
          bulletsRef.current.push({
            x: w * 0.72,
            y: h * 0.5,
            vx: -15,
            vy: (Math.random() - 0.5) * 2,
            life: 1,
            fromHero: false,
            color: "#ff4d6d",
          });
          flashRef.current = 0.45;
          if (!reducedMotion) shakeRef.current = 14;
        }
      }

      const fx = fxRef.current;
      if (fx.mode !== "idle") {
        fx.t += 1;
        if (fx.mode === "heroAttack" || fx.mode === "clearObstacle") {
          if (fx.t > 18) {
            enemyAliveRef.current = false;
            enemyHitRef.current = 0;
            burst(w * 0.72, h * 0.5, skin.accent, 26);
            burst(w * 0.72, h * 0.5, "#fff", 12);
            fx.mode = "idle";
            fx.t = 0;
            respawnAtRef.current = t + 22;
            displayEncounterRef.current = s.encounter;
          }
        } else if (fx.mode === "enemyAttack") {
          if (fx.t > 16) {
            burst(w * 0.22, h * 0.56, "#ff4d6d", 18);
            fx.mode = "idle";
            fx.t = 0;
            respawnAtRef.current = t + 18;
            displayEncounterRef.current = s.encounter;
          }
        }
      } else if (respawnAtRef.current && t >= respawnAtRef.current) {
        enemyAliveRef.current = true;
        enemyHitRef.current = 1;
        respawnAtRef.current = 0;
        displayEncounterRef.current = s.encounter;
      }

      const shake = shakeRef.current;
      if (shake > 0.15) shakeRef.current *= 0.84;
      else shakeRef.current = 0;
      if (flashRef.current > 0.02) flashRef.current *= 0.88;
      else flashRef.current = 0;

      const ox = reducedMotion ? 0 : (Math.random() - 0.5) * shake;
      const oy = reducedMotion ? 0 : (Math.random() - 0.5) * shake;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(ox, oy);

      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, skin.nebulaA);
      bg.addColorStop(1, skin.nebulaB);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 3; i++) {
        const nx = ((i * 280 - scrollRef.current * 0.08) % (w + 200)) - 40;
        const ny = 70 + i * 80;
        const ng = ctx.createRadialGradient(nx, ny, 10, nx, ny, 150);
        ng.addColorStop(0, i % 2 === 0 ? "rgba(92,240,255,0.14)" : "rgba(167,139,250,0.16)");
        ng.addColorStop(1, "transparent");
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(nx, ny, 150, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#fff";
      const starCount = softFx ? 28 : 50;
      for (let i = 0; i < starCount; i++) {
        const sx = ((i * 89 - scrollRef.current * (0.2 + (i % 3) * 0.15)) % (w + 10) + w + 10) % (w + 10);
        const sy = (i * 47) % h;
        ctx.globalAlpha = 0.35 + ((i * 13) % 70) / 100;
        ctx.fillRect(sx, sy, i % 7 === 0 ? 2.5 : 1.3, i % 7 === 0 ? 2.5 : 1.3);
      }
      ctx.globalAlpha = 1;

      const px = w * 0.88;
      const py = h * 0.2;
      const pg = ctx.createRadialGradient(px - 12, py - 12, 8, px, py, 60);
      pg.addColorStop(0, "#67e8f9");
      pg.addColorStop(0.5, "#0369a1");
      pg.addColorStop(1, "#0f172a");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, 56, 0, Math.PI * 2);
      ctx.fill();

      const laneY = h * 0.78;
      const lane = ctx.createLinearGradient(0, laneY, 0, h);
      lane.addColorStop(0, "rgba(92,240,255,0.1)");
      lane.addColorStop(1, "rgba(2,6,23,0.95)");
      ctx.fillStyle = lane;
      ctx.fillRect(0, laneY, w, h - laneY);

      const heroX = w * 0.2;
      const heroY = h * 0.56;
      const foeX = w * 0.72;
      const foeY = h * 0.5;
      const encounter = displayEncounterRef.current;
      const progress = s.currentPrompt.length ? s.charIndex / s.currentPrompt.length : 0;

      const showEnemy = enemyAliveRef.current || enemyHitRef.current > 0.05;
      const enemyScale = enemyAliveRef.current ? 1 : Math.max(0, enemyHitRef.current);
      if (showEnemy) {
        if (encounter === "monster") drawAlien(foeX, foeY, t, skin.accent, enemyScale);
        else drawAsteroid(foeX, foeY, t, skin.accent2, enemyScale);
      }
      if (!enemyAliveRef.current) enemyHitRef.current = Math.max(0, enemyHitRef.current - 0.06);

      const promptText =
        s.currentPrompt.length > 18 ? `${s.currentPrompt.slice(0, 16)}…` : s.currentPrompt || "…";
      drawPromptPlate(
        foeX,
        foeY - 96,
        promptText,
        encounter === "monster" ? skin.accent : skin.accent2,
        progress,
        softFx,
      );

      ctx.font = "700 18px 'VT323', monospace";
      ctx.fillStyle = "#0b1220";
      ctx.fillRect(foeX - 70, foeY + 88, 140, 22);
      ctx.strokeStyle = encounter === "monster" ? "#c4b5fd" : "#fdba74";
      ctx.strokeRect(foeX - 70, foeY + 88, 140, 22);
      ctx.fillStyle = encounter === "monster" ? "#e9d5ff" : "#fed7aa";
      ctx.textAlign = "center";
      ctx.fillText(encounter === "monster" ? "ALIEN RAIDER" : "ASTEROID", foeX, foeY + 104);

      drawShip(heroX, heroY, t, started && !s.finished, skin.accent);

      bulletsRef.current = bulletsRef.current.filter((b) => b.life > 0);
      for (const b of bulletsRef.current) {
        b.x += b.vx;
        b.y += b.vy;
        b.life -= 0.035;
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.fromHero ? 14 : 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        if (b.fromHero && b.x > foeX - 24 && enemyAliveRef.current && fx.t > 8) {
          enemyAliveRef.current = false;
          burst(foeX, foeY, b.color, 22);
        }
        if (!b.fromHero && b.x < heroX + 30 && fx.mode === "enemyAttack") {
          burst(heroX, heroY, "#ff4d6d", 14);
          b.life = 0;
        }
      }

      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.028;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // readable HUD chips (dark plate + bright text)
      ctx.fillStyle = "rgba(5,8,15,0.82)";
      ctx.fillRect(10, 10, 250, s.errorsThisPrompt > 0 ? 72 : 52);
      ctx.strokeStyle = "rgba(92,240,255,0.55)";
      ctx.strokeRect(10, 10, 250, s.errorsThisPrompt > 0 ? 72 : 52);
      ctx.fillStyle = "#5cf0ff";
      ctx.font = "700 16px 'VT323', monospace";
      ctx.textAlign = "left";
      ctx.fillText(`VISTA · ${skin.label}`, 18, 30);
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(
        s.encounter === "monster" ? "Clean prompt → FIRE" : "Clean prompt → DESTROY",
        18,
        50,
      );
      if (s.errorsThisPrompt > 0) {
        ctx.fillStyle = "#ff4d6d";
        ctx.fillText("TAINTED — enemy fires on clear", 18, 70);
      }

      // ERR budget = ship HP
      const hullW = 150;
      const hullRatio = s.hull / s.maxErrors;
      ctx.fillStyle = "rgba(5,8,15,0.85)";
      ctx.fillRect(w - hullW - 20, 10, hullW + 10, 44);
      ctx.strokeStyle = "rgba(92,240,255,0.55)";
      ctx.strokeRect(w - hullW - 20, 10, hullW + 10, 44);
      ctx.fillStyle = "rgba(15,23,42,0.95)";
      ctx.fillRect(w - hullW - 12, 18, hullW, 14);
      ctx.fillStyle = hullRatio > 0.3 ? "#4ade80" : "#ff4d6d";
      ctx.fillRect(w - hullW - 12, 18, hullW * hullRatio, 14);
      ctx.strokeStyle = "#5cf0ff";
      ctx.strokeRect(w - hullW - 12, 18, hullW, 14);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 15px 'VT323', monospace";
      ctx.textAlign = "right";
      ctx.fillText(`ERR LEFT ${s.hull}/${s.maxErrors}`, w - 18, 48);

      if (flashRef.current > 0.02) {
        ctx.fillStyle =
          s.errorFlashUntil > Date.now() || fx.mode === "enemyAttack"
            ? `rgba(255,77,109,${flashRef.current})`
            : `rgba(92,240,255,${flashRef.current * 0.4})`;
        ctx.fillRect(0, 0, w, h);
      }

      if (isPaused && started && !s.finished) {
        ctx.fillStyle = "rgba(2,6,23,0.45)";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#ff8a1f";
        ctx.font = "800 28px 'VT323', monospace";
        ctx.textAlign = "center";
        ctx.fillText("PAUSED", w / 2, h / 2);
      }

      ctx.restore();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [stage, started, paused, reducedMotion]);

  return (
    <div className="playfield-frame overflow-hidden rounded-xl">
      <canvas ref={canvasRef} className="block w-full cursor-pointer" aria-label="Space combat playfield" />
    </div>
  );
}
