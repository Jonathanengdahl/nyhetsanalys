import type { CSSProperties } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import styles from "./StoryScroll.module.css";

/*
 * "Så funkar det" as a short film driven by scrolling. The stage stays on
 * screen while the reader scrolls through four scenes: articles arrive,
 * gather into topics, one topic is compared article by article, and the
 * page gets its uncertainty labels. Only CSS (scroll-driven animations).
 * Without support, or with reduced motion, the captions are a plain list
 * and the picture shows its last scene, so all text is always readable.
 */

const SCENES = [
  { title: "Vi läser medierna", text: "Var 15:e minut hämtar vi rubriker och ingresser från elva nyhetsflöden i tio svenska medier." },
  { title: "Vi hittar ämnena", text: "Artiklar om samma händelse dras ihop. Ett ämne kommer med när minst fem källor från tre mediehus skriver om det inom två dygn." },
  { title: "Vi jämför", text: "Artikel för artikel: vad den lyfter fram, vilka som får komma till tals och vad som saknas." },
  { title: "Du får helheten", text: "Varje uppgift har en källa och en märkning för hur säker den är. Hellre det vet vi inte än en gissning." },
] as const;

const OUTLETS = ["SVT", "DN", "SvD", "Aftonbladet", "Expressen", "GP", "Sydsvenskan", "TT", "Ekot", "TV4", "Di", "HD", "Altinget", "ETC", "Omni"];

/** Three topics. The first is the one the film zooms in on. */
const CLUSTERS = [
  { x: 24, y: 30, accent: "sky", count: 8 },
  { x: 74, y: 26, accent: "coral", count: 7 },
  { x: 58, y: 74, accent: "mint", count: 6 },
] as const;

/** A small fixed random sequence, so the picture is the same on every build. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

interface Chip {
  outlet: string;
  style: CSSProperties;
}

function chips(): Chip[] {
  const next = random(7);
  const list: Chip[] = [];
  let outlet = 0;
  CLUSTERS.forEach((cluster, clusterIndex) => {
    for (let index = 0; index < cluster.count; index++) {
      const chosen = clusterIndex === 0;
      const x0 = 2 + next() * 70;
      const y0 = 2 + next() * 86;
      const x1 = cluster.x - 12 + next() * 16;
      const y1 = cluster.y - 12 + next() * 18;
      list.push({
        outlet: OUTLETS[outlet++ % OUTLETS.length],
        style: {
          "--x0": `${x0.toFixed(1)}%`,
          "--y0": `${y0.toFixed(1)}%`,
          "--x1": `${x1.toFixed(1)}%`,
          "--y1": `${y1.toFixed(1)}%`,
          // The chosen topic lines up as a list of articles. The others fade where they are.
          "--x2": chosen ? "0%" : `${x1.toFixed(1)}%`,
          "--y2": chosen ? `${(2 + index * 11.5).toFixed(1)}%` : `${y1.toFixed(1)}%`,
          "--w2": chosen ? "54%" : "20%",
          "--o2": chosen ? 1 : 0,
          "--chip-accent": `var(--color-${cluster.accent})`,
          "--chip-tint": `var(--tint-${cluster.accent})`,
          "--bar": `${(40 + next() * 55).toFixed(0)}%`,
          "--delay": next().toFixed(2),
        } as CSSProperties,
      });
    }
  });
  return list;
}

const FRAMES = [
  { name: "Ekonomin", share: 46, accent: "sky" },
  { name: "Politiken", share: 31, accent: "coral" },
  { name: "Hushållen", share: 23, accent: "mint" },
] as const;

const LABELS = ["Bekräftat", "Siffror skiljer sig", "Omstritt"] as const;

export function StoryScroll() {
  return (
    <section className={styles.story} aria-labelledby="sa-funkar-det">
      <div className={styles.stage}>
        <div className={`container-wide ${styles.inner}`}>
          <div className={styles.text}>
            <SectionHeading id="sa-funkar-det">Så funkar det</SectionHeading>
            <ol className={styles.captions}>
              {SCENES.map((scene, index) => (
                <li key={scene.title} className={styles.caption} data-scene={index}>
                  <span className={`mono ${styles.number}`} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.captionText}>
                    <strong className={styles.captionTitle}>{scene.title}</strong>
                    <span>{scene.text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <ol className={styles.dots} aria-hidden="true">
              {SCENES.map((scene, index) => (
                <li key={scene.title} className={styles.dot} data-scene={index} />
              ))}
            </ol>
          </div>

          <div className={styles.visual} aria-hidden="true">
            <div className={styles.field}>
              {chips().map((chip) => (
                <span key={chip.outlet + chip.style["--x0" as keyof CSSProperties]} className={styles.chip} style={chip.style}>
                  <span className={styles.chipDot} />
                  <span className={styles.chipOutlet}>{chip.outlet}</span>
                  <span className={styles.chipLine} />
                </span>
              ))}

              <div className={styles.frames}>
                <span className={`mono ${styles.panelTitle}`}>Vad artiklarna lyfter fram</span>
                {FRAMES.map((frame) => (
                  <span key={frame.name} className={styles.frame} style={{ "--accent": `var(--color-${frame.accent})`, "--share": `${frame.share}%` } as CSSProperties}>
                    <span className={styles.frameName}>{frame.name}</span>
                    <span className={styles.frameTrack}>
                      <span className={styles.frameFill} />
                    </span>
                    <span className={`mono ${styles.frameShare}`}>{frame.share} %</span>
                  </span>
                ))}
              </div>

              <div className={styles.labels}>
                {LABELS.map((label, index) => (
                  <span key={label} className={styles.label} data-index={index}>
                    {label}
                  </span>
                ))}
              </div>

              <div className={styles.missing}>
                <span className={`mono ${styles.panelTitle}`}>Det här saknas</span>
                <span className={styles.missingLine} />
                <span className={styles.missingLine} data-short />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
