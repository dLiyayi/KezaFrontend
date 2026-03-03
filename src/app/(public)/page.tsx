import { HeroSection } from "@/components/landing/HeroSection";
import { DualCtaSection } from "@/components/landing/DualCtaSection";
import { OurStorySteps } from "@/components/landing/OurStorySteps";
import { WhyChooseUs } from "@/components/landing/WhyChooseUs";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { NewsletterSection } from "@/components/landing/NewsletterSection";
import { AuthRedirect } from "@/components/shared/AuthRedirect";

export default function HomePage() {
  return (
    <>
      <AuthRedirect />
      <HeroSection />
      <DualCtaSection />
      <OurStorySteps />
      <WhyChooseUs />
      <TestimonialsSection />
      <NewsletterSection />
    </>
  );
}
