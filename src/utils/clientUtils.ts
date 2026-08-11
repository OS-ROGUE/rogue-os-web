export type Language = "EN" | "PL";

export interface Profile {
  id: string;
  name: string;
  version: string;
  ram: string; // e.g. "4GB"
}

export const defaultProfiles: Profile[] = [
  { id: "1", name: "Rogue PvP Client", version: "1.20.4", ram: "4GB" },
  { id: "2", name: "Rogue Speedrun", version: "1.16.5", ram: "2GB" },
  { id: "3", name: "Rogue Casual Snapshot", version: "24w14a", ram: "6GB" },
];

export const clientTranslations = {
  EN: {
    // Launcher
    launcherTitle: "Rogue Launcher",
    launcherSubtitle: "Next-Gen Minecraft Modded PvP Client",
    launchBtn: "LAUNCH CLIENT",
    launching: "LAUNCHING...",
    launched: "GAME RUNNING",
    selectProfile: "Select Profile",
    selectVersion: "Select Minecraft Version",
    createProfile: "Create Custom Profile",
    editProfile: "Edit Profile",
    deleteProfile: "Delete Profile",
    profileName: "Profile Name",
    ramAllocation: "RAM Allocation",
    searchVersions: "Search versions...",
    allTypes: "All Types",
    releases: "Releases",
    snapshots: "Snapshots",
    betasAlphas: "Betas/Alphas",
    versionType: "Type",
    cancel: "Cancel",
    save: "Save",
    addProfileBtn: "Add New Profile",
    noProfiles: "No profiles found.",

    // Customizer & Cosmetics
    cosmeticsTitle: "Cosmetics & Player Customizer",
    rotatePrompt: "Drag to rotate player skin. Double-click to toggle spin.",
    wings: "Wings",
    capes: "Capes",
    hats: "Hats",
    pets: "Shoulder Pets",
    noCosmetic: "None",
    activeCosmetics: "Active Cosmetics",
    glowMultiplier: "Neon Glow",

    // Wings item names
    dragonWings: "Cyber Dragon Wings",
    angelWings: "Neon Angel Wings",
    cyberWings: "Future Tech Wings",

    // Capes item names
    rogueCape: "Rogue Insignia Cape",
    goldCape: "Golden Crown Cape",
    polandCape: "Poland Flag Cape",
    cyberCape: "Cyberpunk Grid Cape",

    // Hats item names
    topHat: "High-Class Top Hat",
    goggles: "Tactical Tech Goggles",
    crown: "Neon King Crown",
    wizard: "Wizard Hat",

    // Pets
    parrot: "Neon Shoulder Parrot",
    slime: "Bouncing Mini-Slime",
    dragonPet: "Shoulder Fire Dragon",

    // HUD Customizer
    hudEditorTitle: "LabyMod-Style HUD Editor",
    hudInstructions: "Press ESC or click CLOSE to save. Drag widgets freely. Adjust scale, background, and alignment options inside each widget config.",
    snapToGrid: "Alignment Snapping",
    boundaryLimits: "Screen Edge Boundaries",
    resetLayout: "Reset Layout",
    closeEditor: "Close Editor",
    openEditor: "Open HUD Editor",
    scaleLabel: "Widget Scale",
    colorLabel: "Text Color",
    backgroundOpacity: "Background Opacity",
    widgetConfig: "Widget Config",
    backToDashboard: "Exit Client Screen",

    // Widget specific labels
    widgetFps: "FPS Counter",
    widgetPing: "Ping Monitor",
    widgetRam: "RAM Usage %",
    widgetCps: "CPS Tracker (L/R Clicks)",
    widgetDurability: "Armor Durability",
    widgetCoords: "Coordinates (X, Y, Z)",
    widgetPotion: "Active Potion Effects",
    widgetBiome: "Biome Display",
    widgetClock: "Game Clock",
    widgetServer: "Server Tracker",

    // In-game simulation labels
    fpsVal: "FPS",
    pingVal: "ms",
    ramVal: "RAM",
    biomeLabel: "Biome: Plains",
    serverLabel: "Server: hypixel.net",
    potSpeed: "Speed II",
    potStrength: "Strength I",
    potFireRes: "Fire Resistance",
  },
  PL: {
    // Launcher
    launcherTitle: "Rogue Launcher",
    launcherSubtitle: "Klient Minecraft PvP Nowej Generacji",
    launchBtn: "URUCHOM KLIENTA",
    launching: "URUCHAMIANIE...",
    launched: "GRA URUCHOMIONA",
    selectProfile: "Wybierz Profil",
    selectVersion: "Wybierz Wersję Minecraft",
    createProfile: "Stwórz Własny Profil",
    editProfile: "Edytuj Profil",
    deleteProfile: "Usuń Profil",
    profileName: "Nazwa Profilu",
    ramAllocation: "Alokacja RAM",
    searchVersions: "Szukaj wersji...",
    allTypes: "Wszystkie Typy",
    releases: "Wersje Stabilne",
    snapshots: "Migawki (Snapshots)",
    betasAlphas: "Bety/Alfy",
    versionType: "Typ",
    cancel: "Anuluj",
    save: "Zapisz",
    addProfileBtn: "Dodaj Nowy Profil",
    noProfiles: "Nie znaleziono profili.",

    // Customizer & Cosmetics
    cosmeticsTitle: "Kosmetyki i Dostosowanie Postaci",
    rotatePrompt: "Przeciągnij, aby obrócić postać. Dwuklik, aby włączyć auto-obrót.",
    wings: "Skrzydła",
    capes: "Peleryny",
    hats: "Czapki / Nakrycia",
    pets: "Zwierzaki na Ramię",
    noCosmetic: "Brak",
    activeCosmetics: "Aktywne Kosmetyki",
    glowMultiplier: "Neonowy Blask",

    // Wings item names
    dragonWings: "Cyber-Skrzydła Smoka",
    angelWings: "Neonowe Skrzydła Anioła",
    cyberWings: "Futurystyczne Skrzydła",

    // Capes item names
    rogueCape: "Peleryna z Logo Rogue",
    goldCape: "Peleryna ze Złotą Koroną",
    polandCape: "Peleryna Polska Flaga",
    cyberCape: "Peleryna Cyberpunkowa",

    // Hats item names
    topHat: "Elegancki Cylinder",
    goggles: "Gogle Taktyczne Tech",
    crown: "Neonowa Korona Króla",
    wizard: "Kapelusz Czarodzieja",

    // Pets
    parrot: "Neonowa Papuga na Ramię",
    slime: "Skaczący Mini-Slime",
    dragonPet: "Mały Smok Ognisty",

    // HUD Customizer
    hudEditorTitle: "Edytor HUD w Stylu LabyMod",
    hudInstructions: "Naciśnij ESC lub zamknij, aby zapisać. Przeciągaj elementy. Dostosuj skalę, tło i wyrównanie w konfiguracji każdego widgetu.",
    snapToGrid: "Przyciąganie do siatki",
    boundaryLimits: "Ograniczenia krawędzi",
    resetLayout: "Resetuj Układ",
    closeEditor: "Zamknij Edytor",
    openEditor: "Otwórz Edytor HUD",
    scaleLabel: "Skala Widgetu",
    colorLabel: "Kolor Tekstu",
    backgroundOpacity: "Przezroczystość Tła",
    widgetConfig: "Konfiguracja Widgetu",
    backToDashboard: "Wyjdź z Klienta",

    // Widget specific labels
    widgetFps: "Licznik FPS",
    widgetPing: "Monitor Pingu",
    widgetRam: "Użycie Pamięci %",
    widgetCps: "Licznik CPS (L/P Kliknięcia)",
    widgetDurability: "Wytrzymałość Zbroi",
    widgetCoords: "Współrzędne (X, Y, Z)",
    widgetPotion: "Aktywne Mikstury",
    widgetBiome: "Wyświetlanie Biomu",
    widgetClock: "Zegar Gry",
    widgetServer: "Śledzenie Serwera",

    // In-game simulation labels
    fpsVal: "FPS",
    pingVal: "ms",
    ramVal: "RAM",
    biomeLabel: "Biom: Plains (Równina)",
    serverLabel: "Serwer: hypixel.net",
    potSpeed: "Szybkość II",
    potStrength: "Siła I",
    potFireRes: "Odporność na ogień",
  },
};

export const getStoredProfiles = (): Profile[] => {
  if (typeof window === "undefined") return defaultProfiles;
  try {
    const data = localStorage.getItem("rogue_mc_profiles");
    if (data) {
      return JSON.parse(data);
    } else {
      localStorage.setItem("rogue_mc_profiles", JSON.stringify(defaultProfiles));
      return defaultProfiles;
    }
  } catch (e) {
    console.error("Failed to load profiles:", e);
    return defaultProfiles;
  }
};

export const saveStoredProfiles = (profiles: Profile[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("rogue_mc_profiles", JSON.stringify(profiles));
  } catch (e) {
    console.error("Failed to save profiles:", e);
  }
};
