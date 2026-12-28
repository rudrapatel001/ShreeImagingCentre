"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Phone, MapPin, ArrowRight } from "lucide-react";
import { CLINIC_CONFIG } from "@/lib/clinic-config";

const MedicalMachines3D = dynamic(
  () => import("./MedicalMachines3D").then((mod) => mod.MedicalMachines3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-80 sm:h-96 lg:h-104 flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-brand-teal/30 border-t-brand-teal animate-spin" />
      </div>
    ),
  }
);

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Optimized Acoustic / Ultrasound Wave Background (Auto-Paused Off-Screen)
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let width = 0;
    let height = 0;
    let mouseX = 0;
    let mouseY = 0;
    let time = 0;
    let lastFrameTime = performance.now();

    const waves = [
      { amp: 24, freq: 0.008, speed: 0.025, color: "rgba(36, 54, 115, 0.14)", yOffset: 0.62 },
      { amp: 34, freq: 0.006, speed: 0.018, color: "rgba(76, 157, 160, 0.22)", yOffset: 0.68 },
      { amp: 18, freq: 0.011, speed: 0.032, color: "rgba(92, 167, 212, 0.20)", yOffset: 0.74 },
    ];

    const resize = () => {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      if (width < 10 || height < 10) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (mouseX === 0 && mouseY === 0) {
        mouseX = width * 0.7;
        mouseY = height * 0.45;
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      time += dt;

      if (width >= 10 && height >= 10) {
        ctx.clearRect(0, 0, width, height);

        for (let r = 1; r <= 5; r++) {
          const radius = ((time * 28 + r * 75) % 380) + 20;
          const alpha = Math.max(0, 0.16 * (1 - radius / 400));
          ctx.beginPath();
          ctx.arc(mouseX, mouseY, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(76, 157, 160, ${alpha})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        waves.forEach((w) => {
          ctx.beginPath();
          for (let x = 0; x <= width; x += 10) {
            const distToMouse = Math.abs(x - mouseX);
            const boost = Math.max(0, 1 - distToMouse / 260) * 18;
            const y =
              height * w.yOffset +
              Math.sin(x * w.freq + time * w.speed * 45) * (w.amp + boost) +
              Math.cos(x * w.freq * 0.5 - time * 0.8) * 10;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = w.color;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      }

      if (isInView && isTabVisible && !reducedMotion) {
        animId = requestAnimationFrame(drawFrame);
      } else {
        animId = 0;
      }
    };

    const syncLoop = () => {
      const shouldRun = isInView && isTabVisible && !reducedMotion;
      if (shouldRun && animId === 0) {
        lastFrameTime = performance.now();
        animId = requestAnimationFrame(drawFrame);
      } else if (!shouldRun && animId !== 0) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const handleMove = (e: MouseEvent) => {
      if (!isInView) return;
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        syncLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(section);

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) drawFrame(performance.now());
    });
    ro.observe(canvas);

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    resize();
    if (reducedMotion) {
      drawFrame(performance.now());
    } else {
      syncLoop();
    }

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // GSAP Entrance & Scroll Parallax (H1 stays visible on load for fast LCP)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-stagger", {
          y: 26,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform",
        });

        gsap.to(".hero-parallax-hud", {
          yPercent: -14,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[92vh] pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden dicom-grid flex items-center"
    >
      {/* Interactive Wave Background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      {/* Ambient Gradients */}
      <div
        className="absolute -top-24 -right-24 w-130 h-130 rounded-full bg-brand-teal/15 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 -left-24 w-105 h-105 rounded-full bg-brand-navy/10 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: SEO-First Copy */}
          <div className="lg:col-span-6 xl:col-span-7 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-brand-teal/30 shadow-sm text-xs sm:text-sm font-bold text-brand-navy">
              <span className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
              Motipura, Himatnagar &bull; MD Radiologist Led
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-brand-navy leading-[1.08]">
              Precision In Imaging,{" "}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-brand-teal via-brand-sky to-brand-navy">
                Compassion In Care.
              </span>
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Welcome to <strong className="text-brand-navy">{CLINIC_CONFIG.name}</strong> —
              a dedicated diagnostic centre for{" "}
              <strong className="text-slate-900">Ultrasound (USG / Sonography)</strong> and{" "}
              <strong className="text-slate-900">Digital X-Ray</strong>, personally headed by{" "}
              <strong className="text-brand-navy">
                <span className="inline-block whitespace-nowrap">
                  {CLINIC_CONFIG.doctor.name.replace(/ /g, "\u00A0")}
                </span>
                , {CLINIC_CONFIG.doctor.degree}
              </strong>
              .
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
              <a
                href={`tel:${CLINIC_CONFIG.contact.phoneHref}`}
                className="inline-flex items-center gap-2.5 px-6 py-4 rounded-2xl bg-brand-navy text-white font-bold text-sm sm:text-base shadow-xl shadow-brand-navy/25 hover:bg-brand-navy-dark transition-all hover:-translate-y-0.5"
              >
                <Phone className="w-5 h-5 text-brand-sky" />
                Call: {CLINIC_CONFIG.contact.phoneDisplay}
              </a>

              <a
                href={`https://wa.me/${CLINIC_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(
                  `Hello ${CLINIC_CONFIG.name}, I would like to book an appointment for an Ultrasound (USG) / Digital X-Ray.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white text-brand-navy font-bold text-sm sm:text-base border border-brand-navy/15 shadow-sm hover:border-brand-teal hover:bg-brand-teal/5 transition-all"
              >
                Book via WhatsApp
                <ArrowRight className="w-4 h-4 text-brand-teal" />
              </a>
              <a
                href={CLINIC_CONFIG.contact.googleMapsQuery}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-bold text-slate-700 hover:text-brand-navy transition-colors"
              >
                <MapPin className="w-4 h-4 text-brand-teal" />
                Directions
              </a>
            </div>

            {/* Trust Strip */}
            <div className="hero-stagger pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-brand-navy/10">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                  Consultant
                </p>
                <p className="text-sm font-bold text-brand-navy mt-0.5">
                  {CLINIC_CONFIG.doctor.name}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                  Registration
                </p>
                <p className="text-sm font-bold text-brand-navy mt-0.5">
                  Reg. No. {CLINIC_CONFIG.doctor.regNo}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                  Modalities
                </p>
                <p className="text-sm font-bold text-brand-navy mt-0.5">
                  USG &amp; Digital X-Ray
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Floating 3D Samsung V8 USG & Digital X-Ray Machines */}
          <div className="lg:col-span-6 xl:col-span-5 hero-parallax-hud">
            <MedicalMachines3D />
          </div>
        </div>
      </div>
    </section>
  );
}