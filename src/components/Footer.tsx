import Link from "next/link";
import { Phone, Mail, MapPin, ShieldAlert } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { CLINIC_CONFIG } from "@/lib/clinic-config";

export function Footer() {
  return (
    <footer className="bg-brand-navy-dark text-slate-300 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mandatory Indian PC-PNDT Act Notice */}
        <div className="mb-12 p-5 rounded-2xl bg-white/5 border border-brand-teal/30 flex items-start gap-3.5 text-xs sm:text-sm text-slate-200">
          <ShieldAlert className="w-5 h-5 text-brand-teal shrink-0 mt-0.5" />
          <p>
            <strong className="text-white">PC-PNDT Act Compliance:</strong> Pre-natal sex determination is strictly prohibited under the PC-PNDT Act, 1994 and is strictly not performed at {CLINIC_CONFIG.name}. Valid Government Photo ID and a Doctor&apos;s Referral Slip are mandatory for all Obstetric / Pregnancy Ultrasound scans.
          </p>
        </div>

        <div className="grid md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo className="w-10 h-10 bg-white rounded-xl p-1" />
              <div>
                <p className="text-lg font-extrabold text-white tracking-tight">
                  {CLINIC_CONFIG.name}
                </p>
                <p className="text-xs text-brand-teal font-semibold">
                  {CLINIC_CONFIG.tagline}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Headed by {CLINIC_CONFIG.doctor.name}, {CLINIC_CONFIG.doctor.degree} ({CLINIC_CONFIG.doctor.role}, Reg. No. {CLINIC_CONFIG.doctor.regNo}). Dedicated Ultrasound (USG) &amp; Digital X-Ray services in Himatnagar.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-sky">
              Quick Links
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/services/ultrasound-sonography"
                  className="hover:text-white transition-colors"
                >
                  Ultrasound / Sonography (USG)
                </Link>
              </li>
              <li>
                <Link
                  href="/services/digital-xray"
                  className="hover:text-white transition-colors"
                >
                  Digital X-Ray
                </Link>
              </li>
              <li>
                <Link href="/#prep" className="hover:text-white transition-colors">
                  Patient Preparation Guide
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-sky">
              Contact &amp; Location
            </p>
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-brand-teal shrink-0 mt-1" />
              <span>{CLINIC_CONFIG.contact.fullAddress}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-brand-teal shrink-0" />
              <a
                href={`tel:${CLINIC_CONFIG.contact.phoneHref}`}
                className="font-bold text-white hover:text-brand-sky"
              >
                {CLINIC_CONFIG.contact.phoneDisplay}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-brand-teal shrink-0" />
              <a
                href={`mailto:${CLINIC_CONFIG.contact.email}`}
                className="hover:text-white break-all"
              >
                {CLINIC_CONFIG.contact.email}
              </a>
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; 2026 {CLINIC_CONFIG.name}. All rights reserved.
          </p>
          <p>Motipura, Himatnagar &bull; Sabarkantha, Gujarat</p>
        </div>
      </div>
    </footer>
  );
}