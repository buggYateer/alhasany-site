export { cn } from "cn"

/** YouTube video id from a link (watch?v=, youtu.be/, /shorts/, /live/, /embed/) or a bare 11-char id; "" if none. */
export function youtubeId(s: string) {
  const v = s.trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(v);
  return m ? m[1] : "";
}
