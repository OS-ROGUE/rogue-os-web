"use client";

import React from "react";
import {
  Home,
  Library,
  Layers,
  Settings,
  FolderGit2,
  Globe,
  Sparkles,
  User,
  Power
} from "lucide-react";

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  accentMode: "purple" | "emerald" | "both";
  onAccentChange: (mode: "purple" | "emerald" | "both") => void;
  locale: "EN" | "PL";
  onLocaleChange: (locale: "EN" | "PL") => void;
}

export function Sidebar({
  currentTab,
  onTabChange,
  accentMode,
  onAccentChange,
  locale,
  onLocaleChange,
}: SidebarProps) {
  const getAccentClass = (tab: string) => {
    if (currentTab !== tab) return "text-zinc-400 hover:text-white hover:bg-zinc-800/50";
    if (accentMode === "purple") return "text-violet-400 bg-violet-500/10 border-r-2 border-violet-500";
    if (accentMode === "emerald") return "text-emerald-400 bg-emerald-500/10 border-r-2 border-emerald-500";
    return "text-indigo-400 bg-indigo-500/10 border-r-2 border-gradient-to-b border-violet-500";
  };

  const getAccentBorder = () => {
    if (accentMode === "purple") return "border-violet-500/30";
    if (accentMode === "emerald") return "border-emerald-500/30";
    return "border-violet-500/20 border-emerald-500/20";
  };

  const getButtonAccentClass = (active: boolean) => {
    if (!active) return "bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white";
    if (accentMode === "purple") return "bg-violet-500/10 border border-violet-500 text-violet-400";
    if (accentMode === "emerald") return "bg-emerald-500/10 border border-emerald-500 text-emerald-400";
    return "bg-indigo-500/10 border border-indigo-500 text-indigo-400";
  };

  const t = {
    EN: {
      brand: "ROGUE MC",
      version: "v3.8.2-PRO",
      home: "Home Dashboard",
      library: "My Instances",
      versions: "Version Browser",
      mods: "Mod Manager",
      cosmetics: "Cosmetics Studio",
      hud: "HUD Layout Editor",
      settings: "Launcher Settings",
      profile: "Offline Profile",
      status: "Ready to launch",
      accent: "Accent:",
      locale: "Language:",
      logout: "Exit Launcher",
    },
    PL: {
      brand: "ROGUE MC",
      version: "v3.8.2-PRO",
      home: "Panel Główny",
      library: "Moje Instancje",
      versions: "Przeglądarka Wersji",
      mods: "Menedżer Modów",
      cosmetics: "Dostosowanie Postaci",
      hud: "Edytor Układu HUD",
      settings: "Ustawienia Launchera",
      profile: "Profil Offline",
      status: "Gotowy do gry",
      accent: "Akcent:",
      locale: "Język:",
      logout: "Wyjdź z Gry",
    }
  }[locale];

  return (
    <aside className={`w-64 bg-[#16161a] border-r ${getAccentBorder()} flex flex-col justify-between h-screen shrink-0 transition-all duration-300`}>
      {/* Upper Logo Area */}
      <div>
        <div className="p-5 border-b border-zinc-800/60 flex items-center gap-3">
          <div className="relative group flex items-center justify-center">
            {/* Logo Image */}
            <img
              src="/assets/logo.png"
              alt="Minecraft Client Logo"
              className="w-10 h-10 object-contain group-hover:scale-105 transition-transform duration-300"
            />
            <div className={`absolute -inset-1 rounded-full blur-md opacity-30 group-hover:opacity-60 transition-opacity duration-300 ${
              accentMode === "purple" ? "bg-violet-500" : accentMode === "emerald" ? "bg-emerald-500" : "bg-indigo-500"
            }`} />
          </div>
          <div>
            <h1 className="text-lg font-bold font-gaming tracking-wider flex items-center gap-1.5">
              {t.brand}
              <span className={`text-[9px] px-1.5 py-0.5 rounded font-sans font-medium uppercase ${
                accentMode === "purple" ? "bg-violet-500/20 text-violet-300 border border-violet-500/30" :
                accentMode === "emerald" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" :
                "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
              }`}>
                CLIENT
              </span>
            </h1>
            <p className="text-[10px] text-zinc-500 font-mono tracking-tight">{t.version}</p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-1">
          <button
            onClick={() => onTabChange("home")}
            className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium transition-all rounded-md ${getAccentClass("home")}`}
          >
            <Home className="w-4 h-4" />
            <span>{t.home}</span>
          </button>

          <button
            onClick={() => onTabChange("library")}
            className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium transition-all rounded-md ${getAccentClass("library")}`}
          >
            <Library className="w-4 h-4" />
            <span>{t.library}</span>
          </button>

          <button
            onClick={() => onTabChange("versions")}
            className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium transition-all rounded-md ${getAccentClass("versions")}`}
          >
            <Layers className="w-4 h-4" />
            <span>{t.versions}</span>
          </button>

          <button
            onClick={() => onTabChange("mods")}
            className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium transition-all rounded-md ${getAccentClass("mods")}`}
          >
            <FolderGit2 className="w-4 h-4" />
            <span>{t.mods}</span>
          </button>

          <button
            onClick={() => onTabChange("cosmetics")}
            className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium transition-all rounded-md ${getAccentClass("cosmetics")}`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.cosmetics}</span>
          </button>

          <button
            onClick={() => onTabChange("hud")}
            className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium transition-all rounded-md ${getAccentClass("hud")}`}
          >
            <Layers className="w-4 h-4" />
            <span>{t.hud}</span>
          </button>

          <button
            onClick={() => onTabChange("settings")}
            className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium transition-all rounded-md ${getAccentClass("settings")}`}
          >
            <Settings className="w-4 h-4" />
            <span>{t.settings}</span>
          </button>
        </nav>
      </div>

      {/* Control Panel Area & Footer */}
      <div className="p-4 border-t border-zinc-800/60 bg-zinc-900/20">
        {/* Accent Color Mode Selector */}
        <div className="mb-4">
          <p className="text-[11px] text-zinc-500 uppercase tracking-wider font-mono mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            {t.accent}
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => onAccentChange("purple")}
              className={`py-1 px-2 text-xs rounded transition-all font-semibold ${getButtonAccentClass(accentMode === "purple")}`}
            >
              Purple
            </button>
            <button
              onClick={() => onAccentChange("emerald")}
              className={`py-1 px-2 text-xs rounded transition-all font-semibold ${getButtonAccentClass(accentMode === "emerald")}`}
            >
              Emerald
            </button>
            <button
              onClick={() => onAccentChange("both")}
              className={`py-1 px-2 text-xs rounded transition-all font-semibold ${getButtonAccentClass(accentMode === "both")}`}
            >
              Dual
            </button>
          </div>
        </div>

        {/* Locale Selection */}
        <div className="mb-4">
          <p className="text-[11px] text-zinc-500 uppercase tracking-wider font-mono mb-2 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" />
            {t.locale}
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => onLocaleChange("EN")}
              className={`py-1 text-xs rounded transition-all font-semibold ${locale === "EN" ? "bg-zinc-800 border border-zinc-700 text-white" : "bg-zinc-900/40 text-zinc-500 border border-transparent"}`}
            >
              English
            </button>
            <button
              onClick={() => onLocaleChange("PL")}
              className={`py-1 text-xs rounded transition-all font-semibold ${locale === "PL" ? "bg-zinc-800 border border-zinc-700 text-white" : "bg-zinc-900/40 text-zinc-500 border border-transparent"}`}
            >
              Polski
            </button>
          </div>
        </div>

        {/* Active Profile Info */}
        <div className="p-3 bg-zinc-950/40 rounded-lg border border-zinc-800/40 mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-md ${
              accentMode === "purple" ? "bg-violet-500/10 text-violet-400" :
              accentMode === "emerald" ? "bg-emerald-500/10 text-emerald-400" :
              "bg-indigo-500/10 text-indigo-400"
            }`}>
              <User className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Steve_Gamer</p>
              <p className="text-[10px] text-emerald-500 font-mono tracking-tight">{t.status}</p>
            </div>
          </div>
          <button className="text-zinc-500 hover:text-red-400 transition-colors">
            <Power className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
