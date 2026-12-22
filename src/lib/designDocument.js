export const BACKGROUND_CATEGORIES = [
  "Traditional Indian", "Telugu Wedding", "Royal Gold", "Maroon", "Floral",
  "Pastel", "Botanical", "Minimal Luxury", "Cinematic", "Mandala", "Vintage", "Modern"
];

export const BACKGROUND_PRESETS = [
  { id: "royal-maroon", name: "Royal Maroon Gold", category: "Royal Gold", colors: ["#4a101c", "#8d2638", "#d5ad68"], style: "editorial", ornament: "gold" },
  { id: "telugu-kumkum", name: "Telugu Kumkum", category: "Telugu Wedding", colors: ["#6d1026", "#a92c37", "#e4bd78"], style: "gradient", ornament: "mandala" },
  { id: "ivory-jasmine", name: "Ivory Jasmine", category: "Traditional Indian", colors: ["#f1e8d6", "#d8c5a5", "#9a7958"], style: "editorial", ornament: "floral" },
  { id: "rose-garden", name: "Rose Garden", category: "Floral", colors: ["#f2d8d5", "#c98e91", "#78866f"], style: "gradient", ornament: "floral" },
  { id: "pastel-dawn", name: "Pastel Dawn", category: "Pastel", colors: ["#f4dfe0", "#e7d9e9", "#b7c9c1"], style: "gradient", ornament: "none" },
  { id: "botanical-mist", name: "Botanical Mist", category: "Botanical", colors: ["#dce2d4", "#aab9a2", "#596e5b"], style: "editorial", ornament: "botanical" },
  { id: "champagne", name: "Champagne Silk", category: "Minimal Luxury", colors: ["#f2e8d7", "#c9b28c", "#8d7555"], style: "gradient", ornament: "gold" },
  { id: "cinema-night", name: "Cinematic Night", category: "Cinematic", colors: ["#191b27", "#4c4658", "#b99a79"], style: "midnight", ornament: "none" },
  { id: "mandala-sunset", name: "Mandala Sunset", category: "Mandala", colors: ["#8b3d31", "#c77c54", "#edc58b"], style: "gradient", ornament: "mandala" },
  { id: "vintage-rose", name: "Vintage Rose", category: "Vintage", colors: ["#d9c2b5", "#a87870", "#66514c"], style: "editorial", ornament: "floral" },
  { id: "modern-paper", name: "Modern Paper", category: "Modern", colors: ["#f0eee9", "#c9c5bc", "#77736d"], style: "solid", ornament: "none" },
  { id: "deep-maroon", name: "Deep Maroon Velvet", category: "Maroon", colors: ["#310d19", "#6b1d30", "#b58b60"], style: "midnight", ornament: "gold" }
];

export function createBackgroundDocument(preset = BACKGROUND_PRESETS[0]) {
  return {
    schema: "spreadly.design",
    version: 1,
    kind: "background",
    id: preset.id,
    name: preset.name,
    category: preset.category,
    background: {
      type: preset.style || "gradient",
      colors: [...preset.colors],
      direction: 135,
      texture: "none",
      imageDataUrl: null
    },
    layers: preset.ornament && preset.ornament !== "none" ? [{
      id: "ornament-" + preset.ornament,
      type: "ornament",
      asset: preset.ornament,
      x: 0.08,
      y: 0.08,
      scale: 1,
      rotation: 0,
      opacity: 0.32,
      locked: false,
      visible: true
    }] : [],
    metadata: { facePolicy: "preserve-original", createdAt: new Date().toISOString() }
  };
}

export function backgroundCss(document) {
  const bg = document?.background || {};
  const colors = bg.colors?.length ? bg.colors : ["#4a101c", "#d5ad68"];
  if (bg.imageDataUrl) return "linear-gradient(135deg, " + colors[0] + "66, " + colors[1] + "66), url(" + bg.imageDataUrl + ") center/cover";
  let base = bg.type === "solid" ? colors[0] : bg.type === "radial" ? "radial-gradient(circle at 25% 20%, " + colors[0] + ", " + colors[1] + " 60%, " + colors[2] + ")" : "linear-gradient(" + (bg.direction ?? 135) + "deg, " + colors.join(", ") + ")";
  if (bg.texture === "paper") return "repeating-linear-gradient(0deg, #ffffff08 0px, #ffffff08 1px, transparent 1px, transparent 4px), " + base;
  if (bg.texture === "silk") return "repeating-linear-gradient(115deg, #ffffff12 0px, transparent 3px, #00000008 6px, transparent 10px), " + base;
  return base;
}
