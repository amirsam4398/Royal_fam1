import { places, services, type Place, type Service } from "@/data/catalog";
import { landingCopy, pageSeo } from "@/lib/seo";
import { auditDocument, type AuditResult } from "@/lib/seo-audit-rules";

export type { AuditInput, AuditResult, Finding, Severity } from "@/lib/seo-audit-rules";
export { auditDocument } from "@/lib/seo-audit-rules";

export function auditLanding(service: Service, place: Place) {
  const seo = pageSeo(service, place);
  const paragraphs = landingCopy(service, place);
  return {
    path: `/p/${place.slug}/${service.slug}`,
    title: seo.title,
    description: seo.description,
    audit: auditDocument({
      title: seo.title,
      description: seo.description,
      h1: `${service.name} در ${place.name}`,
      text: paragraphs.join(" "),
      target: service.name,
    }),
  };
}

export function catalogAudit() {
  const pages = places.flatMap((place) => services.map((service) => auditLanding(service, place)));
  const bad = pages.filter((page) => page.audit.findings.some((item) => item.severity === "bad"));
  const warn = pages.filter(
    (page) => !bad.includes(page) && page.audit.findings.some((item) => item.severity === "warn"),
  );
  const score =
    pages.length === 0 ? 0 : Math.round(pages.reduce((sum, page) => sum + page.audit.score, 0) / pages.length);
  return {
    total: pages.length,
    bad: bad.length,
    warn: warn.length,
    ok: pages.length - bad.length - warn.length,
    score,
    weakest: [...pages].sort((a, b) => a.audit.score - b.audit.score).slice(0, 5),
  };
}

export type CatalogAudit = ReturnType<typeof catalogAudit>;
export type LandingAudit = { path: string; title: string; description: string; audit: AuditResult };
