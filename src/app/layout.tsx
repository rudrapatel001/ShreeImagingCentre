import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CLINIC_CONFIG } from "@/lib/clinic-config";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(CLINIC_CONFIG.siteUrl),
  title: {
    default: `${CLINIC_CONFIG.name} | Ultrasound (USG) & Digital X-Ray in Himatnagar`,
    template: `%s | ${CLINIC_CONFIG.name}, Himatnagar`,
  },
  description: `${CLINIC_CONFIG.name} in Motipura, Himatnagar led by ${CLINIC_CONFIG.doctor.name}, ${CLINIC_CONFIG.doctor.degree}. Precision Ultrasound (USG / Sonography) & Digital X-Ray with compassionate care.`,
  keywords: [
    "Shree Imaging Centre Himatnagar",
    "Dr Tamanna Patel Radiologist",
    "Sonography centre in Himatnagar",
    "Ultrasound clinic Motipura Himatnagar",
    "Digital X-Ray Himatnagar",
    "MD Radiologist Sabarkantha",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${CLINIC_CONFIG.name} | ${CLINIC_CONFIG.doctor.name}, ${CLINIC_CONFIG.doctor.degree}`,
    description: `${CLINIC_CONFIG.tagline}. Ultrasound (USG) & Digital X-Ray in Motipura, Himatnagar.`,
    locale: "en_IN",
    type: "website",
    siteName: CLINIC_CONFIG.name,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "DiagnosticLab",
  name: CLINIC_CONFIG.name,
  slogan: CLINIC_CONFIG.tagline,
  url: CLINIC_CONFIG.siteUrl,
  hasMap: CLINIC_CONFIG.contact.googleMapsQuery,
  telephone: CLINIC_CONFIG.contact.phoneHref,
  email: CLINIC_CONFIG.contact.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${CLINIC_CONFIG.contact.addressLine1} ${CLINIC_CONFIG.contact.addressLine2}`,
    addressLocality: "Himatnagar",
    addressRegion: "Gujarat",
    postalCode: "383001",
    addressCountry: "IN",
  },
  medicalSpecialty: "Radiography",
  availableService: [
    { "@type": "MedicalTest", name: "Ultrasound (USG / Sonography)" },
    { "@type": "MedicalTest", name: "Digital X-Ray" },
  ],
  employee: {
    "@type": "Physician",
    name: CLINIC_CONFIG.doctor.name,
    jobTitle: CLINIC_CONFIG.doctor.role,
    honorificSuffix: CLINIC_CONFIG.doctor.degree,
    identifier: `Reg. No. ${CLINIC_CONFIG.doctor.regNo}`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="bg-surface text-slate-900 antialiased font-sans selection:bg-brand-teal/25 selection:text-brand-navy">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScroll>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}