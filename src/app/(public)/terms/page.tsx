export default function TermsPage() {
  return (
    <div className="container py-16 max-w-3xl mx-auto">
      <h1 className="text-4xl font-bold tracking-tight mb-8">
        Terms of Service
      </h1>

      <div className="prose prose-gray max-w-none space-y-8">
        <p className="text-muted-foreground">
          Last updated: February 2026
        </p>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground">
            By accessing or using the Keza platform, you agree to be bound by
            these Terms of Service. If you do not agree to these terms, please do
            not use our services. Keza reserves the right to update these terms
            at any time, and continued use constitutes acceptance of any changes.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">2. Eligibility</h2>
          <p className="text-muted-foreground">
            You must be at least 18 years of age and a resident of Kenya or an
            eligible East African country to use Keza. You must complete the
            Know Your Customer (KYC) verification process before making any
            investments on the platform.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">3. Investment Risks</h2>
          <p className="text-muted-foreground">
            Investing in startups and SMEs carries significant risk. You may lose
            some or all of your investment. Past performance does not guarantee
            future results. Keza does not provide investment advice. AI-generated
            insights and risk scores are for informational purposes only and
            should not be relied upon as the sole basis for investment decisions.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">4. Platform Services</h2>
          <p className="text-muted-foreground">
            Keza provides a platform for connecting investors with businesses
            seeking capital through crowdfunding. We facilitate the investment
            process, including KYC verification, payment processing, and
            portfolio management. We are not a broker-dealer, investment advisor,
            or bank.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">5. Escrow & Payments</h2>
          <p className="text-muted-foreground">
            All investment funds are held in escrow accounts managed by KCB Bank
            until funding targets are met. If a campaign does not reach its
            funding goal within the specified period, all funds will be returned
            to investors. Payment processing is facilitated through M-Pesa, KCB
            Bank, and card payment providers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">6. Secondary Marketplace</h2>
          <p className="text-muted-foreground">
            The secondary marketplace allows investors to list and trade shares
            with other verified investors. All trades are subject to platform
            fees and regulatory requirements. Keza does not guarantee liquidity
            or specific pricing for shares listed on the secondary marketplace.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">7. User Responsibilities</h2>
          <p className="text-muted-foreground">
            You are responsible for maintaining the confidentiality of your
            account credentials. You agree to provide accurate and truthful
            information during registration and KYC verification. Any
            fraudulent activity will result in immediate account suspension.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            8. Intellectual Property
          </h2>
          <p className="text-muted-foreground">
            All content on the Keza platform, including text, graphics, logos,
            and software, is the property of Keza and protected by intellectual
            property laws. You may not reproduce, distribute, or create
            derivative works without our express written consent.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">9. Limitation of Liability</h2>
          <p className="text-muted-foreground">
            Keza shall not be liable for any indirect, incidental, special, or
            consequential damages arising from your use of the platform or any
            investment made through the platform. Our total liability shall not
            exceed the fees paid by you to Keza in the twelve months preceding
            the claim.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">10. Governing Law</h2>
          <p className="text-muted-foreground">
            These terms shall be governed by and construed in accordance with the
            laws of the Republic of Kenya. Any disputes shall be resolved
            through arbitration in Nairobi, Kenya, in accordance with the rules
            of the Nairobi Centre for International Arbitration.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Contact</h2>
          <p className="text-muted-foreground">
            For questions about these terms, please contact us at{" "}
            <a
              href="mailto:legal@keza.co.ke"
              className="text-[#2E7D32] hover:underline"
            >
              legal@keza.co.ke
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
