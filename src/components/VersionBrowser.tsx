"use client";

import React, { useState, useEffect } from "react";
import { Search, Download, RefreshCw, Layers, Sparkles } from "lucide-react";

interface MojangVersion {
  id: string;
  type: "release" | "snapshot" | "old_beta" | "old_alpha";
  url: string;
  time: string;
  releaseTime: string;
}

interface VersionBrowserProps {
  accentMode: "purple" | "emerald" | "both";
  locale: "EN" | "PL";
  onInstanceCreate: (instance: {
    id: string;
    name: string;
    version: string;
    loader: string;
    icon: string;
  }) => void;
}

export function VersionBrowser({
  accentMode,
  locale,
  onInstanceCreate,
}: VersionBrowserProps) {
  // Local state
  const [versions, setVersions] = useState<MojangVersion[]>([]);
  const [filteredVersions, setFilteredVersions] = useState<MojangVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLoader, setSelectedLoader] = useState<"Vanilla" | "Fabric" | "Forge" | "NeoForge" | "Quilt">("Vanilla");
  const [showReleases, setShowReleases] = useState(true);
  const [showSnapshots, setShowSnapshots] = useState(false);
  const [showBetas, setShowBetas] = useState(false);
  const [showAlphas, setShowAlphas] = useState(false);

  // Modal / Creator State
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [selectedVersionForInstance, setSelectedVersionForInstance] = useState<string | null>(null);
  const [customInstanceName, setCustomInstanceName] = useState("");
  const [customInstanceIcon, setCustomInstanceIcon] = useState("cube");

  // Fetch from Mojang Manifest API
  const fetchManifest = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("https://launchermeta.mojang.com/mc/game/version_manifest_v2.json");
      if (!res.ok) throw new Error("Failed to fetch version manifest");
      const data = await res.json();
      setVersions(data.versions || []);
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : "Unknown error occurred while fetching versions";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManifest();
  }, []);

  // Filter versions logic
  useEffect(() => {
    let result = [...versions];

    // Search query
    if (searchQuery.trim()) {
      result = result.filter((v) =>
        v.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category checkboxes
    result = result.filter((v) => {
      if (v.type === "release") return showReleases;
      if (v.type === "snapshot") return showSnapshots;
      if (v.type === "old_beta") return showBetas;
      if (v.type === "old_alpha") return showAlphas;
      return true;
    });

    setFilteredVersions(result);
  }, [versions, searchQuery, showReleases, showSnapshots, showBetas, showAlphas]);

  const handleOpenCreator = (versionId: string) => {
    setSelectedVersionForInstance(versionId);
    setCustomInstanceName(`Minecraft ${versionId} - ${selectedLoader}`);
    setCreatorOpen(true);
  };

  const handleConfirmCreate = () => {
    if (!selectedVersionForInstance) return;
    onInstanceCreate({
      id: Math.random().toString(36).substring(2, 9),
      name: customInstanceName || `Minecraft ${selectedVersionForInstance}`,
      version: selectedVersionForInstance,
      loader: selectedLoader,
      icon: customInstanceIcon,
    });
    setCreatorOpen(false);
    setSelectedVersionForInstance(null);
  };

  const getAccentColor = () => {
    if (accentMode === "purple") return "text-violet-400";
    if (accentMode === "emerald") return "text-emerald-400";
    return "text-indigo-400";
  };

  const getAccentBg = () => {
    if (accentMode === "purple") return "bg-violet-500 hover:bg-violet-600";
    if (accentMode === "emerald") return "bg-emerald-500 hover:bg-emerald-600";
    return "bg-indigo-500 hover:bg-indigo-600";
  };

  const getAccentBorder = (active: boolean) => {
    if (!active) return "border-zinc-800 text-zinc-400";
    if (accentMode === "purple") return "border-violet-500/50 text-violet-400 bg-violet-500/10";
    if (accentMode === "emerald") return "border-emerald-500/50 text-emerald-400 bg-emerald-500/10";
    return "border-indigo-500/50 text-indigo-400 bg-indigo-500/10";
  };

  const getCheckboxColor = () => {
    if (accentMode === "purple") return "checked:bg-violet-500";
    if (accentMode === "emerald") return "checked:bg-emerald-500";
    return "checked:bg-indigo-500";
  };

  const t = {
    EN: {
      title: "VERSION BROWSER",
      sub: "Explore official Mojang releases, snapshots, legacy alphas/betas, and instantly inject mod loaders.",
      searchPlaceholder: "Search versions...",
      loaders: "MOD LOADER FILTER",
      types: "VERSION TYPE TOGGLES",
      releases: "Releases",
      snapshots: "Snapshots",
      betas: "Legacy Betas",
      alphas: "Legacy Alphas",
      refresh: "Reload API List",
      versionHead: "Version Details",
      dateHead: "Release Date",
      typeHead: "Classification",
      actionHead: "Creation",
      installBtn: "Create Instance",
      loadingText: "Fetching Minecraft versions from Mojang meta server...",
      errorText: "Failed to download Mojang manifest. Please check your network connection.",
      creatorTitle: "CONFIGURE INSTANCE",
      creatorSub: "Create a customized launch profile with custom directory tags.",
      profileName: "Instance Name:",
      profileIcon: "Selected Icon Blueprint:",
      loaderConfirm: "Selected Mod Engine:",
      cancel: "Cancel",
      create: "Build Profile",
    },
    PL: {
      title: "PRZEGLĄDARKA WERSJI",
      sub: "Przeglądaj oficjalne wersje Mojang, snapshoty, klasyczne bety/alphy oraz natychmiast aplikuj modyfikacje silnika.",
      searchPlaceholder: "Wyszukaj wersję...",
      loaders: "FILTR SILNIKA MODÓW",
      types: "PRZEŁĄCZNIKI TYPU WERSJI",
      releases: "Wydania (Releases)",
      snapshots: "Migawki (Snapshots)",
      betas: "Klasyczne Bety",
      alphas: "Klasyczne Alphy",
      refresh: "Przeładuj listę API",
      versionHead: "Szczegóły Wersji",
      dateHead: "Data Wydania",
      typeHead: "Klasyfikacja",
      actionHead: "Kreator",
      installBtn: "Stwórz Instancję",
      loadingText: "Pobieranie listy wersji z serwerów Mojang API...",
      errorText: "Nie udało się pobrać manifestu Mojang. Sprawdź połączenie z Internetem.",
      creatorTitle: "KONFIGURACJA PROFILU",
      creatorSub: "Stwórz dostosowany profil uruchomieniowy z unikalnymi metadanymi.",
      profileName: "Nazwa profilu:",
      profileIcon: "Ikona schematu profile:",
      loaderConfirm: "Wybrany silnik modyfikacji:",
      cancel: "Anuluj",
      create: "Zbuduj Profil",
    }
  }[locale];

  return (
    <div className="flex-1 p-6 overflow-y-auto relative h-screen">
      {/* Upper header */}
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-wider font-gaming flex items-center gap-2">
            <Layers className={`w-6 h-6 ${getAccentColor()}`} />
            {t.title}
          </h2>
          <p className="text-zinc-400 text-xs mt-1.5 max-w-2xl">
            {t.sub}
          </p>
        </div>
        <button
          onClick={fetchManifest}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {t.refresh}
        </button>
      </div>

      {/* Control Filters Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Mod Loader selector */}
        <div className="lg:col-span-6 bg-[#16161a] border border-zinc-800/80 p-4 rounded-xl">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-3">
            {t.loaders}
          </p>
          <div className="flex flex-wrap gap-2">
            {(["Vanilla", "Fabric", "Forge", "NeoForge", "Quilt"] as const).map((loader) => (
              <button
                key={loader}
                onClick={() => setSelectedLoader(loader)}
                className={`px-3 py-1.5 text-xs font-semibold border rounded-lg transition-all ${getAccentBorder(
                  selectedLoader === loader
                )}`}
              >
                {loader}
              </button>
            ))}
          </div>
        </div>

        {/* Release type toggles & Search */}
        <div className="lg:col-span-6 bg-[#16161a] border border-zinc-800/80 p-4 rounded-xl flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-3">
              {t.types}
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-300">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showReleases}
                  onChange={(e) => setShowReleases(e.target.checked)}
                  className={`rounded border-zinc-800 bg-zinc-900 text-violet-500 focus:ring-0 ${getCheckboxColor()}`}
                />
                <span>{t.releases}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showSnapshots}
                  onChange={(e) => setShowSnapshots(e.target.checked)}
                  className={`rounded border-zinc-800 bg-zinc-900 text-violet-500 focus:ring-0 ${getCheckboxColor()}`}
                />
                <span>{t.snapshots}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showBetas}
                  onChange={(e) => setShowBetas(e.target.checked)}
                  className={`rounded border-zinc-800 bg-zinc-900 text-violet-500 focus:ring-0 ${getCheckboxColor()}`}
                />
                <span>{t.betas}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showAlphas}
                  onChange={(e) => setShowAlphas(e.target.checked)}
                  className={`rounded border-zinc-800 bg-zinc-900 text-violet-500 focus:ring-0 ${getCheckboxColor()}`}
                />
                <span>{t.alphas}</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Instant Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-500" />
        <input
          type="text"
          placeholder={t.searchPlaceholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#16161a] border border-zinc-800/80 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-zinc-700 transition"
        />
      </div>

      {/* Grid List View */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-10 h-10 border-2 border-zinc-800 border-t-violet-500 rounded-full animate-spin" />
          <p className="text-xs text-zinc-500 font-mono tracking-wide">{t.loadingText}</p>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-xl flex flex-col items-center justify-center text-center max-w-lg mx-auto my-12">
          <p className="text-sm font-semibold text-red-400 mb-2">{t.errorText}</p>
          <p className="text-[11px] text-zinc-500 font-mono mb-4">{error}</p>
          <button
            onClick={fetchManifest}
            className="px-4 py-1.5 text-xs font-semibold bg-red-500/20 text-red-300 rounded border border-red-500/30 hover:bg-red-500/30 transition"
          >
            Retry Fetch
          </button>
        </div>
      ) : (
        <div className="bg-[#16161a] border border-zinc-800/60 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/40 text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                  <th className="p-4 pl-6">{t.versionHead}</th>
                  <th className="p-4">{t.dateHead}</th>
                  <th className="p-4">{t.typeHead}</th>
                  <th className="p-4 text-right pr-6">{t.actionHead}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {filteredVersions.slice(0, 100).map((v) => (
                  <tr key={v.id} className="hover:bg-zinc-800/10 transition-colors">
                    {/* ID */}
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300 font-bold font-mono text-xs">
                          {v.id}
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-zinc-200">
                            Minecraft {v.id}
                          </span>
                          {selectedLoader !== "Vanilla" && (
                            <span className="text-[10px] text-zinc-500 ml-2 font-mono">
                              + {selectedLoader} Engine
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="p-4 text-xs font-mono text-zinc-400">
                      {new Date(v.releaseTime).toLocaleDateString(
                        locale === "PL" ? "pl-PL" : "en-US",
                        { year: "numeric", month: "short", day: "numeric" }
                      )}
                    </td>

                    {/* Badge type */}
                    <td className="p-4">
                      <span
                        className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${
                          v.type === "release"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : v.type === "snapshot"
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        }`}
                      >
                        {v.type === "release" ? "Release" : v.type === "snapshot" ? "Snapshot" : v.type}
                      </span>
                    </td>

                    {/* Trigger btn */}
                    <td className="p-4 text-right pr-6">
                      <button
                        onClick={() => handleOpenCreator(v.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all text-white ${getAccentBg()}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{t.installBtn}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Profile Creator Overlay */}
      {creatorOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#16161a] border border-zinc-800 rounded-xl max-w-md w-full p-6 relative shadow-2xl animate-in fade-in duration-300">
            <div className="mb-4">
              <h3 className="text-lg font-bold font-gaming flex items-center gap-2">
                <Sparkles className={`w-5 h-5 ${getAccentColor()}`} />
                {t.creatorTitle}
              </h3>
              <p className="text-xs text-zinc-500 mt-1">{t.creatorSub}</p>
            </div>

            <div className="space-y-4 font-sans text-xs">
              {/* Profile Name Inputs */}
              <div className="space-y-1.5">
                <label className="font-mono text-zinc-400 uppercase tracking-wider">{t.profileName}</label>
                <input
                  type="text"
                  value={customInstanceName}
                  onChange={(e) => setCustomInstanceName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-300 focus:outline-none focus:border-zinc-700 font-medium"
                />
              </div>

              {/* Version & Mod Loader Indicators */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-mono text-zinc-400 uppercase tracking-wider">Version Manifest:</label>
                  <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-900 font-mono font-bold text-zinc-300">
                    {selectedVersionForInstance}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="font-mono text-zinc-400 uppercase tracking-wider">{t.loaderConfirm}</label>
                  <div className={`bg-zinc-950 p-2.5 rounded-lg border border-zinc-900 font-mono font-bold ${getAccentColor()}`}>
                    {selectedLoader}
                  </div>
                </div>
              </div>

              {/* Graphic Blueprint Icon tag selections */}
              <div className="space-y-1.5">
                <label className="font-mono text-zinc-400 uppercase tracking-wider">{t.profileIcon}</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: "cube", label: "📦 Cube" },
                    { id: "sword", label: "⚔️ Sword" },
                    { id: "potion", label: "🧪 Potion" },
                    { id: "book", label: "📖 Spell" },
                  ].map((ic) => (
                    <button
                      key={ic.id}
                      onClick={() => setCustomInstanceIcon(ic.id)}
                      className={`py-2 rounded-lg text-xs font-semibold border transition ${
                        customInstanceIcon === ic.id
                          ? "border-violet-500 bg-violet-500/10 text-violet-300"
                          : "border-zinc-800 hover:border-zinc-700 text-zinc-400"
                      }`}
                    >
                      {ic.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-zinc-800/80">
              <button
                onClick={() => setCreatorOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleConfirmCreate}
                className={`px-4 py-2 text-xs font-bold text-white rounded-lg transition ${getAccentBg()}`}
              >
                {t.create}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
