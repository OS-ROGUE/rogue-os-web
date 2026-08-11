"use client";

import React, { useState, useEffect, useRef } from "react";
import { clientTranslations, Language } from "@/utils/clientUtils";
import { Sparkles, Play, Pause, Palette, Activity, Check } from "lucide-react";

// Types
export interface CosmeticsConfig {
  wings: string; // "none", "dragon", "angel", "cyber"
  cape: string;  // "none", "rogue", "gold", "poland", "cyber"
  hat: string;   // "none", "tophat", "goggles", "crown", "wizard"
  pet: string;   // "none", "parrot", "slime", "dragon"
  neonColor: string; // Hex code for custom neon highlights
  glowIntensity: number; // 0 to 10
}

interface CosmeticsCustomizerProps {
  lang: Language;
  config: CosmeticsConfig;
  onChange: (newConfig: CosmeticsConfig) => void;
}

export const CosmeticsCustomizer: React.FC<CosmeticsCustomizerProps> = ({ lang, config, onChange }) => {
  const t = clientTranslations[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Interaction State
  const [rotation, setRotation] = useState<number>(0.5); // Radians around Y axis
  const [pitch, setPitch] = useState<number>(0.1); // Radians around X axis
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"wings" | "capes" | "hats" | "pets">("wings");

  // Drag State
  const isDragging = useRef<boolean>(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });

  // Animation ticks
  const tickTime = useRef<number>(0);

  // Set default configurations
  const handleSelectCosmetic = (category: keyof CosmeticsConfig, value: string | number) => {
    onChange({
      ...config,
      [category]: value
    });
  };

  // Canvas 3D Orthographic projection renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    interface Point3D { x: number; y: number; z: number }
    interface ProjectedPoint { x: number; y: number; zRot: number }
    interface Polygon {
      points: { x: number; y: number }[];
      avgZ: number;
      fillColor: string;
      strokeColor: string;
      lineWidth: number;
      isNeonGlow?: boolean;
    }

    const drawPlayerModel = (width: number, height: number) => {
      const cx = width / 2;
      const cy = height / 2 + 30;
      const modelScale = 4.8; // scaling factor for projection

      const sinRot = Math.sin(rotation);
      const cosRot = Math.cos(rotation);
      const sinPitch = Math.sin(pitch);
      const cosPitch = Math.cos(pitch);

      // Project 3D point to 2D
      const project = (pt: Point3D): ProjectedPoint => {
        // Rotation around Y (horizontal)
        const x1 = pt.x * cosRot - pt.z * sinRot;
        const z1 = pt.x * sinRot + pt.z * cosRot;

        // Rotation around X (pitch)
        const y2 = pt.y * cosPitch + z1 * sinPitch;
        const z2 = -pt.y * sinPitch + z1 * cosPitch;

        return {
          x: cx + x1 * modelScale,
          y: cy - y2 * modelScale,
          zRot: z2
        };
      };

      const polygons: Polygon[] = [];

      // Helper to add a 3D box to the polygon pool
      const addBox = (
        bcx: number, bcy: number, bcz: number, // center
        w: number, h: number, d: number,      // sizes
        colors: { front: string; back: string; left: string; right: string; top: string; bottom: string },
        strokeColor: string = "rgba(255,255,255,0.15)",
        isGlow: boolean = false
      ) => {
        const hw = w / 2;
        const hh = h / 2;
        const hd = d / 2;

        // 8 vertices of a cube
        const vertices: Point3D[] = [
          { x: bcx - hw, y: bcy - hh, z: bcz - hd }, // 0
          { x: bcx + hw, y: bcy - hh, z: bcz - hd }, // 1
          { x: bcx + hw, y: bcy + hh, z: bcz - hd }, // 2
          { x: bcx - hw, y: bcy + hh, z: bcz - hd }, // 3
          { x: bcx - hw, y: bcy - hh, z: bcz + hd }, // 4
          { x: bcx + hw, y: bcy - hh, z: bcz + hd }, // 5
          { x: bcx + hw, y: bcy + hh, z: bcz + hd }, // 6
          { x: bcx - hw, y: bcy + hh, z: bcz + hd }  // 7
        ];

        const proj = vertices.map(project);

        // 6 faces
        const faces = [
          { indices: [0, 1, 2, 3], color: colors.front },  // Front (-Z)
          { indices: [5, 4, 7, 6], color: colors.back },   // Back (+Z)
          { indices: [4, 0, 3, 7], color: colors.left },   // Left (-X)
          { indices: [1, 5, 6, 2], color: colors.right },  // Right (+X)
          { indices: [3, 2, 6, 7], color: colors.top },    // Top (+Y)
          { indices: [4, 5, 1, 0], color: colors.bottom }  // Bottom (-Y)
        ];

        faces.forEach(f => {
          const facePts = f.indices.map(idx => proj[idx]);
          const avgZ = facePts.reduce((acc, curr) => acc + curr.zRot, 0) / 4;
          polygons.push({
            points: facePts.map(p => ({ x: p.x, y: p.y })),
            avgZ,
            fillColor: f.color,
            strokeColor,
            lineWidth: isGlow ? 1.5 : 1,
            isNeonGlow: isGlow
          });
        });
      };

      // --- DRAW STEVE PARTS ---
      const colors = {
        head: { front: "#d3a37e", back: "#5a3a21", left: "#c09472", right: "#c09472", top: "#4a2e1b", bottom: "#d3a37e" }, // Hair / Skin
        torso: { front: "#00c3c3", back: "#009d9d", left: "#00a9a9", right: "#00a9a9", top: "#00c3c3", bottom: "#4c4c4c" }, // Cyan shirt
        pants: { front: "#3c43aa", back: "#2f3588", left: "#353b99", right: "#353b99", top: "#353b99", bottom: "#1c1c1c" }, // Blue pants
        skin: { front: "#e2b189", back: "#c89a74", left: "#d5a47e", right: "#d5a47e", top: "#e2b189", bottom: "#c89a74" }
      };

      // Legs
      addBox(-2, -12, 0, 4, 12, 4, colors.pants); // Left Leg
      addBox(2, -12, 0, 4, 12, 4, colors.pants);  // Right Leg

      // Torso
      addBox(0, 0, 0, 8, 12, 4, colors.torso);

      // Arms
      addBox(-6, 0, 0, 4, 12, 4, colors.skin); // Left Arm
      addBox(6, 0, 0, 4, 12, 4, colors.skin);  // Right Arm

      // Head
      addBox(0, 10, 0, 8, 8, 8, colors.head);

      // --- DRAGGED/SELECTED COSMETICS ---
      const neon = config.neonColor;
      const semiNeon = `${neon}44`;

      // 1. Cape Rendering
      if (config.cape !== "none") {
        let capeColor = "rgba(157,0,255,0.8)";
        let designColor = "#fff";

        if (config.cape === "rogue") { capeColor = "#110c1c"; designColor = neon; }
        else if (config.cape === "gold") { capeColor = "#d4af37"; designColor = "#fff"; }
        else if (config.cape === "poland") { capeColor = "#ffffff"; designColor = "#dc143c"; }
        else if (config.cape === "cyber") { capeColor = "#0f172a"; designColor = "#10B981"; }

        const capeH = 15;
        const capeW = 7;
        const capeD = 0.5;

        addBox(0, 0, -2.5, capeW, capeH, capeD, {
          front: capeColor,
          back: designColor,
          left: capeColor,
          right: capeColor,
          top: capeColor,
          bottom: capeColor
        }, neon, true);
      }

      // 2. Wings Rendering (Animated!)
      if (config.wings !== "none") {
        const wingFlap = Math.sin(tickTime.current * 3.5) * 0.35; // smooth sinusoidal flapping!
        const wingC = config.wings === "angel" ? "#e0f2fe" : config.wings === "dragon" ? "#2a0845" : "#0f051d";
        const wingBorder = config.wings === "cyber" ? "#10B981" : neon;

        const numFeathers = 5;
        for (let i = 0; i < numFeathers; i++) {
          const wingAng = -0.5 + wingFlap - (i * 0.15);
          const lWingPt1: Point3D = { x: -3, y: 5, z: -2.2 };
          const lWingPt2: Point3D = {
            x: -3 - Math.cos(wingAng) * 12,
            y: 5 + Math.sin(wingAng) * 8 - (i * 1.5),
            z: -2.2 + Math.sin(wingAng) * 4
          };
          const lWingPt3: Point3D = {
            x: -3 - Math.cos(wingAng + 0.1) * 11,
            y: 5 + Math.sin(wingAng + 0.1) * 4 - (i * 1.8),
            z: -2.2 + Math.sin(wingAng) * 3
          };

          const pl1 = project(lWingPt1);
          const pl2 = project(lWingPt2);
          const pl3 = project(lWingPt3);
          const avgZl = (pl1.zRot + pl2.zRot + pl3.zRot) / 3;

          polygons.push({
            points: [pl1, pl2, pl3],
            avgZ: avgZl,
            fillColor: wingC,
            strokeColor: wingBorder,
            lineWidth: 2,
            isNeonGlow: true
          });

          // Right Wing Polygons (Mirrored X, inverted flap rotation)
          const rWingPt1: Point3D = { x: 3, y: 5, z: -2.2 };
          const rWingPt2: Point3D = {
            x: 3 + Math.cos(wingAng) * 12,
            y: 5 + Math.sin(wingAng) * 8 - (i * 1.5),
            z: -2.2 + Math.sin(wingAng) * 4
          };
          const rWingPt3: Point3D = {
            x: 3 + Math.cos(wingAng + 0.1) * 11,
            y: 5 + Math.sin(wingAng + 0.1) * 4 - (i * 1.8),
            z: -2.2 + Math.sin(wingAng) * 3
          };

          const pr1 = project(rWingPt1);
          const pr2 = project(rWingPt2);
          const pr3 = project(rWingPt3);
          const avgZr = (pr1.zRot + pr2.zRot + pr3.zRot) / 3;

          polygons.push({
            points: [pr1, pr2, pr3],
            avgZ: avgZr,
            fillColor: wingC,
            strokeColor: wingBorder,
            lineWidth: 2,
            isNeonGlow: true
          });
        }
      }

      // 3. Hats Rendering
      if (config.hat !== "none") {
        if (config.hat === "tophat") {
          addBox(0, 15.5, 0, 10, 0.6, 10, { front: "#111", back: "#111", left: "#111", right: "#111", top: "#111", bottom: "#111" }, neon, false);
          addBox(0, 19, 0, 6, 6, 6, { front: "#222", back: "#222", left: "#222", right: "#222", top: neon, bottom: "#222" }, neon, true);
        } else if (config.hat === "goggles") {
          addBox(0, 11, 0.2, 8.4, 1.8, 8.4, { front: semiNeon, back: "transparent", left: "#111", right: "#111", top: "#111", bottom: "#111" }, neon, true);
          addBox(0, 11, 4.3, 5, 1.2, 0.5, { front: neon, back: neon, left: neon, right: neon, top: neon, bottom: neon }, "#fff", true);
        } else if (config.hat === "crown") {
          const crownC = { front: "#ffd700", back: "#e5c100", left: "#ffd700", right: "#ffd700", top: "#ffe553", bottom: "#9c8100" };
          addBox(0, 14.8, 0, 8.4, 1.5, 8.4, crownC, "#ffd700", true);
          addBox(-4, 16.2, -4, 0.8, 1.2, 0.8, { front: neon, back: neon, left: neon, right: neon, top: neon, bottom: neon }, "#fff", true);
          addBox(4, 16.2, -4, 0.8, 1.2, 0.8, { front: neon, back: neon, left: neon, right: neon, top: neon, bottom: neon }, "#fff", true);
          addBox(-4, 16.2, 4, 0.8, 1.2, 0.8, { front: neon, back: neon, left: neon, right: neon, top: neon, bottom: neon }, "#fff", true);
          addBox(4, 16.2, 4, 0.8, 1.2, 0.8, { front: neon, back: neon, left: neon, right: neon, top: neon, bottom: neon }, "#fff", true);
        } else if (config.hat === "wizard") {
          addBox(0, 14.5, 0, 12, 0.4, 12, { front: "#1e1b4b", back: "#1e1b4b", left: "#1e1b4b", right: "#1e1b4b", top: "#1e1b4b", bottom: "#1e1b4b" }, neon, false);
          addBox(0, 17, 0, 6, 5, 6, { front: "#312e81", back: "#312e81", left: "#312e81", right: "#312e81", top: "#312e81", bottom: "#312e81" }, neon, true);
          addBox(0, 20.5, 0, 3, 3, 3, { front: neon, back: neon, left: neon, right: neon, top: "#fff", bottom: neon }, "#fff", true);
        }
      }

      // 4. Shoulder Pets
      if (config.pet !== "none") {
        if (config.pet === "parrot") {
          const prtC = { front: "#dc2626", back: "#b91c1c", left: "#ea580c", right: "#ca8a04", top: "#dc2626", bottom: "#b91c1c" };
          addBox(6.5, 8.5, 0, 1.8, 4, 1.8, prtC, "#fff", false);
          addBox(6.5, 9.5, 1, 0.8, 0.8, 0.8, { front: "#facc15", back: "#facc15", left: "#facc15", right: "#facc15", top: "#facc15", bottom: "#facc15" });
        } else if (config.pet === "slime") {
          const bounce = Math.abs(Math.sin(tickTime.current * 4)) * 1.5; // active bounce!
          const slimeC = {
            front: "rgba(16,185,129,0.7)", back: "rgba(16,185,129,0.7)",
            left: "rgba(16,185,129,0.7)", right: "rgba(16,185,129,0.7)",
            top: "rgba(16,185,129,0.9)", bottom: "rgba(16,185,129,0.7)"
          };
          addBox(-6.5, 8 + bounce, 0, 2.5, 2.5, 2.5, slimeC, "#10B981", true);
          addBox(-6.5, 8 + bounce, 0, 1, 1, 1, { front: "#047857", back: "#047857", left: "#047857", right: "#047857", top: "#047857", bottom: "#047857" });
        } else if (config.pet === "dragon") {
          const dragC = { front: "#1e1b4b", back: "#000", left: "#111", right: "#111", top: "#312e81", bottom: "#000" };
          const dPivotY = 8.5;
          addBox(6.5, dPivotY, 0, 2, 2.8, 2, dragC, neon, true);

          const dWingFlap = Math.sin(tickTime.current * 5) * 0.4;
          const lwPt1: Point3D = { x: 5.5, y: dPivotY, z: 0 };
          const lwPt2: Point3D = { x: 5.5 - Math.cos(dWingFlap) * 3, y: dPivotY + Math.sin(dWingFlap) * 2, z: Math.sin(dWingFlap) * 1 };
          const lwPt3: Point3D = { x: 5.5 - 2, y: dPivotY - 1, z: 0 };

          const pl1 = project(lwPt1);
          const pl2 = project(lwPt2);
          const pl3 = project(lwPt3);
          polygons.push({
            points: [pl1, pl2, pl3],
            avgZ: (pl1.zRot + pl2.zRot + pl3.zRot) / 3,
            fillColor: "#4c1d95",
            strokeColor: neon,
            lineWidth: 1,
            isNeonGlow: true
          });
        }
      }

      // --- SORT POLYGONS BY DEPTH (PAINTER'S ALGORITHM) ---
      polygons.sort((a, b) => a.avgZ - b.avgZ);

      // --- DRAW POLYGONS ---
      polygons.forEach(p => {
        if (p.points.length < 3) return;

        ctx.beginPath();
        ctx.moveTo(p.points[0].x, p.points[0].y);
        for (let i = 1; i < p.points.length; i++) {
          ctx.lineTo(p.points[i].x, p.points[i].y);
        }
        ctx.closePath();

        // Style fill
        ctx.fillStyle = p.fillColor;
        ctx.fill();

        // Style stroke
        ctx.strokeStyle = p.strokeColor;
        ctx.lineWidth = p.lineWidth;

        if (p.isNeonGlow) {
          ctx.shadowColor = p.strokeColor;
          ctx.shadowBlur = config.glowIntensity;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.stroke();
        ctx.shadowBlur = 0; // Reset
      });
    };

    let frameId: number;
    const render = () => {
      tickTime.current += 0.05;

      // Clear with dark tech theme
      ctx.fillStyle = "#050507";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw futuristic subtle grid on background
      ctx.strokeStyle = "rgba(157, 0, 255, 0.05)";
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j < canvas.height; j += 20) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
      }

      // Draw outer glowing neon HUD ring in editor
      ctx.strokeStyle = "rgba(157, 0, 255, 0.15)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.45, 0, Math.PI * 2);
      ctx.stroke();

      // Render the player and cosmetics
      drawPlayerModel(canvas.width, canvas.height);

      // Request next frame
      if (autoRotate && !isDragging.current) {
        setRotation(r => (r + 0.01) % (Math.PI * 2));
      }

      frameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [rotation, pitch, autoRotate, config]);

  // Mouse drag handles
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDragging.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;
    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;

    setRotation(prev => (prev + deltaX * 0.01) % (Math.PI * 2));
    setPitch(prev => Math.max(-0.5, Math.min(0.5, prev + deltaY * 0.01)));

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUpOrLeave = () => {
    isDragging.current = false;
  };

  const handleDoubleClicked = () => {
    setAutoRotate(prev => !prev);
  };

  return (
    <div className="w-full flex flex-col xl:flex-row gap-6 mt-6">
      {/* Left: 3D Player Preview Canvas */}
      <div className="xl:w-2/5 flex flex-col items-center p-4 border border-[#30004F] bg-[#0c0c11] rounded-xl relative shadow-glow-purple group">

        {/* Glow badge */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1 bg-black/60 border border-[#9D00FF]/40 rounded-full text-[10px] font-gaming text-[#9D00FF]">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span>REAL-TIME 3D RENDER</span>
        </div>

        {/* Rotate Info Trigger */}
        <button
          onClick={handleDoubleClicked}
          className="absolute top-4 right-4 z-10 p-2 bg-[#130d22] border border-[#1b122c] hover:border-[#9D00FF] rounded-lg text-gray-400 hover:text-[#9D00FF] transition-all"
          title="Toggle Auto Spin"
        >
          {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        {/* The Live Interactive Canvas */}
        <canvas
          ref={canvasRef}
          width={320}
          height={400}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className="cursor-grab active:cursor-grabbing border border-[#1b122c]/50 rounded-lg w-full max-w-[320px] aspect-[4/5]"
        />

        <p className="text-[10px] font-sans text-gray-500 mt-3 text-center tracking-wide uppercase select-none">
          {t.rotatePrompt}
        </p>
      </div>

      {/* Right: Modern Cosmetics Customizer Panel */}
      <div className="xl:w-3/5 flex flex-col bg-[#08080b] border border-[#1b122c] rounded-xl p-6 relative">
        <h3 className="text-xl font-gaming text-white flex items-center gap-2 pb-4 border-b border-[#13131c]">
          <Sparkles className="w-5 h-5 text-[#9D00FF]" />
          {t.cosmeticsTitle}
        </h3>

        {/* Category Navigation Tabs */}
        <div className="flex gap-2 border-b border-[#13131c] py-3 overflow-x-auto">
          {(["wings", "capes", "hats", "pets"] as const).map(tab => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs font-gaming tracking-wider uppercase border rounded-md transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-[#9D00FF]/15 border-[#9D00FF] text-[#9D00FF] shadow-glow-purple"
                    : "border-transparent text-gray-400 hover:text-white"
                }`}
              >
                {t[tab]}
              </button>
            );
          })}
        </div>

        {/* Category Content Selection */}
        <div className="py-6 flex-1 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[220px] overflow-y-auto pr-1">
            {/* "None" Option */}
            <div
              onClick={() => handleSelectCosmetic(activeTab === "wings" ? "wings" : activeTab === "capes" ? "cape" : activeTab === "hats" ? "hat" : "pet", "none")}
              className={`p-4 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                (activeTab === "wings" && config.wings === "none") ||
                (activeTab === "capes" && config.cape === "none") ||
                (activeTab === "hats" && config.hat === "none") ||
                (activeTab === "pets" && config.pet === "none")
                  ? "border-[#10B981] bg-[#10B981]/5 text-[#10B981]"
                  : "border-[#1b122c] bg-[#0c0c0f] hover:border-gray-700"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-gray-600" />
                <span className="font-gaming text-sm">{t.noCosmetic}</span>
              </div>
              <Check className={`w-4 h-4 opacity-0 ${
                ((activeTab === "wings" && config.wings === "none") ||
                 (activeTab === "capes" && config.cape === "none") ||
                 (activeTab === "hats" && config.hat === "none") ||
                 (activeTab === "pets" && config.pet === "none")) ? "opacity-100" : ""
              }`} />
            </div>

            {/* Custom Option Items mapping based on active category */}
            {activeTab === "wings" && [
              { id: "dragon", label: t.dragonWings },
              { id: "angel", label: t.angelWings },
              { id: "cyber", label: t.cyberWings }
            ].map(item => (
              <div
                key={item.id}
                onClick={() => handleSelectCosmetic("wings", item.id)}
                className={`p-4 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                  config.wings === item.id
                    ? "border-[#9D00FF] bg-[#1a0b2d]/40 text-[#9D00FF] shadow-glow-purple"
                    : "border-[#1b122c] bg-[#0c0c0f] hover:border-gray-700"
                }`}
              >
                <span className="font-gaming text-sm">{item.label}</span>
                <Check className={`w-4 h-4 opacity-0 ${config.wings === item.id ? "opacity-100" : ""}`} />
              </div>
            ))}

            {activeTab === "capes" && [
              { id: "rogue", label: t.rogueCape },
              { id: "gold", label: t.goldCape },
              { id: "poland", label: t.polandCape },
              { id: "cyber", label: t.cyberCape }
            ].map(item => (
              <div
                key={item.id}
                onClick={() => handleSelectCosmetic("cape", item.id)}
                className={`p-4 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                  config.cape === item.id
                    ? "border-[#9D00FF] bg-[#1a0b2d]/40 text-[#9D00FF] shadow-glow-purple"
                    : "border-[#1b122c] bg-[#0c0c0f] hover:border-gray-700"
                }`}
              >
                <span className="font-gaming text-sm">{item.label}</span>
                <Check className={`w-4 h-4 opacity-0 ${config.cape === item.id ? "opacity-100" : ""}`} />
              </div>
            ))}

            {activeTab === "hats" && [
              { id: "tophat", label: t.topHat },
              { id: "goggles", label: t.goggles },
              { id: "crown", label: t.crown },
              { id: "wizard", label: t.wizard }
            ].map(item => (
              <div
                key={item.id}
                onClick={() => handleSelectCosmetic("hat", item.id)}
                className={`p-4 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                  config.hat === item.id
                    ? "border-[#9D00FF] bg-[#1a0b2d]/40 text-[#9D00FF] shadow-glow-purple"
                    : "border-[#1b122c] bg-[#0c0c0f] hover:border-gray-700"
                }`}
              >
                <span className="font-gaming text-sm">{item.label}</span>
                <Check className={`w-4 h-4 opacity-0 ${config.hat === item.id ? "opacity-100" : ""}`} />
              </div>
            ))}

            {activeTab === "pets" && [
              { id: "parrot", label: t.parrot },
              { id: "slime", label: t.slime },
              { id: "dragon", label: t.dragonPet }
            ].map(item => (
              <div
                key={item.id}
                onClick={() => handleSelectCosmetic("pet", item.id)}
                className={`p-4 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                  config.pet === item.id
                    ? "border-[#9D00FF] bg-[#1a0b2d]/40 text-[#9D00FF] shadow-glow-purple"
                    : "border-[#1b122c] bg-[#0c0c0f] hover:border-gray-700"
                }`}
              >
                <span className="font-gaming text-sm">{item.label}</span>
                <Check className={`w-4 h-4 opacity-0 ${config.pet === item.id ? "opacity-100" : ""}`} />
              </div>
            ))}
          </div>
        </div>

        {/* Global Cosmetics Colors & Glow controls */}
        <div className="border-t border-[#13131c] pt-5 mt-auto space-y-4">
          <div className="flex flex-col md:flex-row gap-6">

            {/* Color highlights picker */}
            <div className="flex-1 space-y-2">
              <label className="text-xs font-gaming text-gray-400 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-[#9D00FF]" />
                {t.colorLabel} (Neon Accent)
              </label>

              <div className="flex gap-2">
                {[
                  { value: "#9D00FF", label: "Rogue Violet" },
                  { value: "#10B981", label: "Emerald Edge" },
                  { value: "#facc15", label: "Sun Gold" },
                  { value: "#ef4444", label: "Crimson PvP" },
                  { value: "#38bdf8", label: "Cyber Blue" },
                ].map(col => (
                  <button
                    key={col.value}
                    onClick={() => handleSelectCosmetic("neonColor", col.value)}
                    className={`w-8 h-8 rounded-full border-2 transition-all relative group ${
                      config.neonColor === col.value ? "border-white scale-110" : "border-transparent"
                    }`}
                    style={{ backgroundColor: col.value }}
                    title={col.label}
                  >
                    <div className="absolute inset-0 rounded-full blur bg-inherit opacity-40 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>

            {/* Bloom / Glow intensity slider */}
            <div className="w-full md:w-52 space-y-2">
              <label className="text-xs font-gaming text-gray-400 flex items-center justify-between">
                <span className="flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-[#10B981]" /> {t.glowMultiplier}</span>
                <span className="text-[#10B981] font-mono">{config.glowIntensity}px</span>
              </label>
              <input
                type="range"
                min="0"
                max="15"
                value={config.glowIntensity}
                onChange={(e) => handleSelectCosmetic("glowIntensity", parseInt(e.target.value))}
                className="w-full h-1 bg-[#101015] border border-gray-800 rounded-lg appearance-none cursor-pointer accent-[#10B981]"
              />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
