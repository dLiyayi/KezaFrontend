export default function PrivacyPage() {
  return (
    <div className="container py-16 max-w-3xl mx-auto">
      <h1 className="text-4xl font-bold tracking-tight mb-8">Privacy Policy</h1>

      <div className="prose prose-gray max-w-none space-y-8">
        <p className="text-muted-foreground">Last updated: February 2026</p>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">1. Information We Collect</h2>
          <p className="text-muted-foreground">
            We collect personal information you provide during registration and
            KYC verification, including your name, email address, phone number,
            national ID details, date of birth, address, and financial
            information such as source of funds and annual income. We also
            collect documents you upload, including ID photos, proof of address,
            and selfie verification images.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">2. How We Use Your Information</h2>
          <p className="text-muted-foreground">
            Your information is used to verify your identity (KYC compliance),
            process investments and payments, provide AI-powered investment
            insights and recommendations, communicate with you about your
            account and investments, improve our platform and services, and
            comply with legal and regulatory requirements from the Capital
            Markets Authority (CMA) of Kenya.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">3. AI Processing</h2>
          <p className="text-muted-foreground">
            Keza uses artificial intelligence to validate documents during KYC
            verification, analyze campaign risks and generate due diligence
            reports, provide personalized investment recommendations, detect
            potentially fraudulent activity, and optimize campaign content for
            issuers. AI-generated scores and insights are supplementary and do
            not replace human judgment in investment decisions.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">4. Data Sharing</h2>
          <p className="text-muted-foreground">
            We may share your information with KCB Bank for payment processing
            and escrow services, regulatory authorities as required by law, our
            AI service providers for document verification and analysis (data is
            anonymized where possible), and campaign issuers (limited to
            aggregate investment information, not personal details).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">5. Data Security</h2>
          <p className="text-muted-foreground">
            We implement industry-standard security measures including encryption
            of data in transit and at rest, secure storage of KYC documents,
            two-factor authentication, and regular security audits. However, no
            system is completely secure, and we cannot guarantee absolute
            security of your data.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">6. Data Retention</h2>
          <p className="text-muted-foreground">
            We retain your personal information for as long as your account is
            active or as needed to provide services. KYC records are retained for
            a minimum of 7 years as required by Kenyan anti-money laundering
            regulations. You may request deletion of non-regulatory data by
            contacting us.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">7. Your Rights</h2>
          <p className="text-muted-foreground">
            You have the right to access the personal data we hold about you,
            request correction of inaccurate data, request deletion of your data
            (subject to regulatory requirements), opt out of marketing
            communications, and withdraw consent for AI processing of your data
            (which may limit certain platform features).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">8. Cookies</h2>
          <p className="text-muted-foreground">
            We use cookies and similar technologies to maintain your session,
            remember your preferences, analyze platform usage, and improve our
            services. You can control cookie settings through your browser
            preferences.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Contact</h2>
          <p className="text-muted-foreground">
            For privacy-related inquiries, please contact our Data Protection
            Officer at{" "}
            <a
              href="mailto:privacy@keza.co.ke"
              className="text-[#2E7D32] hover:underline"
            >
              privacy@keza.co.ke
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
