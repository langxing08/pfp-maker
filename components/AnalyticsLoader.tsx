"use client";

// The site's analytics tags (lib/site-config.json -> analyticsTags), mounted
// once in PageRenderer's <body>. Renders nothing: on the production build its
// effect appends each configured vendor tag to document.head; on every other
// build (preview, dev) it does nothing. Duplicate-safe: each tag carries a
// marker id and is skipped when it is already in the document (React Strict
// double-invokes effects in development). Every URL named below is one of the
// five vendors' own bootstrap addresses.
import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
};

export default function AnalyticsLoader() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    const mounted = (marker: string) => document.getElementById(marker) !== null;
    const appendScript = (marker: string, src: string, attrs?: Record<string, string>) => {
      if (mounted(marker)) return;
      const script = document.createElement("script");
      script.id = marker;
      script.src = src;
      script.async = true;
      for (const [name, value] of Object.entries(attrs ?? {})) {
        script.setAttribute(name, value);
      }
      document.head.appendChild(script);
    };

    // Google Analytics 4.
    if (tags.ga4) {
      const w = window as AnalyticsWindow;
      w.dataLayer = w.dataLayer || [];
      w.gtag = function gtag(...args: unknown[]) {
        w.dataLayer?.push(args);
      };
      if (!mounted("analytics-ga4")) {
        w.gtag?.("js", new Date());
        w.gtag?.("config", tags.ga4);
        appendScript("analytics-ga4", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
      }
    }

    // Google Tag Manager.
    if (tags.gtm && !mounted("analytics-gtm")) {
      const w = window as AnalyticsWindow;
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript("analytics-gtm", `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    // Microsoft Clarity.
    if (tags.clarity && !mounted("analytics-clarity")) {
      const w = window as AnalyticsWindow;
      w.clarity = w.clarity || function clarity(...args: unknown[]) {
        (w.clarity!.q = w.clarity!.q || []).push(args);
      };
      appendScript("analytics-clarity", `https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    // Cloudflare Web Analytics.
    if (tags.cloudflare) {
      appendScript("analytics-cf-beacon", "https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible: the src comes from the config, never written here.
    if (tags.plausible?.src) {
      try {
        const src = tags.plausible.src;
        if (new URL(src).protocol === "https:") {
          appendScript("analytics-plausible", src, {
            "data-domain": tags.plausible.domain ?? "",
          });
        }
      } catch {
        // An invalid URL is skipped, not thrown into the page.
      }
    }
  }, []);

  return null;
}
