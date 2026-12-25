// The pricing page: the packs are the key element, so they sit right under
// the one-line intro — big one-time prices, benefits first, specs in the
// comparison table below. This launch shows no checkout control anywhere:
// pack sales are paused, and the page says so in one line beside the packs.
//
// Built from content/pricing.json: h1 + hero, the plans section as pack
// cards, the comparison table with its check date, the billing FAQ, then
// the copy's own "Try it free" back to the tool.

import { Cards, Faq, Section, inline } from "@/components/Layout";
import { siteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";

type ItemData = { title?: string; body?: string };
type TableRow = { cells?: string[] };
type TableData = { caption?: string; columns?: string[]; rows?: TableRow[]; lastCheckedAt?: string };
type SectionData = { id?: string; title?: string; body?: string; items?: ItemData[]; table?: TableData };
type FaqEntry = { question?: string; answer?: string };
type CtaData = { label?: string; href?: string };

/** Split an approved plan title ("Starter Pack – $4 once") into name, big price and period. */
function splitPack(title: string): { name: string; amount: string; period: string } {
  const [name = title, tail = ""] = title.split(" – ");
  const match = tail.match(/\$(\d+)/);
  return {
    name,
    amount: match ? `$${match[1]}` : "$0",
    period: tail.replace(/\$\d+\s*/, "").trim(),
  };
}

export default function PricingPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = (content.sections ?? []) as unknown as SectionData[];
  const faqList = (Array.isArray(content.faq) ? content.faq : []) as FaqEntry[];
  const ctas = (Array.isArray(content.ctas) ? content.ctas : []) as CtaData[];
  const tryFree = ctas[0];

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
        {sections.map((section) => {
          const id = section.id ?? "";
          if (id === "plans") {
            return (
              <Section key={id} id={id} title={section.title} lead={section.body}>
                <Cards className="pack-cards">
                  {(section.items ?? []).map((item) => {
                    const pack = splitPack(item.title ?? "");
                    const featured = pack.name.toLowerCase().includes("creator");
                    return (
                      <article
                        key={item.title}
                        className="ss-plan"
                        data-pack={featured ? "creator" : pack.name.toLowerCase().includes("starter") ? "starter" : "free"}
                        {...(featured ? { "data-featured": "" } : {})}
                      >
                        <h3 className="ss-plan-name">{pack.name}</h3>
                        <p className="ss-plan-price">
                          <span className="ss-plan-amount">{pack.amount}</span>
                          {pack.period ? <span className="ss-plan-period">{pack.period}</span> : null}
                        </p>
                        <p className="ss-plan-body">{inline(item.body ?? "")}</p>
                      </article>
                    );
                  })}
                </Cards>
                <p className="pack-note">{t.packsComing}</p>
              </Section>
            );
          }
          if (id === "comparison" && section.table) {
            const table = section.table;
            return (
              <Section key={id} id={id} title={section.title} lead={section.body}>
                <div className="ss-scroll">
                  <table className="pack-table">
                    <caption>{table.caption}</caption>
                    <thead>
                      <tr>
                        <th scope="col">
                          <span className="sr-only">What</span>
                        </th>
                        {(table.columns ?? []).map((column) => (
                          <th scope="col" key={column}>
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(table.rows ?? []).map((row, index) => {
                        const cells = row.cells ?? [];
                        return (
                          <tr key={cells[0] ?? index}>
                            <th scope="row">{cells[0]}</th>
                            {cells.slice(1).map((cell, cellIndex) => (
                              <td key={cellIndex}>{cell}</td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {table.lastCheckedAt ? (
                  <p className="table-checked">
                    <time dateTime={table.lastCheckedAt}>
                      {t.checkedLabel} {table.lastCheckedAt}
                    </time>
                  </p>
                ) : null}
              </Section>
            );
          }
          if (id === "faq") {
            return (
              <Section key={id} id={id} title={section.title} lead={section.body}>
                <Faq
                  items={faqList.map((entry, index) => ({
                    key: `faq-${index}`,
                    question: entry.question ?? "",
                    answer: entry.answer ?? "",
                  }))}
                />
              </Section>
            );
          }
          return (
            <Section key={id || section.title} id={id} title={section.title}>
              <p>{inline(section.body ?? "")}</p>
            </Section>
          );
        })}
        <p className="end-cta">
          <a className="link-quiet" href={tryFree?.href ?? "/"}>
            {tryFree?.label ?? t.primaryReady}
          </a>
        </p>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
