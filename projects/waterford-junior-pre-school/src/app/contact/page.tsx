import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { SectionWrapper } from "@/components/section-wrapper";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Speak with the school office at Waterford Junior & Pre-School for visits, admissions, and general school questions.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        heading="Speak with the school office."
      />

      {/* Contact details + form */}
      <SectionWrapper className="grid items-start gap-[clamp(28px,6vw,76px)] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <p className="mb-3 text-[0.78rem] font-black uppercase tracking-wide text-waterford-gold-dark">
            Get in Touch
          </p>
          <h2 className="m-0 text-[clamp(2rem,5vw,3.45rem)] leading-[1.08]">
            We are ready to help with visits, admissions, and general school
            questions.
          </h2>
          <div className="mt-[26px] grid gap-3">
            {[
              {
                label: "Phone / WhatsApp",
                value: "+263 775 444 415",
                href: "https://wa.me/263775444415",
              },
              {
                label: "Email",
                value: "waterfordjunior@gmail.com",
                href: "mailto:waterfordjunior@gmail.com",
              },
              {
                label: "Office Hours",
                value: "Monday to Friday, 8:00 AM to 4:00 PM",
              },
              { label: "Location", value: "Budiriro, Harare, Zimbabwe" },
            ].map((item) => (
              <div
                key={item.label}
                className="grid gap-0.5 border-b border-waterford-line py-4"
              >
                <strong>{item.label}</strong>
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="text-waterford-muted hover:text-waterford-gold transition-colors"
                  >
                    {item.value}
                  </a>
                ) : (
                  <span className="text-waterford-muted">{item.value}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <ContactForm />
      </SectionWrapper>

      {/* Map placeholder */}
      <section className="grid min-h-[320px] items-center border-t-[8px] border-waterford-gold bg-[linear-gradient(rgba(0,0,0,0.78),rgba(0,0,0,0.78)),repeating-linear-gradient(45deg,#111_0_24px,#181818_24px_48px)] text-waterford-white">
        <SectionWrapper as="div">
          <p className="mb-3 text-[0.78rem] font-black uppercase tracking-wide text-waterford-gold">
            Visit Waterford
          </p>
          <h2 className="m-0 text-[clamp(2rem,5vw,3.45rem)] leading-[1.08]">
            Campus location map
          </h2>
        </SectionWrapper>
      </section>
    </>
  );
}
