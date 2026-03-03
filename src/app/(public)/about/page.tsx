import { Card, CardContent } from "@/components/ui/card";
import { Users, Target, Shield, Globe } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container py-16 space-y-16">
      {/* Hero */}
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">About Keza</h1>
        <p className="text-lg text-muted-foreground">
          Keza is East Africa&apos;s leading investment crowdfunding platform,
          connecting innovative businesses with investors who believe in their
          potential. We make it possible for everyday people to invest in
          promising startups and SMEs.
        </p>
      </section>

      {/* Mission & Vision */}
      <section className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-8 space-y-3">
            <Target className="h-10 w-10 text-[#2E7D32]" />
            <h2 className="text-xl font-bold">Our Mission</h2>
            <p className="text-muted-foreground">
              To democratize access to investment opportunities across East
              Africa, enabling anyone to build wealth while supporting local
              businesses and driving economic growth.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-8 space-y-3">
            <Globe className="h-10 w-10 text-[#2E7D32]" />
            <h2 className="text-xl font-bold">Our Vision</h2>
            <p className="text-muted-foreground">
              A thriving East African economy where capital flows freely between
              investors and entrepreneurs, creating prosperity for communities
              and fueling innovation across the region.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Values */}
      <section className="max-w-4xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-center">Our Values</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Shield,
              title: "Trust & Transparency",
              description:
                "Every campaign undergoes rigorous due diligence powered by AI and human expertise.",
            },
            {
              icon: Users,
              title: "Inclusivity",
              description:
                "Low minimum investments ensure everyone can participate in wealth creation.",
            },
            {
              icon: Target,
              title: "Innovation",
              description:
                "We leverage AI technology to provide intelligent insights and protect our investors.",
            },
            {
              icon: Globe,
              title: "Impact",
              description:
                "We believe investing should create positive social and economic impact in communities.",
            },
          ].map((value) => (
            <div key={value.title} className="text-center space-y-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#2E7D32]/10">
                <value.icon className="h-6 w-6 text-[#2E7D32]" />
              </div>
              <h3 className="font-semibold">{value.title}</h3>
              <p className="text-sm text-muted-foreground">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Regulated */}
      <section className="text-center max-w-2xl mx-auto space-y-4 pb-8">
        <h2 className="text-2xl font-bold">Regulated & Secure</h2>
        <p className="text-muted-foreground">
          Keza operates under the oversight of the Capital Markets Authority
          (CMA) of Kenya. All campaigns are vetted, and investor funds are held
          in escrow accounts managed by KCB Bank until funding targets are met.
        </p>
      </section>
    </div>
  );
}
