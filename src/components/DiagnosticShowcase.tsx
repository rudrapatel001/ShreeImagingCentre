"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Scan,
  Radio,
  ArrowUpRight,
  SlidersHorizontal,
  CheckCircle2,
} from "lucide-react";
import { USG_SERVICES, XRAY_SERVICES } from "@/lib/clinic-config";
import { SplitRadiologyCanvas } from "./RadiologyCanvas";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function DiagnosticShowcase() {
  const containerRef = useRef<HTMLElement>(null);
  const beamTweenRef = useRef<gsap.core.Tween | null>(null);
  const [activeTab, setActiveTab] = useState<"usg" | "xray">("usg");
  const [scanPosition, setScanPosition] = useState(52);

  const services = activeTab === "usg" ? USG_SERVICES : XRAY_SERVICES;

  // Clicking a tab smoothly sweeps the live beam AND switches the cards
  const handleSelectTab = (tab: "usg" | "xray") => {
    setActiveTab(tab);
    const targetPos = tab === "usg" ? 78 : 22;

    beamTweenRef.current?.kill();
    const proxy = { val: scanPosition };
    beamTweenRef.current = gsap.to(proxy, {
      val: targetPos,
      duration: 0.75,
      ease: "power3.inOut",
      onUpdate: () => setScanPosition(Math.round(proxy.val)),
    });
  };

  // Dragging the slider manually cancels any tab glide and syncs active tab past center
  const handleManualSlide = (val: number) => {
    beamTweenRef.current?.kill();
    setScanPosition(val);
    if (val >= 65 && activeTab !== "usg") setActiveTab("usg");
    if (val <= 35 && activeTab !== "xray") setActiveTab("xray");
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".showcase-header", {
          y: 30,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "all",
          scrollTrigger: {
            trigger: ".showcase-header",
            start: "top 86%",
          },
        });
      });
    },
    { scope: containerRef }
  );

  // Smooth card entrance whenever activeTab changes
  useGSAP(
    () => {
      gsap.fromTo(
        ".service-card",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { scope: containerRef, dependencies: [activeTab], revertOnUpdate: true }
  );

  return (
    <section
      ref={containerRef}
      id="services"
      className="py-24 lg:py-28 bg-white relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Synced Modality Switcher */}
        <div className="showcase-header flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-brand-teal mb-3">
              Core Diagnostic Modalities
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-brand-navy tracking-tight">
              Focused Expertise in{" "}
              <span className="text-brand-teal">USG</span> &amp;{" "}
              <span className="text-brand-sky">Digital X-Ray</span>
            </h2>
          </div>

          <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200 self-start">
            <button
              type="button"
              onClick={() => handleSelectTab("usg")}
              className={`cursor-pointer inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === "usg"
                  ? "bg-brand-navy text-white shadow-md"
                  : "text-slate-600 hover:text-brand-navy"
              }`}
            >
              <Radio className="w-4 h-4" />
              Ultrasound (USG)
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("xray")}
              className={`cursor-pointer inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === "xray"
                  ? "bg-brand-navy text-white shadow-md"
                  : "text-slate-600 hover:text-brand-navy"
              }`}
            >
              <Scan className="w-4 h-4" />
              Digital X-Ray
            </button>
          </div>
        </div>

        {/* Real-Life Anatomical Split-Beam Diagnostic Console */}
        <div className="mb-12 rounded-3xl bg-[#091229] text-white p-5 sm:p-7 lg:p-8 shadow-2xl border border-brand-navy/20 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <span className="font-mono text-xs text-brand-teal uppercase tracking-widest">
                Interactive Modality Lens &bull;{" "}
                {activeTab === "usg"
                  ? "Viewing B-Mode Sonography"
                  : "Viewing Digital Radiography"}
              </span>
              <h3 className="text-lg sm:text-xl font-bold mt-1">
                Slide or Switch Tabs: Live B-Mode Ultrasound vs. Chest PA Digital X-Ray
              </h3>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-mono text-brand-sky bg-white/5 px-3 py-1.5 rounded-lg border border-white/10 self-start sm:self-auto">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              BEAM POS: {scanPosition}%
            </div>
          </div>

          {/* Real-Life Dual Anatomical Canvas */}
          <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden border border-white/15 select-none bg-[#03070d]">
            <SplitRadiologyCanvas splitPercent={scanPosition} />

            {/* Floating Clinical Readout — Left (Ultrasound) */}
            <div
              className="pointer-events-none absolute bottom-4 left-4 max-w-[240px] sm:max-w-xs p-3.5 sm:p-4 rounded-xl bg-[#041118]/80 backdrop-blur-md border border-brand-teal/35 transition-opacity duration-300"
              style={{ opacity: scanPosition > 26 ? 1 : 0 }}
            >
              <span className="inline-block px-2 py-0.5 rounded bg-brand-teal/25 text-teal-200 font-mono text-[10px] font-bold mb-1.5">
                ULTRASOUND (B-MODE USG)
              </span>
              <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                100% Radiation-Free Soft-Tissue &amp; Obstetric Imaging
              </p>
              <p className="hidden sm:block text-[11px] text-slate-300 mt-1">
                Real-time liver, gallbladder, renal &amp; fetal visualization with high-frequency probes.
              </p>
            </div>

            {/* Floating Clinical Readout — Right (Digital X-Ray) */}
            <div
              className="pointer-events-none absolute bottom-4 right-4 max-w-[240px] sm:max-w-xs p-3.5 sm:p-4 rounded-xl bg-[#071024]/80 backdrop-blur-md border border-brand-sky/35 text-right transition-opacity duration-300"
              style={{ opacity: scanPosition < 74 ? 1 : 0 }}
            >
              <span className="inline-block px-2 py-0.5 rounded bg-brand-sky/25 text-sky-200 font-mono text-[10px] font-bold mb-1.5">
                DIGITAL X-RAY (PA VIEW)
              </span>
              <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                High-Contrast Skeletal &amp; Thoracic Clarity
              </p>
              <p className="hidden sm:block text-[11px] text-slate-300 mt-1">
                Sharp cortical bone, lung field &amp; cardiac silhouette detail at optimized low dose.
              </p>
            </div>

            {/* Glowing Vertical Scan Beam Divider */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-brand-teal shadow-[0_0_24px_4px_rgba(76,157,160,0.95)] pointer-events-none z-20"
              style={{ left: `${scanPosition}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white text-brand-navy font-extrabold flex items-center justify-center shadow-xl border-2 border-brand-teal text-sm">
                ↔
              </div>
            </div>

            {/* Full-Area Touch/Mouse Range Overlay */}
            <input
              type="range"
              min={8}
              max={92}
              value={scanPosition}
              onChange={(e) => handleManualSlide(Number(e.target.value))}
              aria-label="Slide diagnostic beam between Ultrasound and Digital X-Ray"
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
            />
          </div>
        </div>

        {/* Active Modality Service Cards */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl sm:text-2xl font-extrabold text-brand-navy">
            {activeTab === "usg"
              ? "Ultrasound (USG / Sonography) Scans"
              : "Digital X-Ray (DR) Examinations"}
          </h3>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-brand-teal/15 text-brand-navy">
            {services.length} Core Studies
          </span>
        </div>

        <div key={activeTab} className="grid md:grid-cols-2 gap-6">
          {services.map((item) => (
            <div
              key={item.code}
              className="service-card group rounded-3xl p-7 bg-surface border border-brand-navy/10 hover:border-brand-teal/60 hover:bg-white hover:shadow-xl hover:shadow-brand-navy/5 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-brand-navy/5 text-brand-navy">
                  {item.code}
                </span>
                <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-brand-teal group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <h4 className="text-xl font-extrabold text-brand-navy mb-2">
                {item.title}
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {item.summary}
              </p>
              <div className="pt-4 border-t border-slate-200/70 flex items-start gap-2 text-xs font-semibold text-brand-navy/80">
                <CheckCircle2 className="w-4 h-4 text-brand-teal shrink-0 mt-0.5" />
                <span>{item.prepNote}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Dedicated SEO Route Link */}
        <div className="mt-10 text-center">
          <Link
            href={
              activeTab === "usg"
                ? "/services/ultrasound-sonography"
                : "/services/digital-xray"
            }
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-brand-navy/5 hover:bg-brand-navy text-brand-navy hover:text-white font-bold text-sm transition-all"
          >
            Explore Full{" "}
            {activeTab === "usg"
              ? "Ultrasound & Sonography"
              : "Digital X-Ray"}{" "}
            Guide &amp; FAQs
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}