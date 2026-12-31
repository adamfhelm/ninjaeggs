/**
 * Ninga Eggs colour themes.
 *
 * A theme only holds colours, never geometry, so every theme renders the same
 * character. Each key becomes a CSS custom property on the component root:
 * `outfit-hi` -> `--egg-outfit-hi`. Keys missing from a theme fall back to classic.
 *
 * To add a theme, add an entry here and pass its key to <NinjaEgg theme="...">.
 */
const classic = {
  label: "Classic",
  colors: {
    // Hood, wrap and shell: lit, base and shaded tones, plus the light on the rim
    "outfit-hi": "#5b5a6e",
    outfit: "#2f2e3b",
    "outfit-lo": "#14131b",
    rim: "#a9a4d6",
    // Headband and sash
    "accent-hi": "#ff6a55",
    accent: "#dc2f2c",
    "accent-lo": "#8f1420",
    // Face
    "skin-hi": "#fff0d9",
    skin: "#fcdcb6",
    "skin-lo": "#e9b283",
    blush: "#ff8f7d",
    ink: "#21151a",
    iris: "#a8552f",
    // Forehead plate
    "metal-hi": "#ffffff",
    metal: "#c9ccd8",
    "metal-lo": "#7f8398",
    gem: "#ffc83d",
    // Streak glow. The completion glow is always gold.
    aura: "#ff7a4d",
  },
};

export const ninjaEggThemes = {
  classic,
  ocean: {
    label: "Ocean",
    colors: {
      "outfit-hi": "#3f6aa8",
      outfit: "#1b3866",
      "outfit-lo": "#0a1833",
      rim: "#8fd8ff",
      "accent-hi": "#7ff3f5",
      accent: "#1fbfd2",
      "accent-lo": "#0b6f8c",
      iris: "#1c86b8",
      gem: "#7ff3f5",
      aura: "#38d6ee",
    },
  },
  forest: {
    label: "Forest",
    colors: {
      "outfit-hi": "#4d8260",
      outfit: "#234a35",
      "outfit-lo": "#0d2219",
      rim: "#b9e6a5",
      "accent-hi": "#ffe08a",
      accent: "#dfa52c",
      "accent-lo": "#8f5f12",
      iris: "#4c8a3a",
      gem: "#6fd07c",
      aura: "#8fdc6a",
    },
  },
  shadow: {
    label: "Shadow",
    colors: {
      "outfit-hi": "#4b4560",
      outfit: "#221e2f",
      "outfit-lo": "#0c0a13",
      rim: "#b583ff",
      "accent-hi": "#c48dff",
      accent: "#8440da",
      "accent-lo": "#471a8c",
      iris: "#8a3fe0",
      gem: "#d9a6ff",
      aura: "#a45cff",
    },
  },
  golden: {
    label: "Golden",
    colors: {
      "outfit-hi": "#ffe69a",
      outfit: "#e6ac35",
      "outfit-lo": "#94590f",
      rim: "#fff6cf",
      "accent-hi": "#6a6676",
      accent: "#393644",
      "accent-lo": "#1a1822",
      iris: "#b9791a",
      gem: "#ff5a48",
      aura: "#ffd35c",
    },
  },
};

export const defaultNinjaEggTheme = "classic";

/** Returns the CSS custom properties for a theme; unknown names give classic. */
export function ninjaEggThemeVars(name) {
  const known = Object.prototype.hasOwnProperty.call(ninjaEggThemes, name);
  const theme = ninjaEggThemes[known ? name : defaultNinjaEggTheme];
  const colors = Object.assign({}, classic.colors, theme.colors);
  const vars = {};
  Object.keys(colors).forEach((key) => {
    vars["--egg-" + key] = colors[key];
  });
  return vars;
}
