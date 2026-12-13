import type { ComplaintStatus, UrgencyLevel } from '../types';

export const PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad (ICT)',
  'Gilgit-Baltistan',
  'Azad Kashmir (AJK)',
] as const;

export const PROVINCE_CITIES: Record<string, string[]> = {
  Punjab: ['Lahore', 'Rawalpindi', 'Faisalabad', 'Multan', 'Gujranwala', 'Sialkot', 'Bahawalpur'],
  Sindh: ['Karachi', 'Hyderabad', 'Sukkur', 'Larkana', 'Mirpurkhas'],
  'Khyber Pakhtunkhwa': ['Peshawar', 'Mardan', 'Abbottabad', 'Swat', 'Kohat'],
  Balochistan: ['Quetta', 'Gwadar', 'Turbat', 'Khuzdar', 'Sibi'],
  'Islamabad (ICT)': ['Islamabad F-7', 'Islamabad G-11', 'Islamabad I-8', 'Islamabad G-9', 'Islamabad E-11'],
  'Gilgit-Baltistan': ['Gilgit', 'Skardu', 'Hunza'],
  'Azad Kashmir (AJK)': ['Muzaffarabad', 'Mirpur', 'Rawalakot'],
};

export const CATEGORIES = [
  'Electricity & Power',
  'Water & Sanitation',
  'Gas & Energy',
  'NADRA & Identity',
  'Roads & Municipal',
  'Healthcare & Hospitals',
  'Law & Police',
  'Education & Telecom',
] as const;

export const CATEGORY_DEPARTMENTS: Record<string, string[]> = {
  'Electricity & Power': ['LESCO', 'K-Electric', 'IESCO', 'PESCO', 'MEPCO', 'QESCO', 'WAPDA'],
  'Water & Sanitation': ['WASA Lahore', 'KWSB Karachi', 'CDA Water', 'WSSP Peshawar', 'WASA Quetta'],
  'Gas & Energy': ['SNGPL (Sui Northern)', 'SSGC (Sui Southern)'],
  'NADRA & Identity': ['NADRA Regional Center', 'NADRA Headquarters', 'Passport & Immigration'],
  'Roads & Municipal': ['NHA (National Highway)', 'Municipal Corporation', 'LDA / CDA Works', 'KMC Works'],
  'Healthcare & Hospitals': ['DHQ / Teaching Hospital', 'Ministry of Health', 'Sehat Sahulat Program'],
  'Law & Police': ['Provincial Police', 'Traffic Police', 'ICT Police', 'Anti-Corruption Cell'],
  'Education & Telecom': ['PTA / Telecom Authority', 'Education Department', 'HEC / BISE Board'],
};

export const SAMPLE_SCENARIOS = [
  {
    label: 'LESCO Transformer Fault (Lahore)',
    province: 'Punjab',
    city: 'Lahore',
    title: 'Burnt pole transformer causing 36-hour blackout in Johar Town',
    description:
      'Our street transformer exploded yesterday afternoon due to voltage surge. Entire block has no electricity, high-tension wires are sparking, and LESCO complaint office is not responding.',
  },
  {
    label: 'Roman Urdu Bijli & Paani Issue',
    province: 'Punjab',
    city: 'Faisalabad',
    title: 'Hamare ilaqay mein 3 din se bijli aur paani band hai',
    description:
      'Street 6 mein transformer jal gaya hai aur bijli nahi aa rahi, jis ki wajah se peene ka saaf paani bhi khatam ho gaya hai. WAPDA aur WASA helpline koi jawab nahi de rahi, bohat pareshani hai.',
  },
  {
    label: 'NADRA Smart Card Delay (ICT)',
    province: 'Islamabad (ICT)',
    city: 'Islamabad G-11',
    title: 'Executive CNIC renewal stuck under verification for 3 weeks',
    description:
      'Submitted urgent executive CNIC renewal application at NADRA Mega Center 22 days ago with biometric verification completed, but card printing status has not moved.',
  },
  {
    label: 'Karachi Sewage & Drinking Water',
    province: 'Sindh',
    city: 'Karachi',
    title: 'Contaminated sewage water mixing into KWSB drinking pipeline',
    description:
      'Tap water in Gulshan-e-Iqbal Block 13-D smells foul and muddy for 6 days. Overflowing gutter and broken sewerage line are contaminating clean water supply, causing illness in children.',
  },
  {
    label: 'Quetta Winter Gas Pressure',
    province: 'Balochistan',
    city: 'Quetta',
    title: 'Zero Sui gas pressure in Satellite Town during winter mornings',
    description:
      'Complete gas load shedding from 6am to 11pm in freezing weather. Families cannot cook meals or run heaters despite paying full SSGC bills every month.',
  },
];

export function statusBadgeClass(status: ComplaintStatus): string {
  switch (status) {
    case 'Resolved':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'In Progress':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'Escalated':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200';
  }
}

export function urgencyBadgeClass(urgency: UrgencyLevel): string {
  switch (urgency) {
    case 'Critical':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'High':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'Medium':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
