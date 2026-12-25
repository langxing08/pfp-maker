// The site's own chrome: the header and footer every page renders.
//
// Quiet chrome on the lime ground — brand left, the config's nav links
// grouped close, the account at the right end; every page the nav row
// misses lives in the footer's groups (config.footerGroups). The skip
// link is the site's own code (the platform stamps nothing onto pages).
"use client";

import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { Brand, Footer, Header } from "@/components/Layout";

function brandName(config: SiteConfig): string {
  return config.brandName || config.title || "PFP Maker";
}

function samePage(href: string, current: string | undefined): boolean {
  if (!current) return false;
  const withSlash = (path: string) => (path.endsWith("/") ? path : `${path}/`);
  return withSlash(current) === withSlash(href);
}

/**
 * The header row: brand, the config's nav links (aria-current marks the
 * page), the account control, and the phone drawer. `currentPath` is the
 * page's own route path; when a page omits it, usePathname fills it in.
 */
export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }) {
  const pathname = usePathname();
  const current = currentPath ?? pathname ?? undefined;
  const t = uiStringsFor(config.language);
  return (
    <>
      <a className="ss-skip" href="#main">{t.skipToContent}</a>
      <Header
        brand={
          <Brand
            name={brandName(config)}
            logo={config.brandLogo ? <img className="brand-logo" src={config.brandLogo} alt="" width={32} height={32} /> : undefined}
          />
        }
        links={config.nav.map((link) => (
          <a key={link.href} href={link.href} aria-current={samePage(link.href, current) ? "page" : undefined}>
            {link.label}
          </a>
        ))}
        menuLabel={t.menu}
      />
    </>
  );
}

/** The footer: one column per config group, then the site's own small print. */
export function SiteFooter({ config }: { config: SiteConfig }) {
  const year = new Date().getFullYear();
  return (
    <Footer
      smallprint={
        <>
          <p>{config.footerNote}</p>
          <p>© {year} {brandName(config)}</p>
        </>
      }
    >
      {(config.footerGroups ?? []).map((group) => (
        <nav key={String(group.title)} aria-label={String(group.title)}>
          <p className="ss-footer-title">{group.title}</p>
          <ul>
            {group.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </Footer>
  );
}
