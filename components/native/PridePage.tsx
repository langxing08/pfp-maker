// The pride variant page: the same booth, opened on the pride preset, in the
// site's own family (header, HeroTool first screen, sections, FAQ, closing,
// footer). The chips beside the preset stay switchable — the editor is one
// client component on this page, so every edit survives the scroll back to
// the hero's call to action.
//
// Built from content/pride-pfp-maker.json: h1 + hero above the tool, the
// sections in the copy's order, the copy's FAQ, then the copy's own call to
// action back to the editor. A quiet line at the end hands the visitor to
// the full maker with its other presets.

import { Closing, Faq, HeroTool, Points, Section, inline } from "@/components/Layout";
import { siteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import PfpTool from "./PfpTool";

type StepData = { title?: string; body?: string };
type SectionData = { id?: string; title?: string; body?: string; steps?: StepData[]; items?: StepData[] };
type FaqEntry = { question?: string; answer?: string };
type CtaData = { label?: string; href?: string };

export default function PridePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = (content.sections ?? []) as unknown as SectionData[];
  const faqList = (Array.isArray(content.faq) ? content.faq : []) as FaqEntry[];
  const ctas = (Array.isArray(content.ctas) ? content.ctas : []) as CtaData[];
  const closingCta = ctas[0];
  // The copy's CTA targets this page itself ("/pride-pfp-maker/#editor").
  // Open it as the in-page anchor, so the click scrolls without a reload and
  // the edits the visitor has already made in the editor survive the return.
  const closingHref =
    closingCta?.href && closingCta.href.startsWith(`${route.path}#`)
      ? closingCta.href.slice(route.path.length)
      : closingCta?.href ?? "#editor";

  return (
    <>
      <SiteHeader config={siteConfig} currentPath={route.path} />
      <main id="main">
        <HeroTool id="editor" className="hero" title={content.h1} intro={content.heroText}>
          <PfpTool strings={t} defaultStyle="pride" />
        </HeroTool>
        {sections.map((section) => {
          const id = section.id ?? "";
          switch (id) {
            case "how-to":
              return (
                <Section key={id} id={id} title={section.title} lead={section.body}>
                  <Points items={(section.steps ?? section.items ?? []).map((step) => ({ title: step.title, text: step.body }))} />
                </Section>
              );
            case "start":
              return (
                <Closing
                  key={id}
                  id={id}
                  title={section.title}
                  line={section.body}
                  action={
                    <a className="booth-btn btn-on-ink" href={closingHref}>
                      {closingCta?.label ?? t.primaryReady}
                    </a>
                  }
                />
              );
            default:
              return (
                <Section key={id} id={id} title={section.title}>
                  <p>{inline(section.body ?? "")}</p>
                </Section>
              );
          }
        })}
        {faqList.length ? (
          <Section id="faq" title={t.prideFaqTitle}>
            <Faq
              items={faqList.map((entry, index) => ({
                key: `faq-${index}`,
                question: entry.question ?? "",
                answer: entry.answer ?? "",
              }))}
            />
          </Section>
        ) : null}
        <p className="end-cta">
          <a className="link-quiet" href="/">
            {t.prideAllStylesLine}
          </a>
        </p>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
