"use client";

import React, { useState, useEffect } from "react";
import {
  Profile,
  getStoredProfiles,
  saveStoredProfiles,
  clientTranslations,
  Language,
  defaultProfiles
} from "@/utils/clientUtils";
import { CubeIcon } from "./CubeIcon";
import { ShieldIcon } from "./ShieldIcon";
import { Play, Plus, Trash2, Edit2, Check, X, Search, Sliders, HardDrive, Cpu } from "lucide-react";

interface MinecraftVersion {
  id: string;
  type: string;
  url: string;
  time: string;
}

interface LauncherHubProps {
  lang: Language;
  onLaunch: (selectedProfile: Profile) => void;
  onBack: () => void;
}

export const LauncherHub: React.FC<LauncherHubProps> = ({ lang, onLaunch, onBack }) => {
  const t = clientTranslations[lang];

  // States
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("1");
  const [versions, setVersions] = useState<MinecraftVersion[]>([]);
  const [loadingVersions, setLoadingVersions] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>("all"); // "all", "release", "snapshot", "old"

  // Custom Profile Editor Modal State
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [editorName, setEditorName] = useState<string>("");
  const [editorVersion, setEditorVersion] = useState<string>("");
  const [editorRam, setEditorRam] = useState<string>("4GB");

  // Launch state simulation
  const [launchProgress, setLaunchProgress] = useState<number>(0);
  const [isLaunching, setIsLaunching] = useState<boolean>(false);
  const [launchStatusText, setLaunchStatusText] = useState<string>("");
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);

  // Load profiles on mount
  useEffect(() => {
    const stored = getStoredProfiles();
    setProfiles(stored);
    if (stored.length > 0) {
      setSelectedProfileId(stored[0].id);
    }
  }, []);

  // Fetch Minecraft versions dynamically from Mojang Manifest API
  useEffect(() => {
    let active = true;
    const fetchVersions = async () => {
      try {
        const res = await fetch("https://launchermeta.mojang.com/mc/game/version_manifest_v2.json");
        if (!res.ok) throw new Error("API response error");
        const data = await res.json();
        if (active) {
          setVersions(data.versions);
          setLoadingVersions(false);
        }
      } catch (err) {
        console.warn("Using offline fallback versions due to manifest load failure:", err);
        if (active) {
          // Offline fallback versions
          const offlineVersions: MinecraftVersion[] = [
            { id: "1.20.4", type: "release", url: "", time: "" },
            { id: "1.20.2", type: "release", url: "", time: "" },
            { id: "1.20.1", type: "release", url: "", time: "" },
            { id: "1.19.4", type: "release", url: "", time: "" },
            { id: "1.18.2", type: "release", url: "", time: "" },
            { id: "1.16.5", type: "release", url: "", time: "" },
            { id: "1.12.2", type: "release", url: "", time: "" },
            { id: "1.8.9", type: "release", url: "", time: "" },
            { id: "24w14a", type: "snapshot", url: "", time: "" },
            { id: "23w12a", type: "snapshot", url: "", time: "" },
            { id: "1.17-pre1", type: "snapshot", url: "", time: "" },
            { id: "b1.7.3", type: "old_beta", url: "", time: "" },
            { id: "a1.2.6", type: "old_alpha", url: "", time: "" },
          ];
          setVersions(offlineVersions);
          setLoadingVersions(false);
        }
      }
    };
    fetchVersions();
    return () => {
      active = false;
    };
  }, []);

  const activeProfile = profiles.find(p => p.id === selectedProfileId) || profiles[0] || defaultProfiles[0];

  // Filters
  const filteredVersions = versions.filter(v => {
    const matchesSearch = v.id.toLowerCase().includes(searchQuery.toLowerCase());
    if (selectedTypeFilter === "all") return matchesSearch;
    if (selectedTypeFilter === "release") return matchesSearch && v.type === "release";
    if (selectedTypeFilter === "snapshot") return matchesSearch && v.type === "snapshot";
    if (selectedTypeFilter === "old") return matchesSearch && (v.type.includes("alpha") || v.type.includes("beta") || v.type.includes("old"));
    return matchesSearch;
  });

  const handleCreateProfile = () => {
    setEditingProfile(null);
    setEditorName("New Custom Profile");
    setEditorVersion(versions[0]?.id || "1.20.4");
    setEditorRam("4GB");
    setIsEditorOpen(true);
  };

  const handleEditProfile = (p: Profile, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingProfile(p);
    setEditorName(p.name);
    setEditorVersion(p.version);
    setEditorRam(p.ram);
    setIsEditorOpen(true);
  };

  const handleDeleteProfile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = profiles.filter(p => p.id !== id);
    setProfiles(updated);
    saveStoredProfiles(updated);
    if (selectedProfileId === id && updated.length > 0) {
      setSelectedProfileId(updated[0].id);
    }
  };

  const handleSaveProfile = () => {
    let updated: Profile[];
    if (editingProfile) {
      // Edit existing
      updated = profiles.map(p => {
        if (p.id === editingProfile.id) {
          return { ...p, name: editorName, version: editorVersion, ram: editorRam };
        }
        return p;
      });
    } else {
      // Create new
      const newProf: Profile = {
        id: Math.random().toString(36).substring(2, 9),
        name: editorName || "Unnamed Profile",
        version: editorVersion,
        ram: editorRam
      };
      updated = [...profiles, newProf];
      setSelectedProfileId(newProf.id);
    }
    setProfiles(updated);
    saveStoredProfiles(updated);
    setIsEditorOpen(false);
  };

  // Launch Client Flow
  const triggerLaunch = () => {
    if (isLaunching) return;
    setIsLaunching(true);
    setLaunchProgress(0);
    setConsoleLogs([]);

    const logs = [
      `[LAUNCH] Initializing Rogue PvP Bootloader...`,
      `[JVM] Setting active heap size: ${activeProfile?.ram || "4GB"} RAM`,
      `[JVM] Injecting custom JVM arguments for minimal latency...`,
      `[ASSETS] Verifying Minecraft Client Assets for version ${activeProfile?.version || "1.20.4"}`,
      `[FABRIC] Loading Fabric mod loaders & API dependencies...`,
      `[ROGUE] Injecting LabyMod-Style HUD widgets ecosystem...`,
      `[ROGUE] Shaders prep: caching fast-path rendering pipeline...`,
      `[GAME] Starting Minecraft client window: width=1920, height=1080`,
      `[GAME] Core GameEngine ticked successfully. Preparing game GUI context.`
    ];

    let step = 0;
    const interval = setInterval(() => {
      setLaunchProgress(prev => {
        const next = prev + Math.floor(Math.random() * 15) + 5;
        if (next >= 100) {
          clearInterval(interval);
          setLaunchStatusText("READY TO RUN");
          setTimeout(() => {
            setIsLaunching(false);
            onLaunch(activeProfile);
          }, 600);
          return 100;
        }

        // Add log outputs periodically
        if (next > step * 11 && step < logs.length) {
          setConsoleLogs(prevLogs => [...prevLogs, logs[step]]);
          setLaunchStatusText(logs[step]);
          step++;
        }

        return next;
      });
    }, 120);
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto rounded-xl border border-[#30004F] bg-[#09090c] p-6 shadow-glow-purple overflow-hidden grid-bg-dual">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row items-center justify-between pb-6 border-b border-[#1b122c] gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-[#130d22] border border-[#9D00FF] rounded-lg shadow-glow-purple">
            <CubeIcon size={32} color="#9D00FF" glow />
          </div>
          <div>
            <h2 className="text-3xl font-gaming tracking-wider text-white flex items-center gap-2">
              {t.launcherTitle} <span className="text-xs font-sans px-2 py-0.5 bg-[#9D00FF]/20 text-[#9D00FF] border border-[#9D00FF]/40 rounded-full">v2.1-FABRIC</span>
            </h2>
            <p className="text-sm text-gray-400 mt-1">{t.launcherSubtitle}</p>
          </div>
        </div>

        <button
          onClick={onBack}
          className="px-4 py-2 border border-[#1b122c] hover:border-[#9D00FF] text-gray-400 hover:text-[#9D00FF] rounded-lg text-sm font-gaming transition-all"
        >
          {t.backToDashboard}
        </button>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left column: profiles */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-gaming text-gray-300 flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-[#9D00FF]" />
              {t.selectProfile}
            </h3>
            <button
              onClick={handleCreateProfile}
              className="flex items-center gap-1.5 px-3 py-1 bg-[#1c0c30] hover:bg-[#301256] text-xs font-gaming text-[#9D00FF] border border-[#9D00FF]/50 rounded-md transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.addProfileBtn}
            </button>
          </div>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {profiles.length === 0 ? (
              <p className="text-center text-gray-500 text-sm py-8">{t.noProfiles}</p>
            ) : (
              profiles.map(p => {
                const isActive = p.id === selectedProfileId;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProfileId(p.id)}
                    className={`group relative p-4 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                      isActive
                        ? "border-[#9D00FF] bg-[#120822] shadow-glow-purple"
                        : "border-[#1b122c] bg-[#0c0c10] hover:border-[#9D00FF]/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded ${isActive ? "bg-[#9D00FF]/20 text-[#9D00FF]" : "bg-gray-800/50 text-gray-500"}`}>
                        <ShieldIcon size={20} color={isActive ? "#9D00FF" : "#4b5563"} />
                      </div>
                      <div>
                        <h4 className="font-gaming text-sm text-white group-hover:text-[#9D00FF] transition-colors">{p.name}</h4>
                        <div className="flex gap-4 text-xs text-gray-400 mt-1">
                          <span>MC {p.version}</span>
                          <span className="flex items-center gap-1"><Cpu className="w-3 h-3 text-purple-400" /> {p.ram} RAM</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => handleEditProfile(p, e)}
                        className="p-1.5 rounded hover:bg-[#1f1a2e] text-gray-400 hover:text-white transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {profiles.length > 1 && (
                        <button
                          onClick={(e) => handleDeleteProfile(p.id, e)}
                          className="p-1.5 rounded hover:bg-red-950/40 text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right column: versions selection */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <h3 className="text-lg font-gaming text-gray-300 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#10B981]" />
              {t.selectVersion}
            </h3>

            {/* Simple Filter Toggles */}
            <div className="flex bg-[#0f0f15] border border-[#1c1a24] rounded-md p-0.5 text-xs">
              <button
                onClick={() => setSelectedTypeFilter("all")}
                className={`px-2.5 py-1 rounded transition-colors ${selectedTypeFilter === "all" ? "bg-[#9D00FF] text-black font-gaming" : "text-gray-400 hover:text-white"}`}
              >
                {t.allTypes}
              </button>
              <button
                onClick={() => setSelectedTypeFilter("release")}
                className={`px-2.5 py-1 rounded transition-colors ${selectedTypeFilter === "release" ? "bg-[#9D00FF] text-black font-gaming" : "text-gray-400 hover:text-white"}`}
              >
                {t.releases}
              </button>
              <button
                onClick={() => setSelectedTypeFilter("snapshot")}
                className={`px-2.5 py-1 rounded transition-colors ${selectedTypeFilter === "snapshot" ? "bg-[#9D00FF] text-black font-gaming" : "text-gray-400 hover:text-white"}`}
              >
                {t.snapshots}
              </button>
              <button
                onClick={() => setSelectedTypeFilter("old")}
                className={`px-2.5 py-1 rounded transition-colors ${selectedTypeFilter === "old" ? "bg-[#9D00FF] text-black font-gaming" : "text-gray-400 hover:text-white"}`}
              >
                {t.betasAlphas}
              </button>
            </div>
          </div>

          <div className="bg-[#0b0b0e] border border-[#1b122c] rounded-xl p-4 flex flex-col space-y-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchVersions}
                className="w-full bg-[#07070a] border border-[#1b122c] focus:border-[#9D00FF] text-white rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none transition-colors"
              />
            </div>

            {/* Version List */}
            <div className="h-[220px] overflow-y-auto pr-1 space-y-1 text-sm">
              {loadingVersions ? (
                <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-400">
                  <div className="w-6 h-6 border-2 border-[#9D00FF] border-t-transparent rounded-full animate-spin" />
                  <span className="font-gaming text-xs">LOADING MOJANG MANIFEST...</span>
                </div>
              ) : filteredVersions.length === 0 ? (
                <p className="text-center text-gray-500 py-12 text-xs">No matching Minecraft versions.</p>
              ) : (
                filteredVersions.map(v => {
                  const isAssigned = activeProfile && activeProfile.version === v.id;
                  return (
                    <div
                      key={v.id}
                      onClick={() => {
                        if (activeProfile) {
                          const updated = profiles.map(p => {
                            if (p.id === activeProfile.id) {
                              return { ...p, version: v.id };
                            }
                            return p;
                          });
                          setProfiles(updated);
                          saveStoredProfiles(updated);
                        }
                      }}
                      className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
                        isAssigned
                          ? "bg-[#10B981]/10 border border-[#10B981]/40 text-[#10B981]"
                          : "hover:bg-[#12121c] text-gray-300"
                      }`}
                    >
                      <span className="font-semibold">{v.id}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-black/40 text-gray-400 capitalize">{v.type.replace("_", " ")}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Launcher Profile Editor Modal Overlay */}
      {isEditorOpen && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-[200] p-4">
          <div className="w-full max-w-md bg-[#0a0a0f] border border-[#9D00FF] rounded-xl p-6 shadow-glow-purple flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-gaming text-white">
                {editingProfile ? t.editProfile : t.createProfile}
              </h3>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Name Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-gaming text-purple-400 uppercase tracking-widest">{t.profileName}</label>
              <input
                type="text"
                value={editorName}
                onChange={(e) => setEditorName(e.target.value)}
                className="w-full bg-[#0e0e15] border border-[#1b122c] focus:border-[#9D00FF] text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#9D00FF]"
              />
            </div>

            {/* RAM Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-gaming text-purple-400 uppercase tracking-widest flex items-center justify-between">
                <span>{t.ramAllocation}</span>
                <span className="text-gray-500 lowercase">recommend 4GB+</span>
              </label>
              <select
                value={editorRam}
                onChange={(e) => setEditorRam(e.target.value)}
                className="w-full bg-[#0e0e15] border border-[#1b122c] focus:border-[#9D00FF] text-white rounded-lg px-3 py-2 text-sm focus:outline-none"
              >
                <option value="2GB">2 GB - Standard</option>
                <option value="4GB">4 GB - Recommended PvP</option>
                <option value="6GB">6 GB - High Definition</option>
                <option value="8GB">8 GB - Max Performance</option>
              </select>
            </div>

            {/* Select Version for profile */}
            <div className="space-y-1.5">
              <label className="text-xs font-gaming text-purple-400 uppercase tracking-widest">{t.selectVersion}</label>
              <select
                value={editorVersion}
                onChange={(e) => setEditorVersion(e.target.value)}
                className="w-full bg-[#0e0e15] border border-[#1b122c] focus:border-[#9D00FF] text-white rounded-lg px-3 py-2 text-sm focus:outline-none"
              >
                {versions.map(v => (
                  <option key={v.id} value={v.id}>{v.id} ({v.type})</option>
                ))}
              </select>
            </div>

            {/* Modal Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setIsEditorOpen(false)}
                className="flex-1 px-4 py-2 bg-transparent border border-gray-800 hover:border-gray-600 rounded-lg text-sm text-gray-400 hover:text-white transition-colors"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleSaveProfile}
                className="flex-1 px-4 py-2 bg-[#9D00FF] hover:bg-[#b02eff] rounded-lg text-sm text-black font-gaming transition-colors flex items-center justify-center gap-1"
              >
                <Check className="w-4 h-4" />
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booting Launch Overlay */}
      {isLaunching && (
        <div className="fixed inset-0 bg-black/95 flex flex-col items-center justify-center z-[250] p-6">
          <div className="w-full max-w-2xl bg-[#030305] border border-[#9D00FF]/50 p-6 rounded-lg shadow-glow-purple grid-bg-purple flex flex-col space-y-6">

            {/* Spinning Indicator & Status */}
            <div className="flex items-center gap-4">
              <div className="relative flex items-center justify-center w-12 h-12">
                <div className="absolute inset-0 border-4 border-purple-900 rounded-full" />
                <div className="absolute inset-0 border-4 border-t-[#9D00FF] rounded-full animate-spin" />
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-gaming tracking-wider text-white uppercase">{t.launching}</h4>
                <p className="text-xs text-[#10B981] font-mono mt-0.5 truncate uppercase">{launchStatusText}</p>
              </div>
              <span className="text-2xl font-gaming glow-purple text-white">{launchProgress}%</span>
            </div>

            {/* Modern Loader Slider */}
            <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden border border-[#1b122c]">
              <div
                className="h-full bg-gradient-to-r from-[#9D00FF] to-[#10B981] transition-all duration-100 ease-out"
                style={{ width: `${launchProgress}%` }}
              />
            </div>

            {/* Developer Console Output Block */}
            <div className="bg-black/90 rounded border border-[#1b122c] p-4 font-mono text-xs text-[#9D00FF] h-48 overflow-y-auto space-y-1">
              {consoleLogs.map((log, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-gray-600">[{new Date().toLocaleTimeString()}]</span>
                  <span className={log.startsWith("[ROGUE]") ? "text-[#10B981]" : log.startsWith("[GAME]") ? "text-amber-400" : "text-[#9D00FF]"}>{log}</span>
                </div>
              ))}
              <div className="text-gray-700 font-bold blinking-cursor mt-1">_</div>
            </div>
          </div>
        </div>
      )}

      {/* Action Footer Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between border-t border-[#1b122c] pt-5 mt-6 gap-4">
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <HardDrive className="w-4 h-4 text-[#9D00FF]" />
            <span>Profile: <strong className="text-white">{activeProfile?.name || "None"}</strong></span>
          </div>
          <span className="text-gray-700">|</span>
          <div className="flex items-center gap-1">
            <Sliders className="w-4 h-4 text-[#10B981]" />
            <span>Ver: <strong className="text-white">{activeProfile?.version || "1.20.4"}</strong></span>
          </div>
        </div>

        <button
          onClick={triggerLaunch}
          disabled={isLaunching}
          className="relative group w-full md:w-[280px] py-4 bg-black border-2 border-[#10B981] hover:border-[#9D00FF] font-gaming text-lg tracking-widest overflow-hidden transition-all duration-300 shadow-glow-purple animate-pulse-glow hover:animate-none"
        >
          <div className="absolute inset-0 bg-[#10B981] opacity-10 group-hover:bg-[#9D00FF] transition-colors" />
          <span className="relative z-10 flex items-center justify-center gap-2 text-white group-hover:text-black font-bold">
            <Play className="w-5 h-5 fill-current" />
            {isLaunching ? t.launching : t.launchBtn}
          </span>
        </button>
      </div>
    </div>
  );
};
