import type { Metadata } from "next";
import { locale as rootLocale } from "next/root-params";
import { notFound } from "next/navigation";
import { withLocale } from "@/components/ah/blocks";
import { LessonCover } from "@/components/ah/cover";
import { ShareBtn } from "@/components/ah/global";
import { LessonActions } from "@/components/ah/lesson-actions";
import { RelatedCards } from "@/components/ah/related";
import { CoverPlay, LessonMedia } from "@/components/ah/video";
import { Link } from "@/i18n/navigation";
import { BADGE_CLASS, hijriText, strings } from "@/lib/ah";
import { getLookup, getSite } from "@/lib/data";
import { newest, seriesIds, sheikhAll, sheikhTabs } from "@/lib/library";

export async function generateStaticParams() {
  return Object.keys((await getSite()).lessons).map((id) => ({ id }));
}

async function find(params: Promise<{ id: string }>) {
  const { id } = await params;
  const lk = await getLookup();
  if (!/^\d+$/.test(id) || !lk.site.lessons[id]) notFound();
  return { lk, item: lk.item(Number(id)) };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/l/[id]">): Promise<Metadata> {
  const { item } = await find(params);
  const S = strings(await rootLocale());
  const by = item.sh ? `${S.sheikh} ${item.sh.name}` : "";
  return { title: item.t, description: [by, item.se?.title].filter(Boolean).join(" — ") || undefined, openGraph: { title: item.t, description: by || undefined, type: "music.song" } };
}

/** One page per recording (/l/640) — lessonPage() in web/app.js. */
export default async function LessonPage({ params }: PageProps<"/[locale]/l/[id]">) {
  const { lk, item: it } = await find(params);
  const locale = await rootLocale();
  const S = strings(locale);
  const sh = it.sh,
    se = it.se;
  const shd = sh ? lk.byKey.get(sh.key) : undefined;
  // Same-kind recordings of this sheikh (newest first, playable, not this one) and the profile tab that lists them.
  const pool = shd ? lk.items(newest(sheikhAll(shd)).filter((i) => i !== it.id && lk.site.lessons[String(i)]?.k === it.k && lk.site.lessons[String(i)]?.p).slice(0, 18)) : [];
  const want = it.k === "lesson" ? ["recent", "lesson"] : [it.k];
  const tab = shd ? sheikhTabs(shd, (i) => lk.site.lessons[String(i)]?.t ?? "").find((x) => want.includes(x.id)) : undefined;
  const allHref = sh ? `/s/${sh.slug}${tab ? `/${tab.id}` : ""}` : "";
  // Previous / next episode inside a series (series ids run oldest → newest).
  const sIds = se ? seriesIds(lk.seriesOf.get(it.id)!.se) : [];
  const pos = sIds.indexOf(it.id);
  const prev = pos > 0 ? lk.item(sIds[pos - 1]) : null;
  const next = pos >= 0 && pos < sIds.length - 1 ? lk.item(sIds[pos + 1]) : null;
  return (
    <>
      <div className="crumbs">
        <Link href="/">{S.home}</Link>
        {sh ? (
          <>
            {" ‹ "}
            <Link href={`/s/${sh.slug}`}>{sh.name}</Link>
          </>
        ) : null}
        {sh && se ? (
          <>
            {" ‹ "}
            <Link href={`/s/${sh.slug}/${se.key}`}>{se.title}</Link>
          </>
        ) : null}
      </div>
      <article className="lesson-page">
        <div className="lp-cover">{it.yt ? (
            <LessonMedia it={it} cover={<LessonCover it={it} S={S} />} L={{ video: S.mediaVideo, audio: S.mediaAudio, watch: S.watchVideo, listen: S.listen }} />
          ) : (
            <CoverPlay it={it} cover={<LessonCover it={it} S={S} />} label={S.listen} />
          )}</div>
        <div className="lp-info">
          {S.badge[it.k] ? <span className={`badge-k ${BADGE_CLASS[it.k]}`}>{S.badge[it.k]}</span> : null}
          <h1>
            {it.n ? (
              <>
                <span className="n">{it.n}</span>{" "}
              </>
            ) : null}
            {it.t}
          </h1>
          <p className="lp-meta">
            {sh ? (
              <Link href={`/s/${sh.slug}`}>
                {S.sheikh} {sh.name}
              </Link>
            ) : null}
            {sh && se ? (
              <>
                {" · "}
                <Link href={`/s/${sh.slug}/${se.key}`}>{se.title}</Link>
              </>
            ) : null}
          </p>
          <p className="lp-meta2">{[hijriText(it.h, S), it.d].filter(Boolean).join(" · ")}</p>
          <LessonActions it={it} share={<ShareBtn path={withLocale(locale, `/l/${it.id}`)} title={it.t} cls="lp-btn" label={S.share} />} />
        </div>
      </article>
      {prev || next ? (
        <nav className="lp-eps">
          {prev ? (
            <Link className="lp-ep prev" href={`/l/${prev.id}`}>
              <small>{S.prevEp}</small>
              <span>{prev.t}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="lp-ep next" href={`/l/${next.id}`}>
              <small>{S.nextEp}</small>
              <span>{next.t}</span>
            </Link>
          ) : null}
        </nav>
      ) : null}
      {sh && pool.length ? (
        <section className="lp-more">
          <div className="sec-h">
            <h2>
              {S.moreOf[it.k] ?? S.moreOf.other} {S.forSheikh(sh.name)}
            </h2>
          </div>
          <RelatedCards pool={pool} />
          <Link className="lp-all" href={allHref}>
            {S.allOf[it.k] ?? S.allOf.other} {S.goArrow}
          </Link>
        </section>
      ) : sh ? (
        <section className="lp-more">
          <Link className="lp-all" href={allHref}>
            {S.allOf[it.k] ?? S.allOf.other} {S.goArrow}
          </Link>
        </section>
      ) : null}
    </>
  );
}
