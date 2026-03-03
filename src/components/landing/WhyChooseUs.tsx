"use client";

import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, ShieldCheck, Building, Users } from "lucide-react";

const features = [
  { icon: Brain, titleKey: "landing.aiPowered", descKey: "landing.aiPoweredDesc", color: "keza-green" },
  { icon: ShieldCheck, titleKey: "landing.regulatedPlatform", descKey: "landing.regulatedPlatformDesc", color: "keza-green" },
  { icon: Building, titleKey: "landing.kcbPartnership", descKey: "landing.kcbPartnershipDesc", color: "keza-green" },
  { icon: Users, titleKey: "landing.accessible", descKey: "landing.accessibleDesc", color: "keza-green" },
];

export function WhyChooseUs() {
  const { t } = useTranslation();

  return (
    <section className="container py-16 md:py-24">
      <h2 className="text-center text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        {t("landing.whyChooseUs")}
      </h2>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {features.map((feature) => (
          <Card
            key={feature.titleKey}
            className="group transition-shadow hover:shadow-lg"
          >
            <CardContent className="flex flex-col items-start p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-keza-green-100 transition-colors group-hover:bg-keza-green-200">
                <feature.icon className="h-6 w-6 text-keza-green-800" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {t(feature.titleKey)}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {t(feature.descKey)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
