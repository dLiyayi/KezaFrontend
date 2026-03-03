"use client";

import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Amina Wanjiku",
    role: "Retail Investor, Nairobi",
    quote:
      "Keza made it incredibly easy to start investing in startups I believe in. The M-Pesa integration is seamless and the AI insights help me make better decisions.",
    rating: 5,
    initials: "AW",
  },
  {
    name: "David Ochieng",
    role: "Angel Investor, Mombasa",
    quote:
      "As an experienced investor, I appreciate the depth of due diligence Keza provides. The 144-point AI analysis saves me weeks of research on every deal.",
    rating: 5,
    initials: "DO",
  },
  {
    name: "Grace Muthoni",
    role: "First-time Investor, Kisumu",
    quote:
      "I started with just KES 5,000 and now have a diversified portfolio across 4 companies. The platform is transparent and I love tracking my returns in real time.",
    rating: 4,
    initials: "GM",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating
              ? "fill-keza-gold text-keza-gold"
              : "fill-none text-gray-300"
          }`}
        />
      ))}
    </div>
  );
}

export function TestimonialsSection() {
  const { t } = useTranslation();

  return (
    <section className="bg-keza-green-50/50 py-16 md:py-24">
      <div className="container">
        <h2 className="text-center text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {t("landing.testimonials")}
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name} className="transition-shadow hover:shadow-lg">
              <CardContent className="flex flex-col p-6">
                <StarRating rating={testimonial.rating} />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
                <div className="mt-6 flex items-center gap-3 border-t pt-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-keza-green-100 text-keza-green-800 text-sm font-semibold">
                      {testimonial.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
