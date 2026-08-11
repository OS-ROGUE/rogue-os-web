"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { NeonFrame } from "@/components/NeonFrame";
import { RogueLogo } from "@/components/RogueLogo";
import { LauncherHub } from "@/components/LauncherHub";
import { CosmeticsCustomizer, CosmeticsConfig } from "@/components/CosmeticsCustomizer";
import { HudEditor } from "@/components/HudEditor";
import { CubeIcon } from "@/components/CubeIcon";
import { WingIcon } from "@/components/WingIcon";
import { ShieldIcon } from "@/components/ShieldIcon";
import { Zap, Settings, Download, Mail, Gamepad2, ArrowLeft } from "lucide-react";
import Image from "next/image";

type Language = "EN" | "PL";

const translations = {
  EN: {
    welcome: "Welcome",
    slogan: "Absolute Control. Pure Performance.",
    description: "Rogue OS is a custom Arch Linux distribution tailored for gamers and power users.",
    rollingRelease: "Rolling Release",
    absoluteControl: "Absolute Control",
    performanceTuned: "Performance-Tuned for Gaming",
    download: "DOWNLOAD ROGUE OS ISO",
    features: "Tech Specs",
    speed: "Lightning Fast",
    speedDesc: "Optimized kernel and drivers for minimum latency.",
    customization: "Full Control",
    customizationDesc: "Pre-configured but completely open to your tweaks.",
    contact: "Technical Support:",

    // Minecraft Client Integration
    clientInsignia: "Rogue PvP Client Core",
    launchMcClient: "LAUNCH ROGUE PVP CLIENT",
    mcClientDesc: "Fully integrated Minecraft client launcher featuring a dynamic LabyMod-style HUD widget editor, 3D animated cosmetics customization, and active performance monitors.",
    tabLauncher: "Rogue Launcher",
    tabHud: "In-Game HUD Editor",
    tabCosmetics: "Cosmetics Studio",
    clientOfflineNotice: "Minecraft Client Running in Sandbox"
  },
  PL: {
    welcome: "Witaj",
    slogan: "Absolutna Kontrola. Czysta Wydajność.",
    description: "Rogue OS to zmodyfikowana dystrybucja Arch Linux stworzona dla graczy i zaawansowanych użytkowników.",
    rollingRelease: "Rolling Release (Ciągłe wydania)",
    absoluteControl: "Absolutna Kontrola",
    performanceTuned: "Zoptymalizowany pod Gaming",
    download: "POBIERZ ROGUE OS ISO",
    features: "Specyfikacja",
    speed: "Błyskawiczna Prędkość",
    speedDesc: "Zoptymalizowane jądro i sterowniki dla minimalnych opóźnień.",
    customization: "Pełna Kontrola",
    customizationDesc: "Wstępnie skonfigurowany, ale w pełni otwarty na Twoje modyfikacje.",
    contact: "Wsparcie Techniczne:",

    // Minecraft Client Integration
    clientInsignia: "Rogue PvP Client Core",
    launchMcClient: "URUCHOM KLIENTA ROGUE PVP",
    mcClientDesc: "W pełni zintegrowany launcher klienta Minecraft wyposażony w dynamiczny edytor HUD w stylu LabyMod, dostosowywanie animowanych kosmetyków 3D oraz aktywne monitory wydajności.",
    tabLauncher: "Launcher Rogue",
    tabHud: "Edytor HUD w Grze",
    tabCosmetics: "Studio Kosmetyków",
    clientOfflineNotice: "Klient Minecraft działa w piaskownicy"
  },
};

export default function Home() {
  const [lang, setLang] = useState<Language | null>(null);
  const [viewMode, setViewMode] = useState<"os" | "client">("os");
  const [clientTab, setClientTab] = useState<"launcher" | "hud" | "cosmetics">("launcher");

  // Dynamic Global state for Cosmetics
  const [cosmeticsConfig, setCosmeticsConfig] = useState<CosmeticsConfig>({
    wings: "dragon",
    cape: "rogue",
    hat: "goggles",
    pet: "slime",
    neonColor: "#9D00FF",
    glowIntensity: 7
  });

  const handleLangSelect = (selectedLang: Language) => {
    setLang(selectedLang);
  };

  const t = lang ? translations[lang] : translations.EN;

  // Launch triggers
  const handleClientLaunchSuccess = () => {
    // When game launched, direct them immediately to the HUD layout editor to customize widgets!
    setClientTab("hud");
  };

  return (
    <main className="min-h-screen bg-black overflow-x-hidden">
      <AnimatePresence mode="wait">
        {!lang ? (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ 
              opacity: 0,
              transition: { duration: 0.8, ease: "easeInOut" }
            }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
          >
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: [0, 1, 0.8, 1],
              }}
              transition={{ 
                duration: 2,
                times: [0, 0.4, 0.6, 1],
                repeat: Infinity,
                repeatType: "reverse"
              }}
              className="text-5xl md:text-7xl font-gaming glow-purple-strong mb-12 tracking-widest"
            >
              WELCOME
            </motion.h1>
            
            <div className="flex gap-8">
              {["ENGLISH", "POLSKI"].map((label) => (
                <button
                  key={label}
                  onClick={() => handleLangSelect(label === "ENGLISH" ? "EN" : "PL")}
                  className="px-8 py-3 border border-[#9D00FF] font-gaming text-lg hover:bg-[#9D00FF] hover:text-black transition-all duration-300 shadow-glow-purple group relative overflow-hidden"
                >
                  <span className="relative z-10">{label}</span>
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1,
              transition: { 
                duration: 1.0,
                ease: "easeOut"
              }
            }}
            className="w-full"
          >
            <NeonFrame>
              <div className="flex flex-col items-center py-12 px-4 space-y-20">
                
                {/* Language Toggle in Corner */}
                <div className="absolute top-6 right-6 z-40 flex items-center gap-2 bg-black/60 border border-[#1b122c] px-3 py-1.5 rounded-lg text-xs font-gaming">
                  <button
                    onClick={() => setLang("EN")}
                    className={`transition-colors ${lang === "EN" ? "text-[#9D00FF] font-bold" : "text-gray-500 hover:text-white"}`}
                  >
                    EN
                  </button>
                  <span className="text-gray-700">|</span>
                  <button
                    onClick={() => setLang("PL")}
                    className={`transition-colors ${lang === "PL" ? "text-[#9D00FF] font-bold" : "text-gray-500 hover:text-white"}`}
                  >
                    PL
                  </button>
                </div>

                <AnimatePresence mode="wait">
                  {viewMode === "os" ? (
                    // --- OS LANDING VIEW ---
                    <motion.div
                      key="os-landing"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.5 }}
                      className="w-full flex flex-col items-center space-y-24"
                    >
                      {/* Hero Section */}
                      <section className="flex flex-col items-center text-center space-y-8 max-w-4xl mt-6">
                        <RogueLogo />
                        <motion.h2
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          className="text-4xl md:text-6xl font-gaming glow-purple tracking-tight leading-tight"
                        >
                          {t.slogan}
                        </motion.h2>
                        <motion.p
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.2 }}
                          className="text-lg md:text-xl text-gray-400 max-w-2xl"
                        >
                          {t.description}
                        </motion.p>
                      </section>

                      {/* Action Dual Launch Options Card */}
                      <section className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* OS Download Option */}
                        <div className="flex flex-col justify-between p-8 border border-[#30004F] bg-[#0c0c0f] hover:border-[#9D00FF]/60 rounded-xl transition-all relative group grid-bg-purple overflow-hidden">
                          <div className="space-y-4 relative z-10">
                            <div className="p-3 bg-black/40 border border-[#9D00FF]/30 rounded-lg w-12 h-12 flex items-center justify-center">
                              <Download className="w-6 h-6 text-[#9D00FF]" />
                            </div>
                            <h3 className="text-2xl font-gaming text-white group-hover:text-[#9D00FF] transition-colors">{t.download}</h3>
                            <p className="text-sm text-gray-400">
                              Get the latest lightweight, high-FPS optimized OS ISO and command immediate kernel-level responsiveness.
                            </p>
                          </div>

                          <div className="pt-6 relative z-10">
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              className="w-full py-3 bg-black border border-[#9D00FF] font-gaming text-sm tracking-widest text-[#9D00FF] hover:bg-[#9D00FF] hover:text-black transition-all shadow-glow-purple"
                            >
                              GET ROGUE ISO
                            </motion.button>
                          </div>
                        </div>

                        {/* Minecraft Client Launch Option */}
                        <div className="flex flex-col justify-between p-8 border border-[#0d3c26] bg-[#070d0a] hover:border-[#10B981]/60 rounded-xl transition-all relative group grid-bg-emerald overflow-hidden">
                          <div className="space-y-4 relative z-10">
                            <div className="p-3 bg-black/40 border border-[#10B981]/30 rounded-lg w-12 h-12 flex items-center justify-center">
                              <Gamepad2 className="w-6 h-6 text-[#10B981]" />
                            </div>
                            <h3 className="text-2xl font-gaming text-white group-hover:text-[#10B981] transition-colors">{t.launchMcClient}</h3>
                            <p className="text-sm text-gray-400">
                              {t.mcClientDesc}
                            </p>
                          </div>

                          <div className="pt-6 relative z-10">
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => setViewMode("client")}
                              className="w-full py-3 bg-black border border-[#10B981] font-gaming text-sm tracking-widest text-[#10B981] hover:bg-[#10B981] hover:text-black transition-all"
                            >
                              LAUNCH CONTROL PANEL
                            </motion.button>
                          </div>
                        </div>
                      </section>

                      {/* Technical Specs block */}
                      <section className="w-full max-w-3xl space-y-6">
                        <div className="code-block text-purple-400">
                          <p className="mb-2">{">"} systemctl status rogue-os.service</p>
                          <p className="text-white">● rogue-os.service - Rogue OS Performance Suite</p>
                          <p className="ml-4 text-green-500">Active: active (running) since always</p>
                          <p className="ml-4">Main features:</p>
                          <ul className="ml-8 list-disc text-gray-300">
                            <li>{t.rollingRelease}</li>
                            <li>{t.absoluteControl}</li>
                            <li>{t.performanceTuned}</li>
                          </ul>
                        </div>
                      </section>

                      {/* Info / Features Section */}
                      <section className="w-full grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl">
                        <div className="flex flex-col items-center text-center p-8 border border-[#30004F] bg-[#111] hover:border-[#9D00FF] transition-colors rounded-lg group">
                          <div className="w-16 h-16 rounded-full border border-[#9D00FF] flex items-center justify-center mb-6 shadow-glow-purple group-hover:scale-110 transition-transform">
                            <Zap className="w-8 h-8 text-[#9D00FF]" />
                          </div>
                          <h3 className="text-2xl font-gaming mb-4">{t.speed}</h3>
                          <p className="text-gray-400">{t.speedDesc}</p>
                        </div>
                        <div className="flex flex-col items-center text-center p-8 border border-[#30004F] bg-[#111] hover:border-[#9D00FF] transition-colors rounded-lg group">
                          <div className="w-16 h-16 rounded-full border border-[#9D00FF] flex items-center justify-center mb-6 shadow-glow-purple group-hover:scale-110 transition-transform">
                            <Settings className="w-8 h-8 text-[#9D00FF]" />
                          </div>
                          <h3 className="text-2xl font-gaming mb-4">{t.customization}</h3>
                          <p className="text-gray-400">{t.customizationDesc}</p>
                        </div>
                      </section>
                    </motion.div>
                  ) : (
                    // --- MINECRAFT CLIENT WORKSPACE VIEW ---
                    <motion.div
                      key="client-workspace"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.5 }}
                      className="w-full flex flex-col space-y-8"
                    >
                      {/* Nav breadcrumb / back header */}
                      <div className="w-full max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#13131c] pb-4 gap-4">
                        <button
                          onClick={() => setViewMode("os")}
                          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors font-gaming"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>BACK TO OS DESKTOP</span>
                        </button>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Image src="/logo.png" alt="Rogue Logo" width={32} height={32} className="object-contain" />
                            <span className="font-gaming text-sm text-white">{t.clientInsignia}</span>
                          </div>
                        </div>
                      </div>

                      {/* Tab Selection */}
                      <div className="w-full max-w-5xl mx-auto flex bg-[#060608] border border-[#1b122c] rounded-xl p-1 gap-1">
                        {[
                          { id: "launcher", label: t.tabLauncher, icon: <CubeIcon size={16} color={clientTab === "launcher" ? "#000" : "#9D00FF"} /> },
                          { id: "hud", label: t.tabHud, icon: <ShieldIcon size={16} color={clientTab === "hud" ? "#000" : "#10B981"} /> },
                          { id: "cosmetics", label: t.tabCosmetics, icon: <WingIcon size={16} color={clientTab === "cosmetics" ? "#000" : "#9D00FF"} /> },
                        ].map(tab => {
                          const isActive = clientTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              onClick={() => setClientTab(tab.id as "launcher" | "hud" | "cosmetics")}
                              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-gaming tracking-wider uppercase transition-all ${
                                isActive
                                  ? "bg-gradient-to-r from-[#9D00FF] to-[#10B981] text-black font-extrabold shadow-glow-purple"
                                  : "text-gray-400 hover:text-white hover:bg-white/5"
                              }`}
                            >
                              {tab.icon}
                              <span>{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Main Dynamic Workspace Render */}
                      <div className="w-full">
                        <AnimatePresence mode="wait">
                          {clientTab === "launcher" && (
                            <motion.div
                              key="launcher"
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 10 }}
                              transition={{ duration: 0.25 }}
                            >
                              <LauncherHub
                                lang={lang}
                                onLaunch={handleClientLaunchSuccess}
                                onBack={() => setViewMode("os")}
                              />
                            </motion.div>
                          )}

                          {clientTab === "hud" && (
                            <motion.div
                              key="hud"
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 10 }}
                              transition={{ duration: 0.25 }}
                            >
                              <HudEditor lang={lang} />
                            </motion.div>
                          )}

                          {clientTab === "cosmetics" && (
                            <motion.div
                              key="cosmetics"
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 10 }}
                              transition={{ duration: 0.25 }}
                              className="max-w-5xl mx-auto"
                            >
                              <CosmeticsCustomizer
                                lang={lang}
                                config={cosmeticsConfig}
                                onChange={setCosmeticsConfig}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Footer */}
                <footer className="w-full flex flex-col items-center pt-16 pb-8 space-y-4">
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-[#9D00FF] to-transparent opacity-30" />
                  <div className="flex items-center gap-3 text-gray-400">
                    <Mail className="w-5 h-5" />
                    <span>{t.contact} <a href="mailto:helperrogueos@gmail.com" className="text-[#9D00FF] hover:underline">helperrogueos@gmail.com</a></span>
                  </div>
                  <p className="text-xs text-gray-600 font-gaming">ROGUE CLIENT © {new Date().getFullYear()} | BUILT FOR PERFORMANCE AND POWER</p>
                </footer>

              </div>
            </NeonFrame>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
