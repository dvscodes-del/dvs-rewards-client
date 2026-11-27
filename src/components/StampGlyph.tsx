import {
  Star, Coffee, Pizza, Beef, Scissors, Heart, PawPrint, Shirt, Dumbbell, IceCreamCone,
  Croissant, Cherry, Sparkles, UtensilsCrossed, Check, Gem, type LucideIcon,
} from "lucide-react";
import type { StampIcon } from "../lib/card-design";

export const STAMP_ICONS: Record<StampIcon, LucideIcon> = {
  star: Star, coffee: Coffee, pizza: Pizza, beef: Beef, scissors: Scissors, heart: Heart,
  paw: PawPrint, shirt: Shirt, dumbbell: Dumbbell, ice: IceCreamCone, croissant: Croissant,
  cherry: Cherry, sparkles: Sparkles, utensils: UtensilsCrossed, check: Check, gem: Gem,
};

export function StampGlyph({ icon, className, style }: { icon: StampIcon; className?: string; style?: React.CSSProperties }) {
  const I = STAMP_ICONS[icon] ?? Star;
  return <I className={className} style={style} aria-hidden="true" />;
}
