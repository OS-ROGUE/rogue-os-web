"use client";

import React, { useState, useEffect, useRef } from "react";
import { clientTranslations, Language } from "@/utils/clientUtils";
import { CubeIcon } from "./CubeIcon";
import { RefreshCw, Eye, Layout, Settings2, Sparkles, MousePointerClick, Zap, Map, Wifi, Flame, Clock, Navigation } from "lucide-react";

interface WidgetLayout {
  id: string;
  x: number; // percentage from left (0 - 100)
  y: number; // percentage from top (0 - 100)
  scale: number; // scale multiplier (0.5 - 2.0)
  color: string; // text hex color
  bgColor: string; // bg opacity hex/rgba
  visible: boolean;
}

interface HudEditorProps {
  lang: Language;
}

const defaultLayouts: WidgetLayout[] = [
  { id: "fps", x: 2, y: 3, scale: 1.0, color: "#10B981", bgColor: "rgba(0, 0, 0, 0.55)", visible: true },
  { id: "ping", x: 2, y: 9, scale: 1.0, color: "#10B981", bgColor: "rgba(0, 0, 0, 0.55)", visible: true },
  { id: "ram", x: 2, y: 15, scale: 1.0, color: "#9D00FF", bgColor: "rgba(0, 0, 0, 0.55)", visible: true },
  { id: "cps", x: 2, y: 22, scale: 1.1, color: "#facc15", bgColor: "rgba(0, 0, 0, 0.55)", visible: true },
  { id: "durability", x: 84, y: 45, scale: 1.0, color: "#ffffff", bgColor: "rgba(0, 0, 0, 0.55)", visible: true },
  { id: "coords", x: 2, y: 88, scale: 0.9, color: "#ffffff", bgColor: "rgba(0, 0, 0, 0.4)", visible: true },
  { id: "potions", x: 84, y: 3, scale: 0.95, color: "#9D00FF", bgColor: "rgba(0, 0, 0, 0.55)", visible: true },
  { id: "biome", x: 42, y: 3, scale: 1.0, color: "#ffffff", bgColor: "rgba(0, 0, 0, 0.5)", visible: true },
  { id: "clock", x: 45, y: 9, scale: 1.0, color: "#facc15", bgColor: "rgba(0, 0, 0, 0.5)", visible: true },
  { id: "server", x: 2, y: 82, scale: 1.0, color: "#38bdf8", bgColor: "rgba(0, 0, 0, 0.55)", visible: true },
];

export const HudEditor: React.FC<HudEditorProps> = ({ lang }) => {
  const t = clientTranslations[lang];

  // Global settings
  const [isEditorMode, setIsEditorMode] = useState<boolean>(true);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);
  const [limitBoundaries, setLimitBoundaries] = useState<boolean>(true);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);

  // Lazy initialize Layouts State directly from localStorage
  const [layouts, setLayouts] = useState<WidgetLayout[]>(() => {
    if (typeof window === "undefined") return defaultLayouts;
    const saved = localStorage.getItem("rogue_mc_hud_layout");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as WidgetLayout[];
        // Merge stored values with default values for safety
        return defaultLayouts.map(defl => {
          const match = parsed.find(p => p.id === defl.id);
          return match ? { ...defl, ...match } : defl;
        });
      } catch {
        return defaultLayouts;
      }
    }
    return defaultLayouts;
  });

  // Simulation Values
  const [fps, setFps] = useState<number>(254);
  const [ping, setPing] = useState<number>(14);
  const [ram, setRam] = useState<number>(41.2);
  const [coords, setCoords] = useState({ x: 245.54, y: 64.0, z: -1084.12 });
  const [timeOfDay, setTimeOfDay] = useState<string>("12:00");
  const [cpsLeft, setCpsLeft] = useState<number[]>([]);
  const [cpsRight, setCpsRight] = useState<number[]>([]);

  // Potion Effect timers (in seconds)
  const [potionTimers, setPotionTimers] = useState({
    speed: 462,
    strength: 135,
    fireres: 570
  });

  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const activeDragWidget = useRef<string | null>(null);
  const dragStartOffset = useRef({ x: 0, y: 0 });

  // Save layout
  const saveLayout = (updated: WidgetLayout[]) => {
    setLayouts(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("rogue_mc_hud_layout", JSON.stringify(updated));
    }
  };

  // Reset layout
  const handleResetLayout = () => {
    saveLayout(defaultLayouts);
    setSelectedWidgetId(null);
  };

  // Toggle widget visibility
  const toggleVisibility = (id: string) => {
    const updated = layouts.map(l => l.id === id ? { ...l, visible: !l.visible } : l);
    saveLayout(updated);
  };

  // Edit selected widget settings
  const updateSelectedWidget = (field: keyof WidgetLayout, value: string | number | boolean) => {
    if (!selectedWidgetId) return;
    const updated = layouts.map(l => l.id === selectedWidgetId ? { ...l, [field]: value } as WidgetLayout : l);
    saveLayout(updated);
  };

  // Simulation loop for live feedback
  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuate FPS
      setFps(f => Math.floor(f + (Math.random() * 10 - 5)));

      // Fluctuate Ping
      setPing(p => Math.max(8, Math.min(60, Math.floor(p + (Math.random() * 4 - 2)))));

      // Fluctuate RAM
      setRam(r => Math.max(30, Math.min(95, parseFloat((r + (Math.random() * 0.4 - 0.2)).toFixed(1)))));

      // Drifting Coordinates to simulate running
      setCoords(c => ({
        x: parseFloat((c.x + 0.05).toFixed(2)),
        y: c.y,
        z: parseFloat((c.z - 0.08).toFixed(2))
      }));

      // Countdowns for potions
      setPotionTimers(timers => ({
        speed: Math.max(0, timers.speed - 1),
        strength: Math.max(0, timers.strength - 1),
        fireres: Math.max(0, timers.fireres - 1)
      }));

      // In-game clock faster ticks
      setTimeOfDay(prev => {
        const [hrStr, minStr] = prev.split(":");
        let hr = parseInt(hrStr);
        let min = parseInt(minStr) + 1;
        if (min >= 60) {
          min = 0;
          hr = (hr + 1) % 24;
        }
        return `${hr.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`;
      });

      // Clear expired CPS clicks (older than 1 sec)
      const now = Date.now();
      setCpsLeft(clicks => clicks.filter(t => now - t < 1000));
      setCpsRight(clicks => clicks.filter(t => now - t < 1000));

    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Capture Mouse Clicks on the Simulation Canvas for Interactive CPS tracker
  const handleSimCanvasClick = (e: React.MouseEvent) => {
    if (isEditorMode) return; // Ignore clicks if configuring
    const now = Date.now();
    if (e.button === 0) { // Left Click
      setCpsLeft(prev => [...prev, now]);
    } else if (e.button === 2) { // Right Click
      setCpsRight(prev => [...prev, now]);
    }
  };

  // Prevent right-click context menu inside simulated canvas
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  // Helper formatting for Potion timers
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Drag logic
  const handleDragStart = (id: string, e: React.MouseEvent) => {
    if (!isEditorMode) return;
    e.preventDefault();
    setSelectedWidgetId(id);
    activeDragWidget.current = id;

    const widgetElement = e.currentTarget as HTMLElement;
    const rect = widgetElement.getBoundingClientRect();

    // Position of cursor relative to widget top-left corner
    dragStartOffset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleDragMove = (e: React.MouseEvent) => {
    if (!activeDragWidget.current || !canvasContainerRef.current) return;
    e.preventDefault();

    const canvasRect = canvasContainerRef.current.getBoundingClientRect();

    // Target pixel coordinates relative to the canvas container
    const relativeX = e.clientX - canvasRect.left - dragStartOffset.current.x;
    const relativeY = e.clientY - canvasRect.top - dragStartOffset.current.y;

    // Convert pixels to percentage inside the preview container
    let pctX = (relativeX / canvasRect.width) * 100;
    let pctY = (relativeY / canvasRect.height) * 100;

    // Grid snapping (e.g. increments of 2.0%)
    if (snapToGrid) {
      const snapInterval = 2.0;
      pctX = Math.round(pctX / snapInterval) * snapInterval;
      pctY = Math.round(pctY / snapInterval) * snapInterval;
    }

    // Boundary limits (0 to 100)
    if (limitBoundaries) {
      pctX = Math.max(0.5, Math.min(88, pctX));
      pctY = Math.max(0.5, Math.min(94, pctY));
    }

    // Update in list
    const updated = layouts.map(l => {
      if (l.id === activeDragWidget.current) {
        return { ...l, x: pctX, y: pctY };
      }
      return l;
    });
    setLayouts(updated);
  };

  const handleDragEnd = () => {
    if (activeDragWidget.current) {
      activeDragWidget.current = null;
      // Save current layouts to persistence
      saveLayout(layouts);
    }
  };

  const activeWidget = layouts.find(l => l.id === selectedWidgetId);

  const getLocalizedName = (id: string) => {
    switch (id) {
      case "fps": return t.widgetFps;
      case "ping": return t.widgetPing;
      case "ram": return t.widgetRam;
      case "cps": return t.widgetCps;
      case "durability": return t.widgetDurability;
      case "coords": return t.widgetCoords;
      case "potions": return t.widgetPotion;
      case "biome": return t.widgetBiome;
      case "clock": return t.widgetClock;
      case "server": return t.widgetServer;
      default: return id;
    }
  };

  return (
    <div className="w-full flex flex-col xl:flex-row gap-6 mt-6">

      {/* HUD Simulation Screen Canvas */}
      <div className="xl:w-3/4 flex flex-col">
        {/* Toolbar Header */}
        <div className="bg-[#0a0a0f] border border-[#1b122c] border-b-transparent rounded-t-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Layout className="w-5 h-5 text-[#9D00FF]" />
            <div>
              <h3 className="text-md font-gaming text-white tracking-wider uppercase">{t.hudEditorTitle}</h3>
              <p className="text-xs text-gray-400 mt-0.5 font-sans">
                {isEditorMode ? "Drag elements to arrange layout" : "Interact (Click/PvP) mode is ACTIVE!"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Editor vs Interactive Toggle */}
            <button
              onClick={() => {
                setIsEditorMode(!isEditorMode);
                setSelectedWidgetId(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-gaming border transition-all ${
                isEditorMode
                  ? "bg-[#9D00FF]/15 border-[#9D00FF] text-[#9D00FF] shadow-glow-purple"
                  : "bg-black/60 border-[#10B981] text-[#10B981]"
              }`}
            >
              {isEditorMode ? "CONFIG MODE" : "PLAY MODE (CLICK AREA)"}
            </button>

            {/* Reset Layout */}
            <button
              onClick={handleResetLayout}
              className="p-2 rounded bg-black/40 border border-gray-800 hover:border-red-500 hover:text-red-400 transition-colors"
              title={t.resetLayout}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic Interactive HUD Play Area */}
        <div
          ref={canvasContainerRef}
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          onMouseDown={handleSimCanvasClick}
          onContextMenu={handleContextMenu}
          className={`relative aspect-video w-full border border-[#1b122c] bg-black rounded-b-xl overflow-hidden select-none ${
            isEditorMode
              ? "grid-bg-dual border-dashed"
              : "grid-bg-purple cursor-crosshair"
          }`}
        >
          {/* Editor Grid Guide Lines (visible in edit mode) */}
          {isEditorMode && (
            <div className="absolute inset-0 pointer-events-none opacity-40">
              <div className="absolute left-1/2 top-0 bottom-0 border-l border-purple-500/10 border-dashed" />
              <div className="absolute top-1/2 left-0 right-0 border-t border-purple-500/10 border-dashed" />
            </div>
          )}

          {/* Interactive Play Mode watermark */}
          {!isEditorMode && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-center">
              <div className="p-6 bg-black/60 border border-[#10B981]/20 rounded-xl max-w-sm animate-pulse">
                <MousePointerClick className="w-8 h-8 text-[#10B981] mx-auto mb-2" />
                <h4 className="font-gaming text-xs tracking-wider text-white">CLICKING TESTER ACTIVE</h4>
                <p className="text-[10px] text-gray-500 mt-1 uppercase font-mono">
                  Left-click or right-click to test real-time CPS!
                </p>
                <div className="flex justify-center gap-6 mt-3 text-xs font-mono text-[#10B981]">
                  <span>LEFT CPS: <strong className="text-white">{cpsLeft.length}</strong></span>
                  <span>RIGHT CPS: <strong className="text-white">{cpsRight.length}</strong></span>
                </div>
              </div>
            </div>
          )}

          {/* Render individual widgets based on layout coordinates */}
          {layouts.map(w => {
            if (!w.visible) return null;

            return (
              <div
                key={w.id}
                onMouseDown={(e) => handleDragStart(w.id, e)}
                style={{
                  left: `${w.x}%`,
                  top: `${w.y}%`,
                  transform: `scale(${w.scale})`,
                  transformOrigin: "top left",
                  backgroundColor: w.bgColor,
                  color: w.color,
                  borderColor: selectedWidgetId === w.id ? "#9D00FF" : "transparent"
                }}
                className={`absolute p-2.5 rounded border text-xs font-mono select-none z-40 transition-shadow ${
                  isEditorMode
                    ? "cursor-grab active:cursor-grabbing border-dashed hover:shadow-glow-purple bg-black/70 hover:border-purple-600"
                    : ""
                }`}
              >
                {/* WIDGET CONTENT DEFINITIONS */}
                {w.id === "fps" && (
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>{fps} <strong className="text-[10px] opacity-70">{t.fpsVal}</strong></span>
                  </div>
                )}

                {w.id === "ping" && (
                  <div className="flex items-center gap-1.5">
                    <Wifi className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>{ping} <strong className="text-[10px] opacity-70">{t.pingVal}</strong></span>
                  </div>
                )}

                {w.id === "ram" && (
                  <div className="flex items-center gap-1.5">
                    <CubeIcon size={14} color="#9D00FF" />
                    <span>{ram}% <strong className="text-[10px] opacity-70">{t.ramVal}</strong></span>
                  </div>
                )}

                {w.id === "cps" && (
                  <div className="flex items-center gap-1.5">
                    <MousePointerClick className="w-3.5 h-3.5 text-[#facc15]" />
                    <span>CPS: <strong className="text-white font-bold">{cpsLeft.length}</strong> | <strong className="text-white/80">{cpsRight.length}</strong></span>
                  </div>
                )}

                {w.id === "durability" && (
                  <div className="flex flex-col gap-1 w-24">
                    <div className="flex items-center justify-between text-[10px] pb-1 border-b border-white/10 uppercase tracking-widest font-gaming text-gray-400">
                      <span>DURABILITY</span>
                    </div>
                    {/* Helmet */}
                    <div className="flex items-center gap-1.5 text-[9px] text-white">
                      <span className="text-[#9D00FF]">⛨</span>
                      <span>148 / 363</span>
                    </div>
                    {/* Sword */}
                    <div className="flex items-center gap-1.5 text-[9px] text-[#10B981]">
                      <span>⚔</span>
                      <span>1422 / 1561</span>
                    </div>
                  </div>
                )}

                {w.id === "coords" && (
                  <div className="flex flex-col text-[10px] leading-tight font-mono text-white/95">
                    <div>XYZ: <span className="font-bold">{coords.x} / {coords.y} / {coords.z}</span></div>
                    <div className="text-[8px] text-gray-500 uppercase tracking-wider">Facing East (+X)</div>
                  </div>
                )}

                {w.id === "potions" && (
                  <div className="flex flex-col gap-1 text-[10px] w-28">
                    <div className="flex items-center gap-1 text-purple-400">
                      <Flame className="w-3 h-3 text-[#9D00FF]" />
                      <span>{t.potSpeed} ({formatTime(potionTimers.speed)})</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#facc15]">
                      <Sparkles className="w-3 h-3 text-[#facc15]" />
                      <span>{t.potStrength} ({formatTime(potionTimers.strength)})</span>
                    </div>
                  </div>
                )}

                {w.id === "biome" && (
                  <div className="flex items-center gap-1.5">
                    <Map className="w-3.5 h-3.5 text-white/60" />
                    <span className="font-gaming text-[10px] tracking-wide">{t.biomeLabel}</span>
                  </div>
                )}

                {w.id === "clock" && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#facc15]" />
                    <span className="font-bold text-[11px]">{timeOfDay}</span>
                  </div>
                )}

                {w.id === "server" && (
                  <div className="flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span className="font-gaming text-[10px]">{t.serverLabel}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Layout Widget Settings & Configuration Dashboard */}
      <div className="xl:w-1/4 flex flex-col bg-[#07070a] border border-[#1b122c] rounded-xl p-5 relative">
        <h3 className="text-md font-gaming text-white flex items-center gap-2 pb-4 border-b border-[#121219]">
          <Settings2 className="w-4.5 h-4.5 text-[#9D00FF]" />
          WIDGETS LAYOUT
        </h3>

        {/* Global Controls */}
        <div className="py-4 border-b border-[#121219] space-y-3">
          {/* Snapping */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-gaming text-gray-400">{t.snapToGrid}</span>
            <button
              onClick={() => setSnapToGrid(!snapToGrid)}
              className={`w-10 h-5 rounded-full p-0.5 transition-colors relative ${snapToGrid ? "bg-[#9D00FF]" : "bg-gray-800"}`}
            >
              <div className={`w-4 h-4 rounded-full bg-black transition-transform ${snapToGrid ? "translate-x-5" : "translate-x-0"}`} />
            </button>
          </div>

          {/* Edge Boundary limits */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-gaming text-gray-400">{t.boundaryLimits}</span>
            <button
              onClick={() => setLimitBoundaries(!limitBoundaries)}
              className={`w-10 h-5 rounded-full p-0.5 transition-colors relative ${limitBoundaries ? "bg-[#10B981]" : "bg-gray-800"}`}
            >
              <div className={`w-4 h-4 rounded-full bg-black transition-transform ${limitBoundaries ? "translate-x-5" : "translate-x-0"}`} />
            </button>
          </div>
        </div>

        {/* Widget Selector Lists */}
        <div className="py-4 space-y-2 flex-1 overflow-y-auto max-h-[220px]">
          {layouts.map(w => (
            <div
              key={w.id}
              onClick={() => {
                if (isEditorMode) {
                  setSelectedWidgetId(selectedWidgetId === w.id ? null : w.id);
                }
              }}
              className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-colors ${
                selectedWidgetId === w.id
                  ? "bg-[#9D00FF]/10 border-[#9D00FF]/50 text-[#9D00FF]"
                  : "bg-black/40 border-transparent text-gray-300 hover:bg-[#121218]"
              }`}
            >
              <span className="text-xs font-mono font-semibold">{getLocalizedName(w.id)}</span>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleVisibility(w.id);
                }}
                className="p-1 rounded text-gray-400 hover:text-white"
              >
                <Eye className={`w-3.5 h-3.5 ${w.visible ? "text-[#10B981]" : "text-gray-600"}`} />
              </button>
            </div>
          ))}
        </div>

        {/* Selected Widget Config Panel */}
        {activeWidget && isEditorMode ? (
          <div className="border-t border-[#121219] pt-4 mt-auto space-y-4 bg-black/40 p-3 rounded-lg border border-[#1b122c]">
            <h4 className="text-xs font-gaming text-[#9D00FF] uppercase tracking-widest flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {getLocalizedName(activeWidget.id)}
            </h4>

            {/* Scale slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-gray-400 font-mono">
                <span>{t.scaleLabel}</span>
                <span className="text-[#9D00FF] font-bold">{activeWidget.scale.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={activeWidget.scale}
                onChange={(e) => updateSelectedWidget("scale", parseFloat(e.target.value))}
                className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[#9D00FF]"
              />
            </div>

            {/* Custom Color Selector */}
            <div className="space-y-1.5">
              <span className="text-[11px] text-gray-400 font-mono block">{t.colorLabel}</span>
              <div className="flex gap-1.5">
                {[
                  { hex: "#ffffff", label: "Pure White" },
                  { hex: "#9D00FF", label: "Rogue Purple" },
                  { hex: "#10B981", label: "Emerald Edge" },
                  { hex: "#facc15", label: "Warning Gold" },
                  { hex: "#38bdf8", label: "Aqua Stream" },
                ].map(col => (
                  <button
                    key={col.hex}
                    onClick={() => updateSelectedWidget("color", col.hex)}
                    className={`w-6 h-6 rounded border transition-transform ${
                      activeWidget.color === col.hex ? "border-white scale-110" : "border-transparent"
                    }`}
                    style={{ backgroundColor: col.hex }}
                    title={col.label}
                  />
                ))}
              </div>
            </div>

            {/* Opacity slider */}
            <div className="space-y-1.5">
              <span className="text-[11px] text-gray-400 font-mono block">{t.backgroundOpacity}</span>
              <div className="flex gap-1.5">
                {[
                  { value: "rgba(0, 0, 0, 0)", label: "Transparent" },
                  { value: "rgba(0, 0, 0, 0.4)", label: "Medium" },
                  { value: "rgba(0, 0, 0, 0.75)", label: "Dark" },
                  { value: "rgba(10, 5, 20, 0.8)", label: "Neon Glass" }
                ].map(opacity => (
                  <button
                    key={opacity.value}
                    onClick={() => updateSelectedWidget("bgColor", opacity.value)}
                    className={`px-2 py-1 rounded text-[9px] border font-mono transition-all ${
                      activeWidget.bgColor === opacity.value
                        ? "border-[#9D00FF] bg-[#9D00FF]/20 text-[#9D00FF]"
                        : "border-gray-800 bg-transparent text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    {opacity.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="border-t border-[#121219] pt-4 mt-auto text-center text-xs text-gray-500 font-mono">
            {isEditorMode ? "Select a widget above to configure individual styles" : "Play/Click mode is running. Drag HUD config disabled."}
          </div>
        )}
      </div>
    </div>
  );
};
