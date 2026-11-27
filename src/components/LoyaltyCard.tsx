import { useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { type AnimationStyle, type CardDesign, FONT_FAMILY, pickReadableTextColor } from "../lib/card-design";
import { StampGlyph } from "./StampGlyph";

/* Card visuals use the merchant's own chosen colors (user data), so inline styles are intentional here. */
function surface(d: CardDesign): React.CSSProperties {
  const { primary: p, secondary: s, background: bg } = d;
  let base: React.CSSProperties;
  switch (d.style) {
    case "minimalista":
      base = { background: bg, border: `1px solid ${p}33` };
      break;
    case "premium":
      base = {
        background: `radial-gradient(120% 140% at 100% 0%, ${p}40 0%, transparent 45%), linear-gradient(160deg, ${bg} 0%, ${s} 140%)`,
        border: `1px solid ${p}55`,
      };
      break;
    case "moderno":
      base = { background: `linear-gradient(135deg, ${bg} 55%, ${p} 55%, ${p} 62%, ${s} 62%)` };
      break;
    case "neon":
      base = {
        background: bg,
        border: `1.5px solid ${p}`,
        boxShadow: `0 0 24px ${p}66, inset 0 0 30px ${p}22`,
      };
      break;
    case "elegante":
      base = {
        background: `linear-gradient(180deg, ${bg}, ${bg})`,
        border: `1px solid ${p}`,
        outline: `1px solid ${p}55`,
        outlineOffset: "-8px",
      };
      break;
    case "divertido":
      base = {
        background: `radial-gradient(circle at 15% 20%, ${p}33 0 18%, transparent 19%), radial-gradient(circle at 85% 80%, ${s}44 0 22%, transparent 23%), ${bg}`,
      };
      break;
    case "glass":
      base = {
        background: `linear-gradient(135deg, ${p}55, ${s}33)`,
        backdropFilter: "blur(18px)",
        border: "1px solid rgba(255,255,255,.45)",
      };
      break;
    case "gradiente":
      base = { background: `linear-gradient(135deg, ${p} 0%, ${s} 100%)` };
      break;
  }

  switch (d.borderStyle) {
    case "none":
      return { ...base, border: "none", outline: "none" };
    case "dashed":
      return { ...base, border: `2px dashed ${p}99` };
    case "double":
      return { ...base, border: `1.5px solid ${p}`, outline: `1px solid ${p}66`, outlineOffset: "-7px" };
    case "glow":
      return { ...base, border: `1.5px solid ${p}`, boxShadow: `0 0 26px ${p}55, inset 0 0 24px ${p}20` };
    default:
      return base;
  }
}

function getStampAnimation(anim: AnimationStyle | undefined) {
  switch (anim) {
    case "bounce":
      return { scale: [0.2, 1.35, 0.9, 1.08, 1], y: [14, -8, 2, 0] };
    case "sparkle":
      return { scale: [0.3, 1.3, 1], rotate: [0, 180, 360] };
    case "flip":
      return { scale: [0.5, 1.15, 1], rotateY: [180, 0] };
    case "pulse":
      return { scale: [0.6, 1.2, 0.95, 1], opacity: [0.3, 1, 1, 1] };
    default:
      return { scale: [0.4, 1.25, 1], rotate: [-20, 8, 0] };
  }
}

export interface LoyaltyCardProps {
  design: CardDesign;
  name: string;
  businessName: string;
  stamps: number;
  required: number;
  rewardName: string;
  customerName?: string;
  showBrand?: boolean;
  justStamped?: number | null;
  interactive3d?: boolean;
  className?: string;
}

export function LoyaltyCard({
  design,
  name,
  businessName,
  stamps,
  required,
  rewardName,
  customerName,
  showBrand = true,
  justStamped,
  interactive3d = false,
  className,
}: LoyaltyCardProps) {
  const reduce = useReducedMotion();
  const [glare, setGlare] = useState({ x: 50, y: 50, active: false });
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 180, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 180, damping: 20 });

  const cols = required <= 6 ? required : required <= 10 ? 5 : required <= 12 ? 6 : required <= 18 ? 6 : 8;
  const textColor = design.style === "gradiente" ? "#ffffff" : design.text;
  const stampFg = pickReadableTextColor(design.primary);
  const showLogo = design.showLogo !== false;
  const coverOpacity = design.coverOpacity ?? 0.25;

  const cardBody = (
    <div
      className={`relative w-full overflow-hidden p-5 shadow-[var(--shadow-soft)] sm:p-6 ${className ?? ""}`}
      style={{
        ...surface(design),
        borderRadius: design.radius,
        color: textColor,
        fontFamily: FONT_FAMILY[design.font],
        aspectRatio: required > 15 ? "1.38 / 1" : "1.586 / 1",
      }}
    >
      {design.coverUrl && (
        <img
          src={design.coverUrl}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ opacity: coverOpacity }}
        />
      )}
      {design.motif && (
        <StampGlyph
          icon={design.motif}
          className="pointer-events-none absolute -right-6 -bottom-8 h-40 w-40 opacity-[0.08]"
        />
      )}
      {interactive3d && glare.active && !reduce && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.22) 0%, transparent 55%)`,
          }}
        />
      )}
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {showLogo &&
              (design.logoUrl ? (
                <img
                  src={design.logoUrl}
                  alt={businessName}
                  className="h-10 w-10 shrink-0 rounded-full object-cover shadow-sm"
                  style={{ border: `2px solid ${design.primary}` }}
                />
              ) : (
                <div
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold shadow-sm"
                  style={{ background: design.primary, color: stampFg }}
                >
                  {businessName.slice(0, 1).toUpperCase()}
                </div>
              ))}
            <div className="min-w-0">
              <p className="truncate text-[10px] uppercase tracking-[0.18em] opacity-75">{businessName}</p>
              <p className="truncate text-base font-semibold leading-tight sm:text-xl">{name}</p>
              {customerName && (
                <p className="mt-0.5 truncate text-[11px] opacity-80">Titular: {customerName}</p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {design.rewardImageUrl && (
              <img
                src={design.rewardImageUrl}
                alt={rewardName}
                className="h-9 w-9 rounded-lg object-cover shadow-sm"
                style={{ border: `1.5px solid ${design.primary}88` }}
              />
            )}
            <span
              className="rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums backdrop-blur-md"
              style={{
                background: "rgba(0, 0, 0, 0.45)",
                color: "#ffffff",
                border: `1px solid ${design.primary}77`,
              }}
            >
              {Math.min(stamps, required)}/{required}
            </span>
          </div>
        </div>

        <div
          className="mt-auto grid gap-1.5 sm:gap-2"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: required }).map((_, i) => {
            const filled = i < stamps;
            const isNew = justStamped != null && i >= justStamped && filled;
            return (
              <motion.div
                key={i}
                initial={false}
                animate={isNew && !reduce ? getStampAnimation(design.animationStyle) : { scale: 1 }}
                transition={{ duration: 0.55, delay: isNew ? (i - (justStamped ?? 0)) * 0.08 : 0 }}
                className="grid aspect-square place-items-center rounded-full"
                style={{
                  background: filled ? design.primary : "transparent",
                  border: `1.5px ${filled ? "solid" : "dashed"} ${filled ? design.primary : `${textColor}55`}`,
                  color: filled ? stampFg : `${textColor}55`,
                  boxShadow:
                    filled && (design.style === "neon" || design.borderStyle === "glow")
                      ? `0 0 12px ${design.primary}`
                      : undefined,
                }}
              >
                <StampGlyph icon={design.stampIcon} className="h-[55%] w-[55%]" />
              </motion.div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] opacity-85">
          <span className="truncate">
            Recompensa: <strong className="font-semibold">{rewardName}</strong>
          </span>
          {showBrand && <span className="shrink-0 tracking-wide opacity-70">DVS Rewards</span>}
        </div>
      </div>
    </div>
  );

  if (!interactive3d || reduce) {
    return cardBody;
  }

  return (
    <div
      style={{ perspective: 1100 }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        mx.set(px - 0.5);
        my.set(py - 0.5);
        setGlare({ x: px * 100, y: py * 100, active: true });
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
        setGlare((g) => ({ ...g, active: false }));
      }}
    >
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}>{cardBody}</motion.div>
    </div>
  );
}
