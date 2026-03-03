import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  UserPlus,
  Search,
  CreditCard,
  TrendingUp,
  FileText,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const INVESTOR_STEPS = [
  {
    icon: UserPlus,
    title: "1. Create an Account",
    description:
      "Sign up for free and complete your KYC verification. Our AI-powered system makes identity verification fast and seamless.",
  },
  {
    icon: Search,
    title: "2. Browse Campaigns",
    description:
      "Explore vetted investment opportunities across various industries. Use AI-powered insights to make informed decisions.",
  },
  {
    icon: CreditCard,
    title: "3. Invest",
    description:
      "Choose a campaign and invest from as little as KES 5,000. Pay securely via M-Pesa, KCB Bank, or card.",
  },
  {
    icon: TrendingUp,
    title: "4. Track & Earn",
    description:
      "Monitor your portfolio performance in real-time. Receive updates from companies you've invested in and trade shares on our secondary marketplace.",
  },
];

const ISSUER_STEPS = [
  {
    icon: FileText,
    title: "1. Apply",
    description:
      "Submit your company details and campaign information through our guided wizard. Our AI assistant helps you optimize your pitch.",
  },
  {
    icon: CheckCircle2,
    title: "2. Get Approved",
    description:
      "Our compliance team and AI system review your application, documents, and financials for due diligence.",
  },
  {
    icon: TrendingUp,
    title: "3. Raise Capital",
    description:
      "Once approved, your campaign goes live. Share it with potential investors and track your progress in real-time.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="container py-16 space-y-16">
      {/* Hero */}
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">How It Works</h1>
        <p className="text-lg text-muted-foreground">
          Whether you want to invest in promising businesses or raise capital for
          your company, Keza makes the process simple, transparent, and secure.
        </p>
      </section>

      {/* For Investors */}
      <section className="max-w-4xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-center">For Investors</h2>
        <div className="grid sm:grid-cols-2 gap-6">
          {INVESTOR_STEPS.map((step) => (
            <Card key={step.title}>
              <CardContent className="p-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2E7D32]/10">
                  <step.icon className="h-5 w-5 text-[#2E7D32]" />
                </div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center">
          <Button asChild className="bg-[#2E7D32] hover:bg-[#1B5E20]">
            <Link href="/register">
              Start Investing
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* For Businesses */}
      <section className="max-w-4xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-center">For Businesses</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {ISSUER_STEPS.map((step) => (
            <Card key={step.title}>
              <CardContent className="p-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2E7D32]/10">
                  <step.icon className="h-5 w-5 text-[#2E7D32]" />
                </div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center">
          <Button asChild variant="outline">
            <Link href="/register">
              Raise Capital
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-center">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {[
            {
              q: "What is the minimum investment?",
              a: "The minimum investment varies by campaign but starts from as low as KES 5,000.",
            },
            {
              q: "Is my investment protected?",
              a: "All funds are held in escrow accounts managed by KCB Bank. If a campaign doesn't meet its funding target, your money is refunded in full.",
            },
            {
              q: "How does the KYC process work?",
              a: "Our AI-powered KYC system verifies your identity quickly. You'll need to upload your national ID and complete a short suitability assessment.",
            },
            {
              q: "Can I sell my shares?",
              a: "Yes! Our secondary marketplace allows you to list and sell shares to other verified investors on the platform.",
            },
          ].map((faq) => (
            <Card key={faq.q}>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">{faq.q}</h3>
                <p className="text-sm text-muted-foreground">{faq.a}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
