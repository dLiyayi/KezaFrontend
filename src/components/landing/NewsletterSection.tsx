"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail } from "lucide-react";

export function NewsletterSection() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: integrate newsletter subscription API
    setEmail("");
  };

  return (
    <section className="bg-gradient-to-br from-keza-green-800 to-keza-green-900 py-16 md:py-24">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <Mail className="mx-auto mb-4 h-10 w-10 text-keza-green-200" />
          <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            {t("landing.newsletter")}
          </h2>
          <p className="mt-4 text-keza-green-100">
            {t("landing.newsletterDesc")}
          </p>
          <form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
          >
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("landing.emailPlaceholder")}
              className="h-12 max-w-sm bg-white/10 text-white placeholder:text-keza-green-200 border-white/20 focus-visible:ring-white"
            />
            <Button
              type="submit"
              size="lg"
              className="bg-white text-keza-green-800 hover:bg-keza-green-50 font-semibold px-8"
            >
              {t("landing.subscribe")}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
