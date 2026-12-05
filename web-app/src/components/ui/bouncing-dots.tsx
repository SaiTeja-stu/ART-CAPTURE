"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface BouncingDotsProps {
  dots?: number;
  message?: string;
  className?: string;
  dotClassName?: string;
}

export function BouncingDots({
  dots = 3,
  message,
  className,
  dotClassName,
}: BouncingDotsProps) {
  return (
    <div className={cn("inline-flex flex-col items-center justify-center gap-2", className)}>
      <div className="flex items-center justify-center gap-1.5">
        {Array.from({ length: dots }).map((_, i) => (
          <motion.span
            key={i}
            className={cn(
              "w-2.5 h-2.5 rounded-full bg-current",
              dotClassName
            )}
            animate={{
              y: [0, -7, 0],
              opacity: [0.45, 1, 0.45],
            }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.14,
            }}
          />
        ))}
      </div>
      {message && (
        <span className="text-xs font-medium tracking-wide opacity-80">
          {message}
        </span>
      )}
    </div>
  );
}

export default BouncingDots;
