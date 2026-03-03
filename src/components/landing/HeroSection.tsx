"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { TrendingUp, Users, Building2 } from "lucide-react";

const stats = [
  { icon: TrendingUp, value: "KES 2.5B+", labelKey: "Invested" },
  { icon: Users, value: "15,000+", labelKey: "Investors" },
  { icon: Building2, value: "200+", labelKey: "Companies Funded" },
];

export function HeroSection() {
  const { t } = useTranslation();

  return (
    <section className="relative w-full text-white overflow-hidden">
      {/* Background Image */}
      <Image
        src="/hero-banner-v2.jpg"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-keza-green-900/85 to-keza-green-800/80" />

      <div className="container relative py-20 md:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            {t("hero.title")}
          </h1>
          <p className="mt-6 text-lg leading-8 text-keza-green-100 md:text-xl">
            {t("hero.subtitle")}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="bg-white text-keza-green-800 hover:bg-keza-green-50 font-semibold px-8"
            >
              <Link href="/register?role=investor">{t("hero.investCta")}</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-keza-green-400 text-keza-green-400 hover:bg-keza-green-400 hover:text-white hover:border-keza-green-400 font-semibold px-8"
            >
              <Link href="/register?role=issuer">{t("hero.raiseCta")}</Link>
            </Button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.labelKey}
              className="flex flex-col items-center text-center"
            >
              <stat.icon className="mb-3 h-8 w-8 text-keza-green-200" />
              <span className="text-3xl font-bold">{stat.value}</span>
              <span className="mt-1 text-sm text-keza-green-200">
                {stat.labelKey}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
