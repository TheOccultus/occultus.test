import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  MessageCircle,
  PhoneCall,
  Compass,
  HeartHandshake,
  Sun,
  ShoppingBag,
  Flame,
  Wallet,
  Search,
  Star,
  Plus,
  Edit3,
  Trash2,
  Send,
  X,
  CheckCircle2,
  Clock,
  ShieldCheck,
  User,
  Menu,
  Calendar,
  MapPin,
  Award,
  Sparkle,
  LogIn,
  LogOut,
  Lock,
  Mail,
  CreditCard,
} from 'lucide-react';

type TabKey =
  | 'home'
  | 'chat'
  | 'talk'
  | 'kundli'
  | 'matching'
  | 'horoscope'
  | 'mall'
  | 'pooja'
  | 'account'
  | 'privacy'
  | 'about'
  | 'faq';

interface Astrologer {
  id: string;
  name: string;
  specialties: string[];
  languages: string[];
  experience: number;
  rating: number;
  orders: number;
  ratePerMin: number;
  online: boolean;
  badge: string;
  bio: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'astrologer' | 'system';
  text: string;
  timestamp: string;
}

interface ConsultationRecord {
  id: string;
  astrologerId: string;
  astrologerName: string;
  mode: 'Chat' | 'Call';
  durationMins: number;
  cost: number;
  date: string;
  summary: string;
  rating?: number;
}

interface KundliRecord {
  id: string;
  name: string;
  gender: 'Male' | 'Female' | 'Other';
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  lagna: string;
  rashi: string;
  nakshatra: string;
  manglik: string;
  planets: { planet: string; sign: string; degree: string; house: number }[];
}

interface OrderRecord {
  id: string;
  itemName: string;
  category: 'AstroMall' | 'Pooja';
  price: number;
  date: string;
  status: string;
  details: string;
}

interface UserProfile {
  name: string;
  email: string;
  walletBalance: number;
  freeChatUsed: boolean;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  isAuthenticated?: boolean;
  provider?: 'Email' | 'Google' | 'Demo';
}

interface RegisteredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
}

const STORAGE_KEY = 'occultus_full_state_v1';

const INITIAL_ASTROLOGERS: Astrologer[] = [
  {
    id: 'ast-1',
    name: 'Acharya Vikramaditya',
    specialties: ['Vedic Astrology', 'Marriage & Kundli', 'Career'],
    languages: ['Hindi', 'English'],
    experience: 14,
    rating: 4.9,
    orders: 18420,
    ratePerMin: 24,
    online: true,
    badge: 'Top Rated',
    bio: 'Specialist in Parashari Kundli analysis, marriage timing, and career transitions with over a decade of consultations.',
  },
  {
    id: 'ast-2',
    name: 'Pandit Raghavendra Joshi',
    specialties: ['Vastu Shastra', 'Remedies & Gemstones', 'Finance'],
    languages: ['Hindi', 'Marathi', 'English'],
    experience: 18,
    rating: 4.9,
    orders: 24190,
    ratePerMin: 30,
    online: true,
    badge: 'Master Vastu',
    bio: 'Guides homeowners and businesses on Vastu alignment, planetary remedies, and auspicious muhurat selection.',
  },
  {
    id: 'ast-3',
    name: 'Ananya Sharma',
    specialties: ['Tarot Reading', 'Love & Relationships', 'Numerology'],
    languages: ['English', 'Hindi'],
    experience: 9,
    rating: 4.8,
    orders: 12650,
    ratePerMin: 20,
    online: true,
    badge: 'Rising Star',
    bio: 'Combines intuitive tarot spreads with numerology to offer clear guidance on relationships and life choices.',
  },
  {
    id: 'ast-4',
    name: 'Dr. Siddharth Nair',
    specialties: ['KP Astrology', 'Foreign Settlement', 'Career'],
    languages: ['English', 'Malayalam', 'Hindi'],
    experience: 12,
    rating: 4.8,
    orders: 9840,
    ratePerMin: 28,
    online: false,
    badge: 'KP Expert',
    bio: 'Focused on Krishnamurti Paddhati event timing, higher studies abroad, and professional growth.',
  },
  {
    id: 'ast-5',
    name: 'Meera Deshmukh',
    specialties: ['Numerology', 'Love & Relationships', 'Vedic Astrology'],
    languages: ['Marathi', 'Hindi', 'English'],
    experience: 11,
    rating: 4.9,
    orders: 15310,
    ratePerMin: 22,
    online: true,
    badge: 'Verified',
    bio: 'Helps clients align name and date vibrations with transit cycles for clarity in love and family matters.',
  },
  {
    id: 'ast-6',
    name: 'Swami Devvrata Shastri',
    specialties: ['Remedies & Gemstones', 'Vedic Astrology', 'Marriage & Kundli'],
    languages: ['Hindi', 'Sanskrit'],
    experience: 22,
    rating: 5.0,
    orders: 31200,
    ratePerMin: 35,
    online: true,
    badge: 'Senior Acharya',
    bio: 'Traditional Vedic scholar offering detailed Janam Kundli reading, dosha clarity, and spiritual remedies.',
  },
];

const INITIAL_PROFILE: UserProfile = {
  name: 'Aarav Mehta',
  email: 'aarav.mehta@example.com',
  walletBalance: 0,
  freeChatUsed: false,
  birthDate: '1996-08-14',
  birthTime: '06:45',
  birthPlace: 'New Delhi, India',
  isAuthenticated: false,
};

const INITIAL_CONSULTATIONS: ConsultationRecord[] = [
  {
    id: 'con-101',
    astrologerId: 'ast-1',
    astrologerName: 'Acharya Vikramaditya',
    mode: 'Chat',
    durationMins: 6,
    cost: 0,
    date: '2026-11-20',
    summary: 'Reviewed career progression and upcoming planetary period for Q1 growth.',
    rating: 5,
  },
];

const INITIAL_KUNDLIS: KundliRecord[] = [
  {
    id: 'knd-1',
    name: 'Aarav Mehta',
    gender: 'Male',
    birthDate: '1996-08-14',
    birthTime: '06:45',
    birthPlace: 'New Delhi, India',
    lagna: 'Leo (Simha)',
    rashi: 'Virgo (Kanya)',
    nakshatra: 'Hasta',
    manglik: 'No (Anshik balanced)',
    planets: [
      { planet: 'Sun (Surya)', sign: 'Cancer', degree: "27° 42'", house: 12 },
      { planet: 'Moon (Chandra)', sign: 'Virgo', degree: "14° 18'", house: 2 },
      { planet: 'Mars (Mangal)', sign: 'Cancer', degree: "09° 11'", house: 12 },
      { planet: 'Mercury (Budha)', sign: 'Leo', degree: "18° 54'", house: 1 },
      { planet: 'Jupiter (Guru)', sign: 'Sagittarius', degree: "22° 05'", house: 5 },
      { planet: 'Venus (Shukra)', sign: 'Virgo', degree: "03° 37'", house: 2 },
      { planet: 'Saturn (Shani)', sign: 'Pisces', degree: "29° 19'", house: 8 },
    ],
  },
];

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ord-501',
    itemName: '5 Mukhi Rudraksha Lab Certified',
    category: 'AstroMall',
    price: 499,
    date: '2026-11-18',
    status: 'Delivered',
    details: 'Includes authenticity certificate & silk thread.',
  },
];

const ZODIAC_SIGNS = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
];

const MALL_PRODUCTS = [
  {
    id: 'prod-1',
    name: '5 Mukhi Rudraksha Lab Certified',
    price: 499,
    tag: 'Bestseller',
    desc: 'Traditional bead associated with calm focus, mental clarity, and daily spiritual balance.',
  },
  {
    id: 'prod-2',
    name: 'Natural Yellow Topaz (Sunela) Ring',
    price: 1899,
    tag: 'Energized',
    desc: 'Adjustable sterling silver setting paired with a lab-tested gemstone card.',
  },
  {
    id: 'prod-3',
    name: 'Shree Yantra Brass Plate (6 Inch)',
    price: 799,
    tag: 'Sacred Geometry',
    desc: 'Engraved sacred yantra for home altar, study table, or workspace.',
  },
  {
    id: 'prod-4',
    name: 'Rose Quartz & Clear Quartz Bracelet',
    price: 649,
    tag: 'Harmony',
    desc: 'Hand-strung 8mm natural stone beads designed for everyday wear.',
  },
];

const POOJA_SERVICES = [
  {
    id: 'pooja-1',
    name: 'Rudrabhishek Sankalp Pooja',
    price: 1100,
    duration: '45 Mins Live/Recorded Sankalp',
    desc: 'Performed by experienced pandits with your name, gotra, and personal intention.',
  },
  {
    id: 'pooja-2',
    name: 'Navagraha Shanti & Harmony Havan',
    price: 1500,
    duration: '60 Mins Sankalp',
    desc: 'Focused on balancing planetary influences and bringing steadiness to home and work.',
  },
  {
    id: 'pooja-3',
    name: 'Ganesh Atharvashirsha New Venture Pooja',
    price: 950,
    duration: '40 Mins Sankalp',
    desc: 'Ideal before starting a new job, business launch, or major life milestone.',
  },
];

const PLANET_SHORT: Record<string, string> = {
  'Sun (Surya)': 'Su',
  'Moon (Chandra)': 'Mo',
  'Mars (Mangal)': 'Ma',
  'Mercury (Budha)': 'Me',
  'Jupiter (Guru)': 'Ju',
  'Venus (Shukra)': 'Ve',
  'Saturn (Shani)': 'Sa',
};

const HOUSE_COORDS: Record<number, { x: number; y: number; numX: number; numY: number }> = {
  1: { x: 180, y: 102, numX: 180, numY: 74 },
  2: { x: 96, y: 44, numX: 96, numY: 24 },
  3: { x: 42, y: 98, numX: 22, numY: 98 },
  4: { x: 102, y: 180, numX: 74, numY: 180 },
  5: { x: 42, y: 262, numX: 22, numY: 262 },
  6: { x: 96, y: 318, numX: 96, numY: 338 },
  7: { x: 180, y: 258, numX: 180, numY: 286 },
  8: { x: 264, y: 318, numX: 264, numY: 338 },
  9: { x: 318, y: 262, numX: 338, numY: 262 },
  10: { x: 258, y: 180, numX: 286, numY: 180 },
  11: { x: 318, y: 98, numX: 338, numY: 98 },
  12: { x: 264, y: 44, numX: 264, numY: 24 },
};

function NorthIndianKundliChart({ kundli }: { kundli: KundliRecord }) {
  const housePlanets = useMemo(() => {
    const grouped: Record<number, string[]> = {};
    for (let h = 1; h <= 12; h++) grouped[h] = [];
    grouped[1].push('Asc');
    kundli.planets.forEach((p) => {
      const code = PLANET_SHORT[p.planet] || p.planet.slice(0, 2);
      if (grouped[p.house]) grouped[p.house].push(code);
    });
    return grouped;
  }, [kundli]);

  return (
    <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4 flex flex-col items-center">
      <div className="w-full flex items-center justify-between mb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
          North Indian Lagna Chart
        </span>
        <span className="text-[11px] font-medium text-slate-500">Houses 1 – 12</span>
      </div>

      <svg
        viewBox="0 0 360 360"
        className="w-full max-w-[340px] h-auto bg-[#FFFDF7] rounded-xl border-2 border-amber-400 shadow-xs"
        role="img"
        aria-label={`North Indian Kundli chart for ${kundli.name}`}
      >
        {/* Outer Border */}
        <rect x="6" y="6" width="348" height="348" fill="#FFFDF7" stroke="#D97706" strokeWidth="2.2" />
        {/* Main Diagonals */}
        <line x1="6" y1="6" x2="354" y2="354" stroke="#D97706" strokeWidth="1.6" />
        <line x1="354" y1="6" x2="6" y2="354" stroke="#D97706" strokeWidth="1.6" />
        {/* Inner Diamond */}
        <polygon
          points="180,6 354,180 180,354 6,180"
          fill="none"
          stroke="#D97706"
          strokeWidth="1.8"
        />

        {/* House Numbers and Planets */}
        {Array.from({ length: 12 }, (_, idx) => idx + 1).map((houseNum) => {
          const pos = HOUSE_COORDS[houseNum];
          const occupants = housePlanets[houseNum] || [];
          return (
            <g key={houseNum}>
              <text
                x={pos.numX}
                y={pos.numY}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="10"
                fontWeight="700"
                fill="#B45309"
              >
                {houseNum}
              </text>
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11.5"
                fontWeight="700"
                fill="#0F172A"
              >
                {occupants.join(' ')}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const AUTH_USERS_KEY = 'occultus_auth_users_v1';

function RazorpayPaymentButton({
  amount,
  label = 'Pay with Razorpay',
  onConfirmCredit,
  minAmount = 50,
  onValidationError,
}: {
  amount?: number;
  label?: string;
  onConfirmCredit?: (amt: number) => void;
  minAmount?: number;
  onValidationError?: (msg: string) => void;
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [checkoutInitiated, setCheckoutInitiated] = useState(false);

  const numericAmount = typeof amount === 'number' ? amount : 0;
  const isAmountValid = numericAmount >= minAmount;

  useEffect(() => {
    setCheckoutInitiated(false);
    const el = containerRef.current;
    if (!el) return;
    el.innerHTML = '';

    if (!isAmountValid) return;

    const form = document.createElement('form');
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/payment-button.js';
    script.setAttribute('data-payment_button_id', 'pl_U1x7BeQ4FJ8ori');
    script.async = true;

    form.appendChild(script);
    el.appendChild(form);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [numericAmount, isAmountValid]);

  const handleRazorpayContainerClick = () => {
    if (!isAmountValid) {
      onValidationError?.(`Minimum recharge amount is ₹${minAmount}.`);
      return;
    }
    setCheckoutInitiated(true);
  };

  return (
    <div className="bg-amber-50/75 border border-amber-200/90 rounded-2xl p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-950 inline-flex items-center gap-1.5">
          <CreditCard className="w-3.5 h-3.5 text-amber-700" />
          {label} • ₹{numericAmount}
        </span>
        <span className="text-[10px] font-semibold text-slate-500">Min ₹{minAmount}</span>
      </div>

      {!isAmountValid ? (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          Minimum amount to proceed with Razorpay is ₹{minAmount}. Please enter ₹{minAmount} or more.
        </div>
      ) : (
        <div
          onClickCapture={handleRazorpayContainerClick}
          className="space-y-2"
        >
          <div ref={containerRef} className="min-h-[40px] flex items-center" />
          <p className="text-[11px] text-slate-600">
            Step 1: Click the Razorpay payment button above to complete your ₹{numericAmount} payment.
          </p>
        </div>
      )}

      {onConfirmCredit && isAmountValid && (
        <button
          type="button"
          disabled={!checkoutInitiated}
          onClick={() => {
            if (!checkoutInitiated) return;
            onConfirmCredit(numericAmount);
            setCheckoutInitiated(false);
          }}
          className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition ${
            checkoutInitiated
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs'
              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        >
          {checkoutInitiated
            ? `Verify Razorpay Payment & Add ₹${numericAmount}`
            : `Complete Razorpay Checkout First to Add ₹${numericAmount}`}
        </button>
      )}
    </div>
  );
}

function OccultusLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${
          compact ? 'w-10 h-10' : 'w-11 h-11'
        } rounded-full bg-[#FACC15] flex items-center justify-center shadow-sm border border-[#EAB308]/40 shrink-0`}
      >
        <svg
          viewBox="0 0 64 64"
          className={compact ? 'w-7 h-7' : 'w-8 h-8'}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Outer Triangle */}
          <path
            d="M32 7L57 52C57.8 53.5 56.7 55.3 55 55.3H9C7.3 55.3 6.2 53.5 7 52L32 7Z"
            stroke="#0F172A"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Upper Arcs */}
          <path
            d="M22 25.5C25.2 23.2 28.5 22 32 22C35.5 22 38.8 23.2 42 25.5"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Eye Outline */}
          <path
            d="M17.5 34.5C21.8 28.8 26.8 26.5 32 26.5C37.2 26.5 42.2 28.8 46.5 34.5C42.2 40.2 37.2 42.5 32 42.5C26.8 42.5 21.8 40.2 17.5 34.5Z"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Iris & Pupil */}
          <circle cx="32" cy="34.5" r="5.2" fill="#0F172A" />
          <circle cx="33.6" cy="32.9" r="1.6" fill="#FACC15" />
          {/* Lower Arcs */}
          <path
            d="M20.5 45.5C24.2 47.8 28 49 32 49C36 49 39.8 47.8 43.5 45.5"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="leading-none">
        <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
          Occult<span className="text-[#EAB308]">us</span>
        </div>
        <div className="text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase mt-1">
          ESOTERIC GUIDANCE
        </div>
      </div>
    </div>
  );
}

function generateKundliFromInput(
  name: string,
  gender: 'Male' | 'Female' | 'Other',
  birthDate: string,
  birthTime: string,
  birthPlace: string
): KundliRecord {
  const seedStr = `${name}-${birthDate}-${birthTime}-${birthPlace}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 100000;
  }

  const lagnas = [
    'Aries (Mesha)',
    'Taurus (Vrishabha)',
    'Gemini (Mithuna)',
    'Cancer (Karka)',
    'Leo (Simha)',
    'Virgo (Kanya)',
    'Libra (Tula)',
    'Scorpio (Vrishchika)',
    'Sagittarius (Dhanu)',
    'Capricorn (Makara)',
    'Aquarius (Kumbha)',
    'Pisces (Meena)',
  ];

  const nakshatras = [
    'Ashwini',
    'Bharani',
    'Krittika',
    'Rohini',
    'Mrigashira',
    'Ardra',
    'Punarvasu',
    'Pushya',
    'Ashlesha',
    'Magha',
    'Purva Phalguni',
    'Hasta',
    'Chitra',
    'Swati',
    'Vishakha',
  ];

  const lagna = lagnas[hash % lagnas.length];
  const rashi = lagnas[(hash + 3) % lagnas.length];
  const nakshatra = nakshatras[(hash + 7) % nakshatras.length];
  const manglik = hash % 4 === 0 ? 'Yes (Mild / Partial)' : 'No';

  const basePlanets = [
    'Sun (Surya)',
    'Moon (Chandra)',
    'Mars (Mangal)',
    'Mercury (Budha)',
    'Jupiter (Guru)',
    'Venus (Shukra)',
    'Saturn (Shani)',
  ];

  const planets = basePlanets.map((planet, idx) => {
    const signIndex = (hash + idx * 2) % ZODIAC_SIGNS.length;
    const deg = ((hash + idx * 11) % 28) + 1;
    const min = ((hash + idx * 19) % 59) + 1;
    const house = ((hash + idx * 3) % 12) + 1;
    return {
      planet,
      sign: ZODIAC_SIGNS[signIndex],
      degree: `${deg}° ${String(min).padStart(2, '0')}'`,
      house,
    };
  });

  return {
    id: `knd-${Date.now()}`,
    name: name.trim() || 'Guest Seeker',
    gender,
    birthDate,
    birthTime,
    birthPlace: birthPlace.trim() || 'Mumbai, India',
    lagna,
    rashi,
    nakshatra,
    manglik,
    planets,
  };
}

function buildAstrologerReply(astrologer: Astrologer, prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes('career') || lower.includes('job') || lower.includes('work')) {
    return `Based on ${astrologer.name}'s reading of your chart, steady effort and clear communication over the next few weeks favor role clarity and skill consolidation. Avoid impulsive leaps; focus on measurable deliverables.`;
  }
  if (lower.includes('marriage') || lower.includes('love') || lower.includes('relationship')) {
    return `In relationship alignment, open dialogue and mutual patience carry the strongest weight right now. Focus on shared values and calm timing rather than rushing decisions.`;
  }
  if (lower.includes('money') || lower.includes('finance') || lower.includes('wealth')) {
    return `For financial stability, keep a disciplined budget buffer, avoid high-risk speculation on impulse, and review recurring commitments carefully before making large purchases.`;
  }
  return `Thank you for sharing your question. Looking through ${astrologer.specialties[0]}, consistent daily routines and grounded decision-making will help you make the most of your current cycle. What specific area would you like to examine closer?`;
}

export default function AstroTalkApp() {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [horoscopeOpen, setHoroscopeOpen] = useState(false);

  const [astrologers, setAstrologers] = useState<Astrologer[]>(INITIAL_ASTROLOGERS);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>(INITIAL_CONSULTATIONS);
  const [kundlis, setKundlis] = useState<KundliRecord[]>(INITIAL_KUNDLIS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [sortBy, setSortBy] = useState<'popular' | 'price-low' | 'price-high' | 'rating'>('popular');
  const [showAstroForm, setShowAstroForm] = useState(false);
  const [editingAstroId, setEditingAstroId] = useState<string | null>(null);
  const [astroForm, setAstroForm] = useState({
    name: '',
    specialtiesText: 'Vedic Astrology, Career',
    languagesText: 'Hindi, English',
    experience: 8,
    rating: 4.8,
    ratePerMin: 25,
    online: true,
    badge: 'Verified',
    bio: '',
  });

  const [activeSession, setActiveSession] = useState<{
    astrologer: Astrologer;
    mode: 'Chat' | 'Call';
    seconds: number;
    messages: ChatMessage[];
    draft: string;
  } | null>(null);

  const [kundliForm, setKundliForm] = useState({
    name: 'Riya Kapoor',
    gender: 'Female' as 'Male' | 'Female' | 'Other',
    birthDate: '1998-04-22',
    birthTime: '11:20',
    birthPlace: 'Bengaluru, India',
  });
  const [selectedKundliId, setSelectedKundliId] = useState<string>(INITIAL_KUNDLIS[0].id);

  const [boyInput, setBoyInput] = useState({ name: 'Aarav', dob: '1996-08-14', tob: '06:45', place: 'New Delhi' });
  const [girlInput, setGirlInput] = useState({ name: 'Riya', dob: '1998-04-22', tob: '11:20', place: 'Bengaluru' });
  const [matchResult, setMatchResult] = useState<{
    score: number;
    verdict: string;
    aspects: { label: string; points: number; max: number }[];
  } | null>(null);

  const [selectedSign, setSelectedSign] = useState('Leo');
  const [horoscopePeriod, setHoroscopePeriod] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');

  const [walletTopupInput, setWalletTopupInput] = useState(500);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | 'forgot' | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authNewPassword, setAuthNewPassword] = useState('');
  const [authResetCode, setAuthResetCode] = useState('');
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [authBirthDate, setAuthBirthDate] = useState('1996-08-14');
  const [authBirthTime, setAuthBirthTime] = useState('06:45');
  const [authBirthPlace, setAuthBirthPlace] = useState('New Delhi, India');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [homeCategoryFilter, setHomeCategoryFilter] = useState<string>('All');
  const [homeHoroscopeSign, setHomeHoroscopeSign] = useState<string>('Capricorn');
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredAccount[]>(() => {
    try {
      const raw = localStorage.getItem(AUTH_USERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [
      {
        id: 'usr-demo',
        name: 'Aarav Mehta',
        email: 'aarav.mehta@example.com',
        password: 'Password123',
        birthDate: '1996-08-14',
        birthTime: '06:45',
        birthPlace: 'New Delhi, India',
      },
    ];
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.astrologers?.length) setAstrologers(parsed.astrologers);
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.consultations) setConsultations(parsed.consultations);
        if (parsed.kundlis?.length) {
          setKundlis(parsed.kundlis);
          setSelectedKundliId(parsed.kundlis[0].id);
        }
        if (parsed.orders) setOrders(parsed.orders);
      }
    } catch {
      // Ignore storage parse errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ astrologers, profile, consultations, kundlis, orders })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [astrologers, profile, consultations, kundlis, orders]);

  useEffect(() => {
    if (!activeSession) return;
    const timer = window.setInterval(() => {
      setActiveSession((prev) => (prev ? { ...prev, seconds: prev.seconds + 1 } : null));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSession]);

  const notify = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const allSpecialties = useMemo(() => {
    const set = new Set<string>();
    astrologers.forEach((a) => a.specialties.forEach((s) => set.add(s)));
    return ['All', ...Array.from(set)];
  }, [astrologers]);

  const allLanguages = useMemo(() => {
    const set = new Set<string>();
    astrologers.forEach((a) => a.languages.forEach((l) => set.add(l)));
    return ['All', ...Array.from(set)];
  }, [astrologers]);

  const filteredAstrologers = useMemo(() => {
    const list = astrologers.filter((a) => {
      const matchesSearch =
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.specialties.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
        a.bio.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSpec = selectedSpecialty === 'All' || a.specialties.includes(selectedSpecialty);
      const matchesLang = selectedLanguage === 'All' || a.languages.includes(selectedLanguage);
      return matchesSearch && matchesSpec && matchesLang;
    });

    if (sortBy === 'price-low') return [...list].sort((a, b) => a.ratePerMin - b.ratePerMin);
    if (sortBy === 'price-high') return [...list].sort((a, b) => b.ratePerMin - a.ratePerMin);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return [...list].sort((a, b) => b.orders - a.orders);
  }, [astrologers, searchQuery, selectedSpecialty, selectedLanguage, sortBy]);

  const openNewAstroModal = () => {
    setEditingAstroId(null);
    setAstroForm({
      name: '',
      specialtiesText: 'Vedic Astrology, Career',
      languagesText: 'Hindi, English',
      experience: 7,
      rating: 4.8,
      ratePerMin: 25,
      online: true,
      badge: 'Verified',
      bio: '',
    });
    setShowAstroForm(true);
  };

  const openEditAstroModal = (astro: Astrologer) => {
    setEditingAstroId(astro.id);
    setAstroForm({
      name: astro.name,
      specialtiesText: astro.specialties.join(', '),
      languagesText: astro.languages.join(', '),
      experience: astro.experience,
      rating: astro.rating,
      ratePerMin: astro.ratePerMin,
      online: astro.online,
      badge: astro.badge,
      bio: astro.bio,
    });
    setShowAstroForm(true);
  };

  const handleSaveAstrologer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!astroForm.name.trim()) return;
    const specialties = astroForm.specialtiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const languages = astroForm.languagesText
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);

    if (editingAstroId) {
      setAstrologers((prev) =>
        prev.map((a) =>
          a.id === editingAstroId
            ? {
                ...a,
                name: astroForm.name.trim(),
                specialties: specialties.length ? specialties : ['Vedic Astrology'],
                languages: languages.length ? languages : ['English'],
                experience: Number(astroForm.experience) || 1,
                rating: Number(astroForm.rating) || 4.5,
                ratePerMin: Number(astroForm.ratePerMin) || 20,
                online: astroForm.online,
                badge: astroForm.badge.trim() || 'Verified',
                bio: astroForm.bio.trim() || 'Experienced guidance practitioner.',
              }
            : a
        )
      );
      notify(`Updated ${astroForm.name.trim()}`);
    } else {
      const created: Astrologer = {
        id: `ast-${Date.now()}`,
        name: astroForm.name.trim(),
        specialties: specialties.length ? specialties : ['Vedic Astrology'],
        languages: languages.length ? languages : ['English'],
        experience: Number(astroForm.experience) || 1,
        rating: Number(astroForm.rating) || 4.8,
        orders: 120,
        ratePerMin: Number(astroForm.ratePerMin) || 25,
        online: astroForm.online,
        badge: astroForm.badge.trim() || 'New Guide',
        bio: astroForm.bio.trim() || 'Personalized chart and spiritual guidance.',
      };
      setAstrologers((prev) => [created, ...prev]);
      notify(`Added ${created.name} to directory`);
    }

    setShowAstroForm(false);
    setEditingAstroId(null);
  };

  const handleDeleteAstrologer = (id: string, name: string) => {
    setAstrologers((prev) => prev.filter((a) => a.id !== id));
    notify(`Removed ${name}`);
  };

  const toggleAstroOnline = (id: string) => {
    setAstrologers((prev) =>
      prev.map((a) => (a.id === id ? { ...a, online: !a.online } : a))
    );
  };

  const startConsultation = (astrologer: Astrologer, mode: 'Chat' | 'Call') => {
    if (!profile.isAuthenticated) {
      notify('Please log in or create an account to view and consult astrologers.');
      openAuthModal('login');
      return;
    }
    const canUseFreeChat = mode === 'Chat' && !profile.freeChatUsed;
    if (!canUseFreeChat && (profile.walletBalance < 50 || profile.walletBalance < astrologer.ratePerMin)) {
      notify(
        `Low wallet balance (₹${profile.walletBalance}). Minimum ₹50 wallet balance is required. Please recharge via Razorpay.`
      );
      setActiveTab('account');
      return;
    }

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setActiveSession({
      astrologer,
      mode,
      seconds: 0,
      draft: '',
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'system',
          text: `Shared birth profile: ${profile.name} (${profile.birthDate} at ${profile.birthTime}, ${profile.birthPlace}). ${
            canUseFreeChat ? 'Introductory free chat active.' : `Rate: ₹${astrologer.ratePerMin}/min.`
          }`,
          timestamp: nowTime,
        },
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'astrologer',
          text: `Namaste ${profile.name}. I am ${astrologer.name}. How can I guide you today?`,
          timestamp: nowTime,
        },
      ],
    });
  };

  const sendSessionMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !activeSession.draft.trim()) return;
    const text = activeSession.draft.trim();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: nowTime,
    };
    const replyText = buildAstrologerReply(activeSession.astrologer, text);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'astrologer',
      text: replyText,
      timestamp: nowTime,
    };

    setActiveSession((prev) =>
      prev
        ? {
            ...prev,
            draft: '',
            messages: [...prev.messages, userMsg, botMsg],
          }
        : null
    );
  };

  const endConsultation = () => {
    if (!activeSession) return;
    const durationMins = Math.max(1, Math.ceil(activeSession.seconds / 60));
    const wasFreeChat = activeSession.mode === 'Chat' && !profile.freeChatUsed;
    const rawCost = wasFreeChat ? 0 : durationMins * activeSession.astrologer.ratePerMin;
    const finalCost = Math.min(rawCost, profile.walletBalance);

    setProfile((prev) => ({
      ...prev,
      walletBalance: Math.max(0, prev.walletBalance - finalCost),
      freeChatUsed: wasFreeChat ? true : prev.freeChatUsed,
    }));

    const firstUserMsg = activeSession.messages.find((m) => m.sender === 'user')?.text;
    const record: ConsultationRecord = {
      id: `con-${Date.now()}`,
      astrologerId: activeSession.astrologer.id,
      astrologerName: activeSession.astrologer.name,
      mode: activeSession.mode,
      durationMins,
      cost: finalCost,
      date: new Date().toISOString().slice(0, 10),
      summary: firstUserMsg
        ? `Session on "${firstUserMsg.slice(0, 72)}${firstUserMsg.length > 72 ? '...' : ''}"`
        : `${activeSession.mode} guidance session completed.`,
      rating: 5,
    };

    setConsultations((prev) => [record, ...prev]);
    setAstrologers((prev) =>
      prev.map((a) => (a.id === activeSession.astrologer.id ? { ...a, orders: a.orders + 1 } : a))
    );
    setActiveSession(null);
    notify(
      finalCost === 0
        ? `Session saved (${durationMins} min, Free credit applied)`
        : `Session saved (${durationMins} min, ₹${finalCost} deducted)`
    );
  };

  const handleGenerateKundli = (e: React.FormEvent) => {
    e.preventDefault();
    const created = generateKundliFromInput(
      kundliForm.name,
      kundliForm.gender,
      kundliForm.birthDate,
      kundliForm.birthTime,
      kundliForm.birthPlace
    );
    setKundlis((prev) => [created, ...prev]);
    setSelectedKundliId(created.id);
    notify(`Generated Kundli for ${created.name}`);
  };

  const handleCalculateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    const combined = `${boyInput.name}${boyInput.dob}${girlInput.name}${girlInput.dob}`;
    let sum = 0;
    for (let i = 0; i < combined.length; i++) {
      sum = (sum + combined.charCodeAt(i) * (i + 3)) % 997;
    }

    const aspects = [
      { label: 'Varna', points: 1, max: 1 },
      { label: 'Vashya', points: (sum % 2) + 1, max: 2 },
      { label: 'Tara', points: (sum % 3) + 1, max: 3 },
      { label: 'Yoni', points: (sum % 4) + 1, max: 4 },
      { label: 'Graha Maitri', points: (sum % 5) + 1, max: 5 },
      { label: 'Gana', points: (sum % 6) + 1, max: 6 },
      { label: 'Bhakoot', points: (sum % 7) + 1, max: 7 },
      { label: 'Nadi', points: (sum % 8) + 1, max: 8 },
    ];

    const total = Math.min(36, aspects.reduce((acc, item) => acc + item.points, 0));
    const verdict =
      total >= 24
        ? 'Strong Harmony — Favorable compatibility for partnership.'
        : total >= 18
        ? 'Balanced Match — Good alignment with mutual understanding.'
        : 'Moderate Alignment — Focus on open communication and shared goals.';

    setMatchResult({ score: total, verdict, aspects });
  };

  const handlePurchaseItem = (
    name: string,
    category: 'AstroMall' | 'Pooja',
    price: number,
    details: string
  ) => {
    if (profile.walletBalance < price) {
      notify(`Insufficient wallet balance (₹${profile.walletBalance}). Please add ₹${price - profile.walletBalance} or more.`);
      setActiveTab('account');
      return;
    }

    setProfile((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance - price,
    }));

    const order: OrderRecord = {
      id: `ord-${Date.now()}`,
      itemName: name,
      category,
      price,
      date: new Date().toISOString().slice(0, 10),
      status: category === 'Pooja' ? 'Sankalp Scheduled' : 'Confirmed',
      details,
    };

    setOrders((prev) => [order, ...prev]);
    notify(`${category === 'Pooja' ? 'Booked' : 'Ordered'}: ${name}`);
  };

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(registeredUsers));
    } catch {
      // Ignore storage errors
    }
  }, [registeredUsers]);

  const openAuthModal = (mode: 'login' | 'signup' | 'forgot') => {
    setAuthError(null);
    setAuthSuccess(null);
    setResetCodeSent(false);
    setAuthResetCode('');
    setAuthNewPassword('');
    setAuthTab(mode);
    setAuthModalMode(mode);
    if (mode === 'login') {
      setAuthEmail(profile.email || 'aarav.mehta@example.com');
      setAuthPassword('');
    } else if (mode === 'forgot') {
      setAuthEmail(profile.email || '');
    } else {
      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
    }
  };

  const handleSendResetCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('Please enter your registered email address.');
      return;
    }
    setAuthError(null);
    setResetCodeSent(true);
    setAuthSuccess(`Verification code sent to ${cleanEmail} (Demo OTP: 123456).`);
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = authEmail.trim().toLowerCase();
    if (authResetCode.trim().length < 4) {
      setAuthError('Please enter the 6-digit verification code sent to your email.');
      return;
    }
    if (authNewPassword.length < 6) {
      setAuthError('New password must be at least 6 characters long.');
      return;
    }

    setRegisteredUsers((prev) => {
      const exists = prev.some((u) => u.email.toLowerCase() === cleanEmail);
      if (exists) {
        return prev.map((u) =>
          u.email.toLowerCase() === cleanEmail ? { ...u, password: authNewPassword } : u
        );
      }
      return [
        {
          id: `usr-${Date.now()}`,
          name: cleanEmail.split('@')[0],
          email: cleanEmail,
          password: authNewPassword,
          birthDate: '1996-08-14',
          birthTime: '06:45',
          birthPlace: 'New Delhi, India',
        },
        ...prev,
      ];
    });

    setAuthError(null);
    setAuthSuccess('Password updated successfully! You can now log in with your new password.');
    setAuthPassword('');
    setAuthTab('login');
    setAuthModalMode('login');
    notify('Password reset successful. Please sign in.');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanEmail || !authPassword.trim()) {
      setAuthError('Please enter both your email address and password.');
      return;
    }

    const matched = registeredUsers.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === authPassword
    );
    const existingByEmail = registeredUsers.find((u) => u.email.toLowerCase() === cleanEmail);

    if (existingByEmail && !matched) {
      setAuthError('Incorrect password for this account.');
      return;
    }

    const displayName =
      matched?.name ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\w/g, (c) => c.toUpperCase());

    setProfile((prev) => ({
      ...prev,
      name: displayName || prev.name,
      email: cleanEmail,
      birthDate: matched?.birthDate || prev.birthDate,
      birthTime: matched?.birthTime || prev.birthTime,
      birthPlace: matched?.birthPlace || prev.birthPlace,
      isAuthenticated: true,
      provider: 'Email',
    }));

    setAuthModalMode(null);
    setAuthError(null);
    notify(`Signed in as ${displayName}`);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = authName.trim();
    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanName || !cleanEmail || authPassword.length < 6) {
      setAuthError('Enter your full name, a valid email, and a password (at least 6 characters).');
      return;
    }

    const newUser: RegisteredAccount = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password: authPassword,
      birthDate: authBirthDate,
      birthTime: authBirthTime,
      birthPlace: authBirthPlace.trim() || 'New Delhi, India',
    };

    setRegisteredUsers((prev) => [
      newUser,
      ...prev.filter((u) => u.email.toLowerCase() !== cleanEmail),
    ]);

    setProfile((prev) => ({
      ...prev,
      name: cleanName,
      email: cleanEmail,
      birthDate: newUser.birthDate,
      birthTime: newUser.birthTime,
      birthPlace: newUser.birthPlace,
      walletBalance: prev.walletBalance,
      isAuthenticated: true,
      provider: 'Email',
    }));

    setAuthModalMode(null);
    setAuthError(null);
    notify(`Welcome to Occultus, ${cleanName}!`);
  };

  const handleLogout = () => {
    setProfile((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
    notify('Signed out of your seeker account');
  };

  const handleWalletTopup = (amount: number) => {
    if (!amount || amount < 50) {
      notify('Minimum recharge amount is ₹50. Please enter ₹50 or more.');
      return;
    }
    setProfile((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance + amount,
    }));
    notify(`Payment verified! Added ₹${amount} to Occultus Wallet`);
  };

  const currentKundli =
    kundlis.find((k) => k.id === selectedKundliId) || kundlis[0] || null;

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'home', label: 'Home', icon: <Sparkles className="w-4 h-4" /> },
    { key: 'chat', label: 'Chat with Guide', icon: <MessageCircle className="w-4 h-4" /> },
    { key: 'talk', label: 'Talk to Guide', icon: <PhoneCall className="w-4 h-4" /> },
    { key: 'kundli', label: 'Free Kundli', icon: <Compass className="w-4 h-4" /> },
    { key: 'matching', label: 'Kundli Matching', icon: <HeartHandshake className="w-4 h-4" /> },
    { key: 'horoscope', label: 'Horoscopes', icon: <Sun className="w-4 h-4" /> },
    { key: 'mall', label: 'Occultus Mall', icon: <ShoppingBag className="w-4 h-4" /> },
    { key: 'pooja', label: 'Book a Pooja', icon: <Flame className="w-4 h-4" /> },
  ];

  const renderAstrologerDirectory = (mode: 'Chat' | 'Call') => {
    if (!profile.isAuthenticated) {
      return (
        <div className="bg-white rounded-3xl border border-amber-200 p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Sign In to View Verified Astrologers
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Astrologer profiles, live availability, and private {mode.toLowerCase()} consultations are exclusively accessible to logged-in Occultus members.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="px-6 py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 font-bold text-sm transition cursor-pointer"
            >
              Log In to Account
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#FACC15] font-bold text-sm transition cursor-pointer"
            >
              Create Free Account
            </button>
          </div>
        </div>
      );
    }

    return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-amber-100 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {mode === 'Chat' ? 'Chat with Verified Guides' : 'Talk to Guides on Call'}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              {mode === 'Chat' && !profile.freeChatUsed
                ? 'Your first chat session includes ₹100 starter wallet credit.'
                : 'Select an online guide to start a session or manage directory records.'}
            </p>
          </div>
          <button
            type="button"
            onClick={openNewAstroModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 font-semibold text-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Guide
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or specialty..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
          </div>

          <select
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
          >
            {allSpecialties.map((spec) => (
              <option key={spec} value={spec}>
                {spec === 'All' ? 'All Specialties' : spec}
              </option>
            ))}
          </select>

          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
          >
            {allLanguages.map((lang) => (
              <option key={lang} value={lang}>
                {lang === 'All' ? 'All Languages' : lang}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
          >
            <option value="popular">Sort: Most Consulted</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredAstrologers.map((astro) => (
          <div
            key={astro.id}
            className="bg-white rounded-2xl border border-slate-200 hover:border-[#FACC15] p-4 shadow-sm transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center font-bold text-slate-900 shrink-0">
                    {astro.name
                      .split(' ')
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join('')}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-bold text-slate-900 text-base">{astro.name}</h3>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                        {astro.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {astro.specialties.join(' • ')}
                    </p>
                    <p className="text-xs text-slate-500">
                      {astro.languages.join(', ')} • {astro.experience} yrs exp
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleAstroOnline(astro.id)}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 cursor-pointer ${
                    astro.online
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {astro.online ? '● Online' : '○ Busy'}
                </button>
              </div>

              <p className="text-xs text-slate-600 mt-3 line-clamp-2">{astro.bio}</p>

              <div className="flex items-center justify-between text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                  <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#EAB308]" />
                  {astro.rating.toFixed(1)}
                </span>
                <span>{astro.orders.toLocaleString()} sessions</span>
                <span className="font-bold text-slate-900">₹{astro.ratePerMin}/min</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => startConsultation(astro, mode)}
                className={`flex-1 py-2 px-3 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  astro.online
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'
                }`}
              >
                {mode === 'Chat' ? 'Chat Now' : 'Call Now'}
              </button>
              <button
                type="button"
                onClick={() => openEditAstroModal(astro)}
                title="Edit guide"
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDeleteAstrologer(astro.id, astro.name)}
                title="Delete guide"
                className="p-2 rounded-xl border border-slate-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-slate-900 flex flex-col">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-amber-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="text-left cursor-pointer focus:outline-none"
            >
              <OccultusLogo />
            </button>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.slice(0, 5).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
                  activeTab === item.key
                    ? 'bg-[#FACC15] text-slate-900 font-semibold'
                    : 'text-slate-700 hover:bg-amber-50'
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="relative">
              <button
                type="button"
                onClick={() => setHoroscopeOpen((o) => !o)}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
                  activeTab === 'horoscope'
                    ? 'bg-[#FACC15] text-slate-900 font-semibold'
                    : 'text-slate-700 hover:bg-amber-50'
                }`}
              >
                Horoscopes ▾
              </button>
              {horoscopeOpen && (
                <div
                  onMouseLeave={() => setHoroscopeOpen(false)}
                  className="absolute right-0 mt-1 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-50"
                >
                  {(['Daily', 'Weekly', 'Monthly'] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => {
                        setHoroscopePeriod(period);
                        setActiveTab('horoscope');
                        setHoroscopeOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-amber-50 cursor-pointer"
                    >
                      {period} Horoscope
                    </button>
                  ))}
                </div>
              )}
            </div>

            {navItems.slice(6).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
                  activeTab === item.key
                    ? 'bg-[#FACC15] text-slate-900 font-semibold'
                    : 'text-slate-700 hover:bg-amber-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (profile.walletBalance < 50) {
                  notify('Low balance alert: Wallet balance is under ₹50. Add at least ₹50 via Razorpay.');
                }
                setActiveTab('account');
              }}
              title={profile.walletBalance < 50 ? 'Low balance (< ₹50) — Click to add funds' : 'Occultus Wallet'}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-white text-sm font-semibold shadow-xs transition cursor-pointer ${
                profile.walletBalance < 50
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>₹{profile.walletBalance}</span>
              {profile.walletBalance < 50 && (
                <span className="hidden md:inline text-[10px] font-bold uppercase tracking-wider bg-white/20 px-1.5 py-0.5 rounded">
                  Low
                </span>
              )}
            </button>

            {profile.isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-xl bg-amber-50 border border-amber-200">
                <button
                  type="button"
                  onClick={() => setActiveTab('account')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 px-1.5 py-1 rounded-lg hover:bg-amber-100/70 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-amber-700" />
                  <span className="max-w-[110px] truncate">{profile.name.split(' ')[0]}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Log out"
                  className="p-1.5 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 text-slate-800 text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-700" />
                  <span>Log In</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#FACC15] text-xs sm:text-sm font-bold transition cursor-pointer"
                >
                  <span>Sign Up</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-amber-100 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                  activeTab === item.key
                    ? 'bg-[#FACC15] text-slate-900 font-semibold'
                    : 'text-slate-700 hover:bg-amber-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setActiveTab('account');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                activeTab === 'account'
                  ? 'bg-[#FACC15] text-slate-900 font-semibold'
                  : 'text-slate-700 hover:bg-amber-50'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Wallet & Consultations (₹{profile.walletBalance})</span>
            </button>
            <div className="pt-2 border-t border-amber-100 flex gap-2">
              {profile.isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2 px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
                >
                  Log Out ({profile.name})
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('login');
                    }}
                    className="flex-1 py-2 px-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('signup');
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-900 text-[#FACC15] text-xs font-bold cursor-pointer"
                  >
                    Create Account
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'home' && (
          <div className="space-y-8">
            <section className="rounded-3xl bg-gradient-to-br from-amber-50 via-[#FFFDF7] to-emerald-50/50 border border-amber-200/80 p-6 sm:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <OccultusLogo />
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-amber-200 text-xs sm:text-sm font-semibold text-slate-800 shadow-2xs">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                      <span>Trusted Esoteric & Chart Guidance</span>
                    </div>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                    Clarity in Every Chart, <span className="text-amber-600">Anytime You Need</span>
                  </h1>

                  <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
                    Connect with Vedic astrologers, tarot readers, and numerologists, generate Free Kundlis, check Kundli matching, and explore daily horoscopes or sacred items.
                  </p>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('chat')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 font-bold text-sm transition cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Chat with a Guide
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('talk')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition cursor-pointer"
                    >
                      <PhoneCall className="w-4 h-4" />
                      Talk on Call
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('kundli')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-amber-50 text-slate-900 border border-slate-200 font-semibold text-sm transition cursor-pointer"
                    >
                      <Compass className="w-4 h-4" />
                      Generate Free Kundli
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-2xl border border-amber-100 p-4 shadow-2xs">
                    <div className="text-2xl font-extrabold text-slate-900">{astrologers.length}+</div>
                    <div className="text-xs text-slate-500 mt-1">Active Guides</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-amber-100 p-4 shadow-2xs">
                    <div className="text-2xl font-extrabold text-emerald-600">₹{profile.walletBalance}</div>
                    <div className="text-xs text-slate-500 mt-1">Wallet Balance</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-amber-100 p-4 shadow-2xs">
                    <div className="text-2xl font-extrabold text-slate-900">{kundlis.length}</div>
                    <div className="text-xs text-slate-500 mt-1">Saved Kundlis</div>
                  </div>
                  <div className="bg-white rounded-2xl border border-amber-100 p-4 shadow-2xs">
                    <div className="text-2xl font-extrabold text-slate-900">{consultations.length}</div>
                    <div className="text-xs text-slate-500 mt-1">Past Sessions</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                {
                  title: 'Free Kundli',
                  desc: 'Lagna, Rashi & North Indian Chart',
                  tab: 'kundli' as TabKey,
                  icon: <Compass className="w-5 h-5 text-amber-600" />,
                },
                {
                  title: 'Kundli Matching',
                  desc: 'Ashtakoota score out of 36',
                  tab: 'matching' as TabKey,
                  icon: <HeartHandshake className="w-5 h-5 text-rose-600" />,
                },
                {
                  title: 'Occultus Mall',
                  desc: 'Rudraksha & sacred items',
                  tab: 'mall' as TabKey,
                  icon: <ShoppingBag className="w-5 h-5 text-emerald-600" />,
                },
                {
                  title: 'Book a Pooja',
                  desc: 'Personalized sankalp rituals',
                  tab: 'pooja' as TabKey,
                  icon: <Flame className="w-5 h-5 text-orange-600" />,
                },
              ].map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => setActiveTab(card.tab)}
                  className="text-left bg-white rounded-2xl border border-slate-200 hover:border-[#FACC15] p-4 shadow-2xs transition cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mb-3">
                    {card.icon}
                  </div>
                  <div className="font-bold text-slate-900 text-sm sm:text-base">{card.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{card.desc}</div>
                </button>
              ))}
            </section>

            {/* Trust & Platform Pillars */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Private & Confidential</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Your birth charts, consultation notes, and wallet records remain private on your device.
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Verified Practitioners</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Consult across Vedic Astrology, Tarot, Numerology, KP System, and Vastu Shastra.
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 shrink-0">
                  <Sparkle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Instant North Indian Charts</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Generate visual 12-house Lagna Kundlis and Ashtakoota compatibility scores in seconds.
                  </p>
                </div>
              </div>
            </section>

            {/* Browse By Category (Astrotalk-inspired clean grid) */}
            <section className="space-y-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  BROWSE BY CATEGORY
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  Find the right guidance, <span className="text-amber-600">for You</span>
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                {[
                  { label: 'Love & Relationships', spec: 'Love & Relationships', bg: 'bg-rose-50 text-rose-600', icon: '♥' },
                  { label: 'Marriage & Kundli', spec: 'Marriage & Kundli', bg: 'bg-amber-50 text-amber-600', icon: '⚭' },
                  { label: 'Career & Job', spec: 'Career', bg: 'bg-emerald-50 text-emerald-600', icon: '💼' },
                  { label: 'KP Astrology', spec: 'KP Astrology', bg: 'bg-indigo-50 text-indigo-600', icon: '☆' },
                  { label: 'Lal Kitab & Remedies', spec: 'Remedies & Gemstones', bg: 'bg-orange-50 text-orange-600', icon: '📖' },
                  { label: 'Numerology', spec: 'Numerology', bg: 'bg-yellow-50 text-amber-700', icon: '#' },
                  { label: 'Vastu & Home', spec: 'Vastu Shastra', bg: 'bg-teal-50 text-teal-600', icon: '⌂' },
                  { label: 'Tarot Reading', spec: 'Tarot Reading', bg: 'bg-purple-50 text-purple-600', icon: '✦' },
                ].map((cat) => (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => {
                      setHomeCategoryFilter(cat.spec);
                      setSelectedSpecialty(
                        allSpecialties.includes(cat.spec) ? cat.spec : 'All'
                      );
                      if (!profile.isAuthenticated) {
                        openAuthModal('login');
                      } else {
                        setActiveTab('chat');
                      }
                    }}
                    className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#FACC15] p-4 shadow-2xs transition flex flex-col justify-between min-h-[118px] text-left cursor-pointer"
                  >
                    <div className={`w-10 h-10 rounded-xl ${cat.bg} flex items-center justify-center text-lg font-bold`}>
                      {cat.icon}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-4">
                      <span className="font-bold text-slate-900 text-sm leading-snug">
                        {cat.label}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-amber-50 group-hover:bg-[#FACC15] text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 transition">
                        →
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Zodiac Horoscope Spotlight (Astrotalk / AstroSage style) */}
            <section className="bg-white rounded-3xl border border-amber-100 p-5 sm:p-7 shadow-2xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    TODAY&apos;S HOROSCOPE &amp; PANCHANG
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                    Daily &amp; Monthly Rashi Insights
                  </h2>
                </div>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {['Aries', 'Taurus', 'Gemini', 'Leo', 'Virgo', 'Capricorn'].map((sign) => (
                    <button
                      key={sign}
                      type="button"
                      onClick={() => {
                        setHomeHoroscopeSign(sign);
                        setSelectedSign(sign);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer shrink-0 ${
                        homeHoroscopeSign === sign
                          ? 'bg-[#FACC15] border-[#EAB308] text-slate-900'
                          : 'bg-[#FFFDF7] border-slate-200 text-slate-700 hover:bg-amber-50'
                      }`}
                    >
                      {sign}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-amber-50/70 via-[#FFFDF7] to-emerald-50/40 border border-amber-200/70 p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-2xl font-extrabold text-slate-900">{homeHoroscopeSign}</span>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white border border-amber-200 text-slate-700">
                      29 Nov 2026
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    For {homeHoroscopeSign}, planetary transits highlight steady progress in long-term career plans and thoughtful conversations at home. Focus on clear priorities and grounded financial decisions.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSign(homeHoroscopeSign);
                      setActiveTab('horoscope');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 font-bold text-xs sm:text-sm transition cursor-pointer"
                  >
                    Get my detailed horoscope →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!profile.isAuthenticated) {
                        openAuthModal('login');
                      } else {
                        setActiveTab('chat');
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-slate-800 font-semibold text-xs sm:text-sm transition cursor-pointer"
                  >
                    {profile.isAuthenticated ? 'Talk to a specialist' : 'Log in to talk to a specialist'}
                  </button>
                </div>
              </div>
            </section>

            {/* Seeker Testimonials */}
            <section className="space-y-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  TESTIMONIALS
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                  Real people. Real clarity.
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    name: 'Neha Kulkarni',
                    city: 'Pune',
                    text: 'The North Indian Kundli chart and Ashtakoota matching gave our family clear, structured insights before our consultation.',
                  },
                  {
                    name: 'Rohan Malhotra',
                    city: 'Chandigarh',
                    text: 'Clean interface, transparent wallet billing, and practical career guidance without unnecessary fear or confusion.',
                  },
                  {
                    name: 'Divya Nair',
                    city: 'Bengaluru',
                    text: 'Booking a personalized Sankalp pooja and tracking everything from my seeker account was seamless.',
                  },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"
                  >
                    <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                      ★★★★★
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      &ldquo;{item.text}&rdquo;
                    </p>
                    <div className="text-xs font-bold text-slate-900 pt-1">
                      {item.name} <span className="font-normal text-slate-500">• {item.city}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'chat' && renderAstrologerDirectory('Chat')}
        {activeTab === 'talk' && renderAstrologerDirectory('Call')}

        {activeTab === 'kundli' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleGenerateKundli}
              className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit"
            >
              <h2 className="text-xl font-bold text-slate-900">Free Kundli Generator</h2>
              <p className="text-xs text-slate-500">
                Enter birth details to generate a North Indian Lagna chart and planetary table.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={kundliForm.name}
                  onChange={(e) => setKundliForm({ ...kundliForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                  <select
                    value={kundliForm.gender}
                    onChange={(e) =>
                      setKundliForm({
                        ...kundliForm,
                        gender: e.target.value as 'Male' | 'Female' | 'Other',
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Birth Date</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={kundliForm.birthDate}
                    onChange={(e) => setKundliForm({ ...kundliForm, birthDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Birth Time</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={kundliForm.birthTime}
                    onChange={(e) => setKundliForm({ ...kundliForm, birthTime: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Birth Place</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={kundliForm.birthPlace}
                    onChange={(e) => setKundliForm({ ...kundliForm, birthPlace: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 font-bold text-sm transition cursor-pointer"
              >
                Generate & Save Kundli
              </button>

              {kundlis.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <div className="text-xs font-semibold text-slate-600 mb-2">Saved Kundlis</div>
                  <div className="flex flex-wrap gap-2">
                    {kundlis.map((k) => (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => setSelectedKundliId(k.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                          currentKundli?.id === k.id
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {k.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>

            {currentKundli && (
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{currentKundli.name} — Janam Kundli</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {currentKundli.birthDate} • {currentKundli.birthTime} • {currentKundli.birthPlace}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900">
                    Manglik: {currentKundli.manglik}
                  </span>
                </div>

                {/* North Indian SVG Kundli Diamond Chart */}
                <NorthIndianKundliChart kundli={currentKundli} />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-100">
                    <div className="text-xs text-slate-500">Ascendant (Lagna)</div>
                    <div className="font-bold text-slate-900 mt-0.5">{currentKundli.lagna}</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-100">
                    <div className="text-xs text-slate-500">Moon Sign (Rashi)</div>
                    <div className="font-bold text-slate-900 mt-0.5">{currentKundli.rashi}</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-100">
                    <div className="text-xs text-slate-500">Nakshatra</div>
                    <div className="font-bold text-slate-900 mt-0.5">{currentKundli.nakshatra}</div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                        <th className="py-2 pr-3">Planet</th>
                        <th className="py-2 px-3">Sign</th>
                        <th className="py-2 px-3">Degree</th>
                        <th className="py-2 pl-3">House</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentKundli.planets.map((p) => (
                        <tr key={p.planet}>
                          <td className="py-2.5 pr-3 font-semibold text-slate-900">{p.planet}</td>
                          <td className="py-2.5 px-3 text-slate-700">{p.sign}</td>
                          <td className="py-2.5 px-3 text-slate-600">{p.degree}</td>
                          <td className="py-2.5 pl-3 text-slate-700">House {p.house}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'matching' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Kundli Matching (Guna Milan)</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Compare two birth profiles across Ashtakoota factors out of 36 points.
              </p>
            </div>

            <form onSubmit={handleCalculateMatch} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">First Person Details</h3>
                <input
                  type="text"
                  required
                  value={boyInput.name}
                  onChange={(e) => setBoyInput({ ...boyInput, name: e.target.value })}
                  placeholder="Name"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="date"
                    required
                    value={boyInput.dob}
                    onChange={(e) => setBoyInput({ ...boyInput, dob: e.target.value })}
                    className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="time"
                    required
                    value={boyInput.tob}
                    onChange={(e) => setBoyInput({ ...boyInput, tob: e.target.value })}
                    className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={boyInput.place}
                  onChange={(e) => setBoyInput({ ...boyInput, place: e.target.value })}
                  placeholder="Birth Place"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                />
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">Second Person Details</h3>
                <input
                  type="text"
                  required
                  value={girlInput.name}
                  onChange={(e) => setGirlInput({ ...girlInput, name: e.target.value })}
                  placeholder="Name"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="date"
                    required
                    value={girlInput.dob}
                    onChange={(e) => setGirlInput({ ...girlInput, dob: e.target.value })}
                    className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="time"
                    required
                    value={girlInput.tob}
                    onChange={(e) => setGirlInput({ ...girlInput, tob: e.target.value })}
                    className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={girlInput.place}
                  onChange={(e) => setGirlInput({ ...girlInput, place: e.target.value })}
                  placeholder="Birth Place"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 font-bold text-sm transition cursor-pointer"
                >
                  Check Compatibility
                </button>
              </div>
            </form>

            {matchResult && (
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-amber-50 p-4 rounded-2xl">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">Ashtakoota Compatibility Score</div>
                    <div className="text-3xl font-extrabold text-slate-900 mt-0.5">
                      {matchResult.score} <span className="text-base font-semibold text-slate-500">/ 36</span>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-slate-800 max-w-xl">{matchResult.verdict}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {matchResult.aspects.map((asp) => (
                    <div key={asp.label} className="p-3 rounded-xl border border-slate-200">
                      <div className="text-xs text-slate-500">{asp.label}</div>
                      <div className="text-base font-bold text-slate-900 mt-0.5">
                        {asp.points} / {asp.max}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'horoscope' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {horoscopePeriod} Horoscope — {selectedSign}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Select a zodiac sign or timeframe to view guidance.
                </p>
              </div>
              <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
                {(['Daily', 'Weekly', 'Monthly'] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setHoroscopePeriod(period)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      horoscopePeriod === period
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
              {ZODIAC_SIGNS.map((sign) => (
                <button
                  key={sign}
                  type="button"
                  onClick={() => setSelectedSign(sign)}
                  className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    selectedSign === sign
                      ? 'bg-[#FACC15] border-[#EAB308] text-slate-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50'
                  }`}
                >
                  {sign}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100">
                <div className="font-bold text-slate-900 text-sm mb-1">Career & Focus</div>
                <p className="text-xs sm:text-sm text-slate-700">
                  {selectedSign} benefits from structured planning during this {horoscopePeriod.toLowerCase()} window. Prioritize finishing existing tasks before taking on extra commitments.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <div className="font-bold text-slate-900 text-sm mb-1">Relationships</div>
                <p className="text-xs sm:text-sm text-slate-700">
                  Clear, attentive listening strengthens trust with close family and partners. Avoid reacting hastily to minor misunderstandings.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-sm mb-1">Wellness & Balance</div>
                <p className="text-xs sm:text-sm text-slate-700">
                  Keep steady sleep and hydration habits, and set aside ten quiet minutes each day to reset mental focus.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'mall' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Occultus Mall</h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Order spiritual items directly using your wallet balance.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {MALL_PRODUCTS.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      {item.tag}
                    </span>
                    <h3 className="font-bold text-slate-900 text-base mt-2.5">{item.name}</h3>
                    <p className="text-xs text-slate-600 mt-1.5">{item.desc}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">₹{item.price}</span>
                    <button
                      type="button"
                      onClick={() => handlePurchaseItem(item.name, 'AstroMall', item.price, item.desc)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Wallet Buy
                    </button>
                  </div>
                  <div className="mt-3">
                    <RazorpayPaymentButton
                      amount={item.price}
                      label="Razorpay Pay"
                      onConfirmCredit={(amt) => {
                        setOrders((prev) => [
                          {
                            id: `ord-${Date.now()}`,
                            itemName: item.name,
                            category: 'AstroMall',
                            price: amt,
                            date: new Date().toISOString().slice(0, 10),
                            status: 'Paid via Razorpay',
                            details: item.desc,
                          },
                          ...prev,
                        ]);
                        notify(`Recorded Razorpay order for ${item.name}`);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'pooja' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Book a Pooja</h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Schedule a Sankalp pooja for {profile.name} using your wallet balance.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {POOJA_SERVICES.map((pooja) => (
                <div
                  key={pooja.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold text-amber-700">{pooja.duration}</span>
                    <h3 className="font-bold text-slate-900 text-base mt-1">{pooja.name}</h3>
                    <p className="text-xs text-slate-600 mt-2">{pooja.desc}</p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">₹{pooja.price}</span>
                    <button
                      type="button"
                      onClick={() =>
                        handlePurchaseItem(
                          pooja.name,
                          'Pooja',
                          pooja.price,
                          `${pooja.duration} • Seeker: ${profile.name}`
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 text-xs font-bold cursor-pointer"
                    >
                      Wallet Book
                    </button>
                  </div>
                  <div className="mt-3">
                    <RazorpayPaymentButton
                      amount={pooja.price}
                      label="Razorpay Checkout"
                      onConfirmCredit={(amt) => {
                        setOrders((prev) => [
                          {
                            id: `ord-${Date.now()}`,
                            itemName: pooja.name,
                            category: 'Pooja',
                            price: amt,
                            date: new Date().toISOString().slice(0, 10),
                            status: 'Sankalp Paid via Razorpay',
                            details: `${pooja.duration} • Seeker: ${profile.name}`,
                          },
                          ...prev,
                        ]);
                        notify(`Recorded Razorpay pooja booking for ${pooja.name}`);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'account' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">Occultus Wallet</h2>
                  <span
                    className={`text-2xl font-extrabold ${
                      profile.walletBalance < 50 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    ₹{profile.walletBalance}
                  </span>
                </div>

                {profile.walletBalance < 50 && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    Low Wallet Balance Alert: Your balance is below ₹50 (₹{profile.walletBalance}). Add at least ₹50 via Razorpay to start consultations.
                  </div>
                )}

                <div>
                  <div className="text-xs font-semibold text-slate-600 mb-2">
                    Select Recharge Amount (Minimum ₹50)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[50, 100, 200, 500, 1000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setWalletTopupInput(amt)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                          walletTopupInput === amt
                            ? 'bg-[#FACC15] border-[#EAB308] text-slate-900'
                            : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-slate-900'
                        }`}
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Custom Amount (₹50 minimum)
                  </label>
                  <input
                    type="number"
                    min={50}
                    value={walletTopupInput}
                    onChange={(e) => setWalletTopupInput(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>

                <RazorpayPaymentButton
                  amount={walletTopupInput}
                  minAmount={50}
                  label="Add Wallet Balance via Razorpay"
                  onValidationError={(msg) => notify(msg)}
                  onConfirmCredit={(amt) => handleWalletTopup(amt)}
                />
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Account & Session Status</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{profile.email}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      profile.isAuthenticated
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {profile.isAuthenticated ? 'Signed In' : 'Guest Mode'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {profile.isAuthenticated ? (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openAuthModal('login')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 text-xs font-bold cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Log In</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openAuthModal('signup')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                      >
                        <span>Sign Up</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <h3 className="text-base font-bold text-slate-900">Saved Seeker Profile</h3>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  placeholder="Your Name"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={profile.birthDate}
                    onChange={(e) => setProfile({ ...profile, birthDate: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                  <input
                    type="time"
                    value={profile.birthTime}
                    onChange={(e) => setProfile({ ...profile, birthTime: e.target.value })}
                    className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
                  />
                </div>
                <input
                  type="text"
                  value={profile.birthPlace}
                  onChange={(e) => setProfile({ ...profile, birthPlace: e.target.value })}
                  placeholder="Birth City"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <h3 className="text-lg font-bold text-slate-900">Consultation History</h3>
                {consultations.length === 0 ? (
                  <p className="text-sm text-slate-500">No consultations recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {consultations.map((c) => (
                      <div key={c.id} className="py-3 flex items-start justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-900 text-sm">
                            {c.astrologerName} •{' '}
                            <span className="text-xs font-semibold text-amber-700">{c.mode}</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{c.summary}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {c.date} • {c.durationMins} min
                          </p>
                        </div>
                        <span className="text-sm font-bold text-slate-900 shrink-0">
                          {c.cost === 0 ? 'Free' : `₹${c.cost}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <h3 className="text-lg font-bold text-slate-900">Mall & Pooja Orders</h3>
                {orders.length === 0 ? (
                  <p className="text-sm text-slate-500">No orders placed yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {orders.map((o) => (
                      <div key={o.id} className="py-3 flex items-start justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{o.itemName}</div>
                          <p className="text-xs text-slate-600 mt-0.5">{o.details}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {o.date} • {o.status}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-slate-900 shrink-0">₹{o.price}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        {activeTab === 'about' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 max-w-4xl mx-auto space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">ABOUT OCCULTUS</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Modern Esoteric &amp; Vedic Guidance Platform
              </h2>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Occultus brings traditional Vedic astrology, North Indian Janam Kundli charting, Ashtakoota Guna Milan, Tarot reading, Numerology, and Vastu consultation into a calm, transparent digital experience. Inspired by leading astrology platforms such as Astrotalk and AstroSage, Occultus focuses on clarity, ethical guidance, and verified practitioners.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100">
                <div className="font-bold text-slate-900 text-sm">Verified Specialists</div>
                <p className="text-xs text-slate-600 mt-1">
                  Every practitioner profile lists core disciplines, languages spoken, experience, and transparent per-minute rates.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                <div className="font-bold text-slate-900 text-sm">Instant Vedic Tools</div>
                <p className="text-xs text-slate-600 mt-1">
                  Generate 12-house Lagna charts, planetary degrees, Nakshatra details, and 36-point compatibility reports anytime.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900 text-sm">Transparent Wallet</div>
                <p className="text-xs text-slate-600 mt-1">
                  Recharge securely via Razorpay starting at ₹50 and track every consultation and order in your account.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'privacy' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 max-w-4xl mx-auto space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">LEGAL &amp; DATA PROTECTION</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Privacy Policy</h2>
              <p className="text-xs text-slate-500 mt-1">Last updated: November 2026</p>
            </div>
            <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
              <div>
                <h3 className="font-bold text-slate-900">1. Information We Collect</h3>
                <p className="mt-1">
                  Occultus collects your name, email address, birth date, birth time, and birth place solely to compute accurate Janam Kundli charts, Guna Milan compatibility scores, and personalized consultations.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-slate-900">2. Consultation Confidentiality</h3>
                <p className="mt-1">
                  Chat messages, consultation histories, and saved birth charts are strictly private to your authenticated seeker account and are never sold or shared with third-party marketers.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-slate-900">3. Payment Security</h3>
                <p className="mt-1">
                  Wallet recharges and checkout transactions are processed through Razorpay&apos;s encrypted payment gateway. Occultus does not store your card, UPI PIN, or netbanking credentials.
                </p>
              </div>
              <div>
                <h3 className="font-bold text-slate-900">4. Your Data Controls</h3>
                <p className="mt-1">
                  You can edit your saved birth profile, manage your saved Kundlis, or sign out of your session at any time from the Seeker Account page.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 max-w-4xl mx-auto space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">HELP CENTER</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Frequently Asked Questions (FAQs)
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                {
                  q: 'Why do I need to log in to view astrologer profiles?',
                  a: 'Logging in ensures your birth chart details, wallet balance, and consultation history remain private and synced to your personal seeker account.',
                },
                {
                  q: 'How do I add money to my Occultus Wallet?',
                  a: 'Go to your Wallet & Account page, choose or enter an amount of ₹50 or more, complete checkout through the Razorpay payment button, and verify your payment to credit your wallet.',
                },
                {
                  q: 'What is the minimum wallet balance required?',
                  a: 'The minimum wallet recharge amount is ₹50. If your balance falls below ₹50, a low-balance alert is shown so you can top up before starting a paid consultation.',
                },
                {
                  q: 'How do I reset my password if I forget it?',
                  a: 'Click Log In in the header, select "Forgot Password?", enter your registered email address to receive a reset code, and set a new password.',
                },
                {
                  q: 'Are Free Kundli and Kundli Matching free to use?',
                  a: 'Yes. Generating North Indian Lagna Kundlis, viewing planetary positions, checking Ashtakoota matching scores, and reading Daily/Weekly/Monthly horoscopes are completely free.',
                },
              ].map((faq) => (
                <div key={faq.q} className="py-4 space-y-1.5">
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">{faq.q}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-amber-100 py-8 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-5">
          <OccultusLogo compact />
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-700">
            <button
              type="button"
              onClick={() => setActiveTab('about')}
              className="hover:text-amber-700 cursor-pointer"
            >
              About Us
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => setActiveTab('faq')}
              className="hover:text-amber-700 cursor-pointer"
            >
              FAQs
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className="hover:text-amber-700 cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className="hover:text-amber-700 cursor-pointer"
            >
              Wallet &amp; Support
            </button>
          </div>
          <p className="text-xs text-slate-500 text-center md:text-right">
            © 2026 Occultus • Esoteric &amp; Vedic Guidance
          </p>
        </div>
      </footer>

      {showAstroForm && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAstrologer}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {editingAstroId ? 'Edit Guide Profile' : 'Add New Guide'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAstroForm(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              value={astroForm.name}
              onChange={(e) => setAstroForm({ ...astroForm, name: e.target.value })}
              placeholder="Full Name"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={astroForm.specialtiesText}
              onChange={(e) => setAstroForm({ ...astroForm, specialtiesText: e.target.value })}
              placeholder="Specialties (comma-separated)"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              value={astroForm.languagesText}
              onChange={(e) => setAstroForm({ ...astroForm, languagesText: e.target.value })}
              placeholder="Languages (comma-separated)"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Exp (yrs)</label>
                <input
                  type="number"
                  min={1}
                  value={astroForm.experience}
                  onChange={(e) => setAstroForm({ ...astroForm, experience: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Rate ₹/min</label>
                <input
                  type="number"
                  min={5}
                  value={astroForm.ratePerMin}
                  onChange={(e) => setAstroForm({ ...astroForm, ratePerMin: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Rating</label>
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  max={5}
                  value={astroForm.rating}
                  onChange={(e) => setAstroForm({ ...astroForm, rating: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <textarea
              rows={2}
              value={astroForm.bio}
              onChange={(e) => setAstroForm({ ...astroForm, bio: e.target.value })}
              placeholder="Short bio..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={astroForm.online}
                onChange={(e) => setAstroForm({ ...astroForm, online: e.target.checked })}
              />
              Available online now
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAstroForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 text-xs font-bold cursor-pointer"
              >
                Save Guide
              </button>
            </div>
          </form>
        </div>
      )}

      {activeSession && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
            <div className="px-4 py-3 bg-amber-50 border-b border-amber-100 flex items-center justify-between">
              <div>
                <div className="font-bold text-slate-900 text-sm">
                  {activeSession.astrologer.name} ({activeSession.mode})
                </div>
                <div className="text-xs text-slate-600 flex items-center gap-2 mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {Math.floor(activeSession.seconds / 60)}:
                    {String(activeSession.seconds % 60).padStart(2, '0')}
                  </span>
                  <span>•</span>
                  <span>₹{activeSession.astrologer.ratePerMin}/min</span>
                </div>
              </div>

              <button
                type="button"
                onClick={endConsultation}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                End Session
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFFDF7]">
              {activeSession.messages.map((m) => {
                if (m.sender === 'system') {
                  return (
                    <div
                      key={m.id}
                      className="text-[11px] text-center text-slate-600 bg-amber-100/70 rounded-xl px-3 py-2"
                    >
                      {m.text}
                    </div>
                  );
                }
                const isUser = m.sender === 'user';
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                        isUser
                          ? 'bg-[#FACC15] text-slate-900 font-medium'
                          : 'bg-white border border-slate-200 text-slate-800'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1">{m.timestamp}</span>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={sendSessionMessage}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={activeSession.draft}
                onChange={(e) =>
                  setActiveSession((prev) => (prev ? { ...prev, draft: e.target.value } : null))
                }
                placeholder="Ask about career, marriage, finance, or kundli..."
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
      {authModalMode && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-amber-200/80 max-w-md w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-gradient-to-r from-amber-50 via-[#FFFDF7] to-amber-50 border-b border-amber-100 flex items-center justify-between">
              <OccultusLogo compact />
              <button
                type="button"
                onClick={() => setAuthModalMode(null)}
                className="p-1.5 rounded-xl hover:bg-amber-100/70 text-slate-600 cursor-pointer"
                aria-label="Close authentication modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthSuccess(null);
                    setAuthTab('login');
                  }}
                  className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                    authTab === 'login' || authTab === 'forgot'
                      ? 'bg-[#FACC15] text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthSuccess(null);
                    setAuthTab('signup');
                  }}
                  className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                    authTab === 'signup'
                      ? 'bg-[#FACC15] text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {authError}
                </div>
              )}

              {authSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                  {authSuccess}
                </div>
              )}

              {authTab === 'forgot' ? (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900">Reset Your Password</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError(null);
                        setAuthSuccess(null);
                        setAuthTab('login');
                      }}
                      className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                    >
                      ← Back to Login
                    </button>
                  </div>

                  {!resetCodeSent ? (
                    <form onSubmit={handleSendResetCode} className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Registered Email Address
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            required
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 font-bold text-sm transition cursor-pointer"
                      >
                        Send Verification Code
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleResetPasswordSubmit} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Verification Code (OTP)
                        </label>
                        <input
                          type="text"
                          required
                          value={authResetCode}
                          onChange={(e) => setAuthResetCode(e.target.value)}
                          placeholder="Enter 6-digit code (e.g. 123456)"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          New Password
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={authNewPassword}
                          onChange={(e) => setAuthNewPassword(e.target.value)}
                          placeholder="At least 6 characters"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#FACC15] font-bold text-sm transition cursor-pointer"
                      >
                        Update Password
                      </button>
                    </form>
                  )}
                </div>
              ) : authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError(null);
                          setAuthSuccess(null);
                          setResetCodeSent(false);
                          setAuthTab('forgot');
                        }}
                        className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 font-bold text-sm transition cursor-pointer"
                  >
                    Sign In to Occultus
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSignupSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Birth Date
                      </label>
                      <input
                        type="date"
                        value={authBirthDate}
                        onChange={(e) => setAuthBirthDate(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Birth Time
                      </label>
                      <input
                        type="time"
                        value={authBirthTime}
                        onChange={(e) => setAuthBirthTime(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Birth Place
                    </label>
                    <input
                      type="text"
                      value={authBirthPlace}
                      onChange={(e) => setAuthBirthPlace(e.target.value)}
                      placeholder="City, Country"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#FACC15] font-bold text-sm transition cursor-pointer"
                  >
                    Create Seeker Account
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
