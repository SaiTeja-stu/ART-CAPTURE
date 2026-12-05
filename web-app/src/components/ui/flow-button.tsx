'use client';
import { ArrowRight } from 'lucide-react';

export interface FlowButtonProps {
  text?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  variant?: 'dark' | 'gold' | 'light' | 'outline';
}

export function FlowButton({
  text = "Flow Button",
  href,
  target,
  rel,
  onClick,
  className = "",
  variant = "gold",
}: FlowButtonProps) {
  const isGold = variant === 'gold';
  const isLight = variant === 'light';

  // Compact size exactly matching reference image (Image 1)
  const baseClasses = `group relative inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-full px-6 sm:px-7 py-2 sm:py-2.5 text-[13px] sm:text-sm font-semibold cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] text-decoration-none select-none ${className}`;

  const themeClasses = isGold
    ? "border border-[#E5B869] bg-transparent text-white hover:text-black shadow-[0_2px_15px_rgba(229,184,105,0.2)]"
    : isLight
    ? "border border-white/40 bg-transparent text-white hover:text-black shadow-[0_2px_15px_rgba(255,255,255,0.1)]"
    : "border border-white/20 bg-white/[0.05] text-white hover:border-white/50";

  const circleBg = isGold ? "bg-[#E5B869]" : isLight ? "bg-white" : "bg-white/20";

  const content = (
    <>
      {/* Left arrow (arr-2) slides in on hover */}
      <ArrowRight 
        className="absolute w-3.5 h-3.5 left-[-25%] stroke-current fill-none z-[9] group-hover:left-3.5 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]" 
      />

      {/* Text shifts slightly on hover */}
      <span className="relative z-[1] -translate-x-2 group-hover:translate-x-2 transition-all duration-500 ease-out tracking-wide">
        {text}
      </span>

      {/* Expanding circle background */}
      <span className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 ${circleBg} rounded-full opacity-0 group-hover:w-[260px] group-hover:h-[260px] group-hover:opacity-100 transition-all duration-600 ease-[cubic-bezier(0.19,1,0.22,1)]`}></span>

      {/* Right arrow (arr-1) slides out on hover */}
      <ArrowRight 
        className="absolute w-3.5 h-3.5 right-3.5 stroke-current fill-none z-[9] group-hover:right-[-25%] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]" 
      />
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        className={`${baseClasses} ${themeClasses}`}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseClasses} ${themeClasses}`}
    >
      {content}
    </button>
  );
}

export default FlowButton;
