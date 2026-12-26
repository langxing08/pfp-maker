// The home page: the booth is the first screen; the pitch follows it.
//
// Built from the home draft: one compact ink Anton line, the white booth
// card on the lime field, then how-it-works, the style tiles, the
// free-and-no-AI case beside the real sample, the FAQ, and the ink closing
// that hands the visitor back to the tool. The sections render in the order
// content/home.json lists them.

import { Fragment } from "react";
import { Cards, Closing, Faq, HeroTool, Points, Section, inline } from "@/components/Layout";
import { siteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { UiStrings } from "@/lib/ui-strings";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import PfpTool from "./PfpTool";
import StyleSwatch, { type SwatchName } from "./StyleSwatch";

type StepData = { title?: string; body?: string };
type ItemData = { title?: string; body?: string };
type SectionData = { id?: string; title?: string; body?: string; steps?: StepData[]; items?: ItemData[] };
type CtaData = { label?: string; href?: string };

const swatchFor = (title: string): SwatchName => {
  const said = title.toLowerCase();
  if (said.includes("pixel")) return "pixel";
  if (said.includes("neon")) return "neon";
  if (said.includes("watercolor") || said.includes("watercolour")) return "watercolor";
  if (said.includes("pride")) return "pride";
  if (said.includes("gaming")) return "gaming";
  return "anime";
};

const formatDate = (iso: string): string =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

/** The sample: the drawn portrait beside what the real tool makes of it. */
function SampleSet({ strings: t }: { strings: UiStrings }) {
  return (
    <aside className="sample" data-shipsite-sample>
      <p className="sample-badge">{t.sampleBadge}</p>
      <div className="sample-grid">
        <figure className="sample-fig">
          <img src="/images/sample-portrait.png" alt={t.sampleOriginalAlt} width={512} height={512} loading="lazy" />
          <figcaption className="sample-cap">{t.sampleOriginal}</figcaption>
        </figure>
        <figure className="sample-fig">
          <img src="/images/sample-avatar-512.png" alt={t.sampleResultAlt} width={512} height={512} loading="lazy" />
          <figcaption className="sample-cap">{t.sampleResult}</figcaption>
        </figure>
      </div>
      <p className="sample-cap">{t.sampleBody}</p>
    </aside>
  );
}

export default function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = (content.sections ?? []) as unknown as SectionData[];
  const faqList = (Array.isArray(content.faq) ? content.faq : []) as Array<{ q?: string; question?: string; a?: string; answer?: string }>;
  const ctas = (Array.isArray(content.ctas) ? content.ctas : []) as CtaData[];
  const closingCta = ctas[0]?.label ?? t.primaryReady;
  const lastModified = (siteConfig.routes ?? []).find((r) => r.path === route.path)?.lastModified;

  return (
    <>
      <SiteHeader config={siteConfig} currentPath={route.path} />
      <main id="main">
        <HeroTool id="make" className="hero" title={content.h1} intro={content.heroText}>
          <PfpTool strings={t} />
        </HeroTool>
        {sections.map((section) => {
          const id = section.id ?? "";
          switch (id) {
            case "tool":
              return (
                <Fragment key={id}>
                  <Section id={id} title={section.title}>
                    <p>{inline(section.body ?? "")}</p>
                  </Section>
                  <div className="ss-section">
                    <div className="ss-container">
                      <figure style={{ inlineSize: "min(26rem, 100%)", marginInline: "auto" }}>
                        <img
                          src="/images/selfie-moment.png"
                          alt="Robert Cornelius in an 1839 daguerreotype, the first photographic selfie"
                          width={420}
                          height={532}
                          loading="lazy"
                        />
                        <figcaption>Robert Cornelius, 1839 — the first photographic selfie. Public domain.</figcaption>
                      </figure>
                      {lastModified ? (
                        <p>
                          Last updated <time dateTime={lastModified}>{formatDate(lastModified)}</time>.
                        </p>
                      ) : null}
                    </div>
                  </div>
                </Fragment>
              );
            case "how-it-works":
              // The lead rides in the flow, not the head: a steps set is a wide
              // block like the style tiles, so it sits on the page's shared left
              // edge instead of the centered prose column.
              return (
                <Section key={id} id={id} title={section.title}>
                  <p className="ss-lead lead">{inline(section.body ?? "")}</p>
                  <Points items={(section.steps ?? []).map((step) => ({ title: step.title, text: step.body }))} />
                </Section>
              );
            case "styles":
              return (
                <Section key={id} id={id} title={section.title} lead={section.body}>
                  <Cards>
                    {(section.items ?? []).map((item) => (
                      <article key={item.title} className="style-tile">
                        <StyleSwatch name={swatchFor(item.title ?? "")} />
                        <h3>{item.title}</h3>
                        <p>{inline(item.body ?? "")}</p>
                        {swatchFor(item.title ?? "") === "pride" ? (
                          <p className="style-tile-link">
                            <a className="link-quiet" href="/pride-pfp-maker/">
                              Open the pride pfp maker
                            </a>
                          </p>
                        ) : null}
                      </article>
                    ))}
                  </Cards>
                </Section>
              );
            case "free-no-ai":
              return (
                <Section key={id} id={id} title={section.title} lead={section.body} aside={<SampleSet strings={t} />}>
                  <Points items={(section.items ?? []).map((item) => ({ title: item.title, text: item.body }))} />
                  {/* A scannable anchor for the free-vs-HD facts, drawn in code
                      from the same facts the lead and items state. */}
                  <div className="ss-scroll">
                    <table className="pack-table mini-pack">
                      <caption className="sr-only">What free previews and HD packs include</caption>
                      <thead>
                        <tr>
                          <th scope="col"><span className="sr-only">Feature</span></th>
                          <th scope="col">Free preview</th>
                          <th scope="col">HD pack</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th scope="row">Watermark</th>
                          <td>Yes</td>
                          <td>No</td>
                        </tr>
                        <tr>
                          <th scope="row">Resolution</th>
                          <td>Low</td>
                          <td>High</td>
                        </tr>
                        <tr>
                          <th scope="row">Daily cap</th>
                          <td>None</td>
                          <td>None</td>
                        </tr>
                        <tr>
                          <th scope="row">Price</th>
                          <td>Free</td>
                          <td>One-time</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </Section>
              );
            case "faq":
              return (
                <Section key={id} id={id} title={section.title} lead={section.body}>
                  <Faq
                    items={faqList.map((entry, index) => ({
                      key: `faq-${index}`,
                      question: entry.q ?? entry.question ?? "",
                      answer: entry.a ?? entry.answer ?? "",
                    }))}
                  />
                </Section>
              );
            case "get-started":
              return (
                <Closing
                  key={id}
                  id={id}
                  title={section.title}
                  line={section.body}
                  action={
                    <a className="booth-btn btn-on-ink" href="#make">
                      {closingCta}
                    </a>
                  }
                />
              );
            default:
              return null;
          }
        })}
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
