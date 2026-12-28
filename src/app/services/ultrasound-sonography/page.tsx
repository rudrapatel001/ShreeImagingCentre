import type { Metadata } from "next";
import Link from "next/link";
import { Phone, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { CLINIC_CONFIG, USG_SERVICES } from "@/lib/clinic-config";

export const metadata: Metadata = {
  title: "Ultrasound & Sonography (USG) Centre in Motipura, Himatnagar",
  description:
    "Accurate Abdomen, Pelvis, KUB, Small Parts & Obstetric Pregnancy Ultrasound (USG) scans performed by Dr. Tamanna Patel, M.D. (Radiodiagnosis) at Shree Imaging Centre, Himatnagar.",
  alternates: { canonical: "/services/ultrasound-sonography" },
};

const USG_FAQS = [
  {
    q: "Do I need to fast before an abdominal ultrasound?",
    a: "Yes. Fasting for 6 to 8 hours prior to an Upper Abdomen USG helps minimize bowel gas and ensures clear visualization of the gallbladder and liver. Plain water is permitted.",
  },
  {
    q: "What documents are mandatory for a Pregnancy USG scan?",
    a: "Under the PC-PNDT Act, a valid Government Photo ID (Aadhaar, PAN, or Voter ID) of the expecting mother and an original Doctor's Referral Slip are strictly mandatory.",
  },
  {
    q: "Is Ultrasound (USG) safe during pregnancy?",
    a: "Yes. Ultrasound uses high-frequency sound waves and involves zero ionizing radiation, making it safe for maternal and fetal health evaluations.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: USG_FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function UltrasoundPage() {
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
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-teal/15 text-brand-navy text-xs font-extrabold uppercase tracking-wider">
            Radiation-Free Diagnostic Imaging
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-brand-navy tracking-tight">
            Ultrasound &amp; Sonography (USG) in Himatnagar
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Performed and reported directly by{" "}
            <strong className="text-brand-navy">
              {CLINIC_CONFIG.doctor.name}, {CLINIC_CONFIG.doctor.degree}
            </strong>{" "}
            at {CLINIC_CONFIG.name}, Motipura, Himatnagar.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {USG_SERVICES.map((s) => (
            <div
              key={s.code}
              className="rounded-3xl bg-white p-7 border border-brand-navy/10 shadow-sm"
            >
              <span className="font-mono text-xs font-bold text-brand-teal">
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

        <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-950">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p>
            <strong>PC-PNDT Act Notice:</strong> Pre-natal sex determination is strictly prohibited by law and is not performed at {CLINIC_CONFIG.name}. Please carry a valid Govt. Photo ID &amp; Doctor&apos;s Referral Slip for pregnancy scans.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold text-brand-navy">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {USG_FAQS.map((item) => (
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
            <h2 className="text-xl font-extrabold">Need an Ultrasound Appointment?</h2>
            <p className="text-sm text-slate-300 mt-1">
              Call our reception desk for prep instructions and slot confirmation.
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