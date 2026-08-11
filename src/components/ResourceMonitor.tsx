"use client";

import React, { useState, useEffect } from "react";
import { Cpu, HardDrive, ShieldCheck, Terminal } from "lucide-react";

interface ResourceMonitorProps {
  ramAllocated: number;
  onRamChange: (ram: number) => void;
  javaVersion: string;
  onJavaChange: (version: string) => void;
  accentMode: "purple" | "emerald" | "both";
  locale: "EN" | "PL";
}

export function ResourceMonitor({
  ramAllocated,
  onRamChange,
  javaVersion,
  onJavaChange,
  accentMode,
  locale,
}: ResourceMonitorProps) {
  // Animated state metrics
  const [cpuUsage, setCpuUsage] = useState(12);
  const [ramUsage, setRamUsage] = useState(38);

  useEffect(() => {
    const timer = setInterval(() => {
      // Small natural oscillations for realism
      setCpuUsage((prev) => {
        const delta = Math.floor(Math.random() * 7) - 3;
        const next = prev + delta;
        return Math.max(5, Math.min(next, 95));
      });
      setRamUsage((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2;
        const next = prev + delta;
        return Math.max(20, Math.min(next, 85));
      });
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  const getAccentColor = () => {
    if (accentMode === "purple") return "text-violet-400";
    if (accentMode === "emerald") return "text-emerald-400";
    return "text-indigo-400";
  };

  const getAccentBg = () => {
    if (accentMode === "purple") return "bg-violet-500";
    if (accentMode === "emerald") return "bg-emerald-500";
    return "bg-indigo-500";
  };

  const getAccentBorder = () => {
    if (accentMode === "purple") return "border-violet-500/20";
    if (accentMode === "emerald") return "border-emerald-500/20";
    return "border-violet-500/10 border-emerald-500/10";
  };

  const t = {
    EN: {
      sysMonitor: "System Performance",
      ramTitle: "RAM ALLOCATION",
      javaTitle: "JAVA RUNTIME",
      cpuTitle: "CPU LOAD",
      totalRam: "SYSTEM MEMORY USAGE",
      recom: "Recommended: 4GB - 8GB",
      autoTune: "Auto-optimize JVM Arguments",
      javaPath: "Active Path:",
      sysStatus: "SYSTEM SECURE",
      kernelStatus: "GC Mode: G1 Garbage Collector",
    },
    PL: {
      sysMonitor: "Wydajność Systemu",
      ramTitle: "ALOKACJA PAMIĘCI RAM",
      javaTitle: "ŚRODOWISKO JAVA",
      cpuTitle: "OBCIĄŻENIE CPU",
      totalRam: "UŻYCIE PAMIĘCI SYSTEMU",
      recom: "Zalecane: 4GB - 8GB",
      autoTune: "Auto-optymalizacja argumentów JVM",
      javaPath: "Aktywna ścieżka:",
      sysStatus: "SYSTEM BEZPIECZNY",
      kernelStatus: "Tryb GC: G1 Garbage Collector",
    }
  }[locale];

  return (
    <div className={`w-80 bg-[#16161a] border-l ${getAccentBorder()} p-5 flex flex-col justify-between h-screen shrink-0 overflow-y-auto`}>
      {/* Top Section - Sliders & Setup */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xs font-bold tracking-widest text-zinc-500 uppercase font-mono mb-4">
            {t.sysMonitor}
          </h2>
          <div className="h-px bg-zinc-800/80 mb-6" />
        </div>

        {/* RAM Allocation Slider */}
        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-zinc-300 font-mono tracking-tight flex items-center gap-1.5">
              <HardDrive className={`w-3.5 h-3.5 ${getAccentColor()}`} />
              {t.ramTitle}
            </span>
            <span className={`font-bold font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 ${getAccentColor()}`}>
              {ramAllocated} GB
            </span>
          </div>

          <input
            type="range"
            min="2"
            max="16"
            step="1"
            value={ramAllocated}
            onChange={(e) => onRamChange(parseInt(e.target.value))}
            className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-violet-500 transition-all"
            style={{
              background: `linear-gradient(to right, ${
                accentMode === "purple" ? "#8b5cf6" : accentMode === "emerald" ? "#10b981" : "#6366f1"
              } ${(ramAllocated - 2) * 7.14}%, #18181b ${(ramAllocated - 2) * 7.14}%)`
            }}
          />

          <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
            <span>2GB</span>
            <span className="text-[9px] text-zinc-600">{t.recom}</span>
            <span>16GB</span>
          </div>
        </div>

        {/* Java Environment Selection */}
        <div className="space-y-2.5">
          <label className="text-xs font-semibold text-zinc-300 font-mono tracking-tight flex items-center gap-1.5">
            <Terminal className={`w-3.5 h-3.5 ${getAccentColor()}`} />
            {t.javaTitle}
          </label>
          <div className="relative">
            <select
              value={javaVersion}
              onChange={(e) => onJavaChange(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 text-sm rounded-lg px-3 py-2 text-zinc-300 focus:outline-none focus:border-zinc-700 font-mono"
            >
              <option value="Java 21 (Temurin SDK)">Java 21 (Temurin SDK)</option>
              <option value="Java 17 (Official Mojang)">Java 17 (Official Mojang)</option>
              <option value="Java 11 (Legacy Custom)">Java 11 (Legacy Custom)</option>
              <option value="Java 8 (Old-School Retro)">Java 8 (Old-School Retro)</option>
            </select>
          </div>
          <div className="bg-zinc-950/40 p-2.5 rounded-md border border-zinc-900/60 font-mono text-[9px] text-zinc-500 space-y-1">
            <p className="flex justify-between">
              <span>{t.javaPath}</span>
              <span className="text-zinc-400">/usr/lib/jvm/java-21-openjdk</span>
            </p>
            <p className="flex justify-between">
              <span>Arguments:</span>
              <span className={`truncate hover:text-clip hover:overflow-visible ${getAccentColor()}`}>-XX:+UseG1GC</span>
            </p>
          </div>
        </div>

        {/* Live System Performance Gauges */}
        <div className="pt-4 border-t border-zinc-800/60 space-y-4">
          {/* CPU Gauge */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-zinc-400 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-zinc-500" />
                {t.cpuTitle}
              </span>
              <span className={`font-semibold ${getAccentColor()}`}>{cpuUsage}%</span>
            </div>
            <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
              <div
                className={`h-full ${getAccentBg()} transition-all duration-1000`}
                style={{ width: `${cpuUsage}%` }}
              />
            </div>
          </div>

          {/* RAM Gauge */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-zinc-400 flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-zinc-500" />
                {t.totalRam}
              </span>
              <span className={`font-semibold ${getAccentColor()}`}>{ramUsage}%</span>
            </div>
            <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
              <div
                className={`h-full ${getAccentBg()} transition-all duration-1000`}
                style={{ width: `${ramUsage}%` }}
              />
            </div>
            <div className="text-[9px] text-zinc-500 font-mono text-right">
              {Math.round((ramUsage / 100) * 16)} GB / 16 GB Total
            </div>
          </div>
        </div>
      </div>

      {/* Footer System Status Bar */}
      <div className="pt-6 border-t border-zinc-800/60">
        <div className="bg-zinc-900/30 border border-zinc-800/40 p-3 rounded-lg flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <div className="font-mono">
            <p className="text-[10px] font-bold text-zinc-300 leading-tight uppercase tracking-wide">
              {t.sysStatus}
            </p>
            <p className="text-[9px] text-zinc-600">
              {t.kernelStatus}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
