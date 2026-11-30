import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";

import { HomeHero } from "@/components/home/home-hero";
import { getCatalogServices } from "@/lib/catalog-data";
import { filterGreaterSacramentoServices } from "@/lib/greater-sacramento";
import type { ServiceOffering } from "@/types/immimap";

const DISCOVERY_ORDER: ServiceOffering[] = [
  "Citizenship",
  "Family",
  "Asylum",
  "DACA",
  "Employment",
  "Humanitarian Relief",
  "Removal Defense",
  "TPS",
];

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("homeTitle"),
    description: t("homeDescription"),
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const availableCategories = new Set(
    filterGreaterSacramentoServices(getCatalogServices()).flatMap(
      (service) => service.services_offered,
    ),
  );
  const categories = DISCOVERY_ORDER.filter((category) =>
    availableCategories.has(category),
  ).slice(0, 5);

  return (
    <main className="flex flex-1 flex-col bg-background">
      <HomeHero categories={categories} />
    </main>
  );
}
