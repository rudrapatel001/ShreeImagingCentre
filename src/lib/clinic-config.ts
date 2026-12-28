export const CLINIC_CONFIG = {
  siteUrl: "https://shreeimagingcentre.in", // Update once domain is purchased
  name: "Shree Imaging Centre",
  tagline: "Precision In Imaging, Compassion In Care",
  doctor: {
    name: "Dr. Tamanna Patel",
    degree: "M.D. (Radiodiagnosis)",
    role: "Consultant Radiologist",
    regNo: "G-39233",
    bio: "Committed to accurate, timely diagnostic reporting with patient-first care. Every Ultrasound (USG) and Digital X-Ray study is personally evaluated to support confident clinical decisions for referring physicians and patients across Himatnagar and Sabarkantha.",
  },
  contact: {
    phoneDisplay: "94090 15099",
    phoneHref: "+919409015099",
    whatsappNumber: "919409015099",
    email: "shreeimagingcentre@gmail.com",
    addressLine1: "Shop No. 2, Ground Floor, Sunflower Complex,",
    addressLine2: "Near GETCO-UGVCL Office, Motipura,",
    cityStatePin: "Himatnagar-383001 (S.K.) Gujarat, India.",
    fullAddress:
      "Shop No. 2, Ground Floor, Sunflower Complex, Near GETCO-UGVCL Office, Motipura, Himatnagar-383001 (S.K.) Gujarat, India.",
    plusCode: "HXJ6+8RP",
    googleMapsQuery:
      "https://www.google.com/maps/search/?api=1&query=Sunflower+Complex+Motipura+Himatnagar&query_place_id=ChIJOazxJAC5XTkRbKUbAL8JTYI",
    mapEmbedSrc:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.6491046279557!2d72.95866347478712!3d23.581042795258305!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395db90024f1ac39%3A0x824d09bf001ba56c!2sSunflower%20complex!5e0!3m2!1sen!2sin!4v1798459597982!5m2!1sen!2sin",
  },
  // Placeholder timings — update after confirming with Dr. Tamanna Patel
  hours: [
    { days: "Monday – Saturday", time: "9:00 AM – 8:00 PM (Update Later)" },
    { days: "Sunday", time: "By Prior Appointment / Emergency Only" },
  ],
};

export const USG_SERVICES = [
  {
    title: "Abdomen & Pelvis USG",
    code: "USG-ABD",
    summary:
      "High-resolution real-time imaging of liver, gallbladder, kidneys, pancreas, spleen, and pelvic organs.",
    prepNote: "6–8 hours fasting & moderately full bladder recommended.",
  },
  {
    title: "Obstetric & Pregnancy Scans",
    code: "USG-OBS",
    summary:
      "Early viability, NT/NB screening, anomaly scan, fetal growth monitoring, and amniotic fluid evaluation.",
    prepNote: "Bring Doctor Referral Slip & valid Govt. Photo ID (Form F mandatory).",
  },
  {
    title: "Small Parts & Soft Tissue",
    code: "USG-SPT",
    summary:
      "High-frequency linear probe evaluation for thyroid, neck swellings, breast, scrotum, and musculoskeletal regions.",
    prepNote: "No special fasting required. Wear loose, comfortable clothing.",
  },
  {
    title: "KUB & Follicular Monitoring",
    code: "USG-KUB",
    summary:
      "Dedicated renal, ureter, bladder stone assessment, post-void residual volume, and serial ovulation tracking.",
    prepNote: "Full bladder required for KUB and pelvic evaluations.",
  },
];

export const XRAY_SERVICES = [
  {
    title: "Chest X-Ray (PA / AP / Lateral)",
    code: "DR-CHEST",
    summary:
      "Ultra-clear digital lung field and cardiac silhouette imaging with optimized low-dose exposure.",
    prepNote: "Remove neck chains, metallic buttons, or jewelry before scan.",
  },
  {
    title: "Orthopedic, Joint & Trauma",
    code: "DR-ORTHO",
    summary:
      "Sharp bone-detail radiographs for knees, shoulders, wrists, ankles, and fracture follow-ups.",
    prepNote: "Carry previous X-rays or orthopedic notes for accurate comparison.",
  },
  {
    title: "Spine Radiography",
    code: "DR-SPINE",
    summary:
      "Cervical, thoracic, and lumbosacral alignment and disc-space screening with rapid digital output.",
    prepNote: "No fasting required. Inform staff if there is any chance of pregnancy.",
  },
  {
    title: "Abdomen, KUB & PNS",
    code: "DR-GEN",
    summary:
      "Targeted radiographs for renal calculi screening, bowel gas patterns, and paranasal sinus evaluation.",
    prepNote: "Quick 5-minute procedure with prompt MD Radiologist reporting.",
  },
];

export const PREP_GUIDES = [
  {
    id: "abdomen",
    label: "Abdomen / KUB USG",
    badge: "Ultrasound Prep",
    headline: "Fasting & Bladder Guidelines for Clear Imaging",
    steps: [
      "Fast for 6 to 8 hours before an Upper Abdomen scan (plain water is allowed) to reduce bowel gas and keep the gallbladder distended.",
      "For KUB or Pelvis USG, drink 3–4 glasses of water 45 minutes prior and avoid emptying your bladder until scanned.",
      "Continue routine blood pressure or thyroid medications with a sip of water unless advised otherwise by your physician.",
      "Bring your doctor's prescription and any prior ultrasound or lab reports.",
    ],
  },
  {
    id: "pregnancy",
    label: "Pregnancy USG",
    badge: "PC-PNDT Mandatory",
    headline: "Required Documents & Preparation for Expecting Mothers",
    steps: [
      "Valid Government Photo ID of the patient (Aadhaar Card / PAN / Voter ID) is strictly mandatory under the PC-PNDT Act for Form F.",
      "Original Doctor's Referral Slip / Prescription indicating the clinical reason for the scan is mandatory.",
      "For early first-trimester scans (< 12 weeks), arrive with a comfortably full bladder.",
      "No fasting is required for pregnancy ultrasound scans.",
    ],
  },
  {
    id: "xray",
    label: "Digital X-Ray",
    badge: "Low-Dose DR",
    headline: "Quick Preparation for Digital Radiography",
    steps: [
      "No fasting or dietary restrictions are required for routine Digital X-Ray examinations.",
      "Remove metallic objects (necklaces, coins, belt buckles, pins) near the area being imaged.",
      "Please inform the radiologist or technician immediately if you are pregnant or suspect pregnancy.",
      "Bring older X-ray films or discharge summaries so Dr. Tamanna Patel can compare interval changes.",
    ],
  },
];