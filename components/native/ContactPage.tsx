// The contact page: the form is the address, so it sits where the eye lands
// — right under the one-line intro. What to include, the site's limits and
// the two answers follow; the page ends back at the tool.
//
// Built from content/contact.json: h1 + hero, the form card, the two
// sections in the copy's order, the two FAQ entries, then the copy's own
// call to action back to the avatar tool.

import { Faq, Section, inline } from "@/components/Layout";
import { siteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import ContactForm from "./ContactForm";

type SectionData = { id?: string; title?: string; body?: string };
type FaqEntry = { question?: string; answer?: string };
type CtaData = { label?: string; href?: string };

export default function ContactPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = (content.sections ?? []) as unknown as SectionData[];
  const faqList = (Array.isArray(content.faq) ? content.faq : []) as FaqEntry[];
  const ctas = (Array.isArray(content.ctas) ? content.ctas : []) as CtaData[];
  const back = ctas[0];

  return (
    <>
      <SiteHeader config={siteConfig} currentPath={route.path} />
      <main id="main">
        <section className="page-head">
          <div className="page-head-inner">
            <h1>{content.h1}</h1>
            <p className="page-lead">{inline(content.heroText)}</p>
          </div>
        </section>
        <section className="contact-band">
          <div className="contact-card">
            <ContactForm strings={t} />
          </div>
          <p className="contact-aside">{t.contactAside}</p>
        </section>
        {sections.map((section) => (
          <Section key={section.id ?? section.title} id={section.id} title={section.title}>
            <p>{inline(section.body ?? "")}</p>
          </Section>
        ))}
        {faqList.length ? (
          <Section id="answers" title={t.contactFaqTitle}>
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
          <a className="link-quiet" href={back?.href ?? "/"}>
            {back?.label ?? t.primaryReady}
          </a>
        </p>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
