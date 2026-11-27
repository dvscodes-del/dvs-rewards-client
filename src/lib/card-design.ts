export type CardStyle =
  | "minimalista"
  | "premium"
  | "moderno"
  | "neon"
  | "elegante"
  | "divertido"
  | "glass"
  | "gradiente";

export type StampIcon =
  | "star"
  | "coffee"
  | "pizza"
  | "beef"
  | "scissors"
  | "heart"
  | "paw"
  | "shirt"
  | "dumbbell"
  | "ice"
  | "croissant"
  | "cherry"
  | "sparkles"
  | "utensils"
  | "check"
  | "gem";

export type CardFont = "display" | "sans" | "serif" | "mono" | "round";

export type BorderStyle = "solid" | "double" | "dashed" | "glow" | "none";

export type AnimationStyle = "stamp" | "bounce" | "sparkle" | "flip" | "pulse";

export interface BusinessMeta {
  address?: string | undefined;
  instagram?: string | undefined;
  whatsapp?: string | undefined;
  brandPrimary?: string | undefined;
  brandSecondary?: string | undefined;
}

export interface StaffPermissionEntry {
  label?: string | undefined;
  email?: string | undefined;
  canStamp: boolean;
  canRedeem: boolean;
  canCancel: boolean;
}

export type PromoFormatId =
  | "placa_balcao"
  | "display_mesa"
  | "cartaz_a4"
  | "instagram_post"
  | "instagram_story"
  | "adesivo_embalagem";

export type PromoThemeId = "dark_premium" | "light_editorial" | "brand_gradient" | "photo_hero";

export interface PromoConfig {
  format: PromoFormatId;
  theme: PromoThemeId;
  badge: string;
  headline: string;
  subheadline: string;
  scanInstruction: string;
  footerText: string;
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  productImageUrl?: string | undefined;
  logoUrl?: string | undefined;
  align: "center" | "left";
  qrPosition: "bottom" | "center" | "split";
  qrScale: number; // 0.8 to 1.25
  photoOpacity: number; // 0.1 to 1
  showLogo: boolean;
  showProductImage: boolean;
  showFooter: boolean;
}

export interface CardDesign {
  style: CardStyle;
  primary: string;
  secondary: string;
  background: string;
  text: string;
  font: CardFont;
  radius: number;
  stampIcon: StampIcon;
  borderStyle?: BorderStyle | undefined;
  animationStyle?: AnimationStyle | undefined;
  logoUrl?: string | undefined;
  coverUrl?: string | undefined;
  rewardImageUrl?: string | undefined;
  coverOpacity?: number | undefined;
  showLogo?: boolean | undefined;
  motif?: StampIcon | undefined;
  rolloverExcess?: boolean | undefined;
  businessMeta?: BusinessMeta | undefined;
  promoConfig?: Partial<PromoConfig> | undefined;
  staffPermissions?: Record<string, StaffPermissionEntry> | undefined;
}

export const STYLE_LABELS: Record<CardStyle, string> = {
  minimalista: "Minimalista",
  premium: "Premium",
  moderno: "Moderno",
  neon: "Neon",
  elegante: "Elegante",
  divertido: "Divertido",
  glass: "Glassmorphism",
  gradiente: "Gradiente",
};

export const BORDER_LABELS: Record<BorderStyle, string> = {
  solid: "Sólida",
  double: "Dupla elegante",
  dashed: "Pontilhada",
  glow: "Luminosa",
  none: "Sem borda",
};

export const ANIMATION_LABELS: Record<AnimationStyle, string> = {
  stamp: "Carimbo clássico",
  bounce: "Salto elástico",
  sparkle: "Brilho estelar",
  flip: "Giro 3D",
  pulse: "Pulso suave",
};

export const FONT_LABELS: Record<CardFont, string> = {
  display: "Grotesca",
  sans: "Neutra",
  serif: "Clássica",
  mono: "Técnica",
  round: "Arredondada",
};

export const FONT_FAMILY: Record<CardFont, string> = {
  display: "'Bricolage Grotesque', system-ui, sans-serif",
  sans: "'Geist', system-ui, sans-serif",
  serif: "'Instrument Serif', Georgia, serif",
  mono: "'Geist Mono', ui-monospace, monospace",
  round: "'Fredoka', system-ui, sans-serif",
};

export const STAMP_LABELS: Record<StampIcon, string> = {
  star: "Estrela",
  coffee: "Café",
  pizza: "Pizza",
  beef: "Hambúrguer",
  scissors: "Tesoura",
  heart: "Coração",
  paw: "Patinha",
  shirt: "Camiseta",
  dumbbell: "Halter",
  ice: "Sorvete",
  croissant: "Croissant",
  cherry: "Fruta",
  sparkles: "Brilho",
  utensils: "Talheres",
  check: "Check",
  gem: "Joia",
};

export const DEFAULT_DESIGN: CardDesign = {
  style: "premium",
  primary: "#10b981",
  secondary: "#064e3b",
  background: "#0a0a0a",
  text: "#ffffff",
  font: "display",
  radius: 22,
  stampIcon: "star",
  borderStyle: "solid",
  animationStyle: "stamp",
  coverOpacity: 0.25,
  showLogo: true,
  motif: "sparkles",
  rolloverExcess: true,
};

export interface CardTemplate {
  id: string;
  segment: string;
  label: string;
  name: string;
  reward: string;
  rewardDescription: string;
  stamps: number;
  premium: boolean;
  design: CardDesign;
}

export const SEGMENTS: { value: string; label: string }[] = [
  { value: "hamburgueria", label: "Hamburgueria" },
  { value: "pizzaria", label: "Pizzaria" },
  { value: "restaurante", label: "Restaurante" },
  { value: "cafeteria", label: "Cafeteria" },
  { value: "acaiteria", label: "Açaiteria" },
  { value: "barbearia", label: "Barbearia" },
  { value: "salao", label: "Salão de beleza" },
  { value: "petshop", label: "Pet shop" },
  { value: "roupas", label: "Loja de roupas" },
  { value: "academia", label: "Academia" },
  { value: "sorveteria", label: "Sorveteria" },
  { value: "padaria", label: "Padaria" },
  { value: "outro", label: "Outro segmento" },
];

const t = (
  segment: string,
  label: string,
  name: string,
  reward: string,
  stamps: number,
  premium: boolean,
  d: Partial<CardDesign>,
): CardTemplate => ({
  id: segment,
  segment,
  label,
  name,
  reward,
  stamps,
  premium,
  rewardDescription: `Complete ${stamps} carimbos e ganhe: ${reward.toLowerCase()}.`,
  design: { ...DEFAULT_DESIGN, ...d },
});

export const TEMPLATES: CardTemplate[] = [
  t("hamburgueria", "Hamburgueria", "Clube do Burger", "1 burger artesanal", 10, false, {
    style: "moderno",
    primary: "#f59e0b",
    secondary: "#b91c1c",
    background: "#1c1917",
    text: "#fff7ed",
    stampIcon: "beef",
    motif: "beef",
    font: "display",
    radius: 18,
    borderStyle: "solid",
    animationStyle: "stamp",
  }),
  t("pizzaria", "Pizzaria", "Fatia Fiel", "1 pizza média", 8, false, {
    style: "divertido",
    primary: "#dc2626",
    secondary: "#16a34a",
    background: "#fff8ee",
    text: "#1f1300",
    stampIcon: "pizza",
    motif: "pizza",
    font: "round",
    radius: 28,
    borderStyle: "dashed",
    animationStyle: "bounce",
  }),
  t("restaurante", "Restaurante", "Mesa Cativa", "1 sobremesa da casa", 10, true, {
    style: "elegante",
    primary: "#d6b36a",
    secondary: "#3f3a2e",
    background: "#14120f",
    text: "#f5efe1",
    stampIcon: "utensils",
    motif: "utensils",
    font: "serif",
    radius: 14,
    borderStyle: "double",
    animationStyle: "sparkle",
  }),
  t("cafeteria", "Cafeteria", "Grão a Grão", "1 café especial", 9, false, {
    style: "minimalista",
    primary: "#7c4a2d",
    secondary: "#d9c3a5",
    background: "#f6efe6",
    text: "#2b1a10",
    stampIcon: "coffee",
    motif: "coffee",
    font: "serif",
    radius: 20,
    borderStyle: "solid",
    animationStyle: "pulse",
  }),
  t("acaiteria", "Açaiteria", "Açaí Lovers", "1 açaí de 500ml", 10, false, {
    style: "gradiente",
    primary: "#a855f7",
    secondary: "#4c1d95",
    background: "#2e1065",
    text: "#faf5ff",
    stampIcon: "cherry",
    motif: "cherry",
    font: "round",
    radius: 26,
    borderStyle: "glow",
    animationStyle: "bounce",
  }),
  t("barbearia", "Barbearia", "Navalha Club", "1 corte grátis", 8, true, {
    style: "premium",
    primary: "#e5e5e5",
    secondary: "#262626",
    background: "#0a0a0a",
    text: "#fafafa",
    stampIcon: "scissors",
    motif: "scissors",
    font: "mono",
    radius: 12,
    borderStyle: "double",
    animationStyle: "flip",
  }),
  t("salao", "Salão de beleza", "Beleza em Dia", "1 escova", 10, true, {
    style: "glass",
    primary: "#f472b6",
    secondary: "#be185d",
    background: "#fdf2f8",
    text: "#500724",
    stampIcon: "heart",
    motif: "sparkles",
    font: "serif",
    radius: 26,
    borderStyle: "solid",
    animationStyle: "sparkle",
  }),
  t("petshop", "Pet shop", "Patinhas Felizes", "1 banho grátis", 10, false, {
    style: "divertido",
    primary: "#0ea5e9",
    secondary: "#facc15",
    background: "#ecfeff",
    text: "#083344",
    stampIcon: "paw",
    motif: "paw",
    font: "round",
    radius: 30,
    borderStyle: "dashed",
    animationStyle: "bounce",
  }),
  t("roupas", "Loja de roupas", "Style Pass", "R$ 50 em compras", 6, true, {
    style: "elegante",
    primary: "#111111",
    secondary: "#a3a3a3",
    background: "#fafafa",
    text: "#0a0a0a",
    stampIcon: "shirt",
    motif: "shirt",
    font: "serif",
    radius: 8,
    borderStyle: "double",
    animationStyle: "flip",
  }),
  t("academia", "Academia", "Ritmo Forte", "1 avaliação física", 12, false, {
    style: "neon",
    primary: "#22ff88",
    secondary: "#00d1ff",
    background: "#05070a",
    text: "#eafff4",
    stampIcon: "dumbbell",
    motif: "dumbbell",
    font: "display",
    radius: 16,
    borderStyle: "glow",
    animationStyle: "pulse",
  }),
  t("sorveteria", "Sorveteria", "Gelato Points", "1 casquinha dupla", 8, false, {
    style: "gradiente",
    primary: "#fb7185",
    secondary: "#38bdf8",
    background: "#fff1f2",
    text: "#3b0764",
    stampIcon: "ice",
    motif: "ice",
    font: "round",
    radius: 28,
    borderStyle: "solid",
    animationStyle: "bounce",
  }),
  t("padaria", "Padaria", "Fornada Amiga", "1 café da manhã", 10, false, {
    style: "minimalista",
    primary: "#c2410c",
    secondary: "#fde68a",
    background: "#fffbeb",
    text: "#431407",
    stampIcon: "croissant",
    motif: "croissant",
    font: "display",
    radius: 20,
    borderStyle: "solid",
    animationStyle: "stamp",
  }),
];

export const PREMIUM_PRESETS: {
  id: string;
  label: string;
  tagline: string;
  design: Partial<CardDesign>;
}[] = [
  {
    id: "obsidian-emerald",
    label: "Obsidian DVS",
    tagline: "Luxo escuro com brilho esmeralda",
    design: {
      style: "premium",
      primary: "#10b981",
      secondary: "#064e3b",
      background: "#090d0b",
      text: "#f8fafc",
      font: "display",
      radius: 22,
      borderStyle: "glow",
      animationStyle: "sparkle",
    },
  },
  {
    id: "champagne-noir",
    label: "Champagne Noir",
    tagline: "Editorial dourado para restaurantes",
    design: {
      style: "elegante",
      primary: "#e0be72",
      secondary: "#3c3222",
      background: "#12100d",
      text: "#f7f1e3",
      font: "serif",
      radius: 14,
      borderStyle: "double",
      animationStyle: "flip",
    },
  },
  {
    id: "sunset-flame",
    label: "Brasa & Burger",
    tagline: "Contraste quente e energético",
    design: {
      style: "moderno",
      primary: "#f97316",
      secondary: "#991b1b",
      background: "#181210",
      text: "#fff7ed",
      font: "display",
      radius: 20,
      borderStyle: "solid",
      animationStyle: "stamp",
    },
  },
  {
    id: "frosted-berry",
    label: "Berry Glass",
    tagline: "Vidro translúcido vibrante",
    design: {
      style: "glass",
      primary: "#c084fc",
      secondary: "#ec4899",
      background: "#1e1033",
      text: "#ffffff",
      font: "round",
      radius: 26,
      borderStyle: "glow",
      animationStyle: "bounce",
    },
  },
  {
    id: "cyber-mint",
    label: "Neon Pulse",
    tagline: "Alto impacto noturno",
    design: {
      style: "neon",
      primary: "#22ff99",
      secondary: "#0ea5e9",
      background: "#06080d",
      text: "#ecfdf5",
      font: "mono",
      radius: 16,
      borderStyle: "glow",
      animationStyle: "pulse",
    },
  },
  {
    id: "linen-craft",
    label: "Linho Artesanal",
    tagline: "Minimalismo claro e acolhedor",
    design: {
      style: "minimalista",
      primary: "#854d27",
      secondary: "#e7d5be",
      background: "#faf4ec",
      text: "#24160c",
      font: "serif",
      radius: 18,
      borderStyle: "solid",
      animationStyle: "stamp",
    },
  },
];

export function parseDesign(raw: unknown): CardDesign {
  if (raw && typeof raw === "object") {
    return { ...DEFAULT_DESIGN, ...(raw as Partial<CardDesign>) };
  }
  return DEFAULT_DESIGN;
}

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
}

export function generateUniqueSlug(businessName: string, programName?: string): string {
  const base = slugify(businessName || programName || "programa") || "programa";
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let suffix = "";
  for (let i = 0; i < 5; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)] ?? "a";
  }
  return `${base.slice(0, 32)}-${suffix}`;
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0]! + clean[0]!, 16);
    const g = parseInt(clean[1]! + clean[1]!, 16);
    const b = parseInt(clean[2]! + clean[2]!, 16);
    return Number.isNaN(r) ? null : [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return Number.isNaN(r) ? null : [r, g, b];
  }
  return null;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return 7;
  const lum = ([r, g, bl]: [number, number, number]) => {
    const [rs, gs, bs] = [r / 255, g / 255, bl / 255].map((c) =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4),
    );
    return 0.2126 * rs! + 0.7152 * gs! + 0.0722 * bs!;
  };
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function pickReadableTextColor(bgHex: string): string {
  const whiteRatio = contrastRatio(bgHex, "#ffffff");
  const darkRatio = contrastRatio(bgHex, "#0a0a0a");
  return whiteRatio >= darkRatio ? "#ffffff" : "#0a0a0a";
}
