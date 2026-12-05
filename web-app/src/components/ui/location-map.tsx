"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, ArrowUpRight, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LocationMapProps {
  location: string;
  subtitle?: string;
  coordinates: string;
  isDark?: boolean;
  featured?: boolean;
  onClick?: () => void;
  className?: string;
}

export function LocationMap({
  location,
  subtitle,
  coordinates,
  isDark = false,
  featured = false,
  onClick,
  className,
}: LocationMapProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      className={cn(
        "group relative w-full text-left overflow-hidden rounded-3xl border transition-all duration-300 cursor-pointer outline-none",
        featured ? "p-6 sm:p-7 min-h-[210px]" : "p-5 min-h-[148px]",
        isDark
          ? "bg-[#111625]/85 border-white/10 hover:border-blue-400/40 shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
          : "bg-white/85 border-slate-200/80 hover:border-blue-400/50 shadow-[0_14px_35px_rgba(15,23,42,0.06)]",
        "backdrop-blur-xl flex flex-col justify-between",
        className
      )}
    >
      {/* Stylized Vector Map Grid & Roads */}
      <svg
        className={cn(
          "absolute inset-0 w-full h-full pointer-events-none transition-transform duration-700 ease-out",
          isHovered ? "scale-110" : "scale-100"
        )}
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id={`grid-${location.replace(/\s+/g, "-")}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={isDark ? "rgba(255,255,255,0.045)" : "rgba(15,23,42,0.045)"}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect
          width="400"
          height="220"
          fill={`url(#grid-${location.replace(/\s+/g, "-")})`}
        />
        {/* Stylized arterial roads */}
        <path
          d="M -20 155 Q 110 120 210 135 T 420 75"
          fill="none"
          stroke={isDark ? "rgba(96,165,250,0.16)" : "rgba(59,130,246,0.18)"}
          strokeWidth="2.5"
        />
        <path
          d="M 90 -10 Q 130 95 190 140 T 275 235"
          fill="none"
          stroke={isDark ? "rgba(168,85,247,0.14)" : "rgba(147,51,234,0.14)"}
          strokeWidth="2"
        />
        <path
          d="M -10 55 Q 160 75 290 35 T 420 40"
          fill="none"
          stroke={isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.05)"}
          strokeWidth="1.2"
        />
      </svg>

      {/* Soft Gradient Overlay for crisp legibility */}
      <div
        className={cn(
          "absolute inset-0 pointer-events-none",
          isDark
            ? "bg-gradient-to-tr from-[#0B0E14]/90 via-[#111625]/55 to-transparent"
            : "bg-gradient-to-tr from-white/95 via-white/65 to-transparent"
        )}
      />

      {/* Top Row: Live Studio Pin + Coordinates */}
      <div className="relative z-10 flex items-center justify-between w-full">
        <div
          className={cn(
            "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono tracking-wider uppercase border",
            isDark
              ? "bg-white/[0.05] border-white/10 text-blue-300"
              : "bg-blue-50/90 border-blue-200/70 text-blue-700"
          )}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span>{subtitle || "Studio"}</span>
        </div>

        {/* Animated Pin Marker */}
        <div
          className={cn(
            "w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 border",
            isDark
              ? "bg-white/[0.06] border-white/10 text-zinc-300 group-hover:bg-blue-500 group-hover:border-blue-400 group-hover:text-white"
              : "bg-slate-100 border-slate-200 text-slate-700 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white"
          )}
        >
          {isHovered ? <ArrowUpRight size={16} /> : <MapPin size={16} />}
        </div>
      </div>

      {/* Bottom Row: City Name & Coordinates */}
      <div className="relative z-10 mt-6 flex items-end justify-between gap-4 w-full">
        <div>
          <h4
            className={cn(
              "font-sans font-bold tracking-tight m-0 transition-colors",
              featured ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl",
              isDark
                ? "text-white group-hover:text-blue-400"
                : "text-slate-900 group-hover:text-blue-600"
            )}
          >
            {location}
          </h4>
          <div
            className={cn(
              "mt-1.5 flex items-center gap-1.5 font-mono text-[11px] tracking-wider",
              isDark ? "text-zinc-400" : "text-slate-500"
            )}
          >
            <Navigation size={11} className={isDark ? "text-blue-400" : "text-blue-600"} />
            <span>{coordinates}</span>
          </div>
        </div>

        <span
          className={cn(
            "text-[11px] font-semibold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300 shrink-0",
            isDark ? "text-blue-400" : "text-blue-600"
          )}
        >
          Connect &rarr;
        </span>
      </div>
    </motion.button>
  );
}
