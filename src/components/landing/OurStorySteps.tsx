"use client";

import { useTranslation } from "react-i18next";
import { Search, Wallet, LineChart } from "lucide-react";

const steps = [
  { number: 1, icon: Search, titleKey: "landing.step1Title", descKey: "landing.step1Desc" },
  { number: 2, icon: Wallet, titleKey: "landing.step2Title", descKey: "landing.step2Desc" },
  { number: 3, icon: LineChart, titleKey: "landing.step3Title", descKey: "landing.step3Desc" },
];

export function OurStorySteps() {
  const { t } = useTranslation();

  return (
    <section className="bg-keza-green-50/50 py-16 md:py-24">
      <div className="container">
        <h2 className="text-center text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {t("nav.howItWorks", "How It Works")}
        </h2>

        <div className="relative mt-16">
          {/* Connecting line (desktop only) */}
          <div className="absolute left-1/2 top-8 hidden h-0.5 w-[60%] -translate-x-1/2 bg-keza-green-200 md:block" />

          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative flex flex-col items-center text-center">
                {/* Numbered circle */}
                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-keza-green-800 text-white shadow-lg">
                  <span className="text-xl font-bold">{step.number}</span>
                </div>

                {/* Icon */}
                <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-lg bg-keza-green-100">
                  <step.icon className="h-6 w-6 text-keza-green-800" />
                </div>

                {/* Title */}
                <h3 className="mt-4 text-xl font-semibold text-foreground">
                  {t(step.titleKey)}
                </h3>

                {/* Description */}
                <p className="mt-2 max-w-xs text-muted-foreground">
                  {t(step.descKey)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
