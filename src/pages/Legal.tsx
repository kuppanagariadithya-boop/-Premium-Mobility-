import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function PrivacyPolicy() {
  useDocumentMeta({
    title: 'Privacy Policy | Code with Adithya',
    description: 'Privacy Policy template for Code with Adithya Car Rental Agency.',
    canonicalPath: '/privacy',
  });

  return (
    <div className="pt-32 pb-24 bg-[#101114] min-h-screen">
      <div className="cwa-container max-w-3xl space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
          Legal Documentation
        </p>
        <h1 className="font-display text-4xl font-bold text-white">Privacy Policy</h1>
        <p className="text-sm text-[#A1A5AD]">
          Template Notice: Customize this Privacy Policy with your registered legal entity details
          and local data-protection counsel before public commercial launch.
        </p>

        <div className="cwa-card-dark rounded-2xl p-7 space-y-5 text-sm text-[#C5C9D0] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-white">1. Information Collected</h2>
            <p>
              When you submit a booking request, register a customer account, or contact us, we
              collect contact details (name, email address, phone number), rental preferences, and
              optional driving licence identifiers solely to evaluate and coordinate your rental
              inquiry.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-white">2. Credential Security</h2>
            <p>
              Account passwords are salted and hashed on the server prior to storage and are never
              stored in plain text.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-white">3. Data Usage &amp; Contact</h2>
            <p>
              Submitted contact inquiries and booking requests are reviewed exclusively by authorized
              agency staff to coordinate vehicle availability and customer support.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsConditions() {
  useDocumentMeta({
    title: 'Terms & Conditions | Code with Adithya',
    description: 'Rental Terms and Conditions template for Code with Adithya Car Rental Agency.',
    canonicalPath: '/terms',
  });

  return (
    <div className="pt-32 pb-24 bg-[#101114] min-h-screen">
      <div className="cwa-container max-w-3xl space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
          Legal Documentation
        </p>
        <h1 className="font-display text-4xl font-bold text-white">Terms &amp; Conditions</h1>
        <p className="text-sm text-[#A1A5AD]">
          Template Notice: Update security deposit terms, mileage caps, fuel policy, and
          jurisdiction clauses prior to commercial operation.
        </p>

        <div className="cwa-card-dark rounded-2xl p-7 space-y-5 text-sm text-[#C5C9D0] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-white">
              1. Booking Requests vs. Confirmed Reservations
            </h2>
            <p>
              Submitting an online booking request issues a unique tracking reference and places the
              request in Pending status. A reservation is confirmed only after our team verifies
              vehicle availability, customer eligibility documents, and applicable payment terms.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-white">
              2. Driver Eligibility &amp; Documentation
            </h2>
            <p>
              Self-drive renters must present an original valid driving licence and government-issued
              photo identification at vehicle handover.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-white">
              3. Pricing &amp; Cancellations
            </h2>
            <p>
              Estimated daily tariffs shown on the website exclude applicable taxes, tolls, fuel,
              and refundable security deposits unless explicitly stated in your confirmed rental
              agreement.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

