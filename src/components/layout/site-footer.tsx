import { getTranslations } from "next-intl/server";

import { PageContainer } from "@/components/layout/page-container";
import { Link } from "@/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Nav");

  return (
    <footer className="mt-auto shrink-0 border-t border-rule bg-band">
      <PageContainer className="grid gap-5 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8 md:py-7">
        <div>
          <p className="max-w-2xl text-sm leading-6 text-ink-muted">
            {t("shortDisclaimer")}
          </p>
          <p className="mt-3 text-sm text-ink-muted">{t("copyright")}</p>
        </div>
        <nav aria-label={t("exploreHeading")}>
          <ul className="flex flex-wrap gap-x-4">
            <li>
              <Link
                href="/about"
                className="inline-flex min-h-11 items-center text-sm text-ink underline-offset-4 hover:text-river-dark hover:underline"
              >
                {nav("about")}
              </Link>
            </li>
            <li>
              <Link
                href="/how-we-verify"
                className="inline-flex min-h-11 items-center text-sm text-ink underline-offset-4 hover:text-river-dark hover:underline"
              >
                {t("verifyLink")}
              </Link>
            </li>
            <li>
              <Link
                href="/know-your-rights"
                className="inline-flex min-h-11 items-center text-sm text-ink underline-offset-4 hover:text-river-dark hover:underline"
              >
                {nav("knowYourRights")}
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center text-sm text-ink underline-offset-4 hover:text-river-dark hover:underline"
              >
                {nav("contact")}
              </Link>
            </li>
            <li>
              <Link
                href="/legal"
                className="inline-flex min-h-11 items-center text-sm text-ink underline-offset-4 hover:text-river-dark hover:underline"
              >
                {t("legalLink")}
              </Link>
            </li>
          </ul>
        </nav>
      </PageContainer>
    </footer>
  );
}
