"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePlayer } from "@/components/player/player-provider";
import { ICON_PAUSE, ICON_PLAY } from "@/lib/ah";
import type { Item } from "@/lib/library";

const ICON_VIDEO = "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm6 3.5v7l6-3.5z";
const ICON_AUDIO = "M12 3a9 9 0 0 0-9 9v6a3 3 0 0 0 3 3h1a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1H5v-1a7 7 0 0 1 14 0v1h-2a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h1a3 3 0 0 0 3-3v-6a9 9 0 0 0-9-9z";

/** Fired by «استمع» on a recording page so the media box switches to its «صوت» tab. */
export const LISTEN_EVENT = "ah:listen";

/** A YouTube box: thumbnail + play mark, the embedded player after a click. Stops when the site's audio starts. */
export function YtBox({ id, title, label }: { id: string; title: string; label: string }) {
  const p = usePlayer();
  const [on, setOn] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to the audio player, which lives outside this component
    if (p.playing) setOn(false);
  }, [p.playing]);
  const start = () => {
    if (p.playing) p.toggle();
    setOn(true);
  };
  const hq = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return (
    <div className="yt-box">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button className="yt-face" onClick={start} aria-label={`${label}: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
            alt=""
            loading="lazy"
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth <= 120) e.currentTarget.src = hq;
            }}
            onError={(e) => {
              if (!e.currentTarget.src.includes("hqdefault")) e.currentTarget.src = hq;
            }}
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
  );
}

/** The recording's cover as a play button: a click plays it (or pauses it if it is the one playing). */
export function CoverPlay({ it, cover, label }: { it: Item; cover: ReactNode; label: string }) {
  const p = usePlayer();
  if (!it.p) return <>{cover}</>;
  const cur = p.current?.id === it.id;
  const on = cur && p.playing;
  return (
    <button className={`cover-play${on ? " on" : ""}`} onClick={() => (cur ? p.toggle() : p.play(it, [it]))} aria-label={`${label}: ${it.t}`}>
      {cover}
      <span className="cp-btn" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d={on ? ICON_PAUSE : ICON_PLAY} />
        </svg>
      </span>
    </button>
  );
}

/**
 * Cover of a recording that also has a YouTube video: the visitor picks «فيديو» (embedded player)
 * or «صوت» (the cover as a play button + the site's audio player). Only one of them plays at a time.
 */
export function LessonMedia({ it, cover, L }: { it: Item; cover: ReactNode; L: { video: string; audio: string; watch: string; listen: string } }) {
  const [mode, setMode] = useState<"video" | "audio">("video");
  useEffect(() => {
    const toAudio = () => setMode("audio");
    addEventListener(LISTEN_EVENT, toAudio);
    return () => removeEventListener(LISTEN_EVENT, toAudio);
  }, []);
  return (
    <div className="lp-media">
      <div className="media-tabs" role="tablist">
        {(["video", "audio"] as const).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? "on" : ""} onClick={() => setMode(m)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={m === "video" ? ICON_VIDEO : ICON_AUDIO} />
            </svg>
            {m === "video" ? L.video : L.audio}
          </button>
        ))}
      </div>
      {mode === "audio" ? <CoverPlay it={it} cover={cover} label={L.listen} /> : <YtBox id={it.yt!} title={it.t} label={L.watch} />}
    </div>
  );
}
