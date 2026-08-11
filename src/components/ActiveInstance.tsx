"use client";

import React, { useState } from "react";
import { Play, ChevronDown, Check, Newspaper, Calendar, ArrowRight, Loader2 } from "lucide-react";

interface Instance {
  id: string;
  name: string;
  version: string;
  loader: string;
  icon: string;
}

interface ActiveInstanceProps {
  instances: Instance[];
  selectedInstanceId: string;
  onSelectInstance: (id: string) => void;
  accentMode: "purple" | "emerald" | "both";
  locale: "EN" | "PL";
  ramAllocated: number;
  javaVersion: string;
}

export function ActiveInstance({
  instances,
  selectedInstanceId,
  onSelectInstance,
  accentMode,
  locale,
  ramAllocated,
  javaVersion,
}: ActiveInstanceProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Game launch simulation states
  const [launching, setLaunching] = useState(false);
  const [launchStep, setLaunchStep] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  const selectedInstance = instances.find((inst) => inst.id === selectedInstanceId) || instances[0];

  const getAccentColor = () => {
    if (accentMode === "purple") return "text-violet-400";
    if (accentMode === "emerald") return "text-emerald-400";
    return "text-indigo-400";
  };

  const getPlayButtonColor = () => {
    if (accentMode === "purple") return "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-[0_0_15px_rgba(139,92,246,0.4)]";
    if (accentMode === "emerald") return "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]";
    return "bg-gradient-to-r from-violet-600 to-emerald-600 hover:from-violet-500 hover:to-emerald-500 shadow-[0_0_15px_rgba(139,92,246,0.25)]";
  };

  const getIconTag = (iconName: string) => {
    switch (iconName) {
      case "sword": return "⚔️";
      case "potion": return "🧪";
      case "book": return "📖";
      default: return "📦";
    }
  };

  const t = {
    EN: {
      play: "PLAY / LAUNCH",
      playing: "LAUNCHING GAME...",
      newsTitle: "COMMUNITY NEWS & RELEASES",
      versionLabel: "Active Core",
      loaderLabel: "Engine",
      selectPrompt: "Switch profile",
      noInstances: "No instances found. Build one in the Version Browser!",
      launchingHeader: "Launcher Status Monitor",
      cancelLaunch: "Kill JVM Process",
      launchComplete: "Minecraft process active. Have fun!",
    },
    PL: {
      play: "GRAJ / URUCHOM",
      playing: "URUCHAMIANIE...",
      newsTitle: "AKTUALNOŚCI I OGŁOSZENIA",
      versionLabel: "Aktywny Rdzeń",
      loaderLabel: "Silnik",
      selectPrompt: "Zmień profil",
      noInstances: "Brak instancji. Stwórz nową w Przeglądarce Wersji!",
      launchingHeader: "Monitor Statusu Uruchamiania",
      cancelLaunch: "Zatrzymaj proces JVM",
      launchComplete: "Proces gry jest aktywny. Miłej zabawy!",
    }
  }[locale];

  // Mock community news list
  const news = [
    {
      id: 1,
      title: locale === "PL" ? "Minecraft 1.21: Aktualizacja Trudnych Wyzwań już jest!" : "Minecraft 1.21: Tricky Trials Update Is Now Live!",
      summary: locale === "PL" ? "Zbadaj nowe komnaty prób, staw czoła groźnemu Breeze i twórz potężną broń Mace." : "Explore new trial chambers, defeat the Breeze, and forge the heavy Mace weapon.",
      date: "Jun 13, 2024",
      tag: "Major Update",
      tagColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    },
    {
      id: 2,
      title: locale === "PL" ? "OptiFine vs Sodium: Porównanie wydajności w 2024" : "OptiFine vs Sodium: 2024 Performance Comparison",
      summary: locale === "PL" ? "Nasz zespół przeanalizował klatki na sekundę (FPS) na nowoczesnych silnikach graficznych. Wyniki mogą zaskoczyć!" : "Our experts analyzed frames-per-second differences across modern rendering pipelines. The results will surprise you!",
      date: "May 29, 2024",
      tag: "Tech Specs",
      tagColor: "bg-violet-500/10 text-violet-400 border-violet-500/20",
    },
    {
      id: 3,
      title: locale === "PL" ? "Oficjalny Turniej PVP EasyMC: Zapisy Otwarte" : "Official EasyMC PVP Tournament: Registrations Open",
      summary: locale === "PL" ? "Zbierz drużynę i walcz o nagrody o łącznej wartości ponad 500 PLN. Sprawdź regulamin." : "Assemble your fireteam and battle for exclusive prizes. Read the conditions inside.",
      date: "May 15, 2024",
      tag: "Event",
      tagColor: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    }
  ];

  const getJavaPath = (version: string) => {
    switch (version) {
      case "Java 21 (Temurin SDK)":
        return "/usr/lib/jvm/java-21-openjdk";
      case "Java 17 (Official Mojang)":
        return "/home/user/.minecraft/runtime/java-runtime-gamma";
      case "Java 11 (Legacy Custom)":
        return "/usr/bin/java11";
      case "Java 8 (Old-School Retro)":
        return "/usr/bin/java8";
      default:
        return "/usr/bin/java";
    }
  };

  const getJVMArgs = (version: string, ram: number) => {
    switch (version) {
      case "Java 21 (Temurin SDK)":
        return `-Xmx${ram}G -Xms512M -XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:MaxGCPauseMillis=200 -XX:+UnlockExperimentalVMOptions -XX:+AlwaysPreTouch -XX:+DisableExplicitGC`;
      case "Java 17 (Official Mojang)":
        return `-Xmx${ram}G -Xms1G -XX:+UnlockExperimentalVMOptions -XX:+UseG1GC -XX:G1NewSizePercent=20 -XX:G1ReservePercent=20 -XX:MaxGCPauseMillis=50 -XX:G1HeapRegionSize=32m`;
      case "Java 11 (Legacy Custom)":
        return `-Xmx${ram}G -Xms512M -XX:+UseParallelGC -XX:ParallelGCThreads=4`;
      case "Java 8 (Old-School Retro)":
        return `-Xmx${ram}G -Xms256M -XX:+UseConcMarkSweepGC`;
      default:
        return `-Xmx${ram}G -Xms512M`;
    }
  };

  // Game launch simulator animation steps
  const stepsEN = [
    `Initializing Java Runtime Environment (${javaVersion})...`,
    `Validating local Minecraft assets and SHA-1 hashes for version ${selectedInstance?.version || "unknown"}...`,
    `Injecting Mod loader library (${selectedInstance?.loader || "Vanilla"}) and dependencies...`,
    `Allocating JVM Heap space: ${ramAllocated}GB RAM (-Xmx${ramAllocated}G)...`,
    `Locating Java runtime binary from path: ${getJavaPath(javaVersion)}/bin/java`,
    `Passing custom JVM arguments: ${getJVMArgs(javaVersion, ramAllocated)}`,
    "Launching game window (JVM Main Thread active)..."
  ];

  const stepsPL = [
    `Inicjalizacja Środowiska Uruchomieniowego Java (${javaVersion})...`,
    `Weryfikacja lokalnych plików gry i skrótów SHA-1 dla wersji ${selectedInstance?.version || "brak"}...`,
    `Wstrzykiwanie bibliotek i zależności silnika modyfikacji (${selectedInstance?.loader || "Vanilla"})...`,
    `Alokowanie pamięci RAM: ${ramAllocated}GB (-Xmx${ramAllocated}G)...`,
    `Uruchamianie binarnego procesu Javy z lokalizacji: ${getJavaPath(javaVersion)}/bin/java`,
    `Przekazywanie argumentów JVM: ${getJVMArgs(javaVersion, ramAllocated)}`,
    "Uruchamianie okna gry (Wątek JVM aktywny)..."
  ];

  const currentSteps = locale === "PL" ? stepsPL : stepsEN;

  const handlePlayClick = () => {
    if (!selectedInstance) return;
    setLaunching(true);
    setLaunchStep(0);

    // Prefix with diagnostic logs for realism
    const initialLogs = [
      `[LAUNCHER] Version: 2.4.1-Rogue (PROD-ENV)`,
      `[LAUNCHER] System Arch: amd64 | OS: Linux / BSD`,
      `[LAUNCHER] Selected Profile: ${selectedInstance.name} [Loader: ${selectedInstance.loader}]`,
      `[LAUNCHER] --- Initiating Minecraft Bootstrap ---`,
      currentSteps[0]
    ];
    setLogs(initialLogs);

    const interval = setInterval(() => {
      setLaunchStep((prevStep) => {
        const nextStep = prevStep + 1;
        if (nextStep < currentSteps.length) {
          setLogs((prevLogs) => [...prevLogs, currentSteps[nextStep]]);
          return nextStep;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            setLaunching(false);
          }, 3500); // Wait on completed screen before returning
          return prevStep;
        }
      });
    }, 1000);
  };

  const handleCancelLaunch = () => {
    setLaunching(false);
    setLogs([]);
    setLaunchStep(0);
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto h-screen relative">
      {/* Background Graphic Grid */}
      <div className={`absolute inset-0 pointer-events-none opacity-40 ${
        accentMode === "purple" ? "grid-bg-purple" : accentMode === "emerald" ? "grid-bg-emerald" : "grid-bg-dual"
      }`} />

      {/* Main launch bar / dropdown */}
      {selectedInstance ? (
        <div className="relative z-10 bg-zinc-900/60 backdrop-blur border border-zinc-800/80 p-5 rounded-2xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center gap-5 w-full md:w-auto">
            {/* Play trigger button */}
            <button
              onClick={handlePlayClick}
              disabled={launching}
              className={`w-full md:w-auto flex items-center justify-center gap-3 px-8 py-4.5 rounded-xl font-bold font-gaming tracking-widest text-white transition-all duration-300 transform active:scale-98 shrink-0 ${getPlayButtonColor()}`}
            >
              {launching ? (
                <Loader2 className="w-5.5 h-5.5 animate-spin" />
              ) : (
                <Play className="w-5.5 h-5.5 fill-current" />
              )}
              <span className="text-sm md:text-base">{launching ? t.playing : t.play}</span>
            </button>

            {/* Selector Dropdown custom card */}
            <div className="relative w-full md:w-72">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="w-full bg-[#16161a] border border-zinc-800/80 p-3 rounded-xl flex items-center justify-between text-left hover:border-zinc-700 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl leading-none">{getIconTag(selectedInstance.icon)}</span>
                  <div>
                    <p className="text-xs font-semibold text-white tracking-wide truncate max-w-[160px]">
                      {selectedInstance.name}
                    </p>
                    <p className="text-[10px] text-zinc-500 font-mono">
                      {selectedInstance.version} - {selectedInstance.loader}
                    </p>
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
              </button>

              {dropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#16161a] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-25 max-h-60 overflow-y-auto">
                  <p className="text-[9px] font-mono text-zinc-500 px-4 py-2 bg-zinc-900/50 uppercase tracking-wider border-b border-zinc-800/50">
                    {t.selectPrompt}
                  </p>
                  {instances.map((inst) => (
                    <button
                      key={inst.id}
                      onClick={() => {
                        onSelectInstance(inst.id);
                        setDropdownOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs hover:bg-zinc-800/40 transition flex items-center justify-between border-b border-zinc-800/30 last:border-0"
                    >
                      <div className="flex items-center gap-2.5">
                        <span>{getIconTag(inst.icon)}</span>
                        <div>
                          <p className="font-semibold text-zinc-200">{inst.name}</p>
                          <p className="text-[9px] text-zinc-500 font-mono">
                            {inst.version} ({inst.loader})
                          </p>
                        </div>
                      </div>
                      {inst.id === selectedInstanceId && (
                        <Check className={`w-4 h-4 ${getAccentColor()}`} />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick core metrics info cards */}
          <div className="flex gap-4 w-full md:w-auto shrink-0 border-t md:border-t-0 md:border-l border-zinc-800/80 pt-4 md:pt-0 md:pl-6 justify-around md:justify-start">
            <div>
              <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest leading-none mb-1.5">{t.versionLabel}</p>
              <p className="text-xs font-bold text-zinc-300 font-mono">{selectedInstance.version}</p>
            </div>
            <div>
              <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest leading-none mb-1.5">{t.loaderLabel}</p>
              <p className={`text-xs font-bold font-mono ${getAccentColor()}`}>{selectedInstance.loader}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 bg-zinc-900/60 border border-zinc-800/80 p-6 rounded-2xl mb-8 text-center text-xs text-zinc-500">
          {t.noInstances}
        </div>
      )}

      {/* Simulator Overlay */}
      {launching && (
        <div className="relative z-20 bg-zinc-950/80 border border-zinc-800/80 p-5 rounded-2xl mb-8 shadow-inner animate-in slide-in-from-bottom-2 duration-300">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-bold tracking-widest uppercase text-zinc-400 font-mono flex items-center gap-2">
              <Loader2 className={`w-3.5 h-3.5 animate-spin ${getAccentColor()}`} />
              {t.launchingHeader}
            </h3>
            <button
              onClick={handleCancelLaunch}
              className="text-[10px] font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-2.5 py-1 rounded border border-red-500/20 transition-all font-mono"
            >
              {t.cancelLaunch}
            </button>
          </div>

          {/* Steps Progress Visualizer */}
          <div className="grid gap-1.5 mb-5" style={{ gridTemplateColumns: `repeat(${currentSteps.length}, minmax(0, 1fr))` }}>
            {currentSteps.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  idx < launchStep
                    ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                    : idx === launchStep
                    ? accentMode === "purple"
                      ? "bg-violet-500 animate-pulse"
                      : "bg-emerald-500 animate-pulse"
                    : "bg-zinc-800"
                }`}
              />
            ))}
          </div>

          {/* Console / Log panel */}
          <div className="bg-black/60 border border-zinc-900/80 p-3.5 rounded-lg font-mono text-[10px] space-y-1 text-zinc-400 h-28 overflow-y-auto">
            {logs.map((log, index) => (
              <p key={index} className="flex gap-2.5 items-center">
                <span className="text-zinc-600">[{new Date().toLocaleTimeString()}]</span>
                <span className="text-zinc-500">[INFO]</span>
                <span className={index === launchStep ? getAccentColor() : "text-zinc-300"}>
                  {log}
                </span>
              </p>
            ))}
            {launchStep === currentSteps.length - 1 && (
              <p className="text-emerald-400 font-bold animate-pulse flex items-center gap-1.5 mt-2">
                <Check className="w-3 h-3" />
                {t.launchComplete}
              </p>
            )}
          </div>
        </div>
      )}

      {/* News Board Section */}
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <Newspaper className={`w-4 h-4 ${getAccentColor()}`} />
          <h3 className="text-xs font-bold tracking-widest text-zinc-500 uppercase font-mono">
            {t.newsTitle}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {news.map((item) => (
            <div
              key={item.id}
              className="bg-[#16161a] border border-zinc-800/60 rounded-xl p-5 hover:border-zinc-700 hover:bg-zinc-800/10 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 mb-3.5">
                  <span className={`px-2 py-0.5 rounded border ${item.tagColor}`}>{item.tag}</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {item.date}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-zinc-100 group-hover:text-white mb-2 leading-snug transition-colors">
                  {item.title}
                </h4>
                <p className="text-zinc-400 text-[11px] leading-relaxed line-clamp-3">
                  {item.summary}
                </p>
              </div>

              <button className={`mt-4 text-[11px] font-semibold flex items-center gap-1 transition-colors hover:underline w-fit ${getAccentColor()}`}>
                Read Article
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
