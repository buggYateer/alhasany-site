"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePlayer } from "@/components/player/player-provider";

const ICON_VIDEO = "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm6 3.5v7l6-3.5z";
const ICON_AUDIO = "M12 3a9 9 0 0 0-9 9v6a3 3 0 0 0 3 3h1a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1H5v-1a7 7 0 0 1 14 0v1h-2a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h1a3 3 0 0 0 3-3v-6a9 9 0 0 0-9-9z";

/**
 * Cover of a recording that also has a YouTube video: the visitor picks «فيديو» (embedded player)
 * or «صوت» (the usual cover + the site's audio player). Only one of them plays at a time.
 */
export function LessonMedia({ id, title, cover, L }: { id: string; title: string; cover: ReactNode; L: { video: string; audio: string; watch: string } }) {
  const p = usePlayer();
  const [mode, setMode] = useState<"video" | "audio">("video");
  const [on, setOn] = useState(false);
  // The site's audio started → stop the video.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to the audio player, which lives outside this component
    if (p.playing) setOn(false);
  }, [p.playing]);
  const startVideo = () => {
    if (p.playing) p.toggle();
    setOn(true);
  };
  return (
    <div className="lp-media">
      <div className="media-tabs" role="tablist">
        {(["video", "audio"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? "on" : ""} onClick={() => (setMode(m), m === "audio" && setOn(false))}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={m === "video" ? ICON_VIDEO : ICON_AUDIO} />
            </svg>
            {m === "video" ? L.video : L.audio}
          </button>
        ))}
      </div>
      {mode === "audio" ? (
        cover
      ) : (
        <div className="yt-box">
          {on ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <button className="yt-face" onClick={startVideo} aria-label={`${L.watch}: ${title}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
                alt=""
                loading="lazy"
                onLoad={(e) => { const i = e.currentTarget; if (i.naturalWidth <= 120) i.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; }}
                onError={(e) => { const i = e.currentTarget; if (!i.src.includes("hqdefault")) i.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; }}
              />
              <span className="yt-play" aria-hidden="true">
                <svg viewBox="0 0 68 48">
                  <path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 1.4 16.3a8.5 8.5 0 0 0 6 6C12.8 47.7 34 47.7 34 47.7s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z" fill="#f00" />
                  <path d="M45 24 27 14v20z" fill="#fff" />
                </svg>
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
