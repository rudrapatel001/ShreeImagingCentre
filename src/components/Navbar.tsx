"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Orbitron } from "next/font/google";
import { Phone, Menu, X, Calendar } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { CLINIC_CONFIG } from "@/lib/clinic-config";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["800"],
  display: "swap",
});

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Ultrasound (USG)", href: "/services/ultrasound-sonography" },
  { label: "Digital X-Ray", href: "/services/digital-xray" },
  { label: "Dr. Tamanna Patel", href: "/#doctor" },
  { label: "Patient Prep", href: "/#prep" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/85 backdrop-blur-xl border-b border-brand-navy/10 shadow-sm py-2.5"
          : "bg-white/60 backdrop-blur-md py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3">
          <BrandLogo className="w-11 h-11 sm:w-12 sm:h-12 shrink-0" />
          <div className="inline-flex flex-col justify-center leading-none">
            <span
              className={`${orbitron.className} block text-[22px] sm:text-[27px] font-extrabold tracking-[0.08em] leading-[0.86] text-brand-navy`}
            >
              SHREE
            </span>
            <span className="block text-[9.5px] sm:text-[11.5px] font-extrabold tracking-[0.155em] leading-none text-brand-sky uppercase mt-1">
              Imaging Centre
            </span>
            <span className="flex items-center gap-1 sm:gap-1.5 w-full mt-1">
              <span className="h-px flex-1 bg-brand-teal/70" aria-hidden="true" />
              <span className="text-[6px] sm:text-[7px] font-semibold tracking-[0.01em] text-brand-teal whitespace-nowrap leading-none">
                Precision In Imaging, Compassion In Care
              </span>
              <span className="h-px flex-1 bg-brand-teal/70" aria-hidden="true" />
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-slate-700 hover:text-brand-navy transition-colors relative after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-brand-teal after:transition-all hover:after:w-full"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={`tel:${CLINIC_CONFIG.contact.phoneHref}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-bold text-brand-navy bg-brand-navy/5 hover:bg-brand-navy/10 transition-colors"
          >
            <Phone className="w-4 h-4 text-brand-teal" />
            {CLINIC_CONFIG.contact.phoneDisplay}
          </a>
          <Link
            href="/#appointment"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold text-white bg-brand-navy hover:bg-brand-navy-dark shadow-md shadow-brand-navy/20 transition-all hover:-translate-y-0.5"
          >
            <Calendar className="w-4 h-4 text-brand-sky" />
            Book Scan
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="lg:hidden p-2 rounded-xl text-brand-navy hover:bg-brand-navy/5"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 pt-3 pb-6 shadow-xl">
          <div className="flex flex-col space-y-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-brand-teal/10 hover:text-brand-navy"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-2 gap-3">
              <a
                href={`tel:${CLINIC_CONFIG.contact.phoneHref}`}
                className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-brand-teal/15 text-brand-navy"
              >
                <Phone className="w-4 h-4" /> Call Now
              </a>
              <Link
                href="/#appointment"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-brand-navy text-white"
              >
                <Calendar className="w-4 h-4" /> Book Scan
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}