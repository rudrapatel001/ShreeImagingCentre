import type { Metadata } from "next";
import Link from "next/link";
import { Phone, ArrowLeft, CheckCircle2 } from "lucide-react";
import { CLINIC_CONFIG, XRAY_SERVICES } from "@/lib/clinic-config";

export const metadata: Metadata = {
  title: "Digital X-Ray Centre in Motipura, Himatnagar",
  description:
    "Low-dose, high-clarity Digital X-Ray imaging for Chest, Spine, Orthopedic & Joint evaluations by Dr. Tamanna Patel, M.D. (Radiodiagnosis) at Shree Imaging Centre, Himatnagar.",
  alternates: { canonical: "/services/digital-xray" },
};

const XRAY_FAQS = [
  {
    q: "Do I need any fasting before a Digital X-Ray?",
    a: "No fasting is required for routine Chest, Spine, Joint, or Extremity Digital X-Rays. You can eat and drink normally before your appointment.",
  },
  {
    q: "How long does a Digital X-Ray take?",
    a: "The actual imaging takes just a few minutes, and digital processing allows rapid evaluation and clear reporting by Dr. Tamanna Patel.",
  },
  {
    q: "What should I inform the staff before an X-Ray?",
    a: "Please inform the radiologist or technician immediately if you are pregnant or think you might be pregnant, and remove metallic jewelry around the area being scanned.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: XRAY_FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function DigitalXrayPage() {
  return (
    <div className="pt-32 pb-24 bg-surface min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-brand-teal hover:text-brand-navy"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="space-y-4">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-sky/20 text-brand-navy text-xs font-extrabold uppercase tracking-wider">
            High-Clarity Low-Dose Radiography
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-brand-navy tracking-tight">
            Digital X-Ray Services in Himatnagar
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Sharp digital radiography with prompt specialist interpretation by{" "}
            <strong className="text-brand-navy">
              {CLINIC_CONFIG.doctor.name}, {CLINIC_CONFIG.doctor.degree}
            </strong>{" "}
            at {CLINIC_CONFIG.name}, Motipura.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {XRAY_SERVICES.map((s) => (
            <div
              key={s.code}
              className="rounded-3xl bg-white p-7 border border-brand-navy/10 shadow-sm"
            >
              <span className="font-mono text-xs font-bold text-brand-sky">
                {s.code}
              </span>
              <h2 className="text-xl font-extrabold text-brand-navy mt-1 mb-2">
                {s.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {s.summary}
              </p>
              <p className="text-xs font-semibold text-brand-navy flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                {s.prepNote}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold text-brand-navy">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {XRAY_FAQS.map((item) => (
              <div
                key={item.q}
                className="p-6 rounded-2xl bg-white border border-slate-200"
              >
                <h3 className="font-bold text-brand-navy">{item.q}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-brand-navy text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-extrabold">Walk-In &amp; Scheduled Digital X-Rays</h2>
            <p className="text-sm text-slate-300 mt-1">
              Call us before visiting for quick turnaround and directions.
            </p>
          </div>
          <a
            href={`tel:${CLINIC_CONFIG.contact.phoneHref}`}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-teal hover:bg-[#3d888b] text-white font-bold text-sm shrink-0"
          >
            <Phone className="w-4 h-4" />
            Call: {CLINIC_CONFIG.contact.phoneDisplay}
          </a>
        </div>
      </div>
    </div>
  );
}