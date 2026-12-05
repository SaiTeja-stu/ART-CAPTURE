"use client";

import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export interface Footer16Props {
  isDark?: boolean;
  whatsappUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  onNavigate?: (href: string) => void;
}

export default function Footer16({
  isDark = false,
  whatsappUrl,
  instagramUrl,
  youtubeUrl,
  onNavigate,
}: Footer16Props) {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate && href.startsWith("#")) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  const navCols = [
    {
      heading: "Studio",
      links: [
        { label: "Home", href: "#slide-1" },
        { label: "Locations", href: "#slide-2" },
        { label: "Services", href: "#slide-3" },
        { label: "Our Works", href: "#slide-4" },
      ],
    },
    {
      heading: "About",
      links: [
        { label: "The Founder", href: "#slide-5" },
        { label: "Connect", href: "#slide-6" },
        { label: "Book a Session", href: whatsappUrl, external: true },
      ],
    },
    {
      heading: "Socials & Contact",
      links: [
        { label: "Instagram (@art_capture_)", href: instagramUrl, external: true },
        { label: "YouTube (@artcapture1948)", href: youtubeUrl, external: true },
        { label: "WhatsApp", href: whatsappUrl, external: true },
        { label: "+91 97037 60419", href: "tel:+919703760419", external: false },
      ],
    },
  ];

  return (
    <footer
      className={cn(
        "relative w-full border-t overflow-hidden pt-16 pb-10 transition-colors duration-500",
        isDark
          ? "bg-[#04071d]/85 border-white/10 text-white"
          : "bg-white/75 border-slate-200/80 text-slate-900",
        "backdrop-blur-2xl"
      )}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Top Multi-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14">
          {/* Brand Summary */}
          <div className="md:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="/camera-icon.png"
                  alt="Art Capture"
                  className="h-8 w-auto object-contain"
                />
                <span className="font-sans font-bold text-lg tracking-tight">
                  Art Capture
                </span>
              </div>
              <p
                className={cn(
                  "text-sm max-w-sm leading-relaxed",
                  isDark ? "text-zinc-400" : "text-slate-600"
                )}
              >
                Fine-art photography &amp; 8K cinema studio crafting timeless visual stories across Visakhapatnam, Hyderabad, Tirupati, and worldwide destinations.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-semibold tracking-wide hover:scale-105 transition-transform no-underline"
              >
                <span>Reserve Your Date</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          {/* Link Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {navCols.map((col) => (
              <div key={col.heading} className="space-y-4">
                <h4
                  className={cn(
                    "font-sans text-xs font-semibold uppercase tracking-[0.2em]",
                    isDark ? "text-zinc-500" : "text-slate-400"
                  )}
                >
                  {col.heading}
                </h4>
                <ul className="space-y-3 list-none p-0 m-0">
                  {col.links.map((lnk) => (
                    <li key={lnk.label}>
                      <a
                        href={lnk.href}
                        target={lnk.external ? "_blank" : undefined}
                        rel={lnk.external ? "noreferrer" : undefined}
                        onClick={(e) => handleNav(e, lnk.href)}
                        className={cn(
                          "inline-flex items-center gap-1 text-sm font-medium transition-colors no-underline",
                          isDark
                            ? "text-zinc-300 hover:text-white"
                            : "text-slate-600 hover:text-slate-950"
                        )}
                      >
                        <span>{lnk.label}</span>
                        {lnk.external && (
                          <ArrowUpRight size={13} className="opacity-60" />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Giant Editorial Wordmark (Footer-16 Signature) */}
        <div
          className={cn(
            "py-6 border-y select-none overflow-hidden text-center",
            isDark ? "border-white/[0.08]" : "border-slate-200/80"
          )}
        >
          <span
            className={cn(
              "block font-sans font-black uppercase tracking-tighter leading-[0.88] text-[13vw] md:text-[110px] lg:text-[138px]",
              isDark
                ? "text-white/[0.07]"
                : "text-slate-900/[0.07]"
            )}
          >
            ART CAPTURE
          </span>
        </div>

        {/* Bottom Copyright Row */}
        <div
          className={cn(
            "pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs",
            isDark ? "text-zinc-500" : "text-slate-500"
          )}
        >
          <span>
            © {new Date().getFullYear()} Art Capture Studio. All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            <span>Visakhapatnam · Hyderabad · Tirupati</span>
            <Link
              to="/announcements"
              className={cn(
                "underline underline-offset-4 transition-colors",
                isDark ? "text-zinc-400 hover:text-white" : "text-slate-500 hover:text-slate-900"
              )}
            >
              Manage Offers
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
