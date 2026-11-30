"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";

import { TrackedNavLink } from "@/components/analytics/tracked-nav-link";
import { PageContainer } from "@/components/layout/page-container";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { isMapPathname, isNavItemActive } from "@/lib/nav-pathname";
import { cn } from "@/lib/utils";

type Props = {
  pathname: string;
};

export function SiteHeader({ pathname: serverPathname }: Props) {
  const t = useTranslations("Nav");
  const clientPathname = usePathname();
  const pathname = clientPathname ?? serverPathname;
  const pinned = isMapPathname(pathname);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navItems = [
    { href: "/map", label: t("map") },
    { href: "/know-your-rights", label: t("knowYourRights") },
    { href: "/how-we-verify", label: t("howWeVerify") },
    { href: "/about", label: t("about") },
  ];

  return (
    <header
      className={cn(
        "z-50 shrink-0 border-b border-rule bg-surface",
        pinned
          ? "fixed inset-x-0 top-0 [transform:translateZ(0)]"
          : "",
      )}
    >
      <PageContainer className="grid h-[var(--header-height)] grid-cols-[auto_1fr_auto] items-center gap-x-8">
        <Link
          href="/"
          suppressHydrationWarning
          className="inline-flex min-h-11 shrink-0 items-center text-left text-lg font-semibold tracking-[-0.01em] text-ink"
        >
          {t("brand")}
        </Link>

        <nav
          className="hidden items-center justify-start gap-x-6 md:flex"
          aria-label={t("mainNav")}
        >
          {navItems.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            return (
              <TrackedNavLink
                key={item.href}
                href={item.href}
                navLabel={item.label}
                navSurface="desktop"
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center text-sm font-medium leading-none tracking-[-0.01em] text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline",
                  active && "text-river",
                )}
              >
                {item.label}
              </TrackedNavLink>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center justify-end">
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center text-ink transition-colors hover:text-river-dark md:hidden"
            onClick={() => setMobileMenuOpen(true)}
            aria-label={t("openMenu")}
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </PageContainer>

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent
          side="right"
          className="w-full max-w-sm gap-0 bg-surface px-8 py-10 sm:max-w-sm"
        >
          <div className="mb-8 text-lg font-semibold tracking-[-0.01em] text-ink">
            {t("brand")}
          </div>

          <nav className="flex flex-col items-start gap-2" aria-label={t("mainNav")}>
            {navItems.map((item) => {
              const active = isNavItemActive(pathname, item.href);
              return (
                <TrackedNavLink
                  key={item.href}
                  href={item.href}
                  navLabel={item.label}
                  navSurface="mobile"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center text-lg font-medium tracking-[-0.01em] text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline",
                    active && "text-river",
                  )}
                >
                  {item.label}
                </TrackedNavLink>
              );
            })}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
