"use client";

import { useState, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Award,
  Stethoscope,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
} from "lucide-react";
import { CLINIC_CONFIG, PREP_GUIDES } from "@/lib/clinic-config";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function DoctorAndPrep() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [selectedPrepId, setSelectedPrepId] = useState(PREP_GUIDES[0].id);

  // WhatsApp Appointment Form State
  const [patientName, setPatientName] = useState("");
  const [scanType, setScanType] = useState("Ultrasound (USG / Sonography)");
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");

  const activePrep =
    PREP_GUIDES.find((g) => g.id === selectedPrepId) ?? PREP_GUIDES[0];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".reveal-block").forEach((el) => {
          gsap.from(el, {
            y: 36,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 84%",
            },
          });
        });
      });
    },
    { scope: sectionRef }
  );

  const handleWhatsAppBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = [
      `Hello ${CLINIC_CONFIG.name},`,
      `I would like to book an appointment:`,
      `• Patient Name: ${patientName || "Not provided"}`,
      `• Scan Needed: ${scanType}`,
      `• Preferred Date: ${preferredDate || "Earliest available"}`,
      notes ? `• Notes / Doctor Referral: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const url = `https://wa.me/${CLINIC_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(
      msg
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div ref={sectionRef} className="bg-surface">
      {/* SECTION 1: Doctor Authority (Google E-E-A-T) */}
      <section id="doctor" className="py-24 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="reveal-block grid lg:grid-cols-12 gap-10 items-center rounded-3xl bg-white p-7 sm:p-10 lg:p-12 shadow-xl shadow-brand-navy/5 border border-brand-navy/10">
            {/* Portrait Placeholder (Swap with next/image once portrait is ready) */}
            <div className="lg:col-span-5">
              <div className="relative aspect-4/5 rounded-2xl bg-linear-to-br from-brand-navy via-brand-navy-dark to-[#194c57] p-6 flex flex-col justify-between text-white overflow-hidden">
                <div className="dicom-grid-dark absolute inset-0 opacity-60" />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur text-xs font-bold tracking-wider uppercase">
                    Consultant Radiologist
                  </span>
                  <Stethoscope className="w-6 h-6 text-brand-teal" />
                </div>

                <div className="relative z-10 text-center my-auto py-8">
                  <div className="w-24 h-24 mx-auto rounded-full bg-white/10 border-2 border-brand-teal/60 flex items-center justify-center text-3xl font-extrabold text-brand-sky mb-4">
                    TP
                  </div>
                  <p className="text-xs font-mono text-brand-sky/80">
                    Replace with Dr. Tamanna Patel&apos;s portrait photo later
                  </p>
                </div>

                <div className="relative z-10 p-4 rounded-xl bg-white/10 backdrop-blur border border-white/10">
                  <p className="text-lg font-extrabold">
                    {CLINIC_CONFIG.doctor.name}
                  </p>
                  <p className="text-sm text-brand-sky font-semibold">
                    {CLINIC_CONFIG.doctor.degree}
                  </p>
                  <p className="text-xs font-mono text-slate-300 mt-1">
                    Reg. No. {CLINIC_CONFIG.doctor.regNo}
                  </p>
                </div>
              </div>
            </div>

            {/* Doctor Bio & Trust Credentials */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-brand-teal">
                <Award className="w-4 h-4" />
                Medical Leadership
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
                {CLINIC_CONFIG.doctor.name},{" "}
                <span className="text-brand-teal">
                  {CLINIC_CONFIG.doctor.degree}
                </span>
              </h2>

              <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                {CLINIC_CONFIG.doctor.bio}
              </p>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-surface border border-slate-200/80">
                  <p className="text-xs font-bold uppercase text-brand-teal">
                    Specialty &amp; Verification
                  </p>
                  <p className="text-sm font-bold text-brand-navy mt-1">
                    {CLINIC_CONFIG.doctor.role}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Medical Registration: {CLINIC_CONFIG.doctor.regNo}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-surface border border-slate-200/80">
                  <p className="text-xs font-bold uppercase text-brand-teal">
                    Diagnostic Focus
                  </p>
                  <p className="text-sm font-bold text-brand-navy mt-1">
                    Ultrasound (USG) &amp; Digital X-Ray
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Same-day clear reporting &amp; doctor-to-doctor clarity
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Interactive Patient Preparation Guide */}
      <section id="prep" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="reveal-block text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-brand-teal mb-3">
              Before Your Visit
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-navy">
              Patient Scan Preparation Guide
            </h2>
            <p className="text-slate-600 mt-3 text-sm sm:text-base">
              Select your scheduled imaging test below so your scan goes smoothly on the first visit.
            </p>
          </div>

          <div className="reveal-block max-w-4xl mx-auto">
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {PREP_GUIDES.map((guide) => (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedPrepId(guide.id)}
                  className={`px-5 py-3 rounded-2xl text-sm font-bold transition-all ${
                    selectedPrepId === guide.id
                      ? "bg-brand-navy text-white shadow-lg shadow-brand-navy/20"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-brand-teal"
                  }`}
                >
                  {guide.label}
                </button>
              ))}
            </div>

            <div className="rounded-3xl bg-white p-7 sm:p-10 border border-brand-navy/10 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <FileCheck2 className="w-6 h-6 text-brand-teal" />
                <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-brand-teal/15 text-brand-navy">
                  {activePrep.badge}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-brand-navy mb-6">
                {activePrep.headline}
              </h3>

              <ul className="space-y-4">
                {activePrep.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-slate-700 text-sm sm:text-base">
                    <CheckCircle2 className="w-5 h-5 text-brand-teal shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>

              {activePrep.id === "pregnancy" && (
                <div className="mt-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    <strong>PC-PNDT Act Notice:</strong> Pre-natal sex determination is strictly prohibited by law and is not performed at {CLINIC_CONFIG.name}.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: WhatsApp Appointment Builder & Clinic Location */}
      <section id="appointment" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="reveal-block grid lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Info Card */}
            <div className="lg:col-span-5 rounded-3xl bg-brand-navy text-white p-8 sm:p-10 flex flex-col justify-between shadow-2xl">
              <div className="space-y-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-sky">
                  Visit Shree Imaging Centre
                </p>
                <h2 className="text-3xl font-extrabold leading-tight">
                  Book Your USG or Digital X-Ray in Motipura, Himatnagar
                </h2>

                <div className="space-y-5 pt-2 text-sm text-slate-200">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-brand-sky shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white">Clinic Address</p>
                      <p className="mt-1 leading-relaxed">
                        {CLINIC_CONFIG.contact.addressLine1}
                        <br />
                        {CLINIC_CONFIG.contact.addressLine2}
                        <br />
                        {CLINIC_CONFIG.contact.cityStatePin}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock className="w-5 h-5 text-brand-sky shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white">Timings</p>
                      {CLINIC_CONFIG.hours.map((h) => (
                        <p key={h.days} className="mt-0.5">
                          <span className="text-white font-semibold">{h.days}:</span>{" "}
                          {h.time}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="w-5 h-5 text-brand-sky shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white">Direct Desk</p>
                      <a
                        href={`tel:${CLINIC_CONFIG.contact.phoneHref}`}
                        className="text-lg font-extrabold text-brand-sky hover:underline"
                      >
                        {CLINIC_CONFIG.contact.phoneDisplay}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            
              <a
                href={CLINIC_CONFIG.contact.googleMapsQuery}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors border border-white/15"
              >
                <MapPin className="w-4 h-4 text-brand-sky" />
                Open in Google Maps
              </a>
            </div>

            {/* Right WhatsApp Form */}
            <form
              onSubmit={handleWhatsAppBooking}
              className="lg:col-span-7 rounded-3xl bg-white p-8 sm:p-10 border border-brand-navy/10 shadow-xl space-y-5"
            >
              <div>
                <h3 className="text-2xl font-extrabold text-brand-navy">
                  Quick WhatsApp Appointment Request
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Fill in basic details to open a pre-filled WhatsApp message directly with our reception desk.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="patientName"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Patient Name *
                  </label>
                  <input
                    id="patientName"
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-teal focus:outline-none text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preferredDate"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="preferredDate"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-teal focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="scanType"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Select Diagnostic Modality
                </label>
                <select
                  id="scanType"
                  value={scanType}
                  onChange={(e) => setScanType(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-teal focus:outline-none text-sm bg-white"
                >
                  <option>Ultrasound (USG) — Abdomen / Pelvis / KUB</option>
                  <option>Ultrasound (USG) — Pregnancy / Obstetric Scan</option>
                  <option>Ultrasound (USG) — Thyroid / Small Parts</option>
                  <option>Digital X-Ray — Chest / Spine / Orthopedic</option>
                  <option>Other / Doctor Prescribed Scan</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="notes"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Referring Doctor or Scan Notes (Optional)
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="E.g., Referred by Dr. XYZ for Abdomen USG"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-brand-teal focus:outline-none text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-brand-teal hover:bg-[#3c878a] text-white font-extrabold text-sm sm:text-base shadow-lg shadow-brand-teal/25 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                Send Appointment via WhatsApp
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}