"use client";

import { ArrowRight, Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/page-container";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ServiceOffering } from "@/types/immimap";

export function HomeHero({
  categories,
}: {
  categories: ServiceOffering[];
}) {
  const t = useTranslations("Home");

  return (
    <>
      <section className="bg-paper py-12 sm:py-16">
        <PageContainer>
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-river">
              {t("heroEyebrow")}
            </p>
            <h1 className="mt-4 font-sans text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
              {t("heroTitle")}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-ink-muted sm:text-lg">
              {t("heroSubtitle")}
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
              {t("heroBody")}
            </p>

            <form
              action="/map"
              method="get"
              className="mt-7 flex flex-col gap-2 sm:flex-row"
            >
              <label className="sr-only" htmlFor="home-directory-search">
                {t("heroSearchLabel")}
              </label>
              <input
                id="home-directory-search"
                name="q"
                type="search"
                placeholder={t("heroSearchPlaceholder")}
                autoComplete="off"
                className="h-12 min-w-0 flex-1 rounded-sm border border-rule-strong bg-white px-4 text-base text-ink placeholder:text-ink-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-river"
              />
              <button
                type="submit"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 rounded-sm bg-river px-6 text-base font-semibold text-white hover:bg-river-dark",
                )}
              >
                <Search className="h-4 w-4" aria-hidden />
                {t("heroSearchButton")}
              </button>
            </form>

            {categories.length > 0 ? (
              <div className="mt-8">
                <h2 className="font-sans text-sm font-semibold text-ink">
                  {t("quickDiscoveryHeading")}
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <li key={category}>
                      <Link
                        href={`/map?service=${encodeURIComponent(category)}`}
                        className="inline-flex min-h-10 items-center rounded-sm border border-rule bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-river hover:bg-band hover:text-river"
                      >
                        {category}
                        <ArrowRight
                          className="ml-2 h-3.5 w-3.5 text-river"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </PageContainer>
      </section>

      <section className="border-y border-rule bg-white py-7 sm:py-8">
        <PageContainer>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-river">
                {t("verificationEyebrow")}
              </p>
              <h2 className="mt-1 font-sans text-lg font-semibold text-ink">
                {t("verificationTitle")}
              </h2>
              <p className="mt-1 text-sm leading-6 text-ink-muted">
                {t("verificationBody")}
              </p>
            </div>
            <Link
              href="/how-we-verify"
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "min-h-11 shrink-0 rounded-sm border-rule-strong bg-white text-ink hover:border-river hover:bg-band",
              )}
            >
              {t("verificationLink")}
              <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
            </Link>
          </div>
        </PageContainer>
      </section>
    </>
  );
}
