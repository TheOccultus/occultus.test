import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDoc
} from 'firebase/firestore';
import {
  MessageCircle,
  Phone,
  Sparkles,
  Heart,
  Star,
  Search,
  Wallet,
  User,
  CheckCircle2,
  ShieldCheck,
  Globe,
  Plus,
  Edit3,
  Trash2,
  Send,
  X,
  Clock,
  Award,
  ShoppingBag,
  Flame,
  Calendar,
  MapPin,
  ChevronDown,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  SlidersHorizontal,
  ArrowRight,
  Compass,
  BookOpen,
  Sun,
  Moon,
  AlertCircle
} from 'lucide-react';

// ============================================================================
// 1. FIREBASE INITIALIZATION & SAFE CONFIG
// ============================================================================
declare global {
  interface Window {
    __firebase_config?: string;
    __app_id?: string;
    __initial_auth_token?: string;
  }
}

let db: ReturnType<typeof getFirestore> | null = null;
let auth: ReturnType<typeof getAuth> | null = null;
const appId = typeof window !== 'undefined' && window.__app_id ? window.__app_id : 'astrotalk-clone-default';

try {
  if (typeof window !== 'undefined' && window.__firebase_config) {
    const firebaseConfig = JSON.parse(window.__firebase_config);
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (err) {
  console.warn('Firebase config unavailable, running in resilient local state mode.', err);
}

// ============================================================================
// 2. TYPES & INTERFACES
// ============================================================================
export interface Astrologer {
  id: string;
  name: string;
  specialties: string[];
  languages: string[];
  experience: number;
  rating: number;
  orders: string;
  ordersNum: number;
  rate: number;
  status: 'online' | 'busy' | 'offline';
  badge?: 'Celebrity' | 'Top Choice' | 'Rising Star' | '';
  avatarBg: string;
  initials: string;
  bio: string;
  freeFirstChat: boolean;
}

export interface UserProfile {
  name: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  tob: string;
  pob: string;
  walletBalance: number;
  freeChatUsed: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'astrologer' | 'system';
  text: string;
  timestamp: string;
}

export interface ConsultationRecord {
  id: string;
  astrologerId: string;
  astrologerName: string;
  type: 'Chat' | 'Call';
  durationSec: number;
  amountCharged: number;
  wasFreeTrial: boolean;
  date: string;
  topic: string;
  rating?: number;
  review?: string;
  messages: ChatMessage[];
}

export interface PlanetPosition {
  planet: string;
  sign: string;
  degree: string;
  house: number;
  nakshatra: string;
  retrograde: boolean;
}

export interface KundliRecord {
  id: string;
  name: string;
  gender: string;
  dob: string;
  tob: string;
  pob: string;
  rashi: string;
  lagna: string;
  nakshatra: string;
  manglik: boolean;
  planets: PlanetPosition[];
  createdAt: string;
}

export interface MallItem {
  id: string;
  title: string;
  category: 'Gemstone' | 'Rudraksha' | 'Online Pooja' | 'Yantra';
  price: number;
  originalPrice: number;
  benefit: string;
  rating: number;
  soldCount: string;
  accent: string;
}

export interface OrderRecord {
  id: string;
  itemTitle: string;
  category: string;
  price: number;
  date: string;
  status: 'Confirmed' | 'Energizing by Pandit' | 'Scheduled';
}

type ActiveTab =
  | 'home'
  | 'chat'
  | 'talk'
  | 'kundli'
  | 'matching'
  | 'horoscope'
  | 'astromall'
  | 'pooja'
  | 'history';

// ============================================================================
// 3. SEED DATA (REALISTIC INDIAN ASTROLOGY DATA)
// ============================================================================
const INITIAL_ASTROLOGERS: Astrologer[] = [
  {
    id: 'astro-1',
    name: 'Acharya Devansh Sharma',
    specialties: ['Vedic', 'KP', 'Prashna'],
    languages: ['Hindi', 'English', 'Punjabi'],
    experience: 14,
    rating: 5.0,
    orders: '142k+ orders',
    ordersNum: 142000,
    rate: 32,
    status: 'online',
    badge: 'Celebrity',
    avatarBg: 'from-amber-400 to-orange-500',
    initials: 'DS',
    bio: 'Gold Medalist in Jyotish Shastra from Varanasi. Specializes in career breakthroughs, marriage timing, and exact Kundli remedies.',
    freeFirstChat: true
  },
  {
    id: 'astro-2',
    name: 'Tarot Meera Kapoor',
    specialties: ['Tarot', 'Life Coach', 'Numerology'],
    languages: ['English', 'Hindi'],
    experience: 9,
    rating: 4.9,
    orders: '98k+ orders',
    ordersNum: 98000,
    rate: 25,
    status: 'online',
    badge: 'Top Choice',
    avatarBg: 'from-purple-500 to-indigo-600',
    initials: 'MK',
    bio: 'Intuitive Rider-Waite Tarot reader and relationship healer helping thousands navigate love, reunion, and emotional clarity.',
    freeFirstChat: true
  },
  {
    id: 'astro-3',
    name: 'Pandit Raghavendra Joshi',
    specialties: ['Vedic', 'Vastu', 'Palmistry'],
    languages: ['Hindi', 'Bengali', 'English'],
    experience: 19,
    rating: 5.0,
    orders: '215k+ orders',
    ordersNum: 215000,
    rate: 45,
    status: 'online',
    badge: 'Celebrity',
    avatarBg: 'from-emerald-500 to-teal-700',
    initials: 'RJ',
    bio: 'Renowned Vedic astrologer and Vastu consultant advising entrepreneurs and families across India and abroad for nearly two decades.',
    freeFirstChat: false
  },
  {
    id: 'astro-4',
    name: 'Dr. Ananya Banerjee',
    specialties: ['Numerology', 'Face Reading', 'Tarot'],
    languages: ['Bengali', 'English', 'Hindi'],
    experience: 11,
    rating: 4.8,
    orders: '64k+ orders',
    ordersNum: 64000,
    rate: 22,
    status: 'online',
    badge: 'Top Choice',
    avatarBg: 'from-rose-500 to-pink-600',
    initials: 'AB',
    bio: 'Chaldean & Pythagorean Numerologist offering name corrections, lucky business dates, and instant face-reading insights.',
    freeFirstChat: true
  },
  {
    id: 'astro-5',
    name: 'Acharya Gurpreet Singh',
    specialties: ['Vedic', 'Lal Kitab', 'KP'],
    languages: ['Punjabi', 'Hindi', 'English'],
    experience: 16,
    rating: 4.9,
    orders: '112k+ orders',
    ordersNum: 112000,
    rate: 28,
    status: 'busy',
    badge: 'Top Choice',
    avatarBg: 'from-blue-500 to-cyan-600',
    initials: 'GS',
    bio: 'Expert in practical Lal Kitab remedies and Nadi astrology for foreign settlement, visa approvals, and financial stability.',
    freeFirstChat: true
  },
  {
    id: 'astro-6',
    name: 'Sadhvi Ritika Verma',
    specialties: ['Vastu', 'Vedic', 'Life Coach'],
    languages: ['Hindi', 'English'],
    experience: 7,
    rating: 4.8,
    orders: '39k+ orders',
    ordersNum: 39000,
    rate: 18,
    status: 'online',
    badge: 'Rising Star',
    avatarBg: 'from-yellow-500 to-amber-600',
    initials: 'RV',
    bio: 'Combines scientific Vastu without demolition and Vedic remedies to harmonize home peace, health, and wealth flow.',
    freeFirstChat: true
  }
];

const ZODIAC_SIGNS = [
  { name: 'Aries', hindi: 'Mesh', dates: 'Mar 21 - Apr 19', symbol: '♈', luckyColor: 'Crimson Red', luckyNumber: '9' },
  { name: 'Taurus', hindi: 'Vrishabh', dates: 'Apr 20 - May 20', symbol: '♉', luckyColor: 'Emerald Green', luckyNumber: '6' },
  { name: 'Gemini', hindi: 'Mithun', dates: 'May 21 - Jun 20', symbol: '♊', luckyColor: 'Saffron Yellow', luckyNumber: '5' },
  { name: 'Cancer', hindi: 'Kark', dates: 'Jun 21 - Jul 22', symbol: '♋', luckyColor: 'Pearl White', luckyNumber: '2' },
  { name: 'Leo', hindi: 'Simha', dates: 'Jul 23 - Aug 22', symbol: '♌', luckyColor: 'Royal Gold', luckyNumber: '1' },
  { name: 'Virgo', hindi: 'Kanya', dates: 'Aug 23 - Sep 22', symbol: '♍', luckyColor: 'Forest Green', luckyNumber: '5' },
  { name: 'Libra', hindi: 'Tula', dates: 'Sep 23 - Oct 22', symbol: '♎', luckyColor: 'Sky Blue', luckyNumber: '6' },
  { name: 'Scorpio', hindi: 'Vrishchik', dates: 'Oct 23 - Nov 21', symbol: '♏', luckyColor: 'Maroon', luckyNumber: '9' },
  { name: 'Sagittarius', hindi: 'Dhanu', dates: 'Nov 22 - Dec 21', symbol: '♐', luckyColor: 'Turmeric Yellow', luckyNumber: '3' },
  { name: 'Capricorn', hindi: 'Makar', dates: 'Dec 22 - Jan 19', symbol: '♑', luckyColor: 'Navy Blue', luckyNumber: '8' },
  { name: 'Aquarius', hindi: 'Kumbh', dates: 'Jan 20 - Feb 18', symbol: '♒', luckyColor: 'Electric Blue', luckyNumber: '4' },
  { name: 'Pisces', hindi: 'Meen', dates: 'Feb 19 - Mar 20', symbol: '♓', luckyColor: 'Sea Green', luckyNumber: '7' }
];

const MALL_CATALOG: MallItem[] = [
  {
    id: 'mall-1',
    title: 'Certified Ceylon Yellow Sapphire (Pukhraj)',
    category: 'Gemstone',
    price: 4999,
    originalPrice: 7500,
    benefit: 'Boosts Jupiter blessings, career growth, wisdom & marriage prospects',
    rating: 4.9,
    soldCount: '12.4k booked',
    accent: 'bg-amber-100 text-amber-800'
  },
  {
    id: 'mall-2',
    title: 'Nepali 5 Mukhi Siddha Rudraksha Mala',
    category: 'Rudraksha',
    price: 1199,
    originalPrice: 2100,
    benefit: 'Lab-certified & energized for mental peace, focus, and protection',
    rating: 5.0,
    soldCount: '28.9k booked',
    accent: 'bg-orange-100 text-orange-800'
  },
  {
    id: 'mall-3',
    title: 'Shree Yantra (Panchdhatu Energized)',
    category: 'Yantra',
    price: 1499,
    originalPrice: 2499,
    benefit: 'Attracts abundance, removes Vastu defects, and stabilizes business',
    rating: 4.8,
    soldCount: '9.1k booked',
    accent: 'bg-yellow-100 text-yellow-800'
  },
  {
    id: 'mall-4',
    title: 'Natural Burmese Ruby (Manik) Ring',
    category: 'Gemstone',
    price: 3899,
    originalPrice: 5900,
    benefit: 'Strengthens Sun in Kundli for authority, confidence & vitality',
    rating: 4.9,
    soldCount: '6.7k booked',
    accent: 'bg-rose-100 text-rose-800'
  }
];

const POOJA_CATALOG: MallItem[] = [
  {
    id: 'pooja-1',
    title: 'Navagraha Shanti & Dosha Nivaran Pooja',
    category: 'Online Pooja',
    price: 2100,
    originalPrice: 3500,
    benefit: 'Live Sankalp with your Gotra & name by Kashi Acharyas to pacify malefic planets',
    rating: 5.0,
    soldCount: '18.2k performed',
    accent: 'bg-amber-100 text-amber-900'
  },
  {
    id: 'pooja-2',
    title: 'Maha Mrityunjaya Jaap (11,000 Chants)',
    category: 'Online Pooja',
    price: 3100,
    originalPrice: 5100,
    benefit: 'Dedicated Vedic ritual for health recovery, longevity & family protection',
    rating: 4.9,
    soldCount: '14.5k performed',
    accent: 'bg-orange-100 text-orange-900'
  },
  {
    id: 'pooja-3',
    title: 'Maa Baglamukhi & Kaal Sarp Dosh Pooja',
    category: 'Online Pooja',
    price: 2500,
    originalPrice: 4100,
    benefit: 'Removes sudden obstacles, legal hurdles, and career delays',
    rating: 4.9,
    soldCount: '11.0k performed',
    accent: 'bg-yellow-100 text-yellow-900'
  }
];

// ============================================================================
// 4. DETERMINISTIC VEDIC COMPUTATION HELPERS (KUNDLI & GUN MILAN)
// ============================================================================
function computeVedicKundli(
  name: string,
  gender: string,
  dob: string,
  tob: string,
  pob: string
): Omit<KundliRecord, 'id' | 'createdAt'> {
  const seedStr = `${name}-${dob}-${tob}-${pob}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 100000;
  }

  const rashis = [
    'Mesh (Aries)',
    'Vrishabh (Taurus)',
    'Mithun (Gemini)',
    'Kark (Cancer)',
    'Simha (Leo)',
    'Kanya (Virgo)',
    'Tula (Libra)',
    'Vrishchik (Scorpio)',
    'Dhanu (Sagittarius)',
    'Makar (Capricorn)',
    'Kumbh (Aquarius)',
    'Meen (Pisces)'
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
    'Uttara Phalguni',
    'Hasta',
    'Chitra',
    'Swati',
    'Vishakha',
    'Anuradha',
    'Jyeshtha',
    'Mula',
    'Purva Ashadha',
    'Uttara Ashadha',
    'Shravana',
    'Dhanishta',
    'Shatabhisha',
    'Purva Bhadrapada',
    'Uttara Bhadrapada',
    'Revati'
  ];

  const rashiIdx = hash % 12;
  const lagnaIdx = (hash + 4) % 12;
  const nakIdx = hash % 27;

  const planetNames = ['Sun (Surya)', 'Moon (Chandra)', 'Mars (Mangal)', 'Mercury (Budh)', 'Jupiter (Guru)', 'Venus (Shukra)', 'Saturn (Shani)', 'Rahu', 'Ketu'];
  const planets: PlanetPosition[] = planetNames.map((p, idx) => {
    const pSignIdx = (hash + idx * 3) % 12;
    const deg = ((hash + idx * 7) % 29) + 1;
    const min = ((hash + idx * 13) % 59) + 1;
    const house = ((pSignIdx - lagnaIdx + 12) % 12) + 1;
    return {
      planet: p,
      sign: rashis[pSignIdx].split(' ')[0],
      degree: `${deg}° ${min}'`,
      house,
      nakshatra: nakshatras[(nakIdx + idx * 2) % 27],
      retrograde: p === 'Rahu' || p === 'Ketu' || (idx === 6 && hash % 3 === 0)
    };
  });

  const marsHouse = planets[2].house;
  const manglik = [1, 4, 7, 8, 12].includes(marsHouse);

  return {
    name,
    gender,
    dob,
    tob,
    pob,
    rashi: rashis[rashiIdx],
    lagna: rashis[lagnaIdx],
    nakshatra: nakshatras[nakIdx],
    manglik,
    planets
  };
}

function computeGunaMilan(boyName: string, boyDob: string, girlName: string, girlDob: string) {
  const combined = `${boyName}-${boyDob}-${girlName}-${girlDob}`;
  let h = 0;
  for (let i = 0; i < combined.length; i++) {
    h = (h * 37 + combined.charCodeAt(i)) % 997;
  }

  const kootas = [
    { name: 'Varna (Work & Ego)', max: 1, scored: h % 2 === 0 ? 1 : 0.5 },
    { name: 'Vashya (Mutual Attraction)', max: 2, scored: ((h % 3) + 1) > 2 ? 2 : 1.5 },
    { name: 'Tara (Destiny & Health)', max: 3, scored: ((h % 3) + 1.5) > 3 ? 3 : 2.5 },
    { name: 'Yoni (Intimacy & Nature)', max: 4, scored: (h % 3) + 2 },
    { name: 'Graha Maitri (Mental Compatibility)', max: 5, scored: (h % 3) + 3 },
    { name: 'Gana (Temperament)', max: 6, scored: (h % 3) + 4 },
    { name: 'Bhakoot (Family & Finance)', max: 7, scored: h % 4 === 0 ? 0 : 7 },
    { name: 'Nadi (Health & Progeny)', max: 8, scored: h % 5 === 0 ? 0 : 8 }
  ];

  const totalScore = kootas.reduce((acc, item) => acc + item.scored, 0);
  return { kootas, totalScore };
}

// ============================================================================
// 5. NORTH INDIAN DIAMOND KUNDLI SVG COMPONENT
// ============================================================================
const NorthIndianChart: React.FC<{ planets: PlanetPosition[]; lagna: string }> = ({ planets, lagna }) => {
  const housePlanets: Record<number, string[]> = {};
  for (let i = 1; i <= 12; i++) housePlanets[i] = [];
  planets.forEach((p) => {
    const short = p.planet.split(' ')[0].slice(0, 2);
    housePlanets[p.house].push(p.retrograde ? `${short}(R)` : short);
  });

  // Coordinates for houses 1 to 12 in standard North Indian diamond chart
  const houseCoords: Record<number, { x: number; y: number }> = {
    1: { x: 150, y: 78 },
    2: { x: 82, y: 36 },
    3: { x: 36, y: 82 },
    4: { x: 78, y: 150 },
    5: { x: 36, y: 218 },
    6: { x: 82, y: 264 },
    7: { x: 150, y: 222 },
    8: { x: 218, y: 264 },
    9: { x: 264, y: 218 },
    10: { x: 222, y: 150 },
    11: { x: 264, y: 82 },
    12: { x: 218, y: 36 }
  };

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 300 300" className="w-full max-w-[320px] h-auto bg-amber-50/70 border-2 border-amber-500 rounded-lg shadow-inner">
        {/* Outer Box */}
        <rect x="4" y="4" width="292" height="292" fill="none" stroke="#D97706" strokeWidth="2" />
        {/* Diagonals */}
        <line x1="4" y1="4" x2="296" y2="296" stroke="#D97706" strokeWidth="1.5" />
        <line x1="296" y1="4" x2="4" y2="296" stroke="#D97706" strokeWidth="1.5" />
        {/* Inner Diamond */}
        <polygon points="150,4 296,150 150,296 4,150" fill="none" stroke="#D97706" strokeWidth="1.8" />

        {/* House Numbers & Planets */}
        {Object.entries(houseCoords).map(([hStr, pos]) => {
          const h = Number(hStr);
          const list = housePlanets[h];
          return (
            <g key={h}>
              <text
                x={pos.x}
                y={pos.y - 10}
                textAnchor="middle"
                className="text-[10px] font-bold fill-amber-800"
              >
                {h === 1 ? `1 (Asc)` : h}
              </text>
              <text
                x={pos.x}
                y={pos.y + 6}
                textAnchor="middle"
                className="text-[11px] font-semibold fill-gray-900"
              >
                {list.slice(0, 2).join(' ')}
              </text>
              {list.length > 2 && (
                <text
                  x={pos.x}
                  y={pos.y + 19}
                  textAnchor="middle"
                  className="text-[10px] font-semibold fill-emerald-700"
                >
                  {list.slice(2).join(' ')}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="text-xs text-gray-500 mt-2">
        Lagna (Ascendant): <span className="font-semibold text-gray-800">{lagna}</span>
      </p>
    </div>
  );
};

// ============================================================================
// 6. MAIN ASTROTALK FULL-STACK APPLICATION
// ============================================================================
export default function App() {
  // Firebase User State
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Navigation & UI Modals
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [horoscopeMenuOpen, setHoroscopeMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // User Profile & Wallet State
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Aarav Sharma',
    gender: 'Male',
    dob: '1996-08-15',
    tob: '09:30',
    pob: 'New Delhi, India',
    walletBalance: 100,
    freeChatUsed: false
  });
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);

  // Astrologers Directory State (Full CRUD)
  const [astrologers, setAstrologers] = useState<Astrologer[]>(INITIAL_ASTROLOGERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [sortBy, setSortBy] = useState<'popularity' | 'experience' | 'priceLow' | 'rating'>('popularity');
  const [astroCrudModal, setAstroCrudModal] = useState<{ open: boolean; editing: Astrologer | null }>({
    open: false,
    editing: null
  });

  // Live Consultation Room State (Chat / Call)
  const [activeSession, setActiveSession] = useState<{
    astrologer: Astrologer;
    mode: 'Chat' | 'Call';
    secondsElapsed: number;
    isFreeTrial: boolean;
    messages: ChatMessage[];
    isTyping: boolean;
    muted: boolean;
  } | null>(null);
  const [chatInput, setChatInput] = useState('');
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Consultation History, Kundlis & Orders
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [savedKundlis, setSavedKundlis] = useState<KundliRecord[]>([]);
  const [activeKundli, setActiveKundli] = useState<KundliRecord | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  // Kundli Form State
  const [kundliForm, setKundliForm] = useState({
    name: 'Aarav Sharma',
    gender: 'Male',
    dob: '1996-08-15',
    tob: '09:30',
    pob: 'Ludhiana, Punjab'
  });

  // Kundli Matching (Guna Milan) Form State
  const [matchForm, setMatchForm] = useState({
    boyName: 'Rohan Verma',
    boyDob: '1995-04-12',
    boyTob: '11:15',
    boyPob: 'Chandigarh',
    girlName: 'Priya Nair',
    girlDob: '1997-09-24',
    girlTob: '16:40',
    girlPob: 'Bengaluru'
  });
  const [matchResult, setMatchResult] = useState<ReturnType<typeof computeGunaMilan> | null>(null);

  // Horoscope State
  const [selectedSign, setSelectedSign] = useState(ZODIAC_SIGNS[0]);
  const [horoscopePeriod, setHoroscopePeriod] = useState<'Today' | 'Tomorrow' | 'Weekly' | 'Monthly'>('Today');

  // Helper Toast Notification
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // ============================================================================
  // 7. FIREBASE AUTH & REAL-TIME LISTENERS (FOLLOWING STRICT RULES)
  // ============================================================================
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof window !== 'undefined' && window.__initial_auth_token) {
          await signInWithCustomToken(auth!, window.__initial_auth_token);
        } else {
          await signInAnonymously(auth!);
        }
      } catch (e) {
        console.warn('Auth fallback active:', e);
      } finally {
        setAuthReady(true);
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Sync Firestore Collections when Authenticated
  useEffect(() => {
    if (!db || !user) return;

    // 1. Public Astrologers Collection
    const astroCol = collection(db, 'artifacts', appId, 'public', 'data', 'astrologers');
    const unsubAstros = onSnapshot(
      astroCol,
      async (snapshot) => {
        if (snapshot.empty) {
          // Seed initial astrologers to Firestore if empty
          for (const item of INITIAL_ASTROLOGERS) {
            await setDoc(doc(db!, 'artifacts', appId, 'public', 'data', 'astrologers', item.id), item);
          }
        } else {
          const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Astrologer));
          setAstrologers(list);
        }
      },
      (err) => console.error('Astrologers listener error:', err)
    );

    // 2. Private User Profile & Wallet
    const profileDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    getDoc(profileDocRef).then((snap) => {
      if (snap.exists()) {
        setProfile(snap.data() as UserProfile);
      } else {
        setDoc(profileDocRef, profile).catch(() => {});
      }
    });

    // 3. Private Consultations
    const consultCol = collection(db, 'artifacts', appId, 'users', user.uid, 'consultations');
    const unsubConsults = onSnapshot(
      consultCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as ConsultationRecord));
        setConsultations(list.sort((a, b) => b.date.localeCompare(a.date)));
      },
      (err) => console.error('Consultations error:', err)
    );

    // 4. Private Kundlis
    const kundliCol = collection(db, 'artifacts', appId, 'users', user.uid, 'kundlis');
    const unsubKundlis = onSnapshot(
      kundliCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as KundliRecord));
        setSavedKundlis(list);
      },
      (err) => console.error('Kundlis error:', err)
    );

    // 5. Private Orders
    const orderCol = collection(db, 'artifacts', appId, 'users', user.uid, 'orders');
    const unsubOrders = onSnapshot(
      orderCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as OrderRecord));
        setOrders(list);
      },
      (err) => console.error('Orders error:', err)
    );

    return () => {
      unsubAstros();
      unsubConsults();
      unsubKundlis();
      unsubOrders();
    };
  }, [user]);

  // ============================================================================
  // 8. PERSISTENCE HELPERS (FIRESTORE + LOCAL STATE SYNC)
  // ============================================================================
  const saveUserProfile = async (updated: UserProfile) => {
    setProfile(updated);
    if (db && user) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'), updated);
      } catch (e) {
        console.error('Error saving profile:', e);
      }
    }
  };

  const handleSaveAstrologer = async (astroData: Omit<Astrologer, 'id'>, existingId?: string) => {
    if (existingId) {
      const updatedAstro: Astrologer = { ...astroData, id: existingId };
      setAstrologers((prev) => prev.map((a) => (a.id === existingId ? updatedAstro : a)));
      if (db && user) {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'astrologers', existingId), updatedAstro);
      }
      showToast(`Updated ${astroData.name}'s profile`);
    } else {
      const newId = `astro-${Date.now()}`;
      const newAstro: Astrologer = { ...astroData, id: newId };
      setAstrologers((prev) => [newAstro, ...prev]);
      if (db && user) {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'astrologers', newId), newAstro);
      }
      showToast(`Added ${astroData.name} to Astrologers Directory`);
    }
    setAstroCrudModal({ open: false, editing: null });
  };

  const handleDeleteAstrologer = async (astro: Astrologer) => {
    setAstrologers((prev) => prev.filter((a) => a.id !== astro.id));
    if (db && user) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'astrologers', astro.id));
    }
    showToast(`Removed ${astro.name}`);
  };

  const handleToggleAstroStatus = async (astro: Astrologer) => {
    const nextStatus = astro.status === 'online' ? 'busy' : 'online';
    const updated = { ...astro, status: nextStatus as 'online' | 'busy' };
    setAstrologers((prev) => prev.map((a) => (a.id === astro.id ? updated : a)));
    if (db && user) {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'astrologers', astro.id), {
        status: nextStatus
      });
    }
    showToast(`${astro.name} is now ${nextStatus.toUpperCase()}`);
  };

  // ============================================================================
  // 9. FILTERED & SORTED ASTROLOGERS
  // ============================================================================
  const filteredAstrologers = useMemo(() => {
    return astrologers
      .filter((a) => {
        const matchesSearch =
          a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.specialties.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesSpec = selectedSpecialty === 'All' || a.specialties.includes(selectedSpecialty);
        const matchesLang = selectedLanguage === 'All' || a.languages.includes(selectedLanguage);
        return matchesSearch && matchesSpec && matchesLang;
      })
      .sort((a, b) => {
        if (sortBy === 'experience') return b.experience - a.experience;
        if (sortBy === 'priceLow') return a.rate - b.rate;
        if (sortBy === 'rating') return b.rating - a.rating;
        return b.ordersNum - a.ordersNum;
      });
  }, [astrologers, searchQuery, selectedSpecialty, selectedLanguage, sortBy]);

  // ============================================================================
  // 10. LIVE CONSULTATION ROOM LOGIC (TIMER + REALISTIC ASTROLOGER AI REPLIES)
  // ============================================================================
  const startConsultation = (astrologer: Astrologer, mode: 'Chat' | 'Call') => {
    const isFreeEligible = !profile.freeChatUsed && astrologer.freeFirstChat;
    if (!isFreeEligible && profile.walletBalance < astrologer.rate) {
      showToast(`Minimum ₹${astrologer.rate} wallet balance required. Please recharge.`);
      setWalletModalOpen(true);
      return;
    }

    const birthSummaryMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      text: `Birth Chart Shared: ${profile.name} | DOB: ${profile.dob} | TOB: ${profile.tob} | POB: ${profile.pob}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const welcomeMsg: ChatMessage = {
      id: `ast-${Date.now() + 1}`,
      sender: 'astrologer',
      text: `Namaste ${profile.name}! 🙏 I have opened your Janam Kundli (${profile.dob}, ${profile.pob}). Your Moon and Ascendant placements show an important planetary transit right now. Tell me, is your question regarding Career, Marriage/Love, or Finance?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setActiveSession({
      astrologer,
      mode,
      secondsElapsed: 0,
      isFreeTrial: isFreeEligible,
      messages: [birthSummaryMsg, welcomeMsg],
      isTyping: false,
      muted: false
    });
  };

  // Timer tick during active consultation
  useEffect(() => {
    if (!activeSession) return;
    const interval = setInterval(() => {
      setActiveSession((prev) => {
        if (!prev) return null;
        return { ...prev, secondsElapsed: prev.secondsElapsed + 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages, activeSession?.isTyping]);

  const generateAstrologerReply = (userText: string, astro: Astrologer): string => {
    const lower = userText.toLowerCase();
    if (lower.includes('marriage') || lower.includes('love') || lower.includes('partner') || lower.includes('relationship')) {
      return `Looking at your 7th house Lord and Venus placement in your chart, ${profile.name}, there is a strong alignment forming over the next 3 to 5 months. Avoid overthinking minor misunderstandings right now. Remedy: Offer white sweets or water to Shivling on Mondays and chant "Om Shukraya Namah" 11 times.`;
    }
    if (lower.includes('job') || lower.includes('career') || lower.includes('business') || lower.includes('promotion')) {
      return `Your 10th house of Karma is currently aspected by Jupiter (Guru), which brings recognition and a role upgrade soon. If you are planning a switch or new venture, Thursday and Sunday mornings are highly auspicious for interviews or signing agreements.`;
    }
    if (lower.includes('money') || lower.includes('finance') || lower.includes('wealth') || lower.includes('debt')) {
      return `Your 2nd and 11th house planetary dasha indicates gradual financial stabilization after the upcoming full moon. Keep a small square piece of silver in your wallet and donate yellow fruits on Thursdays to strengthen Jupiter's wealth flow.`;
    }
    return `Based on your ${astro.specialties[0]} reading for ${profile.dob}, your current Mahadasha favors patience and decisive action. The planetary period shifts positively in the coming weeks. Would you like a specific gemstone or mantra remedy for this?`;
  };

  const handleSendChatMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || !activeSession) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: chatInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const capturedInput = chatInput.trim();
    const currentAstro = activeSession.astrologer;
    setChatInput('');

    setActiveSession((prev) =>
      prev
        ? {
            ...prev,
            messages: [...prev.messages, userMsg],
            isTyping: true
          }
        : null
    );

    setTimeout(() => {
      const replyMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        sender: 'astrologer',
        text: generateAstrologerReply(capturedInput, currentAstro),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setActiveSession((prev) =>
        prev
          ? {
              ...prev,
              messages: [...prev.messages, replyMsg],
              isTyping: false
            }
          : null
      );
    }, 1200);
  };

  const endConsultation = async () => {
    if (!activeSession) return;
    const billedMinutes = Math.max(1, Math.ceil(activeSession.secondsElapsed / 60));
    const charge = activeSession.isFreeTrial ? 0 : billedMinutes * activeSession.astrologer.rate;
    const newBalance = Math.max(0, profile.walletBalance - charge);

    const updatedProfile: UserProfile = {
      ...profile,
      walletBalance: newBalance,
      freeChatUsed: activeSession.isFreeTrial ? true : profile.freeChatUsed
    };
    await saveUserProfile(updatedProfile);

    const record: ConsultationRecord = {
      id: `cons-${Date.now()}`,
      astrologerId: activeSession.astrologer.id,
      astrologerName: activeSession.astrologer.name,
      type: activeSession.mode,
      durationSec: activeSession.secondsElapsed,
      amountCharged: charge,
      wasFreeTrial: activeSession.isFreeTrial,
      date: new Date().toISOString().split('T')[0],
      topic: activeSession.astrologer.specialties[0],
      rating: 5,
      messages: activeSession.messages
    };

    setConsultations((prev) => [record, ...prev]);
    if (db && user) {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'consultations'), record);
    }

    setActiveSession(null);
    showToast(
      activeSession.isFreeTrial
        ? 'Free First Consultation completed & saved to My Consultations!'
        : `Session ended. ₹${charge} deducted & saved to My Consultations.`
    );
  };

  // ============================================================================
  // 11. KUNDLI GENERATION & ORDERS HANDLERS
  // ============================================================================
  const handleGenerateKundli = async (e: React.FormEvent) => {
    e.preventDefault();
    const computed = computeVedicKundli(
      kundliForm.name,
      kundliForm.gender,
      kundliForm.dob,
      kundliForm.tob,
      kundliForm.pob
    );
    const newKundli: KundliRecord = {
      ...computed,
      id: `kundli-${Date.now()}`,
      createdAt: new Date().toLocaleDateString()
    };

    setActiveKundli(newKundli);
    setSavedKundlis((prev) => [newKundli, ...prev]);

    if (db && user) {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'kundlis'), newKundli);
    }
    showToast(`Janam Kundli generated for ${kundliForm.name}!`);
  };

  const handleDeleteKundli = async (id: string) => {
    setSavedKundlis((prev) => prev.filter((k) => k.id !== id));
    if (activeKundli?.id === id) setActiveKundli(null);
    if (db && user) {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'kundlis', id));
    }
    showToast('Kundli deleted from saved records.');
  };

  const handleBookMallOrPooja = async (item: MallItem) => {
    if (profile.walletBalance < item.price) {
      showToast(`Insufficient wallet balance (₹${profile.walletBalance}). Please add money to wallet.`);
      setWalletModalOpen(true);
      return;
    }

    await saveUserProfile({
      ...profile,
      walletBalance: profile.walletBalance - item.price
    });

    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      itemTitle: item.title,
      category: item.category,
      price: item.price,
      date: new Date().toLocaleDateString(),
      status: item.category === 'Online Pooja' ? 'Scheduled' : 'Energizing by Pandit'
    };

    setOrders((prev) => [newOrder, ...prev]);
    if (db && user) {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'orders'), newOrder);
    }
    showToast(`Booked "${item.title}"! View in My Consultations & Orders.`);
  };

  // Generate default Kundli on mount so tab is rich immediately
  useEffect(() => {
    if (!activeKundli) {
      const initial = computeVedicKundli(
        kundliForm.name,
        kundliForm.gender,
        kundliForm.dob,
        kundliForm.tob,
        kundliForm.pob
      );
      setActiveKundli({
        ...initial,
        id: 'kundli-initial',
        createdAt: new Date().toLocaleDateString()
      });
    }
  }, []);

  // ============================================================================
  // 12. RENDER UI
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] font-sans flex flex-col">
      {/* Toast Notification Banner */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-amber-400/40 flex items-center gap-2.5 animate-fade-in">
          <Sparkles className="w-5 h-5 text-[#FACC15] shrink-0" />
          <span className="text-sm font-medium">{toastMsg}</span>
        </div>
      )}

      {/* =====================================================================
          TOP HEADER NAVIGATION (EXACT ASTROTALK BRANDING)
      ====================================================================== */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        {/* Top Micro Trust Strip */}
        <div className="bg-amber-50 border-b border-amber-200/70 px-4 py-1.5 text-xs text-gray-700 hidden sm:flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 font-medium text-amber-900">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> 100% Confidential & Verified Astrologers
            </span>
            <span>•</span>
            <span>5 Cr+ Happy Customers Across 85+ Countries</span>
          </div>
          <div className="flex items-center gap-3">
            {!profile.freeChatUsed && (
              <span className="bg-emerald-600 text-white px-2 py-0.5 rounded-full font-semibold text-[11px]">
                FIRST CHAT FREE ACTIVE
              </span>
            )}
            <button
              onClick={() => setActiveTab('history')}
              className="font-semibold text-gray-800 hover:text-amber-600 underline"
            >
              My Consultations ({consultations.length})
            </button>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Logo */}
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-left group shrink-0"
          >
            <div className="w-10 h-10 rounded-full bg-[#FACC15] flex items-center justify-center shadow-sm border border-amber-400 group-hover:scale-105 transition-transform">
              <Sun className="w-6 h-6 text-gray-900" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-gray-900 block leading-none">
                Astro<span className="text-amber-500">Talk</span>
              </span>
              <span className="text-[10px] font-medium text-gray-500 tracking-wider uppercase">
                Vedic Guidance
              </span>
            </div>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-semibold text-gray-700">
            {[
              { id: 'home', label: 'Home' },
              { id: 'chat', label: 'Chat with Astrologer' },
              { id: 'talk', label: 'Talk to Astrologer' },
              { id: 'kundli', label: 'Free Kundli' },
              { id: 'matching', label: 'Kundli Matching' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`px-3 py-2 rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#FACC15] text-gray-900 font-bold shadow-xs'
                    : 'hover:bg-amber-50 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}

            {/* Horoscopes Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setHoroscopeMenuOpen(true)}
              onMouseLeave={() => setHoroscopeMenuOpen(false)}
            >
              <button
                onClick={() => setActiveTab('horoscope')}
                className={`px-3 py-2 rounded-lg flex items-center gap-1 transition-colors ${
                  activeTab === 'horoscope'
                    ? 'bg-[#FACC15] text-gray-900 font-bold'
                    : 'hover:bg-amber-50 hover:text-gray-900'
                }`}
              >
                Horoscopes <ChevronDown className="w-4 h-4" />
              </button>
              {horoscopeMenuOpen && (
                <div className="absolute left-0 top-full w-48 bg-white border border-gray-200 rounded-xl shadow-xl py-1.5 z-50">
                  {(['Today', 'Tomorrow', 'Weekly', 'Monthly'] as const).map((period) => (
                    <button
                      key={period}
                      onClick={() => {
                        setHoroscopePeriod(period);
                        setActiveTab('horoscope');
                        setHoroscopeMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:font-semibold flex items-center justify-between"
                    >
                      <span>{period} Horoscope</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-500" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('astromall')}
              className={`px-3 py-2 rounded-lg transition-colors ${
                activeTab === 'astromall'
                  ? 'bg-[#FACC15] text-gray-900 font-bold'
                  : 'hover:bg-amber-50 hover:text-gray-900'
              }`}
            >
              AstroMall
            </button>

            <button
              onClick={() => setActiveTab('pooja')}
              className={`px-3 py-2 rounded-lg transition-colors ${
                activeTab === 'pooja'
                  ? 'bg-[#FACC15] text-gray-900 font-bold'
                  : 'hover:bg-amber-50 hover:text-gray-900'
              }`}
            >
              Book a Pooja
            </button>
          </nav>

          {/* Right Controls: Wallet & Profile */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setWalletModalOpen(true)}
              className="flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-gray-900 px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all shadow-2xs"
              title="Recharge Wallet"
            >
              <Wallet className="w-4 h-4 text-amber-600" />
              <span>₹{profile.walletBalance}</span>
              <span className="bg-[#FACC15] text-gray-900 text-[10px] px-1.5 py-0.5 rounded-full font-extrabold">
                +
              </span>
            </button>

            <button
              onClick={() => setProfileModalOpen(true)}
              className="flex items-center gap-2 bg-[#FACC15] hover:bg-amber-400 text-gray-900 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-xs transition-all"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline max-w-[100px] truncate">{profile.name.split(' ')[0]}</span>
            </button>

            {/* Mobile Nav Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100"
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Responsive Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-200 px-4 py-3 grid grid-cols-2 gap-2">
            {[
              { id: 'home', label: 'Home' },
              { id: 'chat', label: 'Chat with Astrologer' },
              { id: 'talk', label: 'Talk to Astrologer' },
              { id: 'kundli', label: 'Free Kundli' },
              { id: 'matching', label: 'Kundli Matching' },
              { id: 'horoscope', label: 'Daily Horoscope' },
              { id: 'astromall', label: 'AstroMall' },
              { id: 'pooja', label: 'Book a Pooja' },
              { id: 'history', label: 'My Consultations' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as ActiveTab);
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-semibold ${
                  activeTab === item.id ? 'bg-[#FACC15] text-gray-900' : 'bg-gray-50 text-gray-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* =====================================================================
          MAIN CONTENT ROUTER (SWITCH CASE)
      ====================================================================== */}
      <main className="flex-1">
        {/* -------------------------------------------------------------------
            TAB 1: HOME PAGE
        -------------------------------------------------------------------- */}
        {activeTab === 'home' && (
          <div>
            {/* Hero Banner */}
            <section className="bg-gradient-to-br from-[#FFFBEB] via-amber-100/70 to-[#FACC15]/40 border-b border-amber-200">
              <div className="max-w-7xl mx-auto px-4 py-10 md:py-14 grid md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 bg-white border border-amber-300 px-3.5 py-1.5 rounded-full shadow-2xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-bold text-gray-800">
                      India&apos;s Most Accurate Astrology Platform
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 leading-tight">
                    200+ Verified Astrologers Online Now.{' '}
                    <span className="bg-[#FACC15] px-2 rounded-md inline-block">
                      First Chat is FREE!
                    </span>
                  </h1>

                  <p className="text-gray-700 text-base sm:text-lg max-w-2xl">
                    Get instant, confidential guidance on Career, Marriage, Love, Finance & Kundli Doshas from India&apos;s top Vedic Astrologers, Tarot Readers, and Numerologists.
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      onClick={() => setActiveTab('chat')}
                      className="bg-gray-900 hover:bg-gray-800 text-[#FACC15] font-bold px-6 py-3.5 rounded-full shadow-lg flex items-center gap-2.5 transition-transform active:scale-95"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Chat with Astrologer Now
                    </button>
                    <button
                      onClick={() => setActiveTab('talk')}
                      className="bg-white hover:bg-amber-50 text-gray-900 border-2 border-gray-900 font-bold px-6 py-3.5 rounded-full flex items-center gap-2.5 transition-transform active:scale-95"
                    >
                      <Phone className="w-5 h-5 text-emerald-600" />
                      Talk to Astrologer
                    </button>
                  </div>

                  {/* Trust Metrics Bar */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-amber-300/60 max-w-lg">
                    <div>
                      <p className="text-xl sm:text-2xl font-extrabold text-gray-900">5 Cr+</p>
                      <p className="text-xs text-gray-600 font-medium">Users Guided</p>
                    </div>
                    <div>
                      <p className="text-xl sm:text-2xl font-extrabold text-gray-900">50,000+</p>
                      <p className="text-xs text-gray-600 font-medium">Verified Astrologers</p>
                    </div>
                    <div>
                      <p className="text-xl sm:text-2xl font-extrabold text-gray-900">13+</p>
                      <p className="text-xs text-gray-600 font-medium">Indian Languages</p>
                    </div>
                  </div>
                </div>

                {/* Right Featured Astrologer Quick Card */}
                <div className="md:col-span-5">
                  <div className="bg-white rounded-2xl shadow-xl border border-amber-200 p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-[#FACC15] text-gray-900 text-xs font-extrabold px-3 py-1 rounded-bl-xl">
                      INSTANT CONSULTATION
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      Ready to know what your stars say?
                    </h3>
                    <p className="text-xs text-gray-500 mb-4">
                      Your saved birth chart ({profile.dob}, {profile.pob}) is ready for instant analysis.
                    </p>

                    <div className="space-y-3">
                      {astrologers.slice(0, 3).map((astro) => (
                        <div
                          key={astro.id}
                          className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-gray-50 hover:border-amber-300 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-11 h-11 rounded-full bg-gradient-to-br ${astro.avatarBg} text-white font-bold flex items-center justify-center relative shrink-0`}
                            >
                              {astro.initials}
                              <span
                                className={`w-3 h-3 rounded-full border-2 border-white absolute bottom-0 right-0 ${
                                  astro.status === 'online' ? 'bg-emerald-500' : 'bg-amber-500'
                                }`}
                              />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900 flex items-center gap-1">
                                {astro.name}
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              </p>
                              <p className="text-xs text-gray-500">
                                {astro.specialties.slice(0, 2).join(', ')} • {astro.experience} yrs
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => startConsultation(astro, 'Chat')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-2xs"
                          >
                            {!profile.freeChatUsed && astro.freeFirstChat ? 'FREE' : `₹${astro.rate}/m`}
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => setActiveTab('chat')}
                      className="w-full mt-4 py-2.5 text-center text-sm font-bold text-amber-700 hover:text-amber-900 bg-amber-50 rounded-xl border border-amber-200"
                    >
                      View All {astrologers.length} Online Astrologers →
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 4 Quick Action Cards */}
            <section className="max-w-7xl mx-auto px-4 -mt-6 relative z-10">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: 'Chat with Astrologer',
                    desc: 'Instant live chat replies',
                    icon: MessageCircle,
                    color: 'bg-emerald-50 text-emerald-600',
                    tab: 'chat' as ActiveTab
                  },
                  {
                    title: 'Talk to Astrologer',
                    desc: '1-on-1 private voice call',
                    icon: Phone,
                    color: 'bg-amber-50 text-amber-600',
                    tab: 'talk' as ActiveTab
                  },
                  {
                    title: 'Daily Horoscope',
                    desc: 'Free Rashifal & lucky tips',
                    icon: Sparkles,
                    color: 'bg-purple-50 text-purple-600',
                    tab: 'horoscope' as ActiveTab
                  },
                  {
                    title: 'Free Kundli',
                    desc: 'North Indian chart & Doshas',
                    icon: Compass,
                    color: 'bg-blue-50 text-blue-600',
                    tab: 'kundli' as ActiveTab
                  }
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.title}
                      onClick={() => setActiveTab(card.tab)}
                      className="bg-white p-5 rounded-2xl shadow-md hover:shadow-xl border border-gray-100 hover:border-amber-300 transition-all text-left flex flex-col sm:flex-row items-start sm:items-center gap-4 group"
                    >
                      <div className={`w-12 h-12 rounded-2xl ${card.color} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm sm:text-base">{card.title}</h3>
                        <p className="text-xs text-gray-500 mt-0.5">{card.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Top Rated Astrologers Preview */}
            <section className="max-w-7xl mx-auto px-4 py-12">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
                    OUR CELEBRITY PANEL
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                    Top Rated Astrologers
                  </h2>
                </div>
                <button
                  onClick={() => setActiveTab('chat')}
                  className="text-sm font-bold text-gray-900 bg-[#FACC15] hover:bg-amber-400 px-4 py-2 rounded-full self-start sm:self-auto"
                >
                  Explore Full Directory →
                </button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {astrologers.slice(0, 6).map((astro) => (
                  <AstrologerCard
                    key={astro.id}
                    astro={astro}
                    mode="Chat"
                    freeEligible={!profile.freeChatUsed && astro.freeFirstChat}
                    onConsult={() => startConsultation(astro, 'Chat')}
                    onEdit={() => setAstroCrudModal({ open: true, editing: astro })}
                    onDelete={() => handleDeleteAstrologer(astro)}
                    onToggleStatus={() => handleToggleAstroStatus(astro)}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {/* -------------------------------------------------------------------
            TAB 2 & 3: CHAT WITH ASTROLOGER / TALK TO ASTROLOGER DIRECTORY
        -------------------------------------------------------------------- */}
        {(activeTab === 'chat' || activeTab === 'talk') && (
          <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Header Bar */}
            <div className="bg-gradient-to-r from-[#FACC15] to-amber-400 rounded-2xl p-5 sm:p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  {activeTab === 'chat' ? 'Chat with Astrologer' : 'Talk to Astrologer'}
                </h1>
                <p className="text-sm text-gray-800 font-medium mt-1">
                  Available Balance: <span className="font-extrabold">₹{profile.walletBalance}</span> •{' '}
                  {!profile.freeChatUsed
                    ? 'You have 1 FREE First Consultation unlocked!'
                    : 'Instant connection with verified Acharyas'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setWalletModalOpen(true)}
                  className="bg-white hover:bg-gray-50 text-gray-900 font-bold px-4 py-2.5 rounded-xl text-sm shadow-2xs flex items-center gap-1.5"
                >
                  <Wallet className="w-4 h-4 text-emerald-600" /> Recharge Wallet
                </button>
                <button
                  onClick={() => setAstroCrudModal({ open: true, editing: null })}
                  className="bg-gray-900 hover:bg-gray-800 text-[#FACC15] font-bold px-4 py-2.5 rounded-xl text-sm shadow-2xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Astrologer
                </button>
              </div>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
              {/* Search */}
              <div className="lg:col-span-4 relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search astrologer name or skill..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Specialty Filter */}
              <div className="lg:col-span-3">
                <select
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-amber-500 font-medium"
                >
                  {['All', 'Vedic', 'Tarot', 'Numerology', 'Vastu', 'Face Reading', 'KP', 'Life Coach', 'Lal Kitab'].map(
                    (spec) => (
                      <option key={spec} value={spec}>
                        Specialty: {spec}
                      </option>
                    )
                  )}
                </select>
              </div>

              {/* Language Filter */}
              <div className="lg:col-span-2">
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-amber-500 font-medium"
                >
                  {['All', 'Hindi', 'English', 'Bengali', 'Punjabi'].map((lang) => (
                    <option key={lang} value={lang}>
                      Language: {lang}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div className="lg:col-span-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:border-amber-500 font-medium"
                >
                  <option value="popularity">Sort: Popularity (Orders)</option>
                  <option value="experience">Sort: Experience (High to Low)</option>
                  <option value="priceLow">Sort: Price (Low to High)</option>
                  <option value="rating">Sort: Highest Rating</option>
                </select>
              </div>
            </div>

            {/* Astrologers Grid */}
            {filteredAstrologers.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-200">
                <p className="text-lg font-bold text-gray-800">No astrologers match your filter criteria.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSpecialty('All');
                    setSelectedLanguage('All');
                  }}
                  className="mt-3 bg-[#FACC15] text-gray-900 font-bold px-4 py-2 rounded-xl text-sm"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredAstrologers.map((astro) => (
                  <AstrologerCard
                    key={astro.id}
                    astro={astro}
                    mode={activeTab === 'chat' ? 'Chat' : 'Call'}
                    freeEligible={!profile.freeChatUsed && astro.freeFirstChat}
                    onConsult={() => startConsultation(astro, activeTab === 'chat' ? 'Chat' : 'Call')}
                    onEdit={() => setAstroCrudModal({ open: true, editing: astro })}
                    onDelete={() => handleDeleteAstrologer(astro)}
                    onToggleStatus={() => handleToggleAstroStatus(astro)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* -------------------------------------------------------------------
            TAB 4: FREE KUNDLI GENERATOR & SAVED KUNDLIS
        -------------------------------------------------------------------- */}
        {activeTab === 'kundli' && (
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                Free Janam Kundli & Birth Chart Analysis
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Generate accurate North Indian Lagna charts, planetary degrees, Nakshatra & Manglik Dosha reports.
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
              {/* Left Form & Saved List */}
              <div className="lg:col-span-5 space-y-6">
                <form
                  onSubmit={handleGenerateKundli}
                  className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4"
                >
                  <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
                    Enter Birth Details
                  </h2>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={kundliForm.name}
                      onChange={(e) => setKundliForm({ ...kundliForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Gender</label>
                      <select
                        value={kundliForm.gender}
                        onChange={(e) => setKundliForm({ ...kundliForm, gender: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl bg-white"
                      >
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        required
                        value={kundliForm.dob}
                        onChange={(e) => setKundliForm({ ...kundliForm, dob: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Time of Birth</label>
                      <input
                        type="time"
                        required
                        value={kundliForm.tob}
                        onChange={(e) => setKundliForm({ ...kundliForm, tob: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Place of Birth</label>
                      <input
                        type="text"
                        required
                        value={kundliForm.pob}
                        onChange={(e) => setKundliForm({ ...kundliForm, pob: e.target.value })}
                        placeholder="City, State"
                        className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#FACC15] hover:bg-amber-400 text-gray-900 font-extrabold py-3 rounded-xl shadow-sm transition-all"
                  >
                    Generate & Save Kundli
                  </button>
                </form>

                {/* Saved Kundlis Database List */}
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <h3 className="text-sm font-extrabold text-gray-900 mb-3 flex items-center justify-between">
                    <span>Saved Kundli Charts ({savedKundlis.length})</span>
                    <span className="text-[11px] font-medium text-emerald-600">Synced to Cloud</span>
                  </h3>
                  {savedKundlis.length === 0 ? (
                    <p className="text-xs text-gray-500">No saved Kundlis yet. Submit the form above to save one.</p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {savedKundlis.map((k) => (
                        <div
                          key={k.id}
                          className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                            activeKundli?.id === k.id
                              ? 'border-amber-400 bg-amber-50/70'
                              : 'border-gray-100 hover:bg-gray-50'
                          }`}
                          onClick={() => setActiveKundli(k)}
                        >
                          <div>
                            <p className="text-sm font-bold text-gray-900">{k.name}</p>
                            <p className="text-xs text-gray-500">
                              {k.dob} • {k.rashi.split(' ')[0]} • {k.pob}
                            </p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteKundli(k.id);
                            }}
                            className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg"
                            title="Delete Kundli"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Chart & Planetary Details */}
              <div className="lg:col-span-7">
                {activeKundli && (
                  <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
                      <div>
                        <h2 className="text-xl font-extrabold text-gray-900">{activeKundli.name}&apos;s Kundli</h2>
                        <p className="text-xs text-gray-500">
                          {activeKundli.dob} at {activeKundli.tob} • {activeKundli.pob}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          activeKundli.manglik
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}
                      >
                        {activeKundli.manglik ? 'Anshik Manglik Present' : 'Non-Manglik (Favorable)'}
                      </span>
                    </div>

                    {/* Chart + Avakhada Summary */}
                    <div className="grid md:grid-cols-2 gap-6 items-center">
                      <NorthIndianChart planets={activeKundli.planets} lagna={activeKundli.lagna} />

                      <div className="space-y-3 bg-amber-50/50 p-4 rounded-xl border border-amber-100">
                        <h3 className="text-sm font-extrabold text-gray-900">Panchang & Avakhada Details</h3>
                        <div className="grid grid-cols-2 gap-y-2.5 text-xs">
                          <span className="text-gray-500">Moon Sign (Rashi):</span>
                          <span className="font-bold text-gray-900">{activeKundli.rashi}</span>

                          <span className="text-gray-500">Ascendant (Lagna):</span>
                          <span className="font-bold text-gray-900">{activeKundli.lagna}</span>

                          <span className="text-gray-500">Birth Nakshatra:</span>
                          <span className="font-bold text-gray-900">{activeKundli.nakshatra}</span>

                          <span className="text-gray-500">Ayanamsa:</span>
                          <span className="font-bold text-gray-900">Lahiri (Chitra Paksha)</span>
                        </div>

                        <button
                          onClick={() => setActiveTab('chat')}
                          className="w-full mt-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-4 h-4" /> Discuss This Kundli with Astrologer
                        </button>
                      </div>
                    </div>

                    {/* Planetary Degrees Table */}
                    <div>
                      <h3 className="text-sm font-extrabold text-gray-900 mb-3">Planetary Positions (Graha Sthiti)</h3>
                      <div className="overflow-x-auto border border-gray-200 rounded-xl">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-200">
                            <tr>
                              <th className="py-2.5 px-3">Planet</th>
                              <th className="py-2.5 px-3">Sign (Rashi)</th>
                              <th className="py-2.5 px-3">Degree</th>
                              <th className="py-2.5 px-3">House</th>
                              <th className="py-2.5 px-3">Nakshatra</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {activeKundli.planets.map((p) => (
                              <tr key={p.planet} className="hover:bg-amber-50/40">
                                <td className="py-2 px-3 font-bold text-gray-900">
                                  {p.planet}{' '}
                                  {p.retrograde && (
                                    <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                                      R
                                    </span>
                                  )}
                                </td>
                                <td className="py-2 px-3">{p.sign}</td>
                                <td className="py-2 px-3 font-mono">{p.degree}</td>
                                <td className="py-2 px-3">House {p.house}</td>
                                <td className="py-2 px-3">{p.nakshatra}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            TAB 5: KUNDLI MATCHING (ASHTAKOOTA GUNA MILAN)
        -------------------------------------------------------------------- */}
        {activeTab === 'matching' && (
          <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                Kundli Matching (Ashtakoota Guna Milan)
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Check marriage compatibility out of 36 Gunas with detailed 8-fold Vedic Koota analysis.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Boy Details */}
              <div className="bg-white p-6 rounded-2xl border border-blue-200 shadow-sm space-y-3">
                <h2 className="text-base font-extrabold text-blue-900 flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs">
                    ♂
                  </span>
                  Boy&apos;s Birth Details
                </h2>
                <input
                  type="text"
                  value={matchForm.boyName}
                  onChange={(e) => setMatchForm({ ...matchForm, boyName: e.target.value })}
                  placeholder="Boy's Full Name"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={matchForm.boyDob}
                    onChange={(e) => setMatchForm({ ...matchForm, boyDob: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                  />
                  <input
                    type="time"
                    value={matchForm.boyTob}
                    onChange={(e) => setMatchForm({ ...matchForm, boyTob: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                  />
                </div>
                <input
                  type="text"
                  value={matchForm.boyPob}
                  onChange={(e) => setMatchForm({ ...matchForm, boyPob: e.target.value })}
                  placeholder="Birth Place"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                />
              </div>

              {/* Girl Details */}
              <div className="bg-white p-6 rounded-2xl border border-pink-200 shadow-sm space-y-3">
                <h2 className="text-base font-extrabold text-pink-900 flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center text-xs">
                    ♀
                  </span>
                  Girl&apos;s Birth Details
                </h2>
                <input
                  type="text"
                  value={matchForm.girlName}
                  onChange={(e) => setMatchForm({ ...matchForm, girlName: e.target.value })}
                  placeholder="Girl's Full Name"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={matchForm.girlDob}
                    onChange={(e) => setMatchForm({ ...matchForm, girlDob: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                  />
                  <input
                    type="time"
                    value={matchForm.girlTob}
                    onChange={(e) => setMatchForm({ ...matchForm, girlTob: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                  />
                </div>
                <input
                  type="text"
                  value={matchForm.girlPob}
                  onChange={(e) => setMatchForm({ ...matchForm, girlPob: e.target.value })}
                  placeholder="Birth Place"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl"
                />
              </div>
            </div>

            <div className="text-center mb-8">
              <button
                onClick={() =>
                  setMatchResult(
                    computeGunaMilan(matchForm.boyName, matchForm.boyDob, matchForm.girlName, matchForm.girlDob)
                  )
                }
                className="bg-[#FACC15] hover:bg-amber-400 text-gray-900 font-extrabold px-8 py-3.5 rounded-full shadow-md text-base inline-flex items-center gap-2"
              >
                <Heart className="w-5 h-5 text-rose-600 fill-rose-600" />
                Match Kundli Now
              </button>
            </div>

            {matchResult && (
              <div className="bg-white rounded-2xl border border-amber-200 p-6 shadow-md space-y-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-amber-50 p-5 rounded-xl border border-amber-200">
                  <div>
                    <h3 className="text-xl font-extrabold text-gray-900">
                      {matchForm.boyName} & {matchForm.girlName}
                    </h3>
                    <p className="text-sm text-gray-700 mt-1">
                      {matchResult.totalScore >= 24
                        ? 'Excellent Vedic Compatibility! Highly auspicious match for marriage.'
                        : matchResult.totalScore >= 18
                        ? 'Good Compatibility. Recommended with minor Graha Shanti remedies.'
                        : 'Below 18 Gunas — Consult an Acharya for Nadi/Bhakoot cancellation check.'}
                    </p>
                  </div>
                  <div className="bg-white px-6 py-3 rounded-2xl border-2 border-[#FACC15] text-center shrink-0">
                    <span className="text-3xl font-extrabold text-emerald-600">{matchResult.totalScore}</span>
                    <span className="text-lg font-bold text-gray-500"> / 36</span>
                    <p className="text-[11px] font-bold uppercase text-gray-600">Gunas Matched</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {matchResult.kootas.map((k) => (
                    <div key={k.name} className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                      <p className="text-xs font-bold text-gray-600">{k.name}</p>
                      <p className="text-lg font-extrabold text-gray-900 mt-1">
                        {k.scored} <span className="text-xs font-normal text-gray-500">/ {k.max} pts</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* -------------------------------------------------------------------
            TAB 6: HOROSCOPES (DAILY / TOMORROW / WEEKLY / MONTHLY)
        -------------------------------------------------------------------- */}
        {activeTab === 'horoscope' && (
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  {horoscopePeriod} Horoscope (Rashifal)
                </h1>
                <p className="text-sm text-gray-600">Select your Moon Sign or Sun Sign below</p>
              </div>
              <div className="flex bg-white p-1 rounded-xl border border-gray-200 self-start">
                {(['Today', 'Tomorrow', 'Weekly', 'Monthly'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setHoroscopePeriod(p)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                      horoscopePeriod === p ? 'bg-[#FACC15] text-gray-900' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* 12 Zodiac Sign Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2.5 mb-8">
              {ZODIAC_SIGNS.map((sign) => (
                <button
                  key={sign.name}
                  onClick={() => setSelectedSign(sign)}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    selectedSign.name === sign.name
                      ? 'bg-[#FACC15] border-amber-500 shadow-md scale-105'
                      : 'bg-white border-gray-200 hover:border-amber-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{sign.symbol}</div>
                  <p className="text-xs font-extrabold text-gray-900">{sign.name}</p>
                  <p className="text-[10px] text-gray-600">{sign.hindi}</p>
                </button>
              ))}
            </div>

            {/* Selected Sign Detailed Forecast */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 text-3xl flex items-center justify-center">
                    {selectedSign.symbol}
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold text-gray-900">
                      {selectedSign.name} ({selectedSign.hindi}) — {horoscopePeriod}
                    </h2>
                    <p className="text-xs text-gray-500">{selectedSign.dates}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="bg-amber-50 px-4 py-2 rounded-xl border border-amber-200 text-center">
                    <span className="text-[10px] uppercase font-bold text-gray-500 block">Lucky Color</span>
                    <span className="text-sm font-extrabold text-gray-900">{selectedSign.luckyColor}</span>
                  </div>
                  <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200 text-center">
                    <span className="text-[10px] uppercase font-bold text-gray-500 block">Lucky Number</span>
                    <span className="text-sm font-extrabold text-emerald-700">{selectedSign.luckyNumber}</span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {[
                  {
                    area: 'Love & Relationships',
                    score: '88%',
                    text: `Venus brings warmth and open conversations for ${selectedSign.name} during this ${horoscopePeriod.toLowerCase()} cycle. Express appreciation clearly to deepen trust.`
                  },
                  {
                    area: 'Career & Profession',
                    score: '92%',
                    text: `Mercury sharpens your analytical decisions. Pending approvals or client pitches move forward smoothly—present your ideas confidently.`
                  },
                  {
                    area: 'Finance & Wealth',
                    score: '84%',
                    text: `Steady inflow is indicated. Avoid impulsive online splurges and focus on long-term disciplined savings.`
                  },
                  {
                    area: 'Health & Wellness',
                    score: '90%',
                    text: `High mental energy—balance screen time with morning hydration and 15 minutes of pranayama or brisk walking.`
                  }
                ].map((block) => (
                  <div key={block.area} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="flex items-center justify-between mb-1.5">
                      <h3 className="font-bold text-gray-900 text-sm">{block.area}</h3>
                      <span className="text-xs font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        {block.score}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">{block.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            TAB 7 & 8: ASTROMALL & BOOK A POOJA
        -------------------------------------------------------------------- */}
        {(activeTab === 'astromall' || activeTab === 'pooja') && (
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  {activeTab === 'astromall'
                    ? 'AstroMall — Lab-Certified Gemstones & Rudraksha'
                    : 'Online Vedic Pooja & Jaap Booking'}
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  Abhimantrit (energized) by senior Kashi Acharyas with certificate of authenticity.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('history')}
                className="bg-white border border-gray-300 px-4 py-2 rounded-xl text-sm font-bold text-gray-800 hover:bg-gray-50 self-start"
              >
                My Orders ({orders.length})
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(activeTab === 'astromall' ? MALL_CATALOG : POOJA_CATALOG).map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full ${item.accent}`}>
                        {item.category}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {item.rating}
                      </span>
                    </div>

                    <div className="h-28 rounded-xl bg-gradient-to-br from-amber-50 to-orange-100 border border-amber-200/60 flex items-center justify-center mb-4">
                      {item.category === 'Online Pooja' ? (
                        <Flame className="w-12 h-12 text-orange-500" />
                      ) : (
                        <Sparkles className="w-12 h-12 text-amber-500" />
                      )}
                    </div>

                    <h3 className="font-extrabold text-gray-900 text-base leading-snug mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed mb-3">{item.benefit}</p>
                  </div>

                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex items-baseline justify-between mb-3">
                      <div>
                        <span className="text-lg font-extrabold text-gray-900">₹{item.price}</span>
                        <span className="text-xs text-gray-400 line-through ml-1.5">₹{item.originalPrice}</span>
                      </div>
                      <span className="text-[11px] font-medium text-emerald-700">{item.soldCount}</span>
                    </div>
                    <button
                      onClick={() => handleBookMallOrPooja(item)}
                      className="w-full bg-[#FACC15] hover:bg-amber-400 text-gray-900 font-extrabold py-2.5 rounded-xl text-sm transition-colors"
                    >
                      {item.category === 'Online Pooja' ? 'Book Pooja Now' : 'Buy Now'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------------
            TAB 9: MY CONSULTATIONS, WALLET LEDGER & ASTROMALL ORDERS
        -------------------------------------------------------------------- */}
        {activeTab === 'history' && (
          <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  My Consultations & Orders
                </h1>
                <p className="text-sm text-gray-600">
                  Complete history of your chats, calls, wallet transactions, and AstroMall bookings.
                </p>
              </div>
              <button
                onClick={() => setWalletModalOpen(true)}
                className="bg-[#FACC15] hover:bg-amber-400 text-gray-900 font-extrabold px-5 py-2.5 rounded-xl text-sm shadow-xs"
              >
                Wallet Balance: ₹{profile.walletBalance} (+ Add Money)
              </button>
            </div>

            {/* Past Consultations */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900 mb-4">
                Consultation History ({consultations.length})
              </h2>
              {consultations.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500 mb-3">
                    You haven&apos;t completed any live consultations yet.
                  </p>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="bg-emerald-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm"
                  >
                    Start Your Free First Chat
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {consultations.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900">{c.astrologerName}</span>
                          <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">
                            {c.type}
                          </span>
                          {c.wasFreeTrial && (
                            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                              FREE TRIAL
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Date: {c.date} • Duration: {Math.floor(c.durationSec / 60)}m {c.durationSec % 60}s •
                          Messages: {c.messages.length}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-gray-900">
                          {c.wasFreeTrial ? '₹0 (Free)' : `₹${c.amountCharged}`}
                        </p>
                        <p className="text-xs text-emerald-600 font-semibold">Completed</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AstroMall & Pooja Orders */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-gray-900 mb-4">
                AstroMall & Pooja Bookings ({orders.length})
              </h2>
              {orders.length === 0 ? (
                <p className="text-sm text-gray-500">No items or poojas booked yet.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-xl border border-gray-200 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{ord.itemTitle}</p>
                        <p className="text-xs text-gray-500">
                          {ord.category} • Booked on {ord.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-gray-900 text-sm">₹{ord.price}</p>
                        <span className="text-[11px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* =====================================================================
          FOOTER
      ====================================================================== */}
      <footer className="bg-gray-900 text-gray-300 border-t border-gray-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#FACC15] flex items-center justify-center">
                <Sun className="w-5 h-5 text-gray-900" />
              </div>
              <span className="text-lg font-extrabold text-white">AstroTalk</span>
            </div>
            <p className="text-gray-400 leading-relaxed">
              AstroTalk is India&apos;s leading online astrology consultation platform connecting seekers with verified Vedic Astrologers, Tarot Readers, Numerologists, and Vastu Experts 24x7.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider mb-3">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setActiveTab('chat')} className="hover:text-[#FACC15]">
                  Chat with Astrologer
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('talk')} className="hover:text-[#FACC15]">
                  Talk to Astrologer
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('kundli')} className="hover:text-[#FACC15]">
                  Free Janam Kundli
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('matching')} className="hover:text-[#FACC15]">
                  Kundli Matching (Guna Milan)
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider mb-3">Horoscopes & Store</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setActiveTab('horoscope')} className="hover:text-[#FACC15]">
                  Daily & Monthly Horoscope
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('astromall')} className="hover:text-[#FACC15]">
                  AstroMall Gemstones
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('pooja')} className="hover:text-[#FACC15]">
                  Book Online Pooja
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold uppercase tracking-wider mb-3">100% Secure</h4>
            <p className="text-gray-400 mb-2">✓ Private & Encrypted Consultations</p>
            <p className="text-gray-400 mb-2">✓ Verified 4-Step Astrologer Screening</p>
            <p className="text-gray-400">✓ Instant Wallet Refunds</p>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          MODAL 1: LIVE INTERACTIVE CHAT & CALL CONSULTATION ROOM
      ====================================================================== */}
      {activeSession && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col h-[85vh] max-h-[700px]">
            {/* Top Consultation Bar */}
            <div className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-br ${activeSession.astrologer.avatarBg} flex items-center justify-center font-bold text-sm`}
                >
                  {activeSession.astrologer.initials}
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base flex items-center gap-1.5">
                    {activeSession.astrologer.name}
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-gray-300">
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      {activeSession.mode === 'Chat' ? 'Live Chat' : 'Voice Call Connected'}
                    </span>
                    <span>•</span>
                    <span className="font-mono text-[#FACC15] font-bold">
                      {String(Math.floor(activeSession.secondsElapsed / 60)).padStart(2, '0')}:
                      {String(activeSession.secondsElapsed % 60).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block bg-gray-800 text-amber-300 text-xs font-bold px-2.5 py-1 rounded-lg border border-gray-700">
                  {activeSession.isFreeTrial ? 'FREE SESSION' : `₹${activeSession.astrologer.rate}/min`}
                </span>
                <button
                  onClick={endConsultation}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                >
                  <PhoneOff className="w-3.5 h-3.5" /> End
                </button>
              </div>
            </div>

            {/* Call Mode Visual Banner (if Voice Call) */}
            {activeSession.mode === 'Call' && (
              <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                  <Volume2 className="w-4 h-4 text-emerald-600 animate-bounce" />
                  <span>HD Encrypted Voice Bridge Active — You can also send text notes below</span>
                </div>
                <button
                  onClick={() =>
                    setActiveSession((prev) => (prev ? { ...prev, muted: !prev.muted } : null))
                  }
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                    activeSession.muted ? 'bg-red-100 text-red-700' : 'bg-white border border-gray-300 text-gray-800'
                  }`}
                >
                  {activeSession.muted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  {activeSession.muted ? 'Muted' : 'Mic On'}
                </button>
              </div>
            )}

            {/* Chat Transcript Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFFBEB]/60">
              {activeSession.messages.map((m) => {
                if (m.sender === 'system') {
                  return (
                    <div key={m.id} className="text-center">
                      <span className="inline-block bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-semibold px-3 py-1 rounded-full">
                        {m.text}
                      </span>
                    </div>
                  );
                }
                const isUser = m.sender === 'user';
                return (
                  <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs ${
                        isUser
                          ? 'bg-[#FACC15] text-gray-900 font-medium rounded-br-none'
                          : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                      }`}
                    >
                      <p className="leading-relaxed">{m.text}</p>
                      <span className="block text-[10px] text-gray-500 text-right mt-1">{m.timestamp}</span>
                    </div>
                  </div>
                );
              })}

              {activeSession.isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-200 rounded-2xl px-4 py-2 text-xs text-gray-500 italic">
                    {activeSession.astrologer.name} is reading your Kundli...
                  </div>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Quick Suggested Prompts */}
            <div className="px-3 py-2 bg-gray-50 border-t border-gray-200 flex gap-2 overflow-x-auto">
              {[
                'When will I get married?',
                'Will I get a job promotion soon?',
                'How will my finances improve?',
                'Any Kundli Dosha remedies?'
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => setChatInput(q)}
                  className="shrink-0 text-xs bg-white hover:bg-amber-50 border border-gray-200 px-3 py-1 rounded-full text-gray-700 font-medium"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendChatMessage} className="p-3 bg-white border-t border-gray-200 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type your question for the astrologer..."
                className="flex-1 px-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" /> Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: WALLET RECHARGE MODAL
      ====================================================================== */}
      {walletModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-amber-500" /> Add Money to Wallet
              </h3>
              <button onClick={() => setWalletModalOpen(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-700">Available Balance:</span>
              <span className="text-xl font-extrabold text-gray-900">₹{profile.walletBalance}</span>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { amount: 100, bonus: '₹15 Extra' },
                { amount: 200, bonus: '₹40 Extra' },
                { amount: 500, bonus: '₹125 Extra' },
                { amount: 1000, bonus: '₹300 Extra' },
                { amount: 2000, bonus: '₹650 Extra' },
                { amount: 5000, bonus: '₹1800 Extra' }
              ].map((pack) => (
                <button
                  key={pack.amount}
                  onClick={async () => {
                    await saveUserProfile({
                      ...profile,
                      walletBalance: profile.walletBalance + pack.amount
                    });
                    setWalletModalOpen(false);
                    showToast(`₹${pack.amount} added to your AstroTalk Wallet!`);
                  }}
                  className="p-3 rounded-xl border border-gray-200 hover:border-amber-500 hover:bg-amber-50 text-center transition-all"
                >
                  <p className="text-base font-extrabold text-gray-900">₹{pack.amount}</p>
                  <span className="inline-block mt-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    {pack.bonus}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-center text-gray-500">
              100% Safe & Instant Wallet Credit • GST Compliant
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: USER PROFILE & BIRTH DETAILS SETUP
      ====================================================================== */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <h3 className="text-lg font-extrabold text-gray-900">Your Profile & Birth Details</h3>
              <button onClick={() => setProfileModalOpen(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveUserProfile(profile);
                setProfileModalOpen(false);
                showToast('Profile & Birth Details saved!');
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Gender</label>
                  <select
                    value={profile.gender}
                    onChange={(e) =>
                      setProfile({ ...profile, gender: e.target.value as UserProfile['gender'] })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={profile.dob}
                    onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Time of Birth</label>
                  <input
                    type="time"
                    required
                    value={profile.tob}
                    onChange={(e) => setProfile({ ...profile, tob: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Place of Birth</label>
                  <input
                    type="text"
                    required
                    value={profile.pob}
                    onChange={(e) => setProfile({ ...profile, pob: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              {user && (
                <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-200 text-[11px] text-gray-500 break-all">
                  Cloud Sync ID: <span className="font-mono text-gray-800">{user.uid}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-[#FACC15] hover:bg-amber-400 text-gray-900 font-extrabold py-2.5 rounded-xl text-sm"
              >
                Save Birth Details
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 4: ADD / EDIT ASTROLOGER (FULL CRUD TESTABLE MODAL)
      ====================================================================== */}
      {astroCrudModal.open && (
        <AstrologerFormModal
          initial={astroCrudModal.editing}
          onClose={() => setAstroCrudModal({ open: false, editing: null })}
          onSave={handleSaveAstrologer}
        />
      )}
    </div>
  );
}

// ============================================================================
// 13. ASTROLOGER CARD SUBCOMPONENT (EXACT ASTROTALK LAYOUT)
// ============================================================================
const AstrologerCard: React.FC<{
  astro: Astrologer;
  mode: 'Chat' | 'Call';
  freeEligible: boolean;
  onConsult: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
}> = ({ astro, mode, freeEligible, onConsult, onEdit, onDelete, onToggleStatus }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 hover:border-amber-400 p-4 shadow-2xs hover:shadow-md transition-all relative flex flex-col justify-between">
      {/* Top Ribbon Badge */}
      {astro.badge && (
        <span
          className={`absolute top-0 left-0 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-tl-2xl rounded-br-xl ${
            astro.badge === 'Celebrity'
              ? 'bg-gray-900 text-[#FACC15]'
              : 'bg-[#FACC15] text-gray-900'
          }`}
        >
          {astro.badge}
        </span>
      )}

      {/* Quick CRUD Actions Top-Right */}
      <div className="flex justify-end gap-1 mb-1">
        <button
          onClick={onToggleStatus}
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
            astro.status === 'online'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-700 border-amber-200'
          }`}
          title="Click to toggle Online/Busy status"
        >
          {astro.status === 'online' ? '● Online' : '● Busy'}
        </button>
        <button
          onClick={onEdit}
          className="p-1 text-gray-400 hover:text-gray-800 rounded"
          title="Edit Astrologer"
        >
          <Edit3 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onDelete}
          className="p-1 text-gray-400 hover:text-red-600 rounded"
          title="Delete Astrologer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Profile Info */}
      <div className="flex gap-3.5 items-start mt-1">
        {/* Avatar Column */}
        <div className="flex flex-col items-center shrink-0">
          <div
            className={`w-16 h-16 rounded-full bg-gradient-to-br ${astro.avatarBg} text-white font-extrabold text-lg flex items-center justify-center shadow-sm relative border-2 border-amber-300`}
          >
            {astro.initials}
            <span
              className={`w-3.5 h-3.5 rounded-full border-2 border-white absolute bottom-0 right-0 ${
                astro.status === 'online' ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
          </div>
          <div className="flex items-center gap-0.5 mt-1.5 text-amber-500">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-extrabold text-gray-800">{astro.rating.toFixed(1)}</span>
          </div>
          <span className="text-[10px] text-gray-500 font-medium">{astro.orders}</span>
        </div>

        {/* Details Column */}
        <div className="flex-1 min-w-0">
          <h3 className="font-extrabold text-gray-900 text-base truncate flex items-center gap-1">
            {astro.name}
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          </h3>
          <p className="text-xs text-gray-600 truncate mt-0.5">{astro.specialties.join(', ')}</p>
          <p className="text-xs text-gray-500 truncate mt-0.5">{astro.languages.join(', ')}</p>
          <p className="text-xs font-semibold text-gray-700 mt-0.5">Exp: {astro.experience} Years</p>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div>
              {freeEligible ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-emerald-600">FREE</span>
                  <span className="text-xs text-gray-400 line-through">₹{astro.rate}/min</span>
                </div>
              ) : (
                <span className="text-sm font-extrabold text-gray-900">₹{astro.rate}/min</span>
              )}
            </div>

            <button
              onClick={onConsult}
              className={`px-4 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all flex items-center gap-1.5 ${
                astro.status === 'online'
                  ? 'border-emerald-600 text-emerald-700 hover:bg-emerald-600 hover:text-white'
                  : 'border-amber-500 text-amber-700 hover:bg-amber-500 hover:text-white'
              }`}
            >
              {mode === 'Chat' ? <MessageCircle className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
              {mode}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 14. ADD / EDIT ASTROLOGER FORM MODAL
// ============================================================================
const AstrologerFormModal: React.FC<{
  initial: Astrologer | null;
  onClose: () => void;
  onSave: (data: Omit<Astrologer, 'id'>, existingId?: string) => void;
}> = ({ initial, onClose, onSave }) => {
  const [name, setName] = useState(initial?.name || '');
  const [specialtiesStr, setSpecialtiesStr] = useState(initial?.specialties.join(', ') || 'Vedic, Tarot');
  const [languagesStr, setLanguagesStr] = useState(initial?.languages.join(', ') || 'Hindi, English');
  const [experience, setExperience] = useState(initial?.experience || 8);
  const [rate, setRate] = useState(initial?.rate || 25);
  const [badge, setBadge] = useState<Astrologer['badge']>(initial?.badge || 'Top Choice');
  const [bio, setBio] = useState(
    initial?.bio || 'Experienced Vedic practitioner providing accurate remedies and life guidance.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const specs = specialtiesStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const langs = languagesStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const initials = name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    onSave(
      {
        name,
        specialties: specs.length ? specs : ['Vedic'],
        languages: langs.length ? langs : ['Hindi'],
        experience: Number(experience),
        rating: initial?.rating || 4.9,
        orders: initial?.orders || '12k+ orders',
        ordersNum: initial?.ordersNum || 12000,
        rate: Number(rate),
        status: initial?.status || 'online',
        badge,
        avatarBg: initial?.avatarBg || 'from-amber-500 to-orange-600',
        initials: initials || 'AS',
        bio,
        freeFirstChat: true
      },
      initial?.id
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-gray-200">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
          <h3 className="text-lg font-extrabold text-gray-900">
            {initial ? 'Edit Astrologer' : 'Add New Astrologer'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Astrologer Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acharya Vikramaditya"
              className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Specialties (comma-separated)
            </label>
            <input
              type="text"
              required
              value={specialtiesStr}
              onChange={(e) => setSpecialtiesStr(e.target.value)}
              placeholder="Vedic, Tarot, Numerology"
              className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Languages (comma-separated)
            </label>
            <input
              type="text"
              required
              value={languagesStr}
              onChange={(e) => setLanguagesStr(e.target.value)}
              placeholder="Hindi, English, Punjabi"
              className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Exp (Yrs)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={experience}
                onChange={(e) => setExperience(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Rate (₹/m)</label>
              <input
                type="number"
                min={5}
                max={500}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Badge</label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value as Astrologer['badge'])}
                className="w-full px-2 py-2 text-sm border border-gray-200 rounded-xl bg-white"
              >
                <option value="Celebrity">Celebrity</option>
                <option value="Top Choice">Top Choice</option>
                <option value="Rising Star">Rising Star</option>
                <option value="">None</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Short Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#FACC15] hover:bg-amber-400 text-gray-900 font-extrabold py-2.5 rounded-xl text-sm"
          >
            {initial ? 'Update Astrologer' : 'Create Astrologer'}
          </button>
        </form>
      </div>
    </div>
  );
};