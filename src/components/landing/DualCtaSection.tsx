"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, Rocket } from "lucide-react";

export function DualCtaSection() {
  const { t } = useTranslation();

  return (
    <section className="container py-16 md:py-24">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Investor Card */}
        <div className="group rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm transition-shadow hover:shadow-lg">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-keza-green-100">
            <TrendingUp className="h-5 w-5 text-keza-green-800" />
          </div>
          <h3 className="text-xl font-bold text-keza-green-800">
            {t("landing.becomeInvestor")}
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            {t("landing.becomeInvestorDesc")}
          </p>
          <Button
            asChild
            size="sm"
            className="mt-5 w-fit bg-keza-green-800 hover:bg-keza-green-900 text-white font-semibold"
          >
            <Link href="/register?role=investor">
              {t("hero.investCta")}
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>

        {/* Issuer Card */}
        <div className="group rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm transition-shadow hover:shadow-lg">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-keza-navy-50">
            <Rocket className="h-5 w-5 text-keza-navy-800" />
          </div>
          <h3 className="text-xl font-bold text-keza-navy-800">
            {t("landing.raiseRound")}
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            {t("landing.raiseRoundDesc")}
          </p>
          <Button
            asChild
            size="sm"
            className="mt-5 w-fit bg-keza-navy-800 hover:bg-keza-navy-900 text-white font-semibold"
          >
            <Link href="/register?role=issuer">
              {t("hero.raiseCta")}
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
