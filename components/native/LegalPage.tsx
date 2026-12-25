// The legal pages: privacy, terms, cookies and refunds share one quiet
// reading composition — the chrome, the page's own h1 and lead, then every
// approved section stacked in its order on one measure, with the copy's own
// links live. Nothing here sells; the footer carries the sibling pages.
import { inline } from "@/components/Layout";
import { siteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

type ItemData = { title?: string; body?: string };
type TableRow = { cells?: string[] };
type TableData = { caption?: string; columns?: string[]; rows?: TableRow[] };
type SectionData = { id?: string; title?: string; body?: string; items?: ItemData[]; table?: TableData };

export default function LegalPage({ route, content }: NativeRouteProps) {
  const sections = (content.sections ?? []) as unknown as SectionData[];
  return (
    <>
      <SiteHeader config={siteConfig} currentPath={route.path} />
      <main id="main">
        <section className="page-head legal-head">
          <h1>{content.h1}</h1>
          {content.heroText ? <p className="page-lead">{inline(content.heroText)}</p> : null}
        </section>
        <div className="legal-body">
          {sections.map((section, index) => (
            <section className="legal-section" key={section.id || index} id={section.id || undefined}>
              <h2>{section.title}</h2>
              {section.body ? <p>{inline(section.body)}</p> : null}
              {(section.items ?? []).length ? (
                <ul className="legal-list">
                  {(section.items ?? []).map((item, i) => (
                    <li key={i}>
                      {item.title ? <strong>{item.title}</strong> : null}
                      {item.body ? <span> {inline(item.body)}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.table ? (
                <div className="ss-scroll">
                  <table className="pack-table">
                    {section.table.caption ? <caption>{section.table.caption}</caption> : null}
                    <thead>
                      <tr>
                        <th scope="col"><span className="sr-only">What</span></th>
                        {(section.table.columns ?? []).map((column) => (
                          <th scope="col" key={column}>{column}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(section.table.rows ?? []).map((row, i) => {
                        const cells = row.cells ?? [];
                        return (
                          <tr key={i}>
                            <th scope="row">{cells[0]}</th>
                            {cells.slice(1).map((cell, j) => (
                              <td key={j}>{cell}</td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </section>
          ))}
          <p className="legal-end">
            Questions about this page go to <a className="link-quiet" href="/contact/">the contact form</a>.
          </p>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
