"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ResourceMonitor } from "@/components/ResourceMonitor";
import { ActiveInstance } from "@/components/ActiveInstance";
import { VersionBrowser } from "@/components/VersionBrowser";
import { CosmeticsCustomizer } from "@/components/CosmeticsCustomizer";
import { HudEditor } from "@/components/HudEditor";
import {
  FolderGit2,
  Settings as SettingsIcon,
  LayoutGrid,
  Search,
  Trash2,
  Play,
  AlertTriangle
} from "lucide-react";

interface Instance {
  id: string;
  name: string;
  version: string;
  loader: string;
  icon: string;
}

const DEFAULT_INSTANCES: Instance[] = [
  { id: "1", name: "1.20.4 - Fabric (Modified)", version: "1.20.4", loader: "Fabric", icon: "cube" },
  { id: "2", name: "1.12.2 - Forge (Retro)", version: "1.12.2", loader: "Forge", icon: "sword" },
];

export default function Home() {
  // Locale state
  const [locale, setLocale] = useState<"EN" | "PL">("EN");

  // Custom visual theme options (violet, emerald, or both/dual gradients)
  const [accentMode, setAccentMode] = useState<"purple" | "emerald" | "both">("purple");

  // Routing State
  const [currentTab, setCurrentTab] = useState<string>("home");

  // Cosmetics Config State
  const [cosmeticsConfig, setCosmeticsConfig] = useState({
    wings: "none",
    cape: "rogue",
    hat: "none",
    pet: "none",
    neonColor: "#9D00FF",
    glowIntensity: 5,
  });

  // Lazy-initialize instances safely from localStorage to prevent set-state-in-effect lint errors
  const [instances, setInstances] = useState<Instance[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("easymc_instances");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (e) {
        console.error("Failed to load instances from local storage", e);
      }
    }
    return DEFAULT_INSTANCES;
  });

  const [selectedInstanceId, setSelectedInstanceId] = useState<string>(() => {
    return instances[0]?.id || "1";
  });

  // System options state
  const [ramAllocated, setRamAllocated] = useState<number>(4);
  const [javaVersion, setJavaVersion] = useState<string>("Java 21 (Temurin SDK)");

  // Mod manager state
  const [modSearch, setModSearch] = useState("");
  const [installedMods, setInstalledMods] = useState([
    { name: "Sodium", desc: "Modern rendering engine replacement that increases frame rates.", version: "mc1.20.4-0.5.8", active: true },
    { name: "Lithium", desc: "General-purpose physics and chunk optimization mod.", version: "mc1.20.4-0.11.2", active: true },
    { name: "Iris Shaders", desc: "A modern shader pack loader with great performance.", version: "1.7.0+mc1.20.4", active: false },
  ]);

  const handleInstanceCreate = (newInst: Instance) => {
    const updated = [newInst, ...instances];
    setInstances(updated);
    try {
      localStorage.setItem("easymc_instances", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to write instances to local storage", e);
    }
    setSelectedInstanceId(newInst.id);
    setCurrentTab("home"); // Redirect back to active console
  };

  const handleInstanceDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = instances.filter((inst) => inst.id !== id);
    setInstances(updated);
    try {
      localStorage.setItem("easymc_instances", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to delete instance from local storage", err);
    }
    if (selectedInstanceId === id && updated.length > 0) {
      setSelectedInstanceId(updated[0].id);
    }
  };

  const handleToggleMod = (index: number) => {
    const nextMods = [...installedMods];
    nextMods[index].active = !nextMods[index].active;
    setInstalledMods(nextMods);
  };

  const getAccentColor = () => {
    if (accentMode === "purple") return "text-violet-400";
    if (accentMode === "emerald") return "text-emerald-400";
    return "text-indigo-400";
  };

  const getButtonAccentClass = () => {
    if (accentMode === "purple") return "bg-violet-500 hover:bg-violet-600 text-white";
    if (accentMode === "emerald") return "bg-emerald-500 hover:bg-emerald-600 text-white";
    return "bg-indigo-500 hover:bg-indigo-600 text-white";
  };

  const t = {
    EN: {
      instancesTitle: "INSTANCE LIBRARY",
      instancesSub: "Manage and run your downloaded profiles or create custom sandboxes.",
      modsTitle: "MOD MANAGER",
      modsSub: "Toggle optimization engines, maps, and texture modifications directly inside the launcher shell.",
      modsSearch: "Search mods...",
      modsStatus: "Installed mods:",
      settingsTitle: "LAUNCHER SETTINGS",
      settingsSub: "Customize layout properties, environment directories, and hardware options.",
      themeLabel: "Theme Accent Modifiers:",
      langLabel: "Default Launcher Locale:",
      autoUpdate: "Enable Automatic Client Updates",
      telemetry: "Send Anonymous Crash Telemetry Logs",
      resetLabel: "Reset Launcher Data (Wipe Instances)",
      saveBtn: "Save Parameters",
      playTitle: "Launch Profile",
      deleteTooltip: "Remove Profile",
    },
    PL: {
      instancesTitle: "BIBLIOTEKA INSTANCJI",
      instancesSub: "Zarządzaj i uruchamiaj pobrane profile lub twórz unikalne piaskownice.",
      modsTitle: "MENEDŻER MODÓW",
      modsSub: "Włączaj i wyłączaj silniki optymalizacyjne, mapy oraz modyfikacje tekstur z poziomu launchera.",
      modsSearch: "Wyszukaj modyfikacje...",
      modsStatus: "Zainstalowane mody:",
      settingsTitle: "USTAWIENIA LAUNCHERA",
      settingsSub: "Dostosuj właściwości interfejsu, ścieżki folderów oraz konfigurację sprzętową.",
      themeLabel: "Akcenty kolorystyczne:",
      langLabel: "Domyślny język launchera:",
      autoUpdate: "Włącz automatyczne aktualizacje klienta",
      telemetry: "Wysyłaj anonimowe raporty o błędach",
      resetLabel: "Resetuj dane launchera (wyczyść instancje)",
      saveBtn: "Zapisz Parametry",
      playTitle: "Uruchom Profil",
      deleteTooltip: "Usuń Profil",
    }
  }[locale];

  return (
    <main className="flex h-screen w-screen overflow-hidden bg-[#0f0f11] text-white">
      {/* 1. Left Sidebar Panel */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        accentMode={accentMode}
        onAccentChange={setAccentMode}
        locale={locale}
        onLocaleChange={setLocale}
      />

      {/* 2. Center Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0f0f11] relative">
        {currentTab === "home" && (
          <ActiveInstance
            instances={instances}
            selectedInstanceId={selectedInstanceId}
            onSelectInstance={setSelectedInstanceId}
            accentMode={accentMode}
            locale={locale}
            ramAllocated={ramAllocated}
            javaVersion={javaVersion}
          />
        )}

        {currentTab === "library" && (
          <div className="flex-1 p-6 overflow-y-auto h-screen relative">
            <div className={`absolute inset-0 pointer-events-none opacity-20 ${
              accentMode === "purple" ? "grid-bg-purple" : accentMode === "emerald" ? "grid-bg-emerald" : "grid-bg-dual"
            }`} />
            
            <div className="mb-8 relative z-10">
              <h2 className="text-2xl font-bold tracking-wider font-gaming flex items-center gap-2">
                <LayoutGrid className={`w-6 h-6 ${getAccentColor()}`} />
                {t.instancesTitle}
              </h2>
              <p className="text-zinc-400 text-xs mt-1.5 max-w-2xl">{t.instancesSub}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 relative z-10">
              {instances.map((inst) => {
                const isActive = inst.id === selectedInstanceId;
                return (
                  <div
                    key={inst.id}
                    onClick={() => setSelectedInstanceId(inst.id)}
                    className={`bg-[#16161a] border rounded-2xl p-5 hover:bg-zinc-800/10 cursor-pointer transition flex flex-col justify-between group h-44 ${
                      isActive
                        ? accentMode === "purple" ? "border-violet-500/80 bg-violet-500/5" : accentMode === "emerald" ? "border-emerald-500/80 bg-emerald-500/5" : "border-indigo-500/80 bg-indigo-500/5"
                        : "border-zinc-800/60"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl leading-none">
                          {inst.icon === "sword" ? "⚔️" : inst.icon === "potion" ? "🧪" : inst.icon === "book" ? "📖" : "📦"}
                        </span>
                        <div>
                          <h3 className="font-bold text-zinc-100 group-hover:text-white leading-snug text-sm tracking-wide truncate max-w-[140px]">
                            {inst.name}
                          </h3>
                          <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                            {inst.version} ({inst.loader})
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={(e) => handleInstanceDelete(inst.id, e)}
                        className="text-zinc-600 hover:text-red-400 p-1.5 rounded bg-zinc-900/40 hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition"
                        title={t.deleteTooltip}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-zinc-800/40">
                      <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">
                        {inst.loader === "Vanilla" ? "Vanilla Core" : "Modded System"}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedInstanceId(inst.id);
                          setCurrentTab("home");
                        }}
                        className={`text-[10px] font-bold py-1 px-3 rounded flex items-center gap-1 transition ${
                          isActive
                            ? accentMode === "purple" ? "bg-violet-500/20 text-violet-300 border border-violet-500/30" : accentMode === "emerald" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                            : "bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700"
                        }`}
                      >
                        <Play className="w-2.5 h-2.5 fill-current" />
                        {t.playTitle}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {currentTab === "versions" && (
          <VersionBrowser
            accentMode={accentMode}
            locale={locale}
            onInstanceCreate={handleInstanceCreate}
          />
        )}

        {currentTab === "cosmetics" && (
          <div className="flex-1 p-6 overflow-y-auto h-screen relative">
            <CosmeticsCustomizer
              lang={locale}
              config={cosmeticsConfig}
              onChange={setCosmeticsConfig}
            />
          </div>
        )}

        {currentTab === "hud" && (
          <div className="flex-1 p-6 overflow-y-auto h-screen relative">
            <HudEditor
              lang={locale}
            />
          </div>
        )}

        {currentTab === "mods" && (
          <div className="flex-1 p-6 overflow-y-auto h-screen">
            <div className="mb-8">
              <h2 className="text-2xl font-bold tracking-wider font-gaming flex items-center gap-2">
                <FolderGit2 className={`w-6 h-6 ${getAccentColor()}`} />
                {t.modsTitle}
              </h2>
              <p className="text-zinc-400 text-xs mt-1.5 max-w-2xl">{t.modsSub}</p>
            </div>

            {/* Mod Filter search */}
            <div className="relative mb-6">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-500" />
              <input
                type="text"
                placeholder={t.modsSearch}
                value={modSearch}
                onChange={(e) => setModSearch(e.target.value)}
                className="w-full bg-[#16161a] border border-zinc-800/80 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-zinc-700 transition"
              />
            </div>

            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-4">
              {t.modsStatus}
            </p>

            {/* List */}
            <div className="space-y-3">
              {installedMods
                .filter((m) => m.name.toLowerCase().includes(modSearch.toLowerCase()))
                .map((mod, index) => (
                  <div
                    key={index}
                    className="bg-[#16161a] border border-zinc-800/50 p-4.5 rounded-xl flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-baseline gap-2">
                        <h3 className="font-bold text-sm text-zinc-100">{mod.name}</h3>
                        <span className="text-[10px] text-zinc-500 font-mono">{mod.version}</span>
                      </div>
                      <p className="text-zinc-400 text-xs mt-1 max-w-xl leading-relaxed">{mod.desc}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${
                        mod.active
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-zinc-800 text-zinc-500 border-zinc-800"
                      }`}>
                        {mod.active ? "Active" : "Disabled"}
                      </span>

                      <button
                        onClick={() => handleToggleMod(index)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition ${
                          mod.active
                            ? "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                        }`}
                      >
                        {mod.active ? "Disable" : "Enable"}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {currentTab === "settings" && (
          <div className="flex-1 p-6 overflow-y-auto h-screen">
            <div className="mb-8">
              <h2 className="text-2xl font-bold tracking-wider font-gaming flex items-center gap-2">
                <SettingsIcon className={`w-6 h-6 ${getAccentColor()}`} />
                {t.settingsTitle}
              </h2>
              <p className="text-zinc-400 text-xs mt-1.5 max-w-2xl">{t.settingsSub}</p>
            </div>

            <div className="bg-[#16161a] border border-zinc-800/60 rounded-2xl p-6 space-y-6 max-w-2xl">
              {/* Visual Colors selectors */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider">{t.themeLabel}</label>
                <div className="flex gap-3">
                  {(["purple", "emerald", "both"] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setAccentMode(mode)}
                      className={`px-4 py-2 text-xs font-semibold rounded-lg border uppercase transition ${
                        accentMode === mode
                          ? "border-violet-500 bg-violet-500/10 text-violet-300"
                          : "border-zinc-800 text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Language Selector */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-zinc-400 uppercase tracking-wider">{t.langLabel}</label>
                <div className="flex gap-3">
                  {(["EN", "PL"] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setLocale(lang)}
                      className={`px-4 py-2 text-xs font-semibold rounded-lg border transition ${
                        locale === lang
                          ? "border-violet-500 bg-violet-500/10 text-violet-300"
                          : "border-zinc-800 text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {lang === "EN" ? "English" : "Polski"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-3 pt-4 border-t border-zinc-800/40 text-xs text-zinc-300">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="rounded border-zinc-800 bg-zinc-950 focus:ring-0 checked:bg-violet-500"
                  />
                  <span>{t.autoUpdate}</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="rounded border-zinc-800 bg-zinc-950 focus:ring-0 checked:bg-violet-500"
                  />
                  <span>{t.telemetry}</span>
                </label>
              </div>

              {/* Reset data */}
              <div className="pt-6 border-t border-zinc-800/40">
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to restore default launcher setup?")) {
                      localStorage.removeItem("easymc_instances");
                      setInstances(DEFAULT_INSTANCES);
                      setSelectedInstanceId(DEFAULT_INSTANCES[0].id);
                      setCurrentTab("home");
                    }
                  }}
                  className="px-4 py-2 text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition rounded-lg flex items-center gap-2"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {t.resetLabel}
                </button>
              </div>

              {/* Save */}
              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setCurrentTab("home")}
                  className={`px-5 py-2 text-xs font-bold rounded-lg transition ${getButtonAccentClass()}`}
                >
                  {t.saveBtn}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Right Panel Resource Monitor */}
      <ResourceMonitor
        ramAllocated={ramAllocated}
        onRamChange={setRamAllocated}
        javaVersion={javaVersion}
        onJavaChange={setJavaVersion}
        accentMode={accentMode}
        locale={locale}
      />
    </main>
  );
}
