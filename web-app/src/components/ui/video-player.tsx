"use client";

import { useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize } from "lucide-react";
import { cn } from "@/lib/utils";

export interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  className?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
}

function cleanVideoSrc(rawSrc: string): string {
  if (!rawSrc || !rawSrc.includes("res.cloudinary.com")) return rawSrc;
  // Strip low-bitrate transcode params & invalid g_auto so browser streams full-clarity original MP4
  return rawSrc
    .replace(",g_auto", "")
    .replace("g_auto,", "")
    .replace("/f_mp4,vc_h264,q_auto/", "/")
    .replace(",f_mp4,vc_h264,q_auto", "")
    .replace("f_mp4,vc_h264,q_auto,", "");
}

export function VideoPlayer({
  src,
  poster,
  title,
  className,
  autoPlay = false,
  muted: initialMuted = true,
  loop = true,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(initialMuted);
  const [showControls, setShowControls] = useState(true);

  const normalizedSrc = cleanVideoSrc(src);

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const handleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  // Update seek bar directly via DOM ref — zero React re-renders during playback
  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    const bar = progressFillRef.current;
    if (!vid || !vid.duration || !bar) return;
    bar.style.width = `${(vid.currentTime / vid.duration) * 100}%`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const vid = videoRef.current;
    const bar = progressFillRef.current;
    if (!vid || !vid.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    vid.currentTime = pct * vid.duration;
    if (bar) bar.style.width = `${pct * 100}%`;
  };

  return (
    <div
      ref={containerRef}
      onClick={togglePlay}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      className={cn(
        "relative w-full h-full overflow-hidden rounded-2xl bg-[#0B0E14] group cursor-pointer select-none",
        className
      )}
    >
      <video
        ref={videoRef}
        src={normalizedSrc}
        poster={poster}
        autoPlay={autoPlay}
        preload="auto"
        muted={isMuted}
        loop={loop}
        playsInline
        onTimeUpdate={handleTimeUpdate}
        onPlaying={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="w-full h-full object-cover"
      />

      {/* Center Play Overlay when paused */}
      {!isPlaying && (
        <div className="absolute inset-0 bg-black/25 flex items-center justify-center z-10 transition-colors group-hover:bg-black/35">
          <div className="w-14 h-14 rounded-full bg-white/90 text-slate-950 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
            <Play size={22} className="ml-0.5 fill-current" />
          </div>
        </div>
      )}

      {/* Bottom Cinema Controls */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 p-3 sm:p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-20 transition-opacity duration-300",
          showControls || !isPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}
      >
        {title && (
          <p className="text-white text-xs font-medium mb-2 truncate">{title}</p>
        )}

        {/* Seek Bar */}
        <div
          onClick={handleSeek}
          className="w-full h-1.5 bg-white/25 rounded-full overflow-hidden mb-2.5 cursor-pointer"
        >
          <div
            ref={progressFillRef}
            className="h-full bg-gradient-to-r from-blue-400 to-purple-500 rounded-full"
            style={{ width: "0%" }}
          />
        </div>

        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors bg-transparent border-0 text-white"
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors bg-transparent border-0 text-white"
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
          </div>

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Fullscreen"
            className="p-1.5 rounded-full hover:bg-white/15 transition-colors bg-transparent border-0 text-white"
          >
            <Maximize size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default VideoPlayer;
