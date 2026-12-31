import React, { useEffect, useRef, useState } from 'react';
import {
  Film,
  MessageCircle,
  Pause,
  Play,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  STUDIO_CONFIG,
  STUDIO_VIDEOS,
  VideoInviteItem,
} from '../data/studioConfig';
import { buildWhatsAppUrl } from '../utils/portfolio';
import { KineticHeading } from './KineticHeading';

const DEFAULT_SLOTS: {
  slot: 1 | 2 | 3;
  id: string;
  title: string;
  ceremonyType: string;
}[] = [
  { slot: 1, id: 'slot-1', title: 'Save-the-Date Reel', ceremonyType: 'Vertical Motion Invite · 9:16' },
  { slot: 2, id: 'slot-2', title: 'Wedding Story Invite', ceremonyType: 'WhatsApp & Instagram Reel · 9:16' },
  { slot: 3, id: 'slot-3', title: 'Festive Celebration Teaser', ceremonyType: 'Animated Motion Card · 9:16' },
];

export const VideoSection: React.FC = () => {
  const [localVideos, setLocalVideos] = useState<VideoInviteItem[]>([]);
  const [playingMap, setPlayingMap] = useState<Record<string, boolean>>({});
  const [mutedMap, setMutedMap] = useState<Record<string, boolean>>({});
  const mutedMapRef = useRef<Record<string, boolean>>({});
  const userPausedRef = useRef<Set<string>>(new Set());
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createdUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Resolve each of the 3 slots: explicit slot match from STUDIO_VIDEOS, then fill open slots with unslotted/local videos
  const slottedMap = new Map<number, VideoInviteItem>();
  const unslottedQueue: VideoInviteItem[] = [];

  STUDIO_VIDEOS.forEach((vid) => {
    if (vid.slot && vid.slot >= 1 && vid.slot <= 3 && !slottedMap.has(vid.slot)) {
      slottedMap.set(vid.slot, vid);
    } else {
      unslottedQueue.push(vid);
    }
  });
  localVideos.forEach((vid) => unslottedQueue.push(vid));

  const resolvedSlots = DEFAULT_SLOTS.map((base) => {
    const assigned = slottedMap.get(base.slot) ?? unslottedQueue.shift() ?? null;
    return { base, video: assigned };
  });

  const activeVideoIdsKey = resolvedSlots
    .map((entry) => entry.video?.id ?? '')
    .filter(Boolean)
    .join('|');

  useEffect(() => {
    mutedMapRef.current = mutedMap;
  }, [mutedMap]);

  useEffect(() => {
    const startAllVideos = () => {
      Object.entries(videoRefs.current).forEach(([id, el]) => {
        if (!el || userPausedRef.current.has(id)) return;
        if (mutedMapRef.current[id] === undefined) {
          el.muted = true;
        }
        if (el.paused) {
          el.play().catch(() => {
            // Respect browser autoplay policies gracefully
          });
        }
      });
    };

    startAllVideos();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        startAllVideos();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [activeVideoIdsKey]);

  const hasLocalVideos = localVideos.length > 0;
  const hasEmptySlot = resolvedSlots.some((entry) => entry.video === null);

  const togglePlay = (id: string) => {
    const target = videoRefs.current[id];
    if (!target) return;

    if (target.paused) {
      userPausedRef.current.delete(id);
      target.play().catch(() => {
        // Respect autoplay restrictions gracefully
      });
      setPlayingMap((prev) => ({ ...prev, [id]: true }));
    } else {
      userPausedRef.current.add(id);
      target.pause();
      setPlayingMap((prev) => ({ ...prev, [id]: false }));
    }
  };

  const toggleMute = (id: string) => {
    const target = videoRefs.current[id];
    const nextMuted = !(mutedMap[id] ?? true);

    setMutedMap((prev) => {
      const next: Record<string, boolean> = { ...prev, [id]: nextMuted };
      if (!nextMuted) {
        Object.keys(videoRefs.current).forEach((otherId) => {
          if (otherId !== id) {
            next[otherId] = true;
          }
        });
      }
      return next;
    });

    if (!nextMuted) {
      Object.entries(videoRefs.current).forEach(([otherId, el]) => {
        if (otherId !== id && el) {
          el.muted = true;
        }
      });
    }

    if (target) {
      target.muted = nextMuted;
      if (target.paused && !userPausedRef.current.has(id)) {
        target.play().catch(() => {});
      }
    }
  };

  const handleVideoFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const additions: VideoInviteItem[] = [];
    Array.from(files).forEach((file, idx) => {
      if (!file.type.startsWith('video/')) return;
      const url = URL.createObjectURL(file);
      createdUrlsRef.current.push(url);
      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      additions.push({
        id: `local-video-${Date.now()}-${idx}`,
        title: baseName || `Video Invite ${localVideos.length + additions.length + 1}`,
        ceremonyType: '9:16 Vertical Preview',
        src: url,
      });
    });

    if (additions.length > 0) {
      setLocalVideos((prev) => [...prev, ...additions]);
    }
  };

  const clearLocalVideos = () => {
    createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    createdUrlsRef.current = [];
    userPausedRef.current.clear();
    setLocalVideos([]);
    setPlayingMap({});
  };

  return (
    <section
      id="video"
      className="relative w-full overflow-hidden bg-[#050505] py-24 sm:py-32 text-white"
    >
      {/* Glowing Amber Horizon Spotlight Halo behind section title */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-16 h-[320px] w-[720px] sm:h-[380px] sm:w-[980px] -translate-x-1/2 rounded-full opacity-80"
        style={{
          background:
            'radial-gradient(ellipse 60% 52% at 50% 62%, rgba(255, 160, 72, 0.36) 0%, rgba(255, 94, 0, 0.24) 36%, rgba(255, 94, 0, 0.05) 66%, transparent 82%)',
          filter: 'blur(38px)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#FF9D4D]">
            Cinematic Motion Reels
          </p>
          <KineticHeading
            text="Animated Video Invitations."
            className="mt-3 font-display text-[clamp(2rem,4.4vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white"
          />
          <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.65] text-zinc-400">
            Vertical Save-the-Date reels and celebratory motion invites engineered for smooth,
            full-clarity inline playback across WhatsApp and Instagram.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            multiple
            onChange={(e) => {
              handleVideoFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
            aria-label="Load vertical video invitation files to preview"
          />

          {(hasEmptySlot || hasLocalVideos) && (
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              {hasEmptySlot && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-glass-dark inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-[13.5px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
                >
                  <Film className="h-4 w-4 text-[#FF8C00]" aria-hidden="true" />
                  Load Your Video Reels
                </button>
              )}
              {hasLocalVideos && (
                <button
                  type="button"
                  onClick={clearLocalVideos}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[13px] font-medium text-zinc-400 transition-colors hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear Local Preview
                </button>
              )}
            </div>
          )}
        </div>

        {/* 3 Smartphone Slots — Desktop Row / Mobile Horizontal Swipe */}
        <div className="no-scrollbar mt-16 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:pb-0">
          {resolvedSlots.map(({ base, video }, index) => {
            if (video) {
              const isPlaying = playingMap[video.id] ?? true;
              const isMuted = mutedMap[video.id] ?? true;
              const inquireUrl = buildWhatsAppUrl(
                STUDIO_CONFIG.whatsappNumber,
                `Hi! I loved the "${video.title}" animated video invitation style and would like to request something similar for my celebration.`
              );

              return (
                <article
                  key={base.id}
                  data-testid={`video-slot-${base.slot}`}
                  className="flex w-[80vw] max-w-[320px] shrink-0 snap-center flex-col items-center md:w-full md:max-w-none"
                >
                  <div className="group relative w-full max-w-[300px] rounded-[38px] border border-[#FF8C00]/35 bg-[#0D0D10] p-2.5 shadow-[0_30px_70px_-22px_rgba(255,94,0,0.28),0_18px_40px_-20px_rgba(0,0,0,0.85)] transition-all duration-300 hover:border-[#FF8C00]/60">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 left-1/2 z-20 h-1.5 w-14 -translate-x-1/2 rounded-full bg-black/75 ring-1 ring-white/10"
                    />

                    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[29px] bg-[#0B0908]">
                      <video
                        ref={(el) => {
                          videoRefs.current[video.id] = el;
                        }}
                        src={video.src}
                        poster={video.poster}
                        autoPlay
                        playsInline
                        muted={isMuted}
                        loop
                        preload="auto"
                        onPlay={() =>
                          setPlayingMap((prev) =>
                            prev[video.id] ? prev : { ...prev, [video.id]: true }
                          )
                        }
                        onPause={() =>
                          setPlayingMap((prev) =>
                            prev[video.id] === false ? prev : { ...prev, [video.id]: false }
                          )
                        }
                        className="h-full w-full object-contain"
                      />

                      {/* Frosted Play / Pause Center Control */}
                      <button
                        type="button"
                        onClick={() => togglePlay(video.id)}
                        aria-label={isPlaying ? `Pause ${video.title}` : `Play ${video.title}`}
                        className={`absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF8C00] ${
                          isPlaying
                            ? 'bg-black/0 opacity-0 group-hover:opacity-100 hover:bg-black/20'
                            : 'bg-black/20 opacity-100'
                        }`}
                      >
                        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md transition-transform duration-200 group-hover:scale-105">
                          {isPlaying ? (
                            <Pause className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      {/* Mute / Unmute Toggle */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMute(video.id);
                        }}
                        aria-label={isMuted ? `Unmute ${video.title}` : `Mute ${video.title}`}
                        className="absolute right-3.5 bottom-3.5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
                      >
                        {isMuted ? (
                          <VolumeX className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 text-center">
                    <h3 className="font-display text-[18px] font-semibold tracking-tight text-white">
                      {video.title}
                    </h3>
                    <p className="mt-1 text-[13px] text-zinc-400">
                      {video.ceremonyType}
                      {video.durationLabel ? ` · ${video.durationLabel}` : ''}
                    </p>
                    <a
                      href={inquireUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-glass-dark mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-5 text-[13px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#FF8C00]" aria-hidden="true" />
                      Request This Style
                    </a>
                  </div>
                </article>
              );
            }

            const inquireUrl = buildWhatsAppUrl(
              STUDIO_CONFIG.whatsappNumber,
              `Hi! I would love to request a custom "${base.title}" animated video invitation.`
            );

            return (
              <article
                key={base.id}
                data-testid={`video-slot-${base.slot}`}
                className="flex w-[78vw] max-w-[300px] shrink-0 snap-center flex-col items-center md:w-full md:max-w-none"
              >
                <div
                  className={`relative w-full max-w-[300px] rounded-[38px] border bg-[#0B0B0E] p-2.5 transition-all duration-300 ${
                    index === 1
                      ? 'border-[#FF8C00]/35 shadow-[0_28px_72px_-20px_rgba(255,94,0,0.28)]'
                      : 'border-white/10 shadow-[0_24px_56px_-24px_rgba(0,0,0,0.8)]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 left-1/2 z-10 h-1.5 w-14 -translate-x-1/2 rounded-full bg-white/10"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="group relative flex aspect-[9/16] w-full flex-col items-center justify-center overflow-hidden rounded-[29px] px-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
                    style={{
                      background:
                        index === 1
                          ? 'radial-gradient(ellipse 90% 60% at 50% 85%, rgba(255, 94, 0, 0.22) 0%, rgba(16, 16, 20, 1) 70%)'
                          : 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(10,10,12,0.95) 100%)',
                    }}
                  >
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#FF9D4D] transition-transform duration-200 group-hover:scale-105">
                      <Film className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="mt-4 font-display text-[15px] font-medium text-white">
                      Slot 0{base.slot}
                    </span>
                    <span className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-400">
                      Plug your MP4/WebM URL in studioConfig.ts or tap to preview locally
                    </span>
                  </button>
                </div>

                <div className="mt-5 text-center">
                  <h3 className="font-display text-[18px] font-semibold tracking-tight text-white">
                    {base.title}
                  </h3>
                  <p className="mt-1 text-[13px] text-zinc-400">{base.ceremonyType}</p>
                  <a
                    href={inquireUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass-dark mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-5 text-[13px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#FF8C00]" aria-hidden="true" />
                    Request This Style
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
