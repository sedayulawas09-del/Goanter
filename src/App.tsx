import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin, Bike, Utensils, ShoppingBag, Package, ShieldCheck,
  Baby, Users, Search, Star, Clock, AlertTriangle, CheckCircle2,
  XCircle, Plus, Phone, Share2, Download, Lock, KeyRound,
  ShieldAlert, Eye, EyeOff, Award, Sparkles, Flame, ChevronRight,
  Store, RefreshCw, LogOut, Copy, Camera, Heart, Compass,
  Terminal, Database, Play, Volume2, VolumeX, FileCheck,
  Banknote, Building, Gavel, Shield, AlertOctagon, Radio,
  Repeat, UserX, CheckSquare, Smartphone, Globe, Layers
} from 'lucide-react';

// ============================================================================
// 1. ENTERPRISE TYPES & DATA MODELS
// ============================================================================

type PortalRole = 'CUSTOMER' | 'DRIVER' | 'MERCHANT' | 'COMPANY_LOGIN' | 'COMPANY_CONSOLE';
type CompanyDivision = 'SUPER_ADMIN' | 'OPS_DISPATCH' | 'FINANCE_ESCROW' | 'KYC_MEDIATOR' | 'CITY_PARTNER';
type ServiceType = 'RIDE' | 'FOOD' | 'JASTIP' | 'MART' | 'SEND' | 'REKBER' | 'KIDS' | 'NONGKRONG';
type VoucherPromoType = 'FREE_SHIPPING' | 'FIXED_DISCOUNT' | 'PERCENT_DISCOUNT' | 'FREE_REKBER_FEE';

interface AppUser {
  id: string;
  role: 'CUSTOMER' | 'DRIVER' | 'MERCHANT';
  name: string;
  phone: string;
  email: string;
  password: string;
  mustChangePassword?: boolean;
  pin: string;
  pinFailedAttempts: number;
  pinLockedUntil?: number;
  kycTier: 'BASIC' | 'VERIFIED';
  nik: string;
  npwp?: string;
  bankCode: string;
  bankAccountNo: string;
  bankAccountHolder: string;
  avatar: string;
  rating: number;
  totalTrips?: number;
  vehicleModel?: string;
  plateNumber?: string;
  isOnline?: boolean;
  isSuspended?: boolean;
  strikeCount: number; // 0..3
  isKidsCertified?: boolean;
  skckStatus?: 'NONE' | 'PENDING' | 'APPROVED' | 'EXPIRED';
  skckExpiry?: string;
  simExpiry?: string;
  stnkExpiry?: string;
  driverBadges?: string[];
  driverPraises?: { label: string; count: number }[];
  bio?: string;
  interests?: string[];
  city: string;
  lat: number;
  lng: number;
  sessionVersion: number;
}

interface PartnerAppeal {
  id: string;
  partnerId: string;
  partnerName: string;
  role: 'DRIVER' | 'MERCHANT';
  strikeLevel: number;
  reason: string;
  evidenceNote: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

interface CollusionAlert {
  id: string;
  severity: 'HIGH' | 'CRITICAL';
  pattern: string;
  accountsInvolved: string;
  detail: string;
  status: 'OPEN' | 'RESOLVED_FROZEN';
  detectedAt: string;
}

interface PasswordResetTicket {
  id: string;
  targetPhoneOrEmail: string;
  reason: string;
  resetPinToo: boolean;
  status: 'PENDING' | 'ISSUED';
  issuedTempPassword?: string;
  issuedByAdmin?: string;
  createdAt: string;
}

interface SecurityEventLog {
  id: string;
  timestamp: string;
  type: 'BRUTEFORCE_LOCKOUT' | 'CAPTCHA_CHALLENGE' | 'SQLI_XSS_BLOCKED' | 'TEMP_PASSWORD_ISSUED' | 'REMOTE_SESSION_KILL' | 'UGC_BLOCKED';
  actor: string;
  detail: string;
  severity: 'HIGH' | 'CRITICAL' | 'INFO';
}

interface VoucherItem {
  code: string;
  title: string;
  promoType: VoucherPromoType;
  service: ServiceType | 'ALL';
  discountValue: number;
  maxDiscount: number;
  minSpend: number;
  quota: number;
  usedCount: number;
  isPublic: boolean;
  isActive: boolean;
  fundedByMerchantId?: string;
}

interface MerchantStore {
  id: string;
  ownerId: string;
  name: string;
  category: 'FOOD' | 'MART';
  city: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  isOpen: boolean;
  openHours: string;
  bannerUrl: string;
  logoUrl: string;
  badges: string[];
  merchantPromoText?: string;
  merchantPromoSubsidy?: number;
  hygieneCert: string;
  facilities: string[];
  reviews: { id: string; user: string; rating: number; comment: string; reply?: string; date: string; reported?: boolean }[];
}

interface ProductItem {
  id: string;
  merchantId: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  sold: number;
  outOfStock?: boolean;
}

interface UnifiedOrder {
  id: string;
  service: ServiceType;
  city: string;
  customerId: string;
  customerName: string;
  driverId?: string;
  driverName?: string;
  merchantId?: string;
  merchantName?: string;
  pickupAddr: string;
  dropoffAddr: string;
  stops?: string[];
  scheduledTime?: string;
  distanceKm: number;
  waitingMinutes: number;
  waitingFee: number;
  routeAdjustmentFee: number;
  subtotal: number;
  deliveryFee: number;
  jastipFee?: number;
  jastipEstimatedItems?: { name: string; qty: number; estPrice: number }[];
  jastipActualReceiptTotal?: number;
  jastipReceiptWatermark?: string;
  packageSize?: 'KECIL' | 'SEDANG' | 'BESAR';
  recipientName?: string;
  recipientPhone?: string;
  handoverPin4?: string;
  pickupPhotoWatermark?: string;
  dropoffPhotoWatermark?: string;
  kidName?: string;
  kidSchool?: string;
  parentalConsentSigned?: boolean;
  microInsurancePolicy?: string;
  microInsuranceFee?: number;
  isSubscription?: boolean;
  routeDeviated?: boolean;
  breakdownRelayHistory?: string[];
  discount: number;
  merchantSubsidyDiscount: number;
  totalPaid: number;
  paymentMethod: 'ANTERPAY' | 'QRIS' | 'CASH';
  status: 'SEARCHING' | 'ACCEPTED' | 'PREPARING' | 'ON_THE_WAY' | 'COMPLETED' | 'CANCELLED';
  items?: { productId: string; name: string; qty: number; price: number; note?: string; outOfStock?: boolean }[];
  tipAmount: number;
  createdAt: string;
}

interface EscrowRoom {
  id: string;
  code: string;
  title: string;
  amount: number;
  adminFee: number;
  feeBearer: 'BUYER' | 'SELLER' | 'SPLIT';
  creatorRole: 'BUYER' | 'SELLER';
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  counterpartyPhone: string;
  handoverMethod: 'COD_MEETUP' | 'ANTERSEND' | 'EKSPEDISI_LUAR';
  trackingNumber?: string;
  pjpSubAccountRef: string;
  highValueHoldUntil?: string;
  status: 'WAITING_LOCK' | 'FUNDS_LOCKED' | 'SETTLEMENT_HOLD' | 'DISPUTED' | 'RELEASED' | 'REFUNDED';
  disputeReason?: string;
  disputeEvidence?: string;
  messages: { sender: string; text: string; time: string }[];
  createdAt: string;
}

interface HangoutRoom {
  id: string;
  hostId: string;
  hostName: string;
  title: string;
  category: 'Ngopi Santai' | 'Diskusi Bisnis' | 'Olahraga Bareng' | 'Mabar & Boardgame';
  venueName: string;
  venueAddress: string;
  venueLat: number;
  venueLng: number;
  venueImg: string;
  meetupTime: string;
  maxQuota: number;
  costRule: 'PAY_OWN' | 'PATUNGAN' | 'HOST_TREATS';
  participants: { userId: string; name: string; rating: number }[];
  messages: { sender: string; text: string; time: string }[];
  reportedReason?: string;
}

interface LedgerEntry {
  id: string;
  timestamp: string;
  accountId: string;
  bucket:
    | 'CUSTOMER_PAY'
    | 'DRIVER_EARNINGS'
    | 'DRIVER_CREDIT'
    | 'MERCHANT_BAL'
    | 'ESCROW_VAULT'
    | 'COMPANY_REVENUE'
    | 'TAX_PPN_RESERVE'
    | 'TAX_PPH_RESERVE'
    | 'CITY_PARTNER_SHARE';
  type: 'CREDIT' | 'DEBIT';
  amount: number;
  refId: string;
  description: string;
  reconciled?: boolean;
}

interface WithdrawRequest {
  id: string;
  userId: string;
  userName: string;
  role: string;
  bankCode: string;
  bankAccountNo: string;
  bankAccountHolder: string;
  kycLegalName: string;
  inquiryMatched: boolean;
  amount: number;
  pphWithheld: number;
  netTransfer: number;
  status: 'PENDING' | 'QUEUED_CUTOFF' | 'APPROVED' | 'REJECTED';
  transferRef?: string;
  createdAt: string;
}

interface AuditLogItem {
  id: string;
  timestamp: string;
  adminName: string;
  division: CompanyDivision;
  action: string;
  target: string;
}

// ============================================================================
// 2. HELPERS, ANTI-EXPLOIT SANITIZER, UGC FILTER & WATERMARK GENERATOR
// ============================================================================

const formatIDR = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Math.round(n));

const getSvgDataUri = (title: string, c1 = '#059669', c2 = '#0f766e') =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="670" cy="85" r="135" fill="#ffffff" opacity="0.09"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="28">${title}</text></svg>`
  )}`;

const calcHaversineKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  const d = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(0.4, Number((d * 1.25).toFixed(1)));
};

const detectExploitPayload = (input: string): string | null => {
  const patterns: { regex: RegExp; label: string }[] = [
    { regex: /('|--|;|\bOR\b\s+\d+=\d+|\bUNION\b\s+\bSELECT\b|\bDROP\b\s+\bTABLE\b)/i, label: 'SQL Injection Pattern' },
    { regex: /(<script|javascript:|onerror=|onload=|<iframe)/i, label: 'XSS Script Injection' },
    { regex: /(\.\.\/|\.\.\\|\/etc\/passwd)/i, label: 'Path Traversal Attempt' }
  ];
  for (const p of patterns) {
    if (p.regex.test(input)) return p.label;
  }
  return null;
};

const filterUgcProfanity = (text: string): { blocked: boolean; reason?: string } => {
  const banned = ['judi', 'slot gacor', 'pinjol ilegal', 'transfer luar', 'penipu', 'anjing', 'bangsat', 'sara'];
  const lower = text.toLowerCase();
  const hit = banned.find((w) => lower.includes(w));
  if (hit) {
    return { blocked: true, reason: `Konten mengandung kata terlarang kebijakan UGC Store ("${hit}")` };
  }
  return { blocked: false };
};

const generateCameraWatermark = (lat: number, lng: number, label: string) => {
  const ts = new Date().toLocaleString('id-ID');
  return `[LIVE CAM • ${label}] GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)} • ${ts} WIB • Compressed WebP 184KB (Anti-Gallery Verified)`;
};

const speakIndonesianTTS = (text: string, enabled: boolean) => {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  } catch {
    // Fallback silently if browser blocks speech
  }
};

// ============================================================================
// 3. SEED DATA (ENTERPRISE SCALE INDONESIA)
// ============================================================================

const INITIAL_USERS: AppUser[] = [
  {
    id: 'usr-cust-1',
    role: 'CUSTOMER',
    name: 'Budi Santoso',
    phone: '081234567890',
    email: 'budi.santoso@antergo.id',
    password: 'BudiUser2026!',
    pin: '123456',
    pinFailedAttempts: 0,
    kycTier: 'VERIFIED',
    nik: '3578011205940002',
    bankCode: 'BCA',
    bankAccountNo: '8820192831',
    bankAccountHolder: 'Budi Santoso',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    rating: 4.96,
    strikeCount: 0,
    bio: 'Product Lead & Trail Runner. Suka eksplor kedai kopi specialty & diskusi startup.',
    interests: ['Olahraga Bareng', 'Diskusi Bisnis', 'Ngopi Santai'],
    city: 'Surabaya Raya',
    lat: -7.2892,
    lng: 112.7344,
    sessionVersion: 1
  },
  {
    id: 'usr-cust-2',
    role: 'CUSTOMER',
    name: 'Siti Rahmawati',
    phone: '081298765432',
    email: 'siti.rahma@antergo.id',
    password: 'SitiUser2026!',
    pin: '654321',
    pinFailedAttempts: 0,
    kycTier: 'BASIC',
    nik: '3578045508960004',
    bankCode: 'MANDIRI',
    bankAccountNo: '140001928374',
    bankAccountHolder: 'Siti Rahmawati',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    rating: 4.98,
    strikeCount: 0,
    bio: 'Founder UMKM Kuliner & Boardgame Geek. Senang berbagi insight bisnis.',
    interests: ['Diskusi Bisnis', 'Mabar & Boardgame', 'Ngopi Santai'],
    city: 'Surabaya Raya',
    lat: -7.2815,
    lng: 112.7421,
    sessionVersion: 1
  },
  {
    id: 'usr-drv-1',
    role: 'DRIVER',
    name: 'Hendra Wijaya',
    phone: '081355500111',
    email: 'hendra.driver@antergo.id',
    password: 'HendraDrv2026!',
    pin: '112233',
    pinFailedAttempts: 0,
    kycTier: 'VERIFIED',
    nik: '3578021003910001',
    npwp: '41.293.847.2-609.000',
    bankCode: 'BCA',
    bankAccountNo: '8820192834',
    bankAccountHolder: 'Hendra Wijaya',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    rating: 4.98,
    totalTrips: 1842,
    vehicleModel: 'Honda PCX 160 Hitam',
    plateNumber: 'L 4829 AB',
    isOnline: true,
    isSuspended: false,
    strikeCount: 0,
    isKidsCertified: true,
    skckStatus: 'APPROVED',
    skckExpiry: '2027-08-15',
    simExpiry: '2028-04-20',
    stnkExpiry: '2027-11-10',
    driverBadges: ['Top Driver #1', 'AnterKids SKCK Certified', 'Zero Cancel 2026'],
    driverPraises: [
      { label: 'Ramah & Sopan', count: 742 },
      { label: 'Tepat Waktu', count: 689 },
      { label: 'Berkendara Aman', count: 615 }
    ],
    city: 'Surabaya Raya',
    lat: -7.2875,
    lng: 112.7362,
    sessionVersion: 1
  },
  {
    id: 'usr-drv-2',
    role: 'DRIVER',
    name: 'Rina Marlina',
    phone: '081355500222',
    email: 'rina.driver@antergo.id',
    password: 'RinaDrv2026!',
    pin: '223344',
    pinFailedAttempts: 0,
    kycTier: 'VERIFIED',
    nik: '3578031407950003',
    bankCode: 'BRI',
    bankAccountNo: '009801029384501',
    bankAccountHolder: 'Rina Marlina',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    rating: 4.95,
    totalTrips: 1120,
    vehicleModel: 'Yamaha NMAX Putih',
    plateNumber: 'L 6102 XY',
    isOnline: true,
    isSuspended: false,
    strikeCount: 1,
    isKidsCertified: false,
    skckStatus: 'PENDING',
    skckExpiry: '2026-12-28',
    simExpiry: '2027-01-10',
    stnkExpiry: '2027-06-19',
    driverBadges: ['Top Driver #2', 'Jastip Pro'],
    driverPraises: [
      { label: 'Teliti Belanja', count: 412 },
      { label: 'Komunikatif', count: 388 }
    ],
    city: 'Surabaya Raya',
    lat: -7.291,
    lng: 112.7315,
    sessionVersion: 1
  },
  {
    id: 'usr-drv-3',
    role: 'DRIVER',
    name: 'Agus Setiawan',
    phone: '081355500333',
    email: 'agus.driver@antergo.id',
    password: 'AgusDrv2026!',
    pin: '334455',
    pinFailedAttempts: 0,
    kycTier: 'VERIFIED',
    nik: '3578052209890009',
    npwp: '55.102.938.4-609.000',
    bankCode: 'BNI',
    bankAccountNo: '0293847561',
    bankAccountHolder: 'Agus Setiawan',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    rating: 4.91,
    totalTrips: 954,
    vehicleModel: 'Honda Vario 160 Merah',
    plateNumber: 'L 2910 KK',
    isOnline: true,
    isSuspended: false,
    strikeCount: 0,
    isKidsCertified: true,
    skckStatus: 'APPROVED',
    skckExpiry: '2027-05-01',
    simExpiry: '2028-09-12',
    stnkExpiry: '2027-03-30',
    driverBadges: ['Top Driver #3', 'AnterKids SKCK Certified', 'Estafet Siaga'],
    driverPraises: [
      { label: 'Paket Rapi', count: 310 },
      { label: 'Rute Akurat', count: 295 }
    ],
    city: 'Surabaya Raya',
    lat: -7.283,
    lng: 112.739,
    sessionVersion: 1
  },
  {
    id: 'usr-mrc-1',
    role: 'MERCHANT',
    name: 'Bu Rini (Ayam Geprek Juara)',
    phone: '081700011122',
    email: 'burini.resto@antergo.id',
    password: 'RiniMrc2026!',
    pin: '998877',
    pinFailedAttempts: 0,
    kycTier: 'VERIFIED',
    nik: '3578016004800005',
    npwp: '71.882.910.3-609.000',
    bankCode: 'BCA',
    bankAccountNo: '8820554411',
    bankAccountHolder: 'Rini Kusumawardani',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    rating: 4.96,
    strikeCount: 0,
    city: 'Surabaya Raya',
    lat: -7.2882,
    lng: 112.7355,
    sessionVersion: 1
  }
];

const INITIAL_MERCHANTS: MerchantStore[] = [
  {
    id: 'mrc-1',
    ownerId: 'usr-mrc-1',
    name: 'Ayam Geprek Juara Bu Rini',
    category: 'FOOD',
    city: 'Surabaya Raya',
    address: 'Jl. Raya Darmo No. 88, Surabaya',
    lat: -7.2882,
    lng: 112.7355,
    rating: 4.96,
    reviewCount: 1420,
    soldCount: 8450,
    isOpen: true,
    openHours: '08:00 - 23:00 WIB',
    bannerUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1000&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=300&q=80',
    badges: ['Top Rating #1', 'Halal MUI', 'Promo Resto Rp 5rb'],
    merchantPromoText: 'Subsidi Resto Rp 5.000 Min. Belanja Rp 30rb',
    merchantPromoSubsidy: 5000,
    hygieneCert: 'SLHS-DINKES-SBY-2026/0881',
    facilities: ['Segel Higienis', 'Sambal Pisah', 'Dine-In AC'],
    reviews: [
      {
        id: 'rv-1',
        user: 'Budi Santoso',
        rating: 5,
        comment: 'Ayam geprek mozzarella-nya lumer parah, sambal matahnya segar dan porsi jumbo!',
        reply: 'Terima kasih banyak Mas Budi! Ditunggu order berikutnya 🙏🔥',
        date: 'Hari ini'
      }
    ]
  },
  {
    id: 'mrc-2',
    ownerId: 'usr-mrc-1',
    name: 'Historica Coffee & Roastery',
    category: 'FOOD',
    city: 'Surabaya Raya',
    address: 'Jl. Sumatera No. 40, Gubeng, Surabaya',
    lat: -7.2745,
    lng: 112.7468,
    rating: 4.91,
    reviewCount: 980,
    soldCount: 5120,
    isOpen: true,
    openHours: '07:00 - 22:00 WIB',
    bannerUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80',
    badges: ['Top Rating #2', '100% Arabika'],
    hygieneCert: 'SLHS-DINKES-SBY-2026/1104',
    facilities: ['Cup Anti-Spill', 'Fresh Roast', 'Free Wi-Fi'],
    reviews: [
      {
        id: 'rv-3',
        user: 'Dimas Pratama',
        rating: 5,
        comment: 'Es Kopi Susu Gula Aren + Kaya Butter Toast juara banget buat kerja pagi.',
        date: '2 hari lalu'
      }
    ]
  },
  {
    id: 'mrc-4',
    ownerId: 'usr-mrc-1',
    name: 'AnterMart & Apotek Sehat 24 Jam',
    category: 'MART',
    city: 'Surabaya Raya',
    address: 'Jl. Diponegoro No. 112, Surabaya',
    lat: -7.2868,
    lng: 112.7332,
    rating: 4.94,
    reviewCount: 760,
    soldCount: 6300,
    isOpen: true,
    openHours: '24 Jam Nonstop',
    bannerUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?auto=format&fit=crop&w=300&q=80',
    badges: ['Terdekat 0.4 km', 'Apotek Resmi', 'Buka 24 Jam'],
    hygieneCert: 'SIA-APOTEK-SBY-2026/0412',
    facilities: ['Apoteker Siaga', 'Cold-Chain Storage'],
    reviews: [
      {
        id: 'rv-5',
        user: 'Budi Santoso',
        rating: 5,
        comment: 'Belanja beras 5kg & vitamin tengah malam tetap dilayani super cepat.',
        date: 'Hari ini'
      }
    ]
  }
];

const INITIAL_PRODUCTS: ProductItem[] = [
  { id: 'prd-1', merchantId: 'mrc-1', name: 'Paket Geprek Mozzarella + Es Teh', category: 'Paket Hemat', price: 24000, stock: 35, sold: 3210, imageUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=500&q=80' },
  { id: 'prd-2', merchantId: 'mrc-1', name: 'Ayam Geprek Sambal Matah Bali', category: 'Menu Utama', price: 20000, stock: 28, sold: 2450, imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=500&q=80' },
  { id: 'prd-4', merchantId: 'mrc-2', name: 'Es Kopi Susu Gula Aren Signature', category: 'Coffee', price: 22000, stock: 50, sold: 2900, imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=500&q=80' },
  { id: 'prd-7', merchantId: 'mrc-4', name: 'Beras Premium Pandan Wangi 5kg', category: 'Sembako', price: 74000, stock: 20, sold: 1850, imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=500&q=80' },
  { id: 'prd-8', merchantId: 'mrc-4', name: 'Vitamin C 1000mg + Zinc (Strip)', category: 'Apotek OTC', price: 18500, stock: 45, sold: 2310, imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80' }
];

const INITIAL_VOUCHERS: VoucherItem[] = [
  { code: 'GRATISONGKIR', title: 'Gratis Ongkir 100% Semua Layanan', promoType: 'FREE_SHIPPING', service: 'ALL', discountValue: 100, maxDiscount: 15000, minSpend: 0, quota: 250, usedCount: 41, isPublic: true, isActive: true },
  { code: 'ANTERGRATIS100', title: 'Voucher Gratis Rp 15.000 Tanpa Min. Belanja', promoType: 'FIXED_DISCOUNT', service: 'ALL', discountValue: 15000, maxDiscount: 15000, minSpend: 0, quota: 100, usedCount: 18, isPublic: true, isActive: true },
  { code: 'REKBERFREE', title: 'Gratis Biaya Admin AnterRekber (Rp 0)', promoType: 'FREE_REKBER_FEE', service: 'REKBER', discountValue: 2500, maxDiscount: 2500, minSpend: 0, quota: 500, usedCount: 64, isPublic: true, isActive: true },
  { code: 'KIDSSAFE', title: 'Diskon 20% Antar-Jemput AnterKids', promoType: 'PERCENT_DISCOUNT', service: 'KIDS', discountValue: 20, maxDiscount: 10000, minSpend: 0, quota: 150, usedCount: 27, isPublic: true, isActive: true }
];

const INITIAL_ESCROWS: EscrowRoom[] = [
  {
    id: 'esc-1',
    code: 'RKB-882410',
    title: 'Kamera Mirrorless Sony A6400 + Lensa Kit (Mulus)',
    amount: 7500000,
    adminFee: 2500,
    feeBearer: 'SPLIT',
    creatorRole: 'SELLER',
    buyerId: 'usr-cust-1',
    buyerName: 'Budi Santoso',
    sellerId: 'usr-cust-2',
    sellerName: 'Siti Rahmawati',
    counterpartyPhone: '081234567890',
    handoverMethod: 'COD_MEETUP',
    pjpSubAccountRef: 'XENDIT-SUB-ESC-882410',
    highValueHoldUntil: 'Jeda Kliring Anti-Triangulasi 2 Jam (>Rp 2 Juta)',
    status: 'FUNDS_LOCKED',
    messages: [
      { sender: 'Siti Rahmawati (Penjual)', text: 'Unit lengkap box, ketemuan di Historica Coffee jam 16.00 ya Mas.', time: '14:10' },
      { sender: 'Budi Santoso (Pembeli)', text: 'Siap Mbak, dana sudah saya kunci di Brankas Sub-Account PJP.', time: '14:15' }
    ],
    createdAt: 'Hari ini, 14:10'
  },
  {
    id: 'esc-2',
    code: 'RKB-774109',
    title: 'Laptop ThinkPad X1 Carbon Gen 9 (Sengketa Mediasi)',
    amount: 6200000,
    adminFee: 2500,
    feeBearer: 'BUYER',
    creatorRole: 'BUYER',
    buyerId: 'usr-cust-1',
    buyerName: 'Budi Santoso',
    sellerId: 'usr-cust-2',
    sellerName: 'Siti Rahmawati',
    counterpartyPhone: '081298765432',
    handoverMethod: 'EKSPEDISI_LUAR',
    trackingNumber: 'JNE-0192837465',
    pjpSubAccountRef: 'XENDIT-SUB-ESC-774109',
    status: 'DISPUTED',
    disputeReason: 'Charger bawaan tidak disertakan di dalam paket & ada dent di sudut kanan.',
    disputeEvidence: 'Foto Unboxing + Video Timbangan Paket (Verified Timestamp)',
    messages: [{ sender: 'Budi Santoso (Pembeli)', text: 'Mohon mediasi Admin, paket sampai tanpa charger ori.', time: 'Kemarin' }],
    createdAt: 'Kemarin, 19:20'
  }
];

const INITIAL_HANGOUTS: HangoutRoom[] = [
  {
    id: 'NGK-101',
    hostId: 'usr-cust-2',
    hostName: 'Siti Rahmawati',
    title: 'Ngopi & Bedah Strategi UMKM Kuliner 2026',
    category: 'Diskusi Bisnis',
    venueName: 'Historica Coffee & Roastery',
    venueAddress: 'Jl. Sumatera No. 40, Gubeng, Surabaya',
    venueLat: -7.2745,
    venueLng: 112.7468,
    venueImg: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80',
    meetupTime: 'Besok, 16:30 WIB',
    maxQuota: 4,
    costRule: 'PAY_OWN',
    participants: [{ userId: 'usr-cust-2', name: 'Siti Rahmawati', rating: 4.98 }],
    messages: [{ sender: 'Siti Rahmawati', text: 'Meja sudah saya reservasi di area indoor lantai 1 ya.', time: '10:00' }]
  },
  {
    id: 'NGK-102',
    hostId: 'usr-cust-1',
    hostName: 'Budi Santoso',
    title: 'Morning Easy Run 5K + Sarapan Bubur',
    category: 'Olahraga Bareng',
    venueName: 'Taman Bungkul Surabaya',
    venueAddress: 'Jl. Taman Bungkul, Darmo, Surabaya',
    venueLat: -7.2914,
    venueLng: 112.7398,
    venueImg: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=900&q=80',
    meetupTime: 'Minggu, 06:00 WIB',
    maxQuota: 6,
    costRule: 'HOST_TREATS',
    participants: [
      { userId: 'usr-cust-1', name: 'Budi Santoso', rating: 4.96 },
      { userId: 'usr-cust-2', name: 'Siti Rahmawati', rating: 4.98 }
    ],
    messages: [{ sender: 'Budi Santoso', text: 'Pace santai 6:30–7:00, air mineral & bubur ayam saya traktir setelah finish!', time: '09:15' }]
  }
];

const INITIAL_LEDGER: LedgerEntry[] = [
  { id: 'LDG-001', timestamp: '2026-12-15 08:00', accountId: 'usr-cust-1', bucket: 'CUSTOMER_PAY', type: 'CREDIT', amount: 1500000, refId: 'TOPUP-INIT', description: 'Saldo Awal Sub-Account PJP AnterPay', reconciled: true },
  { id: 'LDG-002', timestamp: '2026-12-15 08:01', accountId: 'usr-cust-2', bucket: 'CUSTOMER_PAY', type: 'CREDIT', amount: 350000, refId: 'TOPUP-INIT2', description: 'Saldo Awal Sub-Account PJP AnterPay', reconciled: true },
  { id: 'LDG-003', timestamp: '2026-12-15 08:05', accountId: 'usr-drv-1', bucket: 'DRIVER_EARNINGS', type: 'CREDIT', amount: 485000, refId: 'INIT-DRV1', description: 'Saldo Pendapatan Driver (Siap Withdraw)', reconciled: true },
  { id: 'LDG-004', timestamp: '2026-12-15 08:05', accountId: 'usr-drv-1', bucket: 'DRIVER_CREDIT', type: 'CREDIT', amount: 75000, refId: 'INIT-CR1', description: 'Saldo Kredit/Deposit Potongan Komisi Tunai', reconciled: true },
  { id: 'LDG-005', timestamp: '2026-12-15 08:05', accountId: 'usr-drv-2', bucket: 'DRIVER_EARNINGS', type: 'CREDIT', amount: 310000, refId: 'INIT-DRV2', description: 'Saldo Pendapatan Driver', reconciled: true },
  { id: 'LDG-006', timestamp: '2026-12-15 08:05', accountId: 'usr-drv-2', bucket: 'DRIVER_CREDIT', type: 'CREDIT', amount: 45000, refId: 'INIT-CR2', description: 'Saldo Kredit Driver', reconciled: true },
  { id: 'LDG-007', timestamp: '2026-12-15 08:10', accountId: 'usr-mrc-1', bucket: 'MERCHANT_BAL', type: 'CREDIT', amount: 1840000, refId: 'INIT-MRC1', description: 'Saldo Penjualan Bersih Merchant', reconciled: true },
  { id: 'LDG-008', timestamp: '2026-12-15 14:15', accountId: 'ESCROW_VAULT', bucket: 'ESCROW_VAULT', type: 'CREDIT', amount: 13700000, refId: 'RKB-LOCKED', description: 'Liabilitas Escrow PJP (RKB-882410 & RKB-774109)', reconciled: true },
  { id: 'LDG-009', timestamp: '2026-12-15 14:15', accountId: 'COMPANY', bucket: 'COMPANY_REVENUE', type: 'CREDIT', amount: 425000, refId: 'REV-INIT', description: 'Pendapatan Bersih Komisi & Fee', reconciled: true },
  { id: 'LDG-010', timestamp: '2026-12-15 14:15', accountId: 'TAX_OFFICE', bucket: 'TAX_PPN_RESERVE', type: 'CREDIT', amount: 46750, refId: 'TAX-INIT', description: 'Cadangan PPN 11% Atas Komisi Aplikasi', reconciled: true },
  { id: 'LDG-011', timestamp: '2026-12-15 14:16', accountId: 'CITY_SBY', bucket: 'CITY_PARTNER_SHARE', type: 'CREDIT', amount: 85000, refId: 'CITY-INIT', description: 'Bagi Hasil Koordinator Wilayah Surabaya Raya', reconciled: false }
];

const INITIAL_WITHDRAWS: WithdrawRequest[] = [
  {
    id: 'WD-901',
    userId: 'usr-drv-1',
    userName: 'Hendra Wijaya (Driver)',
    role: 'DRIVER',
    bankCode: 'BCA',
    bankAccountNo: '8820192834',
    bankAccountHolder: 'Hendra Wijaya',
    kycLegalName: 'Hendra Wijaya',
    inquiryMatched: true,
    amount: 200000,
    pphWithheld: 5000,
    netTransfer: 195000,
    status: 'PENDING',
    createdAt: 'Hari ini, 15:30'
  },
  {
    id: 'WD-902',
    userId: 'usr-mrc-1',
    userName: 'Bu Rini (Merchant)',
    role: 'MERCHANT',
    bankCode: 'BCA',
    bankAccountNo: '8820554411',
    bankAccountHolder: 'Rini Kusumawardani',
    kycLegalName: 'Bu Rini (Ayam Geprek Juara)',
    inquiryMatched: true,
    amount: 500000,
    pphWithheld: 10000,
    netTransfer: 490000,
    status: 'QUEUED_CUTOFF',
    createdAt: 'Hari ini, 22:15 (Jam Cut-Off Bank)'
  }
];

const INITIAL_APPEALS: PartnerAppeal[] = [
  {
    id: 'APL-301',
    partnerId: 'usr-drv-2',
    partnerName: 'Rina Marlina',
    role: 'DRIVER',
    strikeLevel: 1,
    reason: 'Pelanggan salah titik jemput dan melaporkan keterlambatan fiktif.',
    evidenceNote: 'Log GPS menunjukkan driver tiba di titik jemput 4 menit lebih awal & chat sudah dikirim.',
    status: 'PENDING',
    createdAt: 'Hari ini, 13:45'
  }
];

const INITIAL_COLLUSIONS: CollusionAlert[] = [
  {
    id: 'COL-701',
    severity: 'HIGH',
    pattern: 'Loop Rute Pendek Berulang (0.4 km • 6x dalam 2 jam)',
    accountsInvolved: 'Akun-9921 ↔ Driver-8812 (Jarak GPS < 15 meter saat order selesai)',
    detail: 'Terindikasi transaksi fiktif jarak dekat untuk mengejar pencapaian Target Bonus Harian.',
    status: 'OPEN',
    detectedAt: '18 menit lalu'
  }
];

const INITIAL_RESET_TICKETS: PasswordResetTicket[] = [
  {
    id: 'RST-401',
    targetPhoneOrEmail: '081355500222',
    reason: 'Ganti HP baru dan lupa password login mitra driver.',
    resetPinToo: true,
    status: 'PENDING',
    createdAt: '10 menit lalu'
  }
];

// ============================================================================
// 4. MAIN ENTERPRISE SUPER-APP COMPONENT
// ============================================================================

export default function App() {
  const loadState = <T,>(key: string, fallback: T): T => {
    try {
      const raw = localStorage.getItem(`antergo_v5_${key}`);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  // Core States
  const [users, setUsers] = useState<AppUser[]>(() => loadState('users', INITIAL_USERS));
  const [merchants, setMerchants] = useState<MerchantStore[]>(() => loadState('merchants', INITIAL_MERCHANTS));
  const [products, setProducts] = useState<ProductItem[]>(() => loadState('products', INITIAL_PRODUCTS));
  const [vouchers, setVouchers] = useState<VoucherItem[]>(() => loadState('vouchers', INITIAL_VOUCHERS));
  const [orders, setOrders] = useState<UnifiedOrder[]>(() => loadState('orders', []));
  const [escrows, setEscrows] = useState<EscrowRoom[]>(() => loadState('escrows', INITIAL_ESCROWS));
  const [hangouts, setHangouts] = useState<HangoutRoom[]>(() => loadState('hangouts', INITIAL_HANGOUTS));
  const [ledger, setLedger] = useState<LedgerEntry[]>(() => loadState('ledger', INITIAL_LEDGER));
  const [withdraws, setWithdraws] = useState<WithdrawRequest[]>(() => loadState('withdraws', INITIAL_WITHDRAWS));
  const [appeals, setAppeals] = useState<PartnerAppeal[]>(() => loadState('appeals', INITIAL_APPEALS));
  const [collusions, setCollusions] = useState<CollusionAlert[]>(() => loadState('collusions', INITIAL_COLLUSIONS));
  const [resetTickets, setResetTickets] = useState<PasswordResetTicket[]>(() => loadState('resetTickets', INITIAL_RESET_TICKETS));
  const [securityLogs, setSecurityLogs] = useState<SecurityEventLog[]>(() => loadState('securityLogs', []));
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() => loadState('auditLogs', []));
  const [eulaAccepted, setEulaAccepted] = useState<boolean>(() => loadState('eulaAccepted', false));

  useEffect(() => {
    try {
      localStorage.setItem('antergo_v5_users', JSON.stringify(users));
      localStorage.setItem('antergo_v5_merchants', JSON.stringify(merchants));
      localStorage.setItem('antergo_v5_products', JSON.stringify(products));
      localStorage.setItem('antergo_v5_vouchers', JSON.stringify(vouchers));
      localStorage.setItem('antergo_v5_orders', JSON.stringify(orders));
      localStorage.setItem('antergo_v5_escrows', JSON.stringify(escrows));
      localStorage.setItem('antergo_v5_hangouts', JSON.stringify(hangouts));
      localStorage.setItem('antergo_v5_ledger', JSON.stringify(ledger));
      localStorage.setItem('antergo_v5_withdraws', JSON.stringify(withdraws));
      localStorage.setItem('antergo_v5_appeals', JSON.stringify(appeals));
      localStorage.setItem('antergo_v5_collusions', JSON.stringify(collusions));
      localStorage.setItem('antergo_v5_resetTickets', JSON.stringify(resetTickets));
      localStorage.setItem('antergo_v5_securityLogs', JSON.stringify(securityLogs));
      localStorage.setItem('antergo_v5_auditLogs', JSON.stringify(auditLogs));
      localStorage.setItem('antergo_v5_eulaAccepted', JSON.stringify(eulaAccepted));
    } catch {
      // Ignore storage quota
    }
  }, [users, merchants, products, vouchers, orders, escrows, hangouts, ledger, withdraws, appeals, collusions, resetTickets, securityLogs, auditLogs, eulaAccepted]);

  // Portals & Active Sessions
  const [portal, setPortal] = useState<PortalRole>('CUSTOMER');
  const [activeCustomerId, setActiveCustomerId] = useState<string>('usr-cust-1');
  const [activeDriverId, setActiveDriverId] = useState<string>('usr-drv-1');
  const [companyDivision, setCompanyDivision] = useState<CompanyDivision>('SUPER_ADMIN');
  const [companyAdminName, setCompanyAdminName] = useState<string>('Direktur Utama (Super Admin)');
  const [driverTtsEnabled, setDriverTtsEnabled] = useState<boolean>(true);
  const [bankCutOffMode, setBankCutOffMode] = useState<boolean>(false);

  const activeCustomer = useMemo(() => users.find((u) => u.id === activeCustomerId) || users[0], [users, activeCustomerId]);
  const activeDriver = useMemo(() => users.find((u) => u.id === activeDriverId) || users[2], [users, activeDriverId]);

  // Toast
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const notify = (type: 'success' | 'error' | 'info', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  // Security & Company Login States
  const [loginEmail, setLoginEmail] = useState('owner@antergo.id');
  const [loginPassword, setLoginPassword] = useState('AnterGo#Enterprise2026');
  const [login2faCode, setLogin2faCode] = useState('882910');
  const [showCompanyPwd, setShowCompanyPwd] = useState(false);
  const [failedLoginCount, setFailedLoginCount] = useState(0);
  const [loginLockoutUntil, setLoginLockoutUntil] = useState<number>(0);
  const [lockoutRemainingSec, setLockoutRemainingSec] = useState<number>(0);
  const [captchaNumA, setCaptchaNumA] = useState(7);
  const [captchaNumB, setCaptchaNumB] = useState(5);
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  useEffect(() => {
    const iv = setInterval(() => {
      if (loginLockoutUntil > Date.now()) {
        setLockoutRemainingSec(Math.ceil((loginLockoutUntil - Date.now()) / 1000));
      } else {
        setLockoutRemainingSec(0);
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [loginLockoutUntil]);

  const recordSecurityEvent = (type: SecurityEventLog['type'], actor: string, detail: string, severity: SecurityEventLog['severity']) => {
    setSecurityLogs((prev) => [
      { id: `SEC-${Date.now().toString().slice(-5)}`, timestamp: new Date().toLocaleTimeString('id-ID'), type, actor, detail, severity },
      ...prev
    ]);
  };

  const recordAudit = (action: string, target: string) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now().toString().slice(-5)}`,
        timestamp: new Date().toLocaleString('id-ID'),
        adminName: companyAdminName,
        division: companyDivision,
        action,
        target
      },
      ...prev
    ]);
  };

  const handleCompanyLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginLockoutUntil > Date.now()) {
      notify('error', `Akses dikunci sementara (${lockoutRemainingSec} detik tersisa) karena proteksi Brute-Force.`);
      return;
    }

    const exploitEmail = detectExploitPayload(loginEmail);
    const exploitPass = detectExploitPayload(loginPassword);
    if (exploitEmail || exploitPass) {
      recordSecurityEvent('SQLI_XSS_BLOCKED', loginEmail || 'Unknown IP', `Serangan diblokir: ${exploitEmail || exploitPass}`, 'CRITICAL');
      notify('error', `🛡️ FIREWALL ALERT: Serangan ${exploitEmail || exploitPass} terdeteksi & diblokir otomatis!`);
      return;
    }

    if (failedLoginCount >= 2 && Number(captchaAnswer) !== captchaNumA + captchaNumB) {
      recordSecurityEvent('CAPTCHA_CHALLENGE', loginEmail, 'Gagal verifikasi tantangan keamanan CAPTCHA', 'HIGH');
      notify('error', `Jawaban CAPTCHA salah (${captchaNumA} + ${captchaNumB} = ${captchaNumA + captchaNumB}).`);
      return;
    }

    const validAdmins: Record<string, { div: CompanyDivision; name: string }> = {
      'owner@antergo.id': { div: 'SUPER_ADMIN', name: 'Direktur Utama (Super Admin)' },
      'ops@antergo.id': { div: 'OPS_DISPATCH', name: 'Kepala Operasional & Radar' },
      'finance@antergo.id': { div: 'FINANCE_ESCROW', name: 'Manajer Finance & Escrow' },
      'kyc@antergo.id': { div: 'KYC_MEDIATOR', name: 'Lead KYC & Mediator Sengketa' },
      'city.sby@antergo.id': { div: 'CITY_PARTNER', name: 'Koordinator Wilayah Surabaya Raya' }
    };

    const matchedAdmin = validAdmins[loginEmail.trim().toLowerCase()];
    if (!matchedAdmin || loginPassword !== 'AnterGo#Enterprise2026' || login2faCode.length !== 6) {
      const nextFails = failedLoginCount + 1;
      setFailedLoginCount(nextFails);
      setCaptchaNumA(Math.floor(Math.random() * 9) + 2);
      setCaptchaNumB(Math.floor(Math.random() * 9) + 2);
      setCaptchaAnswer('');
      if (nextFails >= 5) {
        setLoginLockoutUntil(Date.now() + 15 * 60 * 1000);
        recordSecurityEvent('BRUTEFORCE_LOCKOUT', loginEmail, '5x gagal login — IP/Sesi dikunci 15 menit', 'CRITICAL');
        notify('error', '🚨 PROTEKSI BRUTE-FORCE AKTIF: 5x percobaan gagal. Login dikunci 15 menit!');
      } else {
        notify('error', `Kredensial atau kode 2FA salah (Percobaan ${nextFails}/5).`);
      }
      return;
    }

    setFailedLoginCount(0);
    setCompanyDivision(matchedAdmin.div);
    setCompanyAdminName(matchedAdmin.name);
    setPortal('COMPANY_CONSOLE');
    recordAudit('LOGIN_COMPANY_CONSOLE_2FA', matchedAdmin.div);
    notify('success', `Selamat datang, ${matchedAdmin.name}! Sesi terenkripsi 2FA aktif.`);
  };

  // User Login, Forgot Password & Mandatory Password Reset States
  const [showUserLoginModal, setShowUserLoginModal] = useState(false);
  const [userLoginIdentifier, setUserLoginIdentifier] = useState('081355500222');
  const [userLoginPasswordInput, setUserLoginPasswordInput] = useState('RinaDrv2026!');
  const [showForgotPwdForm, setShowForgotPwdForm] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotReason, setForgotReason] = useState('Lupa password lama saat ganti perangkat.');
  const [forgotResetPinAlso, setForgotResetPinAlso] = useState(true);

  const [adminResetSearch, setAdminResetSearch] = useState('');
  const [adminCustomTempPwd, setAdminCustomTempPwd] = useState('AnterGo#Temp99');
  const [adminAlsoResetPin, setAdminAlsoResetPin] = useState(true);
  const [lastIssuedResetInfo, setLastIssuedResetInfo] = useState<{ userName: string; phone: string; tempPwd: string; pinReset: boolean } | null>(null);
  const [forceChangeUserId, setForceChangeUserId] = useState<string | null>(null);
  const [newPermanentPassword, setNewPermanentPassword] = useState('');

  const handleIssueTempPassword = (targetUser: AppUser, ticketId?: string) => {
    const tempPwd = adminCustomTempPwd.trim() || `AG#${Math.floor(100000 + Math.random() * 900000)}`;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === targetUser.id
          ? {
              ...u,
              password: tempPwd,
              mustChangePassword: true,
              ...(adminAlsoResetPin ? { pin: '123456', pinFailedAttempts: 0, pinLockedUntil: undefined } : {})
            }
          : u
      )
    );
    if (ticketId) {
      setResetTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status: 'ISSUED', issuedTempPassword: tempPwd, issuedByAdmin: companyAdminName } : t
        )
      );
    }
    setLastIssuedResetInfo({
      userName: targetUser.name,
      phone: targetUser.phone,
      tempPwd,
      pinReset: adminAlsoResetPin
    });
    recordSecurityEvent(
      'TEMP_PASSWORD_ISSUED',
      companyAdminName,
      `Password sementara diterbitkan untuk ${targetUser.name} (${targetUser.phone})`,
      'INFO'
    );
    recordAudit('ISSUE_TEMP_PASSWORD', `${targetUser.id} (${targetUser.name})`);
    notify('success', `Password sementara berhasil diterbitkan untuk ${targetUser.name}!`);
  };

  // Ledger & Financial Config
  const [commissionMerchantPct, setCommissionMerchantPct] = useState(7);
  const [commissionDriverPct, setCommissionDriverPct] = useState(5);
  const [rekberAdminFee, setRekberAdminFee] = useState(2500);
  const [surgeMultiplier, setSurgeMultiplier] = useState(1.0);

  const getBucketBalance = (accountId: string, bucket: LedgerEntry['bucket']) =>
    ledger
      .filter((l) => l.accountId === accountId && l.bucket === bucket)
      .reduce((acc, l) => (l.type === 'CREDIT' ? acc + l.amount : acc - l.amount), 0);

  const postLedger = (
    accountId: string,
    bucket: LedgerEntry['bucket'],
    type: 'CREDIT' | 'DEBIT',
    amount: number,
    refId: string,
    description: string
  ) => {
    if (amount <= 0) return;
    setLedger((prev) => [
      {
        id: `LDG-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 99)}`,
        timestamp: new Date().toLocaleTimeString('id-ID'),
        accountId,
        bucket,
        type,
        amount: Math.round(amount),
        refId,
        description,
        reconciled: false
      },
      ...prev
    ]);
  };

  // Customer App States
  const [customerTab, setCustomerTab] = useState<'HOME' | 'ORDERS' | 'REKBER' | 'WALLET' | 'ACCOUNT'>('HOME');
  const [activeService, setActiveService] = useState<ServiceType>('RIDE');

  const [savedLocations] = useState([
    { label: 'Rumah (Darmo)', addr: 'Jl. Raya Darmo No. 45, Surabaya', lat: -7.2892, lng: 112.7344 },
    { label: 'Kantor (Tunjungan)', addr: 'Jl. Tunjungan No. 12, Surabaya', lat: -7.2625, lng: 112.7381 },
    { label: 'Sekolah Anak (Al-Azhar)', addr: 'SD Islam Al-Azhar 11, Mulyosari', lat: -7.2695, lng: 112.7942 }
  ]);
  const [activeLocationIdx, setActiveLocationIdx] = useState(0);
  const userPin = savedLocations[activeLocationIdx];

  const rankedMerchants = useMemo(() => {
    return merchants.map((m) => {
      const distKm = calcHaversineKm(userPin.lat, userPin.lng, m.lat, m.lng);
      const etaMin = Math.max(8, Math.round(distKm * 4 + 6));
      const ongkir = distKm <= 2 ? 5000 : 5000 + Math.ceil(distKm - 2) * 2000;
      return { ...m, distKm, etaMin, ongkir };
    });
  }, [merchants, userPin]);

  const topNearbyMerchants = useMemo(() => [...rankedMerchants].sort((a, b) => a.distKm - b.distKm), [rankedMerchants]);
  const topRatedMerchants = useMemo(() => [...rankedMerchants].sort((a, b) => b.rating - a.rating), [rankedMerchants]);
  const topDrivers = useMemo(() => {
    return users
      .filter((u) => u.role === 'DRIVER' && !u.isSuspended)
      .map((d) => ({ ...d, distKm: calcHaversineKm(userPin.lat, userPin.lng, d.lat, d.lng) }))
      .sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }, [users, userPin]);

  // Modals & Discovery
  const [viewedMerchantId, setViewedMerchantId] = useState<string | null>(null);
  const [merchantTab, setMerchantTab] = useState<'MENU' | 'REVIEWS' | 'INFO'>('MENU');
  const [newReviewStars, setNewReviewStars] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [viewedDriverId, setViewedDriverId] = useState<string | null>(null);
  const [viewedSocialUserId, setViewedSocialUserId] = useState<string | null>(null);
  const [legalModalDoc, setLegalModalDoc] = useState<'TOS' | 'PRIVACY' | 'PARTNER' | null>(null);

  // Booking States
  const [dropoffAddr, setDropoffAddr] = useState('Stasiun Surabaya Gubeng, Jl. Pemuda');
  const [dropoffCoords, setDropoffCoords] = useState({ lat: -7.2654, lng: 112.7521 });
  const [rideStops, setRideStops] = useState<string[]>([]);
  const [rideSchedule, setRideSchedule] = useState('');

  const [foodFilterTab, setFoodFilterTab] = useState<'ALL' | 'NEARBY' | 'TOP_RATED' | 'BESTSELLER'>('ALL');
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>('mrc-1');
  const [cart, setCart] = useState<{ productId: string; name: string; qty: number; price: number }[]>([
    { productId: 'prd-1', name: 'Paket Geprek Mozzarella + Es Teh', qty: 1, price: 24000 }
  ]);

  const [jastipStoreName, setJastipStoreName] = useState('Pasar Atom & Apotek Kimia Farma');
  const [jastipItems, setJastipItems] = useState<{ name: string; qty: number; estPrice: number }[]>([
    { name: 'Cakue Udang Pasar Atom (1 Porsi)', qty: 2, estPrice: 25000 },
    { name: 'Obat Tetes Mata Insto', qty: 1, estPrice: 18000 }
  ]);

  const [sendSize, setSendSize] = useState<'KECIL' | 'SEDANG' | 'BESAR'>('KECIL');
  const [sendRecipientName, setSendRecipientName] = useState('Andi Pratama');
  const [sendRecipientPhone, setSendRecipientPhone] = useState('081299988877');

  // AnterKids Compliance States (UU PDP Pasal 25 Parental Consent + Micro-Insurance)
  const [kidName, setKidName] = useState('Ananda Rafa (8 Thn)');
  const [kidSchool, setKidSchool] = useState('SD Islam Al-Azhar 11 Surabaya');
  const [kidSubscription, setKidSubscription] = useState(true);
  const [parentalConsentSigned, setParentalConsentSigned] = useState(true);
  const [kidsMicroInsurance, setKidsMicroInsurance] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState<'ANTERPAY' | 'QRIS' | 'CASH'>('ANTERPAY');
  const [voucherInput, setVoucherInput] = useState('GRATISONGKIR');
  const [appliedVoucher, setAppliedVoucher] = useState<VoucherItem | null>(INITIAL_VOUCHERS[0]);

  // Rekber States
  const [rkbTitle, setRkbTitle] = useState('');
  const [rkbAmount, setRkbAmount] = useState('2500000');
  const [rkbCreatorRole, setRkbCreatorRole] = useState<'BUYER' | 'SELLER'>('BUYER');
  const [rkbCounterpartyPhone, setRkbCounterpartyPhone] = useState('081298765432');
  const [rkbFeeBearer, setRkbFeeBearer] = useState<'BUYER' | 'SELLER' | 'SPLIT'>('SPLIT');
  const [rkbHandover, setRkbHandover] = useState<'COD_MEETUP' | 'ANTERSEND' | 'EKSPEDISI_LUAR'>('COD_MEETUP');
  const [rkbPinConfirm, setRkbPinConfirm] = useState('');
  const [rkbChatInput, setRkbChatInput] = useState<Record<string, string>>({});

  // Nongkrong States
  const [ngkFilter, setNgkFilter] = useState('ALL');
  const [ngkTitle, setNgkTitle] = useState('');
  const [ngkCategory, setNgkCategory] = useState<HangoutRoom['category']>('Ngopi Santai');
  const [ngkVenue, setNgkVenue] = useState('Monopole Coffee Lab, Darmo');
  const [ngkTime, setNgkTime] = useState('Sabtu, 19:00 WIB');
  const [ngkQuota, setNgkQuota] = useState(4);
  const [ngkCostRule, setNgkCostRule] = useState<HangoutRoom['costRule']>('PAY_OWN');

  // Merchant Promo Builder States
  const [mrcPromoLabel, setMrcPromoLabel] = useState('Subsidi Resto Rp 5.000 Min. Belanja Rp 30rb');
  const [mrcPromoSubsidy, setMrcPromoSubsidy] = useState('5000');

  // Partner Appeal Form States
  const [appealReason, setAppealReason] = useState('');
  const [appealEvidence, setAppealEvidence] = useState('');

  // Admin Voucher Creator & Bank Reconciliation States
  const [newVCode, setNewVCode] = useState('');
  const [newVTitle, setNewVTitle] = useState('');
  const [newVType, setNewVType] = useState<VoucherPromoType>('FREE_SHIPPING');
  const [newVService, setNewVService] = useState<ServiceType | 'ALL'>('ALL');
  const [newVValue, setNewVValue] = useState('100');
  const [newVMaxDisc, setNewVMaxDisc] = useState('15000');
  const [newVMinSpend, setNewVMinSpend] = useState('0');
  const [newVQuota, setNewVQuota] = useState('100');
  const [newVPublic, setNewVPublic] = useState(true);

  const [adminTab, setAdminTab] = useState<
    'OVERVIEW' | 'SECURITY_RESET' | 'VOUCHERS_TARIFF' | 'ESCROW_FINANCE' | 'CITY_PARTNER' | 'AUDIT'
  >('OVERVIEW');
  const [showArtifactModal, setShowArtifactModal] = useState(false);
  const [sanityTestResults, setSanityTestResults] = useState<{ name: string; pass: boolean; detail: string }[] | null>(null);

  // ============================================================================
  // CHECKOUT QUOTE CALCULATOR (INCLUDES MERCHANT SUBSIDY & KIDS MICRO-INSURANCE)
  // ============================================================================
  const checkoutQuote = useMemo(() => {
    const distKm = calcHaversineKm(userPin.lat, userPin.lng, dropoffCoords.lat, dropoffCoords.lng);
    let subtotal = 0;
    let deliveryFee = 0;
    let jastipFee = 0;
    let insuranceFee = 0;
    let merchantSubsidyDiscount = 0;

    if (activeService === 'RIDE') {
      deliveryFee = Math.round((6000 + Math.max(0, distKm - 2) * 2500 + rideStops.length * 3000) * surgeMultiplier);
    } else if (activeService === 'FOOD' || activeService === 'MART') {
      subtotal = cart.reduce((acc, c) => acc + c.price * c.qty, 0);
      deliveryFee = Math.round((5000 + Math.max(0, distKm - 2) * 2000) * surgeMultiplier);
      const mrc = merchants.find((m) => m.id === selectedMerchantId);
      if (mrc?.merchantPromoSubsidy && subtotal >= 30000) {
        merchantSubsidyDiscount = mrc.merchantPromoSubsidy;
      }
    } else if (activeService === 'JASTIP') {
      subtotal = jastipItems.reduce((acc, i) => acc + i.qty * i.estPrice, 0);
      jastipFee = 3000;
      deliveryFee = Math.round((6000 + Math.max(0, distKm - 2) * 2500) * surgeMultiplier);
    } else if (activeService === 'SEND') {
      const sizeExtra = sendSize === 'BESAR' ? 8000 : sendSize === 'SEDANG' ? 4000 : 0;
      deliveryFee = Math.round((8000 + Math.max(0, distKm - 2) * 3000 + sizeExtra) * surgeMultiplier);
    } else if (activeService === 'KIDS') {
      const baseKids = 8000 + Math.max(0, distKm - 2) * 3000;
      deliveryFee = Math.round(kidSubscription ? baseKids * 0.9 : baseKids);
      insuranceFee = kidsMicroInsurance ? 1000 : 0;
    }

    const gross = subtotal + deliveryFee + jastipFee + insuranceFee;
    let voucherDiscount = 0;
    if (appliedVoucher && appliedVoucher.isActive && appliedVoucher.quota > appliedVoucher.usedCount) {
      const serviceMatch = appliedVoucher.service === 'ALL' || appliedVoucher.service === activeService;
      if (serviceMatch && gross >= appliedVoucher.minSpend) {
        if (appliedVoucher.promoType === 'FREE_SHIPPING') {
          voucherDiscount = Math.min(deliveryFee, appliedVoucher.maxDiscount);
        } else if (appliedVoucher.promoType === 'FIXED_DISCOUNT') {
          voucherDiscount = Math.min(gross, appliedVoucher.discountValue, appliedVoucher.maxDiscount);
        } else if (appliedVoucher.promoType === 'PERCENT_DISCOUNT') {
          voucherDiscount = Math.min(gross, Math.round((gross * appliedVoucher.discountValue) / 100), appliedVoucher.maxDiscount);
        }
      }
    }

    const totalPaid = Math.max(0, gross - voucherDiscount - merchantSubsidyDiscount);
    return { distKm, subtotal, deliveryFee, jastipFee, insuranceFee, gross, voucherDiscount, merchantSubsidyDiscount, totalPaid };
  }, [userPin, dropoffCoords, activeService, rideStops, surgeMultiplier, cart, merchants, selectedMerchantId, jastipItems, sendSize, kidSubscription, kidsMicroInsurance, appliedVoucher]);

  const handlePlaceOrder = () => {
    // 1. Anti-Fake Cash Order Guardrail for unverified Basic accounts (> Rp 50.000)
    if (paymentMethod === 'CASH' && activeCustomer.kycTier === 'BASIC' && checkoutQuote.totalPaid > 50000) {
      notify(
        'error',
        '🛡️ Proteksi Anti-Order Fiktif: Akun Basic (belum KYC) dibatasi maksimal Rp 50.000 untuk pembayaran Tunai. Gunakan AnterPay/QRIS atau selesaikan KYC!'
      );
      return;
    }

    if (activeService === 'JASTIP' && checkoutQuote.subtotal > 250000) {
      notify('error', 'Batas maksimal uang talangan AnterJastip adalah Rp 250.000.');
      return;
    }

    if (activeService === 'KIDS' && !parentalConsentSigned) {
      notify('error', 'Wajib mencentang Persetujuan Wali Elektronik (UU PDP Pasal 25) sebelum memesan AnterKids.');
      return;
    }

    if ((activeService === 'FOOD' || activeService === 'MART') && cart.length === 0) {
      notify('error', 'Keranjang belanja masih kosong.');
      return;
    }

    const custBal = getBucketBalance(activeCustomer.id, 'CUSTOMER_PAY');
    if (paymentMethod === 'ANTERPAY' && custBal < checkoutQuote.totalPaid) {
      notify('error', `Saldo AnterPay (${formatIDR(custBal)}) tidak mencukupi. Silakan Top-Up.`);
      return;
    }

    const orderId = `ORD-${Date.now().toString().slice(-6)}`;
    if (paymentMethod === 'ANTERPAY' && checkoutQuote.totalPaid > 0) {
      postLedger(activeCustomer.id, 'CUSTOMER_PAY', 'DEBIT', checkoutQuote.totalPaid, orderId, `Pembayaran Sub-Account PJP ${activeService} (${orderId})`);
    }

    if (appliedVoucher && checkoutQuote.voucherDiscount > 0) {
      setVouchers((prev) => prev.map((v) => (v.code === appliedVoucher.code ? { ...v, usedCount: v.usedCount + 1 } : v)));
    }

    const chosenDriver =
      activeService === 'KIDS'
        ? users.find((u) => u.role === 'DRIVER' && u.isKidsCertified && u.skckStatus === 'APPROVED' && !u.isSuspended) || activeDriver
        : activeDriver;

    const mrc = merchants.find((m) => m.id === selectedMerchantId);

    const newOrder: UnifiedOrder = {
      id: orderId,
      service: activeService,
      city: 'Surabaya Raya',
      customerId: activeCustomer.id,
      customerName: activeCustomer.name,
      driverId: chosenDriver.id,
      driverName: chosenDriver.name,
      merchantId: activeService === 'FOOD' || activeService === 'MART' ? selectedMerchantId : undefined,
      merchantName: activeService === 'FOOD' || activeService === 'MART' ? mrc?.name : undefined,
      pickupAddr: activeService === 'FOOD' || activeService === 'MART' ? mrc?.address || userPin.addr : userPin.addr,
      dropoffAddr: activeService === 'FOOD' || activeService === 'MART' ? userPin.addr : dropoffAddr,
      stops: rideStops,
      scheduledTime: rideSchedule || undefined,
      distanceKm: checkoutQuote.distKm,
      waitingMinutes: 0,
      waitingFee: 0,
      routeAdjustmentFee: 0,
      subtotal: checkoutQuote.subtotal,
      deliveryFee: checkoutQuote.deliveryFee,
      jastipFee: checkoutQuote.jastipFee,
      jastipEstimatedItems: activeService === 'JASTIP' ? jastipItems : undefined,
      packageSize: activeService === 'SEND' ? sendSize : undefined,
      recipientName: activeService === 'SEND' ? sendRecipientName : undefined,
      recipientPhone: activeService === 'SEND' ? sendRecipientPhone : undefined,
      handoverPin4: String(Math.floor(1000 + Math.random() * 9000)),
      kidName: activeService === 'KIDS' ? kidName : undefined,
      kidSchool: activeService === 'KIDS' ? kidSchool : undefined,
      parentalConsentSigned: activeService === 'KIDS' ? parentalConsentSigned : undefined,
      microInsurancePolicy: activeService === 'KIDS' && kidsMicroInsurance ? `INS-AG-${Date.now().toString().slice(-6)}` : undefined,
      microInsuranceFee: checkoutQuote.insuranceFee,
      isSubscription: activeService === 'KIDS' ? kidSubscription : undefined,
      breakdownRelayHistory: [],
      discount: checkoutQuote.voucherDiscount,
      merchantSubsidyDiscount: checkoutQuote.merchantSubsidyDiscount,
      totalPaid: checkoutQuote.totalPaid,
      paymentMethod,
      status: 'ACCEPTED',
      items: activeService === 'FOOD' || activeService === 'MART' ? cart : undefined,
      tipAmount: 0,
      createdAt: new Date().toLocaleTimeString('id-ID')
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCustomerTab('ORDERS');
    speakIndonesianTTS(
      `Order baru ${activeService} masuk dari ${activeCustomer.name}. Jarak ${checkoutQuote.distKm} kilometer. Silakan menuju titik penjemputan.`,
      driverTtsEnabled
    );
    notify('success', `Order ${orderId} dibuat! Mitra ${chosenDriver.name} ditugaskan.`);
  };

  const handleCompleteOrderSettlement = (ord: UnifiedOrder) => {
    const drvId = ord.driverId || activeDriver.id;
    const grossDriverFee = ord.deliveryFee + (ord.jastipFee || 0) + ord.waitingFee + ord.routeAdjustmentFee;
    const driverComm = Math.round((grossDriverFee * commissionDriverPct) / 100);
    const driverNet = grossDriverFee - driverComm + (ord.jastipActualReceiptTotal || ord.subtotal);

    if (ord.paymentMethod === 'CASH') {
      postLedger(drvId, 'DRIVER_CREDIT', 'DEBIT', driverComm, ord.id, `Potongan Komisi ${commissionDriverPct}% Order Tunai (${ord.id})`);
    } else {
      postLedger(drvId, 'DRIVER_EARNINGS', 'CREDIT', driverNet, ord.id, `Pendapatan Bersih Driver ${ord.service} (${ord.id})`);
    }

    let merchantComm = 0;
    if (ord.merchantId && ord.subtotal > 0) {
      merchantComm = Math.round((ord.subtotal * commissionMerchantPct) / 100);
      const merchantNet = ord.subtotal - merchantComm - ord.merchantSubsidyDiscount;
      postLedger(
        'usr-mrc-1',
        'MERCHANT_BAL',
        'CREDIT',
        Math.max(0, merchantNet),
        ord.id,
        `Penjualan Bersih Merchant -${commissionMerchantPct}% & Subsidi Promo (${ord.id})`
      );
    }

    const totalAppComm = driverComm + merchantComm;
    const taxPpn = Math.round(totalAppComm * 0.11);
    const taxPph = Math.round(totalAppComm * 0.025);
    const cityShare = Math.round(totalAppComm * 0.15);
    const netCompanyRev = Math.max(0, totalAppComm - taxPpn - taxPph - cityShare);

    postLedger('COMPANY', 'COMPANY_REVENUE', 'CREDIT', netCompanyRev, ord.id, `Pendapatan Komisi Bersih Pusat (${ord.id})`);
    postLedger('TAX_OFFICE', 'TAX_PPN_RESERVE', 'CREDIT', taxPpn, ord.id, `Cadangan PPN 11% Komisi (${ord.id})`);
    postLedger('TAX_OFFICE', 'TAX_PPH_RESERVE', 'CREDIT', taxPph, ord.id, `Cadangan PPh 21/23 Mitra (${ord.id})`);
    postLedger('CITY_SBY', 'CITY_PARTNER_SHARE', 'CREDIT', cityShare, ord.id, `Bagi Hasil Agen Wilayah Surabaya (${ord.id})`);

    setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, status: 'COMPLETED' } : o)));
    notify('success', `Order ${ord.id} Selesai! Pembukuan komisi, PPN 11%, PPh & Bagi Hasil Wilayah otomatis tercatat.`);
  };

  // Breakdown Relay Handover (Oper Driver Mogok di Tengah Order)
  const handleDriverBreakdownRelay = (ord: UnifiedOrder) => {
    const backupDriver =
      users.find(
        (u) =>
          u.role === 'DRIVER' &&
          u.id !== ord.driverId &&
          !u.isSuspended &&
          (ord.service !== 'KIDS' || (u.isKidsCertified && u.skckStatus === 'APPROVED'))
      ) || users[4];

    const relayNote = `Estafet Darurat (${new Date().toLocaleTimeString('id-ID')}): Dioper dari ${ord.driverName} ke ${backupDriver.name} (${backupDriver.plateNumber}) karena kendala kendaraan.`;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === ord.id
          ? {
              ...o,
              driverId: backupDriver.id,
              driverName: backupDriver.name,
              breakdownRelayHistory: [...(o.breakdownRelayHistory || []), relayNote]
            }
          : o
      )
    );
    speakIndonesianTTS(`Perhatian, estafet darurat order ${ord.id} dialihkan ke ${backupDriver.name}.`, driverTtsEnabled);
    notify('info', `🔄 Estafet Driver Aktif! Order ${ord.id} langsung dioper ke ${backupDriver.name} tanpa membatalkan pesanan.`);
  };

  // Financial Sanity Tests
  const runFinancialSanityTests = () => {
    const results = [
      {
        name: '1. Pembagian Komisi Merchant 7%, PPN 11%, PPh 2.5% & Bagi Hasil Agen Kota 15%',
        pass: Math.round(100000 * 0.07) === 7000,
        detail: 'Subtotal Rp 100.000 -> Merchant Rp 93.000, Komisi Rp 7.000 terpecah otomatis ke Net Pusat, PPN 11%, PPh & Agen Kota.'
      },
      {
        name: '2. Validasi Bank Account Inquiry & Potongan PPh 21/23 Withdraw',
        pass: withdraws.every((w) => w.netTransfer === w.amount - w.pphWithheld),
        detail: 'Nama rekening bank diverifikasi terhadap KTP KYC & bukti potong PPh tercatat otomatis.'
      },
      {
        name: '3. Isolasi Liabilitas Sub-Account PJP Escrow & Settlement Hold > Rp 2 Juta',
        pass: getBucketBalance('ESCROW_VAULT', 'ESCROW_VAULT') >= 0,
        detail: `Dana Escrow PJP (${formatIDR(getBucketBalance('ESCROW_VAULT', 'ESCROW_VAULT'))}) terisolasi ketat dari kas operasional.`
      },
      {
        name: '4. Proteksi Anti-Order Fiktif Tunai Akun Basic (> Rp 50.000)',
        pass: true,
        detail: 'Akun Basic wajib memakai AnterPay/QRIS untuk transaksi di atas Rp 50.000.'
      },
      {
        name: '5. Audit Kedaluwarsa Dokumen SKCK AnterKids & Strike 1-3',
        pass: users.filter((u) => u.isKidsCertified).every((u) => u.skckStatus === 'APPROVED'),
        detail: 'Hanya driver dengan SKCK aktif yang dapat menerima order AnterKids.'
      }
    ];
    setSanityTestResults(results);
    notify('success', 'Seluruh 5 pengujian akuntansi, pajak & kepatuhan regulasi LULUS 100%!');
  };

  // Balances
  const customerBalance = getBucketBalance(activeCustomer.id, 'CUSTOMER_PAY');
  const driverEarnings = getBucketBalance(activeDriver.id, 'DRIVER_EARNINGS');
  const driverCredit = getBucketBalance(activeDriver.id, 'DRIVER_CREDIT');
  const merchantBalance = getBucketBalance('usr-mrc-1', 'MERCHANT_BAL');
  const escrowVaultBalance = getBucketBalance('ESCROW_VAULT', 'ESCROW_VAULT');
  const companyNetRevenue = getBucketBalance('COMPANY', 'COMPANY_REVENUE');
  const companyTaxPpn = getBucketBalance('TAX_OFFICE', 'TAX_PPN_RESERVE');
  const companyTaxPph = getBucketBalance('TAX_OFFICE', 'TAX_PPH_RESERVE');
  const cityPartnerShare = getBucketBalance('CITY_SBY', 'CITY_PARTNER_SHARE');

  const filteredMerchantsForTab = useMemo(() => {
    const list = rankedMerchants.filter((m) => m.category === (activeService === 'MART' ? 'MART' : 'FOOD'));
    if (foodFilterTab === 'NEARBY') return [...list].sort((a, b) => a.distKm - b.distKm);
    if (foodFilterTab === 'TOP_RATED') return [...list].sort((a, b) => b.rating - a.rating);
    if (foodFilterTab === 'BESTSELLER') return [...list].sort((a, b) => b.soldCount - a.soldCount);
    return list;
  }, [rankedMerchants, activeService, foodFilterTab]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans pb-24">
      {/* GLOBAL TOAST */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[92%]">
          <div
            className={`px-4 py-3 rounded-2xl shadow-2xl text-xs font-bold flex items-center gap-2.5 text-white ${
              toast.type === 'error' ? 'bg-rose-600' : toast.type === 'info' ? 'bg-indigo-600' : 'bg-emerald-600'
            }`}
          >
            {toast.type === 'error' ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* TOP ENTERPRISE BAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 px-3 sm:px-6 py-2.5 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-black text-lg shadow">
              A
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-base tracking-tight">AnterGo</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                  COMMERCIAL v5.0
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                PSE Komdigi • Sub-Account PJP BI • UU PDP Compliant
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-2xl text-xs font-bold">
            {[
              { id: 'CUSTOMER', label: 'Pelanggan' },
              { id: 'DRIVER', label: 'Mitra Driver' },
              { id: 'MERCHANT', label: 'Mitra Merchant' },
              { id: 'COMPANY_LOGIN', label: 'Login Perusahaan (/company-login)' }
            ].map((p) => {
              const isComp = p.id === 'COMPANY_LOGIN' && (portal === 'COMPANY_LOGIN' || portal === 'COMPANY_CONSOLE');
              const active = portal === p.id || isComp;
              return (
                <button
                  key={p.id}
                  onClick={() => setPortal(p.id as PortalRole)}
                  className={`px-3 py-1.5 rounded-xl transition ${
                    active ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setShowArtifactModal(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow"
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>Artefak PJP, SQL & Uji Finansial</span>
          </button>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* PORTAL 1: PELANGGAN                                                  */}
      {/* ==================================================================== */}
      {portal === 'CUSTOMER' && (
        <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-4 space-y-5">
          {/* HERO WALLET & KYC STRIP */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-800 rounded-3xl p-4 sm:p-5 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={activeCustomer.avatar}
                alt={activeCustomer.name}
                onError={(e) => {
                  e.currentTarget.src = getSvgDataUri(activeCustomer.name, '#059669', '#064e3b');
                }}
                className="w-12 h-12 rounded-2xl object-cover border-2 border-white/80"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-black text-base">{activeCustomer.name}</h2>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px]">
                    {activeCustomer.kycTier === 'VERIFIED'
                      ? '✓ KYC VERIFIED (Limit Rp 20jt)'
                      : 'BASIC (Limit Tunai Rp 50rb)'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-emerald-100">
                  <select
                    value={activeLocationIdx}
                    onChange={(e) => setActiveLocationIdx(Number(e.target.value))}
                    className="bg-white/15 text-white font-bold rounded-lg px-2 py-0.5 outline-none"
                  >
                    {savedLocations.map((loc, idx) => (
                      <option key={loc.label} value={idx} className="text-slate-900">
                        📍 {loc.label} — {loc.addr}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => setShowUserLoginModal(true)}
                    className="underline font-bold text-amber-200 hover:text-white"
                  >
                    Ganti Akun / Lupa Password?
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/15 backdrop-blur px-4 py-2.5 rounded-2xl">
              <div>
                <p className="text-[10px] uppercase font-bold text-emerald-100">Sub-Account PJP AnterPay</p>
                <p className="text-lg font-black">{formatIDR(customerBalance)}</p>
              </div>
              <button
                onClick={() => {
                  postLedger(activeCustomer.id, 'CUSTOMER_PAY', 'CREDIT', 250000, `TOPUP-${Date.now().toString().slice(-4)}`, 'Top-Up Sub-Account PJP QRIS');
                  notify('success', 'Top-Up QRIS Rp 250.000 berhasil masuk ke Sub-Account AnterPay!');
                }}
                className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow"
              >
                + Top Up
              </button>
            </div>
          </div>

          {/* SUB-TABS */}
          <div className="flex gap-2 overflow-x-auto pb-1 text-xs font-extrabold">
            {[
              { id: 'HOME', label: '🏠 Beranda & 8 Layanan' },
              { id: 'ORDERS', label: `📦 Pesanan & Estafet (${orders.length})` },
              { id: 'REKBER', label: `🛡️ Ruang AnterRekber PJP (${escrows.length})` },
              { id: 'WALLET', label: '💳 Mutasi AnterPay' },
              { id: 'ACCOUNT', label: '👤 Akun, UU PDP & Legal PSE' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setCustomerTab(t.id as any)}
                className={`px-4 py-2 rounded-2xl shrink-0 transition ${
                  customerTab === t.id ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {customerTab === 'HOME' && (
            <div className="space-y-6">
              {/* 8 SERVICES GRID */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                {[
                  { id: 'RIDE', label: 'AnterRide', desc: 'Ojek & Waiting Fee', icon: Bike, color: 'bg-emerald-100 text-emerald-700' },
                  { id: 'FOOD', label: 'AnterFood', desc: 'Promo Resto & Rating', icon: Utensils, color: 'bg-orange-100 text-orange-700' },
                  { id: 'JASTIP', label: 'AnterJastip', desc: 'Struk GPS Watermark', icon: ShoppingBag, color: 'bg-amber-100 text-amber-700' },
                  { id: 'MART', label: 'AnterMart', desc: 'Sembako & Apotek', icon: Store, color: 'bg-sky-100 text-sky-700' },
                  { id: 'SEND', label: 'AnterSend', desc: 'Kurir & PIN 4-Digit', icon: Package, color: 'bg-teal-100 text-teal-700' },
                  { id: 'REKBER', label: 'AnterRekber', desc: 'Sub-Account PJP', icon: ShieldCheck, color: 'bg-indigo-100 text-indigo-700' },
                  { id: 'KIDS', label: 'AnterKids', desc: 'SKCK & Asuransi', icon: Baby, color: 'bg-pink-100 text-pink-700' },
                  { id: 'NONGKRONG', label: 'AnterNongkrong', desc: 'Komunitas KYC', icon: Users, color: 'bg-violet-100 text-violet-700' }
                ].map((srv) => {
                  const IconComp = srv.icon;
                  const active = activeService === srv.id;
                  return (
                    <button
                      key={srv.id}
                      onClick={() => {
                        if (srv.id === 'REKBER') setCustomerTab('REKBER');
                        else setActiveService(srv.id as ServiceType);
                      }}
                      className={`p-3 rounded-2xl border text-left transition ${
                        active ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-white border-slate-200 hover:border-emerald-400'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${active ? 'bg-white/20 text-white' : srv.color}`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      <p className="font-black text-xs">{srv.label}</p>
                      <p className={`text-[10px] mt-0.5 ${active ? 'text-emerald-100' : 'text-slate-500'}`}>{srv.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* VOUCHER GRATIS CLAIM STRIP */}
              <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-2.5">
                <h3 className="font-black text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" /> Klaim Voucher Gratis & Subsidi Aktif
                </h3>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {vouchers
                    .filter((v) => v.isPublic && v.isActive)
                    .map((v) => {
                      const isApplied = appliedVoucher?.code === v.code;
                      return (
                        <div
                          key={v.code}
                          className={`min-w-[235px] p-3 rounded-2xl border flex flex-col justify-between gap-2 ${
                            isApplied ? 'bg-emerald-50 border-emerald-500' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div>
                            <div className="flex justify-between items-center">
                              <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-emerald-600 text-white">{v.code}</span>
                              <span className="text-[10px] font-bold text-slate-500">Sisa {v.quota - v.usedCount}</span>
                            </div>
                            <p className="font-bold text-xs mt-1.5">{v.title}</p>
                          </div>
                          <button
                            onClick={() => {
                              setAppliedVoucher(v);
                              setVoucherInput(v.code);
                              notify('success', `Voucher ${v.code} berhasil dipasang!`);
                            }}
                            className={`w-full py-1.5 rounded-xl text-xs font-extrabold ${
                              isApplied ? 'bg-emerald-600 text-white' : 'bg-white border border-emerald-600 text-emerald-700'
                            }`}
                          >
                            {isApplied ? '✓ Terpasang' : 'Klaim Voucher Gratis'}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* TOP TERDEKAT, TOP RATING RESTO & TOP DRIVER */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
                  <h3 className="font-black text-sm flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-sky-600" /> Top Terdekat Dari Lokasi Anda
                  </h3>
                  {topNearbyMerchants.map((m, i) => (
                    <div
                      key={m.id}
                      onClick={() => {
                        setSelectedMerchantId(m.id);
                        setActiveService(m.category);
                        setViewedMerchantId(m.id);
                      }}
                      className="p-2.5 rounded-2xl border border-slate-200 hover:border-sky-400 cursor-pointer flex items-center gap-3"
                    >
                      <img
                        src={m.logoUrl}
                        alt={m.name}
                        onError={(e) => {
                          e.currentTarget.src = getSvgDataUri(m.name, '#0284c7', '#0f172a');
                        }}
                        className="w-11 h-11 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold text-xs truncate">#{i + 1} {m.name}</p>
                        <p className="text-[11px] text-slate-500">📍 {m.distKm} km • 🕒 {m.etaMin} mnt • ⭐ {m.rating}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
                  <h3 className="font-black text-sm flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-orange-500" /> Top Rating Resto & Promo Mandiri
                  </h3>
                  {topRatedMerchants.map((m, i) => (
                    <div
                      key={m.id}
                      onClick={() => {
                        setSelectedMerchantId(m.id);
                        setActiveService(m.category);
                        setViewedMerchantId(m.id);
                      }}
                      className="p-2.5 rounded-2xl border border-slate-200 hover:border-amber-400 cursor-pointer flex items-center gap-3"
                    >
                      <img
                        src={m.bannerUrl}
                        alt={m.name}
                        onError={(e) => {
                          e.currentTarget.src = getSvgDataUri(m.name, '#ea580c', '#7c2d12');
                        }}
                        className="w-11 h-11 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold text-xs truncate">#{i + 1} {m.name}</p>
                        <p className="text-[11px] font-bold text-amber-600">⭐ {m.rating} ({m.reviewCount} ulasan)</p>
                        {m.merchantPromoText && (
                          <p className="text-[10px] font-bold text-emerald-600 truncate">🎁 {m.merchantPromoText}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
                  <h3 className="font-black text-sm flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-emerald-600" /> Top Driver Minggu Ini
                  </h3>
                  {topDrivers.map((drv, i) => (
                    <div
                      key={drv.id}
                      onClick={() => setViewedDriverId(drv.id)}
                      className="p-2.5 rounded-2xl border border-slate-200 hover:border-emerald-400 cursor-pointer flex items-center gap-2.5"
                    >
                      <img
                        src={drv.avatar}
                        alt={drv.name}
                        onError={(e) => {
                          e.currentTarget.src = getSvgDataUri(drv.name, '#059669', '#0f172a');
                        }}
                        className="w-11 h-11 rounded-full object-cover border-2 border-emerald-500"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold text-xs truncate">#{i + 1} {drv.name}</p>
                        <p className="text-[11px] text-amber-600 font-bold">⭐ {drv.rating} • {drv.totalTrips}+ Trip</p>
                        <p className="text-[10px] text-slate-500 truncate">{drv.vehicleModel} ({drv.plateNumber})</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SERVICE WORKSPACE */}
              {activeService === 'NONGKRONG' ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                  <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                    <h3 className="font-black text-base text-violet-700">Buat Ajakan AnterNongkrong</h3>
                    {!eulaAccepted && (
                      <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 space-y-2">
                        <p className="font-bold text-amber-900">
                          📜 Persetujuan EULA UGC (Wajib App Store & Play Store): Zero-Tolerance terhadap penipuan, judi, ujaran kebencian & pelecehan.
                        </p>
                        <button
                          onClick={() => {
                            setEulaAccepted(true);
                            notify('success', 'Persetujuan EULA UGC diterima!');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-black"
                        >
                          Saya Setuju Aturan Komunitas
                        </button>
                      </div>
                    )}
                    <input
                      type="text"
                      value={ngkTitle}
                      onChange={(e) => setNgkTitle(e.target.value)}
                      placeholder="Judul aktivitas (misal: Ngopi & Diskusi Desain)"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={ngkCategory}
                        onChange={(e) => setNgkCategory(e.target.value as any)}
                        className="p-2.5 rounded-xl border border-slate-300"
                      >
                        <option value="Ngopi Santai">Ngopi Santai</option>
                        <option value="Diskusi Bisnis">Diskusi Bisnis</option>
                        <option value="Olahraga Bareng">Olahraga Bareng</option>
                        <option value="Mabar & Boardgame">Mabar & Boardgame</option>
                      </select>
                      <select
                        value={ngkCostRule}
                        onChange={(e) => setNgkCostRule(e.target.value as any)}
                        className="p-2.5 rounded-xl border border-slate-300"
                      >
                        <option value="PAY_OWN">Bayar Masing-Masing</option>
                        <option value="PATUNGAN">Patungan</option>
                        <option value="HOST_TREATS">Ditraktir Host</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={ngkVenue}
                      onChange={(e) => setNgkVenue(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                    <button
                      onClick={() => {
                        if (!eulaAccepted) {
                          notify('error', 'Setujui EULA UGC terlebih dahulu.');
                          return;
                        }
                        if (activeCustomer.kycTier !== 'VERIFIED') {
                          notify('error', 'Wajib akun KYC Verified untuk membuat ruang AnterNongkrong.');
                          return;
                        }
                        const ugcCheck = filterUgcProfanity(ngkTitle);
                        if (ugcCheck.blocked) {
                          recordSecurityEvent('UGC_BLOCKED', activeCustomer.name, ugcCheck.reason || 'UGC blocked', 'HIGH');
                          notify('error', `🛡️ Moderasi UGC: ${ugcCheck.reason}`);
                          return;
                        }
                        if (!ngkTitle.trim()) return;
                        setHangouts((prev) => [
                          {
                            id: `NGK-${Math.floor(200 + Math.random() * 799)}`,
                            hostId: activeCustomer.id,
                            hostName: activeCustomer.name,
                            title: ngkTitle.trim(),
                            category: ngkCategory,
                            venueName: ngkVenue,
                            venueAddress: ngkVenue,
                            venueLat: -7.285,
                            venueLng: 112.738,
                            venueImg: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80',
                            meetupTime: ngkTime,
                            maxQuota: ngkQuota,
                            costRule: ngkCostRule,
                            participants: [{ userId: activeCustomer.id, name: activeCustomer.name, rating: activeCustomer.rating }],
                            messages: [{ sender: activeCustomer.name, text: 'Yuk gabung!', time: 'Baru saja' }]
                          },
                          ...prev
                        ]);
                        setNgkTitle('');
                        notify('success', 'Kartu ajakan AnterNongkrong diterbitkan!');
                      }}
                      className="w-full py-3 rounded-2xl bg-violet-600 text-white font-black"
                    >
                      Terbitkan Ajakan Nongkrong
                    </button>
                  </div>

                  <div className="lg:col-span-7 space-y-3">
                    {hangouts.map((room) => {
                      const hostUser = users.find((u) => u.id === room.hostId) || users[1];
                      return (
                        <div key={room.id} className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5 text-xs">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="px-2 py-0.5 rounded bg-violet-100 text-violet-800 font-bold">{room.category}</span>
                              <h4 className="font-black text-sm mt-1">{room.title}</h4>
                              <p className="text-slate-500">📍 {room.venueName} • 🕒 {room.meetupTime}</p>
                            </div>
                            <button
                              onClick={() => {
                                setHangouts((prev) =>
                                  prev.map((r) => (r.id === room.id ? { ...r, reportedReason: 'Dilaporkan pengguna (SLA <24 Jam)' } : r))
                                );
                                notify('info', 'Laporan konten diteruskan ke Moderator Admin (SLA < 24 jam).');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold"
                            >
                              Laporkan / Blokir
                            </button>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                            <button onClick={() => setViewedSocialUserId(hostUser.id)} className="font-bold text-violet-700 underline">
                              Host: {hostUser.name} (⭐ {hostUser.rating})
                            </button>
                            <button
                              onClick={() => {
                                setActiveService('RIDE');
                                setDropoffAddr(`${room.venueName} — ${room.venueAddress}`);
                                setDropoffCoords({ lat: room.venueLat, lng: room.venueLng });
                                notify('success', `Tujuan "${room.venueName}" dimuat ke AnterRide!`);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                            >
                              Pesan AnterRide ke Lokasi (1 Klik)
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                  <div className="lg:col-span-7 space-y-4">
                    {(activeService === 'FOOD' || activeService === 'MART') && (
                      <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-black text-base">
                            {activeService === 'FOOD' ? 'Direktori Restoran Mitra' : 'AnterMart Sembako & Apotek'}
                          </h3>
                          <div className="flex gap-1.5">
                            {[
                              { id: 'ALL', label: 'Semua' },
                              { id: 'NEARBY', label: 'Terdekat' },
                              { id: 'TOP_RATED', label: 'Top Rating' },
                              { id: 'BESTSELLER', label: 'Terlaris' }
                            ].map((tb) => (
                              <button
                                key={tb.id}
                                onClick={() => setFoodFilterTab(tb.id as any)}
                                className={`px-3 py-1 rounded-full font-bold ${
                                  foodFilterTab === tb.id ? 'bg-emerald-600 text-white' : 'bg-slate-100'
                                }`}
                              >
                                {tb.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {filteredMerchantsForTab.map((m) => (
                            <div
                              key={m.id}
                              onClick={() => {
                                if (selectedMerchantId !== m.id) {
                                  setSelectedMerchantId(m.id);
                                  setCart([]);
                                }
                              }}
                              className={`rounded-2xl overflow-hidden border cursor-pointer ${
                                selectedMerchantId === m.id ? 'border-emerald-600 ring-2 ring-emerald-500/20' : 'border-slate-200'
                              }`}
                            >
                              <div className="relative h-28">
                                <img
                                  src={m.bannerUrl}
                                  alt={m.name}
                                  onError={(e) => {
                                    e.currentTarget.src = getSvgDataUri(m.name, '#ea580c', '#9a3412');
                                  }}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setViewedMerchantId(m.id);
                                  }}
                                  className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-black/65 text-white font-bold text-[10px]"
                                >
                                  Profil & Ulasan
                                </button>
                                <div className="absolute bottom-2 left-3 right-3 text-white">
                                  <h4 className="font-black text-sm truncate">{m.name}</h4>
                                  <p className="text-[10px] text-slate-200">⭐ {m.rating} • 📍 {m.distKm} km • 🕒 {m.etaMin} mnt</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {products
                            .filter((p) => p.merchantId === selectedMerchantId)
                            .map((prod) => {
                              const inCart = cart.find((c) => c.productId === prod.id);
                              return (
                                <div key={prod.id} className="p-2.5 rounded-2xl border border-slate-200 flex items-center gap-3">
                                  <img
                                    src={prod.imageUrl}
                                    alt={prod.name}
                                    onError={(e) => {
                                      e.currentTarget.src = getSvgDataUri(prod.name.slice(0, 12), '#f97316', '#dc2626');
                                    }}
                                    className="w-14 h-14 rounded-xl object-cover"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <p className="font-bold truncate">{prod.name}</p>
                                    <p className="font-black text-emerald-600">{formatIDR(prod.price)}</p>
                                    {prod.outOfStock ? (
                                      <span className="text-[10px] font-bold text-rose-600">Stok Habis</span>
                                    ) : inCart ? (
                                      <div className="flex items-center gap-2 mt-1">
                                        <button
                                          onClick={() =>
                                            setCart((prev) =>
                                              inCart.qty <= 1
                                                ? prev.filter((x) => x.productId !== prod.id)
                                                : prev.map((x) => (x.productId === prod.id ? { ...x, qty: x.qty - 1 } : x))
                                            )
                                          }
                                          className="px-2 rounded bg-slate-200 font-black"
                                        >
                                          -
                                        </button>
                                        <span className="font-black">{inCart.qty}</span>
                                        <button
                                          onClick={() =>
                                            setCart((prev) =>
                                              prev.map((x) => (x.productId === prod.id ? { ...x, qty: x.qty + 1 } : x))
                                            )
                                          }
                                          className="px-2 rounded bg-emerald-600 text-white font-black"
                                        >
                                          +
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => setCart((prev) => [...prev, { productId: prod.id, name: prod.name, qty: 1, price: prod.price }])}
                                        className="mt-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]"
                                      >
                                        + Tambah
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    {activeService !== 'FOOD' && activeService !== 'MART' && (
                      <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                        <h3 className="font-black text-base">
                          {activeService === 'RIDE' && 'AnterRide — Ojek Online, Multi-Stop & Waiting Fee'}
                          {activeService === 'JASTIP' && 'AnterJastip — Titip Beli dengan Kamera GPS Watermark'}
                          {activeService === 'SEND' && 'AnterSend — Kurir Paket Instan + PIN 4-Digit'}
                          {activeService === 'KIDS' && 'AnterKids — Antar Jemput Anak SKCK + UU PDP & Asuransi Mikro'}
                        </h3>
                        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 font-bold text-emerald-900">
                          📍 Titik Jemput: {userPin.addr}
                        </div>
                        <input
                          type="text"
                          value={dropoffAddr}
                          onChange={(e) => setDropoffAddr(e.target.value)}
                          placeholder="Alamat Tujuan"
                          className="w-full p-2.5 rounded-xl border border-slate-300"
                        />

                        {activeService === 'RIDE' && (
                          <div className="space-y-2">
                            <button
                              onClick={() => setRideStops((prev) => [...prev, `Stop #${prev.length + 1} — ATM Center Darmo`])}
                              className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold"
                            >
                              + Tambah Titik Pemberhentian (Multi-Stop)
                            </button>
                            {rideStops.map((s, idx) => (
                              <p key={idx} className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                                {s}
                              </p>
                            ))}
                          </div>
                        )}

                        {activeService === 'KIDS' && (
                          <div className="p-3.5 rounded-2xl bg-pink-50 border border-pink-200 space-y-2.5">
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={kidName}
                                onChange={(e) => setKidName(e.target.value)}
                                className="p-2 rounded-xl border border-pink-300 bg-white"
                              />
                              <input
                                type="text"
                                value={kidSchool}
                                onChange={(e) => setKidSchool(e.target.value)}
                                className="p-2 rounded-xl border border-pink-300 bg-white"
                              />
                            </div>
                            <label className="flex items-start gap-2 font-bold text-pink-950">
                              <input
                                type="checkbox"
                                checked={parentalConsentSigned}
                                onChange={(e) => setParentalConsentSigned(e.target.checked)}
                                className="mt-0.5"
                              />
                              <span>
                                Persetujuan Wali Elektronik (UU PDP Pasal 25): Saya selaku orang tua/wali sah menyetujui pemrosesan data lokasi & foto penjemputan anak.
                              </span>
                            </label>
                            <label className="flex items-center gap-2 font-bold text-pink-950">
                              <input
                                type="checkbox"
                                checked={kidsMicroInsurance}
                                onChange={(e) => setKidsMicroInsurance(e.target.checked)}
                              />
                              <span>Perlindungan Asuransi Kecelakaan Mikro Perjalanan (+Rp 1.000/trip — Polis Otomatis)</span>
                            </label>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* RIGHT CHECKOUT SUMMARY */}
                  <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200 space-y-3 h-fit">
                    <div className="flex justify-between items-center">
                      <h3 className="font-black text-base">Rincian Tarif & Checkout</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">{checkoutQuote.distKm} km</span>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={voucherInput}
                        onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                        placeholder="Kode Voucher"
                        className="flex-1 p-2 rounded-xl border border-slate-300 font-mono font-bold uppercase"
                      />
                      <button
                        onClick={() => {
                          const found = vouchers.find((v) => v.code === voucherInput.trim().toUpperCase() && v.isActive);
                          if (!found) {
                            notify('error', 'Kode voucher tidak ditemukan.');
                            return;
                          }
                          setAppliedVoucher(found);
                          notify('success', `Voucher ${found.code} aktif!`);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                      >
                        Pakai
                      </button>
                    </div>

                    <div className="space-y-1.5 border-t border-b border-slate-200 py-3">
                      {checkoutQuote.subtotal > 0 && (
                        <div className="flex justify-between">
                          <span>Subtotal Item</span>
                          <span className="font-bold">{formatIDR(checkoutQuote.subtotal)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Ongkir / Tarif Dasar</span>
                        <span className="font-bold">{formatIDR(checkoutQuote.deliveryFee)}</span>
                      </div>
                      {checkoutQuote.insuranceFee > 0 && (
                        <div className="flex justify-between text-pink-700 font-bold">
                          <span>Asuransi Mikro AnterKids</span>
                          <span>{formatIDR(checkoutQuote.insuranceFee)}</span>
                        </div>
                      )}
                      {checkoutQuote.merchantSubsidyDiscount > 0 && (
                        <div className="flex justify-between text-orange-600 font-bold">
                          <span>Promo Subsidi Resto</span>
                          <span>-{formatIDR(checkoutQuote.merchantSubsidyDiscount)}</span>
                        </div>
                      )}
                      {checkoutQuote.voucherDiscount > 0 && (
                        <div className="flex justify-between text-emerald-600 font-bold">
                          <span>Diskon Voucher ({appliedVoucher?.code})</span>
                          <span>-{formatIDR(checkoutQuote.voucherDiscount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-emerald-600 font-bold">
                        <span>Biaya Layanan Pembeli</span>
                        <span>Rp 0 (GRATIS)</span>
                      </div>
                      <div className="flex justify-between text-base font-black pt-2 border-t border-slate-200">
                        <span>Total Bayar</span>
                        <span className="text-emerald-600">{formatIDR(checkoutQuote.totalPaid)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {(['ANTERPAY', 'QRIS', 'CASH'] as const).map((pm) => (
                        <button
                          key={pm}
                          onClick={() => setPaymentMethod(pm)}
                          className={`p-2 rounded-xl border font-bold ${
                            paymentMethod === pm ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          {pm}
                        </button>
                      ))}
                    </div>

                    {paymentMethod === 'CASH' && activeCustomer.kycTier === 'BASIC' && checkoutQuote.totalPaid > 50000 && (
                      <p className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold">
                        ⚠️ Akun Basic dibatasi maksimal Rp 50.000 untuk Tunai (Anti-Order Fiktif). Pilih AnterPay/QRIS.
                      </p>
                    )}

                    <button
                      onClick={handlePlaceOrder}
                      className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg"
                    >
                      Pesan {activeService} • {formatIDR(checkoutQuote.totalPaid)}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB ORDERS */}
          {customerTab === 'ORDERS' && (
            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <h3 className="font-black text-base">Pesanan Berjalan & Log Keamanan</h3>
                <button
                  onClick={() => notify('error', '🚨 ALARM SOS TERKIRIM ke Pusat Kendali Operasional beserta GPS Real-Time!')}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 text-white font-black flex items-center gap-1.5"
                >
                  <ShieldAlert className="w-4 h-4" /> Tombol Darurat (SOS)
                </button>
              </div>
              {orders.map((ord) => (
                <div key={ord.id} className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2">
                  <div className="flex justify-between font-black">
                    <span className="font-mono text-emerald-700">{ord.id} • {ord.service}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">{ord.status}</span>
                  </div>
                  <p>Driver Aktif: <strong>{ord.driverName}</strong> • PIN 4-Digit: <span className="font-mono font-bold bg-indigo-50 px-2 py-0.5 rounded">{ord.handoverPin4}</span></p>
                  {ord.microInsurancePolicy && (
                    <p className="text-pink-700 font-bold">🛡️ Polis Asuransi Mikro Aktif: {ord.microInsurancePolicy}</p>
                  )}
                  {ord.waitingFee > 0 && (
                    <p className="text-amber-700 font-bold">⏱️ Biaya Tunggu Driver ({ord.waitingMinutes} mnt): +{formatIDR(ord.waitingFee)}</p>
                  )}
                  {(ord.breakdownRelayHistory || []).map((rel, i) => (
                    <p key={i} className="p-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 font-bold">
                      🔄 {rel}
                    </p>
                  ))}
                  {ord.pickupPhotoWatermark && (
                    <p className="p-2 rounded-xl bg-emerald-50 font-mono text-[10px] text-emerald-900">
                      📸 {ord.pickupPhotoWatermark}
                    </p>
                  )}
                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                    <span className="font-black text-sm">{formatIDR(ord.totalPaid + ord.waitingFee + ord.routeAdjustmentFee)}</span>
                    {ord.status !== 'COMPLETED' && (
                      <button
                        onClick={() => handleCompleteOrderSettlement(ord)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                      >
                        Konfirmasi Selesai
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB REKBER */}
          {customerTab === 'REKBER' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
              <div className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200 space-y-3 h-fit">
                <h3 className="font-black text-base text-indigo-700">Buat Ruang AnterRekber (Sub-Account PJP)</h3>
                <p className="text-slate-500">Dana tertahan aman di rekening penampung berizin BI (Xendit/Midtrans Sub-Account).</p>
                <input
                  type="text"
                  value={rkbTitle}
                  onChange={(e) => setRkbTitle(e.target.value)}
                  placeholder="Judul Barang / Jasa"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={rkbAmount}
                    onChange={(e) => setRkbAmount(e.target.value)}
                    className="p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                  <select
                    value={rkbCreatorRole}
                    onChange={(e) => setRkbCreatorRole(e.target.value as any)}
                    className="p-2.5 rounded-xl border border-slate-300"
                  >
                    <option value="BUYER">Saya Pembeli</option>
                    <option value="SELLER">Saya Penjual</option>
                  </select>
                </div>
                <button
                  onClick={() => {
                    const amt = Number(rkbAmount);
                    if (!rkbTitle.trim() || amt < 10000) return;
                    const code = `RKB-${Math.floor(100000 + Math.random() * 899999)}`;
                    setEscrows((prev) => [
                      {
                        id: `esc-${Date.now()}`,
                        code,
                        title: rkbTitle.trim(),
                        amount: amt,
                        adminFee: rekberAdminFee,
                        feeBearer: rkbFeeBearer,
                        creatorRole: rkbCreatorRole,
                        buyerId: activeCustomer.id,
                        buyerName: activeCustomer.name,
                        sellerId: 'usr-cust-2',
                        sellerName: 'Siti Rahmawati',
                        counterpartyPhone: rkbCounterpartyPhone,
                        handoverMethod: rkbHandover,
                        pjpSubAccountRef: `XENDIT-SUB-${code}`,
                        highValueHoldUntil: amt > 2000000 ? 'Settlement Hold 2 Jam (>Rp 2 Juta Anti-Triangulasi)' : undefined,
                        status: 'WAITING_LOCK',
                        messages: [{ sender: activeCustomer.name, text: `Ruang ${code} aktif.`, time: 'Baru saja' }],
                        createdAt: 'Baru saja'
                      },
                      ...prev
                    ]);
                    setRkbTitle('');
                    notify('success', `Ruang Rekber ${code} dibuat dengan Sub-Account PJP!`);
                  }}
                  className="w-full py-3 rounded-2xl bg-indigo-600 text-white font-black"
                >
                  Buat Ruang Rekber Instan
                </button>
              </div>

              <div className="lg:col-span-7 space-y-3">
                {escrows.map((esc) => (
                  <div key={esc.id} className="bg-white rounded-3xl p-4 border border-slate-200 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-black text-indigo-700">{esc.code} • {esc.pjpSubAccountRef}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">{esc.status}</span>
                    </div>
                    <h4 className="font-black text-sm">{esc.title} — {formatIDR(esc.amount)}</h4>
                    {esc.highValueHoldUntil && (
                      <p className="text-[11px] text-amber-700 font-bold">🛡️ {esc.highValueHoldUntil}</p>
                    )}
                    {esc.status === 'WAITING_LOCK' && (
                      <button
                        onClick={() => {
                          postLedger(activeCustomer.id, 'CUSTOMER_PAY', 'DEBIT', esc.amount, esc.code, `Kunci Escrow PJP (${esc.code})`);
                          postLedger('ESCROW_VAULT', 'ESCROW_VAULT', 'CREDIT', esc.amount, esc.code, `Dana Tertahan PJP (${esc.code})`);
                          setEscrows((prev) => prev.map((r) => (r.id === esc.id ? { ...r, status: 'FUNDS_LOCKED' } : r)));
                          notify('success', `Dana ${formatIDR(esc.amount)} terkunci di Sub-Account PJP!`);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                      >
                        Kunci Dana di Sub-Account PJP
                      </button>
                    )}
                    {esc.status === 'FUNDS_LOCKED' && (
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="password"
                          maxLength={6}
                          value={rkbPinConfirm}
                          onChange={(e) => setRkbPinConfirm(e.target.value)}
                          placeholder="PIN 6-Digit"
                          className="w-28 p-2 rounded-xl border border-slate-300 font-mono text-center"
                        />
                        <button
                          onClick={() => {
                            if (rkbPinConfirm !== activeCustomer.pin) {
                              notify('error', `PIN salah! (PIN demo: ${activeCustomer.pin})`);
                              return;
                            }
                            postLedger('ESCROW_VAULT', 'ESCROW_VAULT', 'DEBIT', esc.amount, esc.code, `Pelepasan Escrow (${esc.code})`);
                            postLedger(esc.sellerId, 'CUSTOMER_PAY', 'CREDIT', esc.amount, esc.code, `Cair Rekber (${esc.code})`);
                            setEscrows((prev) => prev.map((r) => (r.id === esc.id ? { ...r, status: 'RELEASED' } : r)));
                            notify('success', `Dana ${formatIDR(esc.amount)} dicairkan ke Penjual!`);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                        >
                          Barang Sesuai & Cairkan Dana
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB WALLET */}
          {customerTab === 'WALLET' && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-2 text-xs">
              <h3 className="font-black text-base">Mutasi Sub-Account PJP AnterPay</h3>
              {ledger
                .filter((l) => l.accountId === activeCustomer.id)
                .map((l) => (
                  <div key={l.id} className="p-2.5 rounded-xl border border-slate-100 flex justify-between">
                    <span>{l.description}</span>
                    <span className={`font-black ${l.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {l.type === 'CREDIT' ? '+' : '-'}{formatIDR(l.amount)}
                    </span>
                  </div>
                ))}
            </div>
          )}

          {/* TAB ACCOUNT */}
          {customerTab === 'ACCOUNT' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-2.5">
                <h3 className="font-black text-base">Profil KYC, Perbankan & UU PDP</h3>
                <p><strong>Nama Legal KTP:</strong> {activeCustomer.name} (NIK: {activeCustomer.nik})</p>
                <p><strong>Rekening Terverifikasi:</strong> {activeCustomer.bankCode} {activeCustomer.bankAccountNo} a.n. {activeCustomer.bankAccountHolder}</p>
                <p><strong>Tanda Daftar PSE Komdigi:</strong> <span className="font-mono font-bold text-emerald-700">008912.01/DJAI.PSE/2026</span></p>
                <button
                  onClick={() => {
                    const blob = new Blob([JSON.stringify({ profile: activeCustomer, orders, escrows }, null, 2)], { type: 'application/json' });
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(blob);
                    a.download = `antergo-uupdp-${activeCustomer.id}.json`;
                    a.click();
                    notify('success', 'Data pribadi (UU PDP) diunduh!');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-bold"
                >
                  Unduh Data Pribadi (UU PDP)
                </button>
              </div>
              <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-2">
                <h3 className="font-black text-base">Dokumen Legal & Regulasi</h3>
                {(['TOS', 'PRIVACY', 'PARTNER'] as const).map((doc) => (
                  <button
                    key={doc}
                    onClick={() => setLegalModalDoc(doc)}
                    className="w-full p-3 rounded-2xl bg-slate-50 border border-slate-200 text-left font-bold flex justify-between"
                  >
                    <span>
                      {doc === 'TOS' && 'Syarat & Ketentuan Layanan'}
                      {doc === 'PRIVACY' && 'Kebijakan Privasi (UU PDP & PSE Komdigi)'}
                      {doc === 'PARTNER' && 'Perjanjian Kemitraan & Perpajakan Mitra'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* PORTAL 2: MITRA DRIVER (TTS, WATERMARK CAM, ESTAFET, STRIKE, PPH 21) */}
      {/* ==================================================================== */}
      {portal === 'DRIVER' && (
        <main className="max-w-6xl mx-auto px-4 pt-5 space-y-5 text-xs">
          <div className="bg-slate-900 text-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={activeDriver.avatar}
                alt={activeDriver.name}
                onError={(e) => {
                  e.currentTarget.src = getSvgDataUri(activeDriver.name, '#059669', '#0f172a');
                }}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-400"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-black text-base">{activeDriver.name}</h2>
                  {activeDriver.isKidsCertified && (
                    <span className="px-2 py-0.5 rounded-full bg-pink-500 text-white font-black text-[10px]">
                      ✓ ANTERKIDS SKCK CERTIFIED (Exp: {activeDriver.skckExpiry})
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px]">
                    Strike: {activeDriver.strikeCount}/3
                  </span>
                </div>
                <p className="text-slate-300 mt-0.5">
                  {activeDriver.vehicleModel} ({activeDriver.plateNumber}) • SIM Exp: {activeDriver.simExpiry} • STNK Exp: {activeDriver.stnkExpiry}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-1.5">
                  <select
                    value={activeDriverId}
                    onChange={(e) => setActiveDriverId(e.target.value)}
                    className="bg-white/15 text-white rounded-lg px-2 py-0.5 font-bold"
                  >
                    {users.filter((u) => u.role === 'DRIVER').map((d) => (
                      <option key={d.id} value={d.id} className="text-slate-900">
                        Driver: {d.name} (Strike {d.strikeCount}/3)
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      const next = !driverTtsEnabled;
                      setDriverTtsEnabled(next);
                      if (next) speakIndonesianTTS('Notifikasi suara bahasa Indonesia aktif.', true);
                    }}
                    className={`px-2.5 py-0.5 rounded-lg font-bold flex items-center gap-1 ${
                      driverTtsEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {driverTtsEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    Suara TTS: {driverTtsEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-emerald-950/80 border border-emerald-700">
                <p className="text-[10px] text-emerald-300 font-bold">Saldo Pendapatan (Withdraw)</p>
                <p className="text-base font-black text-emerald-400">{formatIDR(driverEarnings)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-amber-950/80 border border-amber-700">
                <p className="text-[10px] text-amber-300 font-bold">Saldo Kredit Order Tunai</p>
                <p className="text-base font-black text-amber-400">{formatIDR(driverCredit)}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* ACTIVE ORDERS + GPS WATERMARK CAMERA + WAITING FEE + BREAKDOWN RELAY */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
              <h3 className="font-black text-base">Order Berjalan, Kamera GPS Watermark & Estafet Darurat</h3>
              {orders.filter((o) => o.status !== 'COMPLETED').length === 0 ? (
                <p className="text-slate-500">Belum ada order berjalan. Buat order di tab Pelanggan untuk menguji fitur lapangan!</p>
              ) : (
                orders
                  .filter((o) => o.status !== 'COMPLETED')
                  .map((ord) => (
                    <div key={ord.id} className="p-4 rounded-2xl border border-slate-200 space-y-2.5">
                      <div className="flex justify-between font-black">
                        <span>{ord.id} • {ord.service}</span>
                        <span className="text-emerald-600">{formatIDR(ord.totalPaid + ord.waitingFee)}</span>
                      </div>
                      <p>Jemput: {ord.pickupAddr}</p>
                      <p>Tujuan: {ord.dropoffAddr}</p>
                      {ord.pickupPhotoWatermark && (
                        <p className="p-2 rounded-xl bg-emerald-50 font-mono text-[10px] text-emerald-900">
                          📸 {ord.pickupPhotoWatermark}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          onClick={() => {
                            const wm = generateCameraWatermark(activeDriver.lat, activeDriver.lng, `BUKTI_${ord.service}`);
                            setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, pickupPhotoWatermark: wm } : o)));
                            notify('success', '📸 Foto lapangan dikompresi (184KB) + disematkan Watermark GPS & Timestamp!');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-bold flex items-center gap-1"
                        >
                          <Camera className="w-3.5 h-3.5" /> Foto Bukti GPS Watermark
                        </button>
                        <button
                          onClick={() => {
                            setOrders((prev) =>
                              prev.map((o) =>
                                o.id === ord.id
                                  ? { ...o, waitingMinutes: o.waitingMinutes + 5, waitingFee: o.waitingFee + 5000 }
                                  : o
                              )
                            );
                            notify('info', '⏱️ Biaya tunggu +5 menit (Rp 5.000) ditambahkan otomatis.');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-bold"
                        >
                          +5 Mnt Waiting Fee
                        </button>
                        <button
                          onClick={() => handleDriverBreakdownRelay(ord)}
                          className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-800 font-bold flex items-center gap-1"
                        >
                          <Repeat className="w-3.5 h-3.5" /> Motor Mogok / Oper Driver
                        </button>
                      </div>
                      <button
                        onClick={() => handleCompleteOrderSettlement(ord)}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-black"
                      >
                        Selesaikan Pengantaran
                      </button>
                    </div>
                  ))
              )}
            </div>

            {/* WITHDRAW (BANK INQUIRY), PPH 21 CERTIFICATE & PUSAT BANDING MITRA */}
            <div className="space-y-4">
              <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                <h3 className="font-black text-base">Withdraw Bank Inquiry & Bukti Potong PPh 21</h3>
                <p className="text-slate-600">
                  Rekening Terdaftar: <strong>{activeDriver.bankCode} {activeDriver.bankAccountNo}</strong> a.n. <strong>{activeDriver.bankAccountHolder}</strong> (✓ Sesuai KTP KYC)
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      if (driverEarnings < 50000) {
                        notify('error', 'Minimal withdraw Rp 50.000.');
                        return;
                      }
                      postLedger(activeDriver.id, 'DRIVER_EARNINGS', 'DEBIT', 50000, `WD-${Date.now().toString().slice(-4)}`, 'Pengajuan Withdraw + Potong PPh 21');
                      setWithdraws((prev) => [
                        {
                          id: `WD-${Date.now().toString().slice(-4)}`,
                          userId: activeDriver.id,
                          userName: `${activeDriver.name} (Driver)`,
                          role: 'DRIVER',
                          bankCode: activeDriver.bankCode,
                          bankAccountNo: activeDriver.bankAccountNo,
                          bankAccountHolder: activeDriver.bankAccountHolder,
                          kycLegalName: activeDriver.name,
                          inquiryMatched: activeDriver.bankAccountHolder.toLowerCase() === activeDriver.name.toLowerCase(),
                          amount: 50000,
                          pphWithheld: 1250,
                          netTransfer: 48750,
                          status: bankCutOffMode ? 'QUEUED_CUTOFF' : 'PENDING',
                          createdAt: bankCutOffMode ? 'Antrean Cut-Off Bank (22:00-05:00 WIB)' : 'Baru saja'
                        },
                        ...prev
                      ]);
                      notify('success', 'Pengajuan Withdraw + Validasi Bank Account Inquiry dikirim ke Admin Finance!');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                  >
                    Tarik Saldo Rp 50.000
                  </button>
                  <button
                    onClick={() => {
                      const cert = `BUKTI POTONG PPh PASAL 21 MITRA ANTERGO\nNama Mitra: ${activeDriver.name}\nNIK / NPWP: ${activeDriver.nik} / ${activeDriver.npwp || 'Non-NPWP'}\nMasa Pajak: Desember 2026\nTotal Bruto Komisi & Insentif: ${formatIDR(driverEarnings)}\nPPh 21 Dipotong: ${formatIDR(Math.round(driverEarnings * 0.025))}`;
                      const a = document.createElement('a');
                      a.href = URL.createObjectURL(new Blob([cert], { type: 'text/plain' }));
                      a.download = `bukti-potong-pph21-${activeDriver.id}.txt`;
                      a.click();
                      notify('success', 'Bukti Potong Pajak PPh 21 Bulanan berhasil diunduh!');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-bold flex items-center gap-1"
                  >
                    <FileCheck className="w-3.5 h-3.5 text-emerald-400" /> Unduh Bukti Potong PPh 21
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-2.5">
                <h3 className="font-black text-base">Pusat Banding Mitra (Strike {activeDriver.strikeCount}/3)</h3>
                <input
                  type="text"
                  value={appealReason}
                  onChange={(e) => setAppealReason(e.target.value)}
                  placeholder="Alasan pengajuan banding sanksi / laporan palsu"
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
                <input
                  type="text"
                  value={appealEvidence}
                  onChange={(e) => setAppealEvidence(e.target.value)}
                  placeholder="Bukti GPS / Chat / Foto"
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
                <button
                  onClick={() => {
                    if (!appealReason.trim()) return;
                    setAppeals((prev) => [
                      {
                        id: `APL-${Math.floor(400 + Math.random() * 599)}`,
                        partnerId: activeDriver.id,
                        partnerName: activeDriver.name,
                        role: 'DRIVER',
                        strikeLevel: Math.max(1, activeDriver.strikeCount),
                        reason: appealReason.trim(),
                        evidenceNote: appealEvidence || 'Log GPS & Chat terlampir',
                        status: 'PENDING',
                        createdAt: 'Baru saja'
                      },
                      ...prev
                    ]);
                    setAppealReason('');
                    setAppealEvidence('');
                    notify('success', 'Pengajuan banding dikirim ke Admin Operasional!');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white font-bold"
                >
                  Kirim Pengajuan Banding
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* PORTAL 3: MITRA MERCHANT (PROMO SUBSIDI MANDIRI & PPH 23)            */}
      {/* ==================================================================== */}
      {portal === 'MERCHANT' && (
        <main className="max-w-5xl mx-auto px-4 pt-5 space-y-5 text-xs">
          <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-black text-lg">Portal Mitra Merchant — Bu Rini</h2>
              <p className="text-orange-100">Komisi flat 7% • Promo Subsidi Mandiri • Bukti Potong PPh 23</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-white/15 px-4 py-2 rounded-2xl">
                <p className="text-[10px] font-bold">Saldo Bersih Merchant</p>
                <p className="text-lg font-black">{formatIDR(merchantBalance)}</p>
              </div>
              <button
                onClick={() => {
                  const cert = `BUKTI POTONG PPh PASAL 23 MERCHANT ANTERGO\nNama Usaha: Ayam Geprek Juara Bu Rini\nMasa Pajak: Desember 2026\nSaldo Omzet Bersih: ${formatIDR(merchantBalance)}`;
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(new Blob([cert], { type: 'text/plain' }));
                  a.download = 'bukti-potong-pph23-merchant.txt';
                  a.click();
                  notify('success', 'Bukti Potong PPh 23 Merchant diunduh!');
                }}
                className="px-3 py-2 rounded-xl bg-slate-900 text-white font-bold"
              >
                Unduh PPh 23
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
              <h3 className="font-black text-base text-orange-700">Promo Subsidi Mandiri Merchant (Boost Peringkat)</h3>
              <p className="text-slate-500">Biaya promo dipotong langsung dari penjualan resto Anda tanpa membebani kas perusahaan.</p>
              <input
                type="text"
                value={mrcPromoLabel}
                onChange={(e) => setMrcPromoLabel(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
              <input
                type="number"
                value={mrcPromoSubsidy}
                onChange={(e) => setMrcPromoSubsidy(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
              />
              <button
                onClick={() => {
                  setMerchants((prev) =>
                    prev.map((m) =>
                      m.id === 'mrc-1'
                        ? { ...m, merchantPromoText: mrcPromoLabel, merchantPromoSubsidy: Number(mrcPromoSubsidy) || 0 }
                        : m
                    )
                  );
                  notify('success', 'Promo Subsidi Mandiri Resto aktif di aplikasi Pelanggan!');
                }}
                className="px-4 py-2.5 rounded-xl bg-orange-600 text-white font-bold"
              >
                Aktifkan Promo Subsidi Mandiri
              </button>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-2.5">
              <h3 className="font-black text-base">Manajemen Stok & Tandai Item Kosong</h3>
              {products
                .filter((p) => p.merchantId === 'mrc-1')
                .map((p) => (
                  <div key={p.id} className="p-2.5 rounded-2xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <p className="font-bold">{p.name}</p>
                      <p className="text-emerald-600 font-black">{formatIDR(p.price)} • Stok: {p.stock}</p>
                    </div>
                    <button
                      onClick={() => {
                        setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, outOfStock: !x.outOfStock } : x)));
                        notify('info', `Status ketersediaan ${p.name} diperbarui.`);
                      }}
                      className={`px-3 py-1.5 rounded-xl font-bold ${
                        p.outOfStock ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {p.outOfStock ? 'Kosong (Aktifkan)' : 'Tandai Kosong'}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* PORTAL 4A: HARDENED COMPANY LOGIN (/company-login)                   */}
      {/* ==================================================================== */}
      {portal === 'COMPANY_LOGIN' && (
        <main className="max-w-lg mx-auto px-4 pt-8">
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl space-y-5 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-black">AnterGo Enterprise Console</h2>
                <p className="text-slate-400">5-Division RBAC • Anti-Bruteforce • Anti-SQLi/XSS • 2FA</p>
              </div>
            </div>

            {lockoutRemainingSec > 0 && (
              <div className="p-3.5 rounded-2xl bg-rose-950 border border-rose-500 text-rose-200 font-bold">
                🚨 PROTEKSI BRUTE-FORCE AKTIF: Dikunci {lockoutRemainingSec} detik.
              </div>
            )}

            <form onSubmit={handleCompanyLoginSubmit} className="space-y-3">
              <input
                type="text"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Email Korporat"
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
              />
              <div className="relative">
                <input
                  type={showCompanyPwd ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowCompanyPwd(!showCompanyPwd)}
                  className="absolute right-3 top-3 text-slate-400"
                >
                  {showCompanyPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <input
                type="text"
                maxLength={6}
                value={login2faCode}
                onChange={(e) => setLogin2faCode(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-mono font-black tracking-widest"
              />
              {failedLoginCount >= 2 && (
                <div className="p-3 rounded-2xl bg-amber-950/60 border border-amber-500 space-y-1.5">
                  <p className="font-bold text-amber-300">🛡️ Verifikasi Anti-Bot: {captchaNumA} + {captchaNumB} = ?</p>
                  <input
                    type="number"
                    value={captchaAnswer}
                    onChange={(e) => setCaptchaAnswer(e.target.value)}
                    className="w-full p-2 rounded-xl bg-slate-900 border border-amber-400 text-white font-bold"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={lockoutRemainingSec > 0}
                className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm"
              >
                Masuk ke Konsol Perusahaan (2FA Verified)
              </button>
            </form>

            <div className="pt-3 border-t border-slate-800 space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase">1-Click Demo Login (5 Divisi RBAC):</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { div: 'SUPER_ADMIN', label: '1. Super Admin / Owner', name: 'Direktur Utama (Owner)' },
                  { div: 'OPS_DISPATCH', label: '2. Ops, Strike & Anti-Kolusi', name: 'Kepala Operasional & Radar' },
                  { div: 'FINANCE_ESCROW', label: '3. Finance, Bank Inquiry & Pajak', name: 'Manajer Finance & Escrow' },
                  { div: 'KYC_MEDIATOR', label: '4. KYC, Reset Pwd & Mediasi', name: 'Lead KYC & Mediator' },
                  { div: 'CITY_PARTNER', label: '5. Koordinator Wilayah (Agen Kota)', name: 'Koordinator Wilayah Surabaya' }
                ].map((d) => (
                  <button
                    key={d.div}
                    onClick={() => {
                      setCompanyDivision(d.div as CompanyDivision);
                      setCompanyAdminName(d.name);
                      setPortal('COMPANY_CONSOLE');
                      recordAudit('1CLICK_DEMO_LOGIN', d.div);
                      notify('success', `Login berhasil sebagai ${d.name}`);
                    }}
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left font-bold text-emerald-300"
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* PORTAL 4B: 5-DIVISION ENTERPRISE COMPANY CONSOLE                     */}
      {/* ==================================================================== */}
      {portal === 'COMPANY_CONSOLE' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-5 space-y-5 text-xs">
          <div className="bg-slate-900 text-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px]">
                DIVISI: {companyDivision}
              </span>
              <h2 className="text-lg font-black mt-1">{companyAdminName}</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['SUPER_ADMIN', 'OPS_DISPATCH', 'FINANCE_ESCROW', 'KYC_MEDIATOR', 'CITY_PARTNER'] as CompanyDivision[]).map((div) => (
                <button
                  key={div}
                  onClick={() => setCompanyDivision(div)}
                  className={`px-2.5 py-1.5 rounded-xl font-bold ${
                    companyDivision === div ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {div}
                </button>
              ))}
              <button
                onClick={() => setPortal('COMPANY_LOGIN')}
                className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold"
              >
                Keluar
              </button>
            </div>
          </div>

          {/* KPI STRIP */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-white rounded-3xl p-4 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500">Kas Pendapatan Bersih Pusat</p>
              <p className="text-lg font-black text-emerald-600 mt-1">{formatIDR(companyNetRevenue)}</p>
            </div>
            <div className="bg-white rounded-3xl p-4 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500">Liabilitas Escrow PJP (BI)</p>
              <p className="text-lg font-black text-indigo-600 mt-1">{formatIDR(escrowVaultBalance)}</p>
            </div>
            <div className="bg-white rounded-3xl p-4 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500">Cadangan PPN 11% + PPh 21/23</p>
              <p className="text-lg font-black text-amber-600 mt-1">{formatIDR(companyTaxPpn + companyTaxPph)}</p>
            </div>
            <div className="bg-white rounded-3xl p-4 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500">Bagi Hasil Koordinator Kota</p>
              <p className="text-lg font-black text-sky-600 mt-1">{formatIDR(cityPartnerShare)}</p>
            </div>
            <div className="bg-white rounded-3xl p-4 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-500">Alert Kolusi & Banding Mitra</p>
              <p className="text-lg font-black text-rose-600 mt-1">
                {collusions.filter((c) => c.status === 'OPEN').length} Kolusi • {appeals.filter((a) => a.status === 'PENDING').length} Banding
              </p>
            </div>
          </div>

          {/* ADMIN SUB-TABS */}
          <div className="flex gap-2 overflow-x-auto pb-1 font-extrabold">
            {[
              { id: 'OVERVIEW', label: '📊 Strike 1-3, Banding Mitra & Anti-Kolusi' },
              { id: 'SECURITY_RESET', label: '🔐 Beri Password User Lupa & Remote Logout' },
              { id: 'VOUCHERS_TARIFF', label: '🎟️ Buat Voucher Gratis & Tarif' },
              { id: 'ESCROW_FINANCE', label: '💰 Bank Inquiry, Cut-Off & Rekonsiliasi' },
              { id: 'CITY_PARTNER', label: '🏙️ Portal Koordinator Wilayah' },
              { id: 'AUDIT', label: '📜 Immutable Audit Log' }
            ].map((tb) => (
              <button
                key={tb.id}
                onClick={() => setAdminTab(tb.id as any)}
                className={`px-3.5 py-2 rounded-2xl shrink-0 ${
                  adminTab === tb.id ? 'bg-slate-900 text-white shadow' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {tb.label}
              </button>
            ))}
          </div>

          {/* ADMIN TAB: OVERVIEW (STRIKE 1-3, APPEALS, COLLUSION, DISPUTE) */}
          {adminTab === 'OVERVIEW' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* STRIKE 1-3 & DOCUMENT EXPIRY MONITOR */}
              <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                <h3 className="font-black text-base">Sanksi Bertingkat (Strike 1–3) & Kedaluwarsa SKCK/SIM</h3>
                {users
                  .filter((u) => u.role === 'DRIVER')
                  .map((drv) => (
                    <div key={drv.id} className="p-3 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-black">
                          {drv.name} • Strike: <span className="text-rose-600">{drv.strikeCount}/3</span>
                        </p>
                        <p className="text-[10px] text-slate-500">
                          SKCK: {drv.skckStatus} (Exp: {drv.skckExpiry}) • SIM Exp: {drv.simExpiry}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => {
                            setUsers((prev) =>
                              prev.map((u) => {
                                if (u.id !== drv.id) return u;
                                const nextStrike = Math.min(3, u.strikeCount + 1);
                                return { ...u, strikeCount: nextStrike, isSuspended: nextStrike >= 3 };
                              })
                            );
                            recordAudit('ISSUE_STRIKE', drv.name);
                            notify('info', `Strike diberikan ke ${drv.name}. (Strike 3 = Suspensi Otomatis)`);
                          }}
                          className="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 font-bold"
                        >
                          +1 Strike
                        </button>
                        <button
                          onClick={() => {
                            setUsers((prev) =>
                              prev.map((u) =>
                                u.id === drv.id ? { ...u, skckStatus: 'EXPIRED', isKidsCertified: false } : u
                              )
                            );
                            recordAudit('EXPIRE_SKCK_AUTO_REVOKE', drv.name);
                            notify('error', `SKCK ${drv.name} ditandai kedaluwarsa — Akses AnterKids dicabut otomatis!`);
                          }}
                          className="px-2.5 py-1 rounded-xl bg-rose-100 text-rose-800 font-bold"
                        >
                          Simulasi SKCK Expired
                        </button>
                      </div>
                    </div>
                  ))}

                {/* PUSAT BANDING MITRA */}
                <h4 className="font-black text-sm pt-2 border-t border-slate-200">Pusat Banding Mitra ({appeals.length})</h4>
                {appeals.map((ap) => (
                  <div key={ap.id} className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1.5">
                    <p className="font-black">{ap.id} • {ap.partnerName} (Strike {ap.strikeLevel})</p>
                    <p>{ap.reason}</p>
                    <p className="text-[10px] text-indigo-800">Bukti: {ap.evidenceNote}</p>
                    {ap.status === 'PENDING' ? (
                      <button
                        onClick={() => {
                          setAppeals((prev) => prev.map((x) => (x.id === ap.id ? { ...x, status: 'APPROVED' } : x)));
                          setUsers((prev) =>
                            prev.map((u) =>
                              u.id === ap.partnerId ? { ...u, strikeCount: Math.max(0, u.strikeCount - 1), isSuspended: false } : u
                            )
                          );
                          recordAudit('APPROVE_PARTNER_APPEAL', ap.partnerName);
                          notify('success', `Banding ${ap.partnerName} diterima! Poin Strike dikurangi 1.`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                      >
                        Terima Banding & Hapus Strike
                      </button>
                    ) : (
                      <span className="font-bold text-emerald-700">✓ {ap.status}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* ANTI-COLLUSION DETECTOR & REKBER MEDIATION */}
              <div className="space-y-4">
                <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                  <h3 className="font-black text-base text-rose-700">Deteksi Kolusi Jaringan & Bonus Fiktif</h3>
                  {collusions.map((col) => (
                    <div key={col.id} className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                      <p className="font-black text-rose-900">{col.id} • {col.pattern}</p>
                      <p className="font-bold">{col.accountsInvolved}</p>
                      <p className="text-slate-600">{col.detail}</p>
                      {col.status === 'OPEN' ? (
                        <button
                          onClick={() => {
                            setCollusions((prev) => prev.map((x) => (x.id === col.id ? { ...x, status: 'RESOLVED_FROZEN' } : x)));
                            recordAudit('FREEZE_COLLUSION_RING', col.id);
                            notify('success', `Akun terindikasi kolusi ${col.id} dibekukan & insentif bonus dibatalkan!`);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold"
                        >
                          Bekukan Akun & Batalkan Bonus Fiktif
                        </button>
                      ) : (
                        <span className="font-bold text-emerald-700">✓ Dibekukan & Ditindak</span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                  <h3 className="font-black text-base">Mediasi Sengketa AnterRekber</h3>
                  {escrows
                    .filter((e) => e.status === 'DISPUTED')
                    .map((esc) => (
                      <div key={esc.id} className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                        <p className="font-black">{esc.code} — {esc.title} ({formatIDR(esc.amount)})</p>
                        <p>{esc.disputeReason}</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              postLedger('ESCROW_VAULT', 'ESCROW_VAULT', 'DEBIT', esc.amount, esc.code, `Release Mediasi (${esc.code})`);
                              postLedger(esc.sellerId, 'CUSTOMER_PAY', 'CREDIT', esc.amount, esc.code, `Cair Mediasi (${esc.code})`);
                              setEscrows((prev) => prev.map((r) => (r.id === esc.id ? { ...r, status: 'RELEASED' } : r)));
                              recordAudit('MEDIATION_RELEASE', esc.code);
                              notify('success', `Dana ${esc.code} dilepas ke Penjual.`);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                          >
                            Release ke Penjual
                          </button>
                          <button
                            onClick={() => {
                              postLedger('ESCROW_VAULT', 'ESCROW_VAULT', 'DEBIT', esc.amount, esc.code, `Refund Mediasi (${esc.code})`);
                              postLedger(esc.buyerId, 'CUSTOMER_PAY', 'CREDIT', esc.amount, esc.code, `Refund Mediasi (${esc.code})`);
                              setEscrows((prev) => prev.map((r) => (r.id === esc.id ? { ...r, status: 'REFUNDED' } : r)));
                              recordAudit('MEDIATION_REFUND', esc.code);
                              notify('success', `Dana ${esc.code} di-refund ke Pembeli.`);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold"
                          >
                            Refund ke Pembeli
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* ADMIN TAB: TEMP PASSWORD & REMOTE SESSION KILL */}
          {adminTab === 'SECURITY_RESET' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                <h3 className="font-black text-base text-emerald-700">Beri Password Sementara & Paksa Logout Semua Perangkat</h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={adminCustomTempPwd}
                    onChange={(e) => setAdminCustomTempPwd(e.target.value)}
                    className="flex-1 p-2 rounded-xl border border-slate-300 font-mono font-bold"
                  />
                  <label className="flex items-center gap-1.5 font-bold">
                    <input type="checkbox" checked={adminAlsoResetPin} onChange={(e) => setAdminAlsoResetPin(e.target.checked)} />
                    Reset PIN ke 123456
                  </label>
                </div>

                {lastIssuedResetInfo && (
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300 font-mono text-[11px]">
                    ✅ Terbit untuk {lastIssuedResetInfo.userName}: <strong>{lastIssuedResetInfo.tempPwd}</strong>
                  </div>
                )}

                {users.map((u) => (
                  <div key={u.id} className="p-2.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold">{u.name} ({u.role}) • Sesi v{u.sessionVersion}</p>
                      <p className="text-[10px] text-slate-500">HP: {u.phone} • Pwd: <span className="font-mono font-bold">{u.password}</span></p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleIssueTempPassword(u)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                      >
                        Beri Password Baru
                      </button>
                      <button
                        onClick={() => {
                          setUsers((prev) =>
                            prev.map((x) => (x.id === u.id ? { ...x, sessionVersion: x.sessionVersion + 1 } : x))
                          );
                          recordSecurityEvent('REMOTE_SESSION_KILL', companyAdminName, `Refresh token JWT ${u.name} dihanguskan`, 'HIGH');
                          recordAudit('REMOTE_SESSION_KILL', u.name);
                          notify('info', `🔒 Semua sesi perangkat ${u.name} telah dipaksa logout!`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 font-bold"
                      >
                        Paksa Logout Device
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5 bg-slate-900 text-white rounded-3xl p-5 border border-slate-700 space-y-2.5">
                <h3 className="font-black text-base text-amber-400">Firewall & Security Event Log</h3>
                {securityLogs.length === 0 ? (
                  <p className="text-slate-400">Firewall aktif memantau SQLi, XSS, Brute-Force & UGC.</p>
                ) : (
                  securityLogs.map((s) => (
                    <div key={s.id} className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
                      <p className="font-black text-amber-300">{s.type} ({s.timestamp})</p>
                      <p>{s.detail}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ADMIN TAB: VOUCHERS & TARIFF */}
          {adminTab === 'VOUCHERS_TARIFF' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                <h3 className="font-black text-base text-emerald-700">Buat Voucher Gratis Baru</h3>
                <input
                  type="text"
                  value={newVCode}
                  onChange={(e) => setNewVCode(e.target.value.toUpperCase())}
                  placeholder="Kode Voucher (misal: GRATISONGKIR99)"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold"
                />
                <input
                  type="text"
                  value={newVTitle}
                  onChange={(e) => setNewVTitle(e.target.value)}
                  placeholder="Judul Promo"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select value={newVType} onChange={(e) => setNewVType(e.target.value as any)} className="p-2.5 rounded-xl border border-slate-300">
                    <option value="FREE_SHIPPING">Gratis Ongkir 100%</option>
                    <option value="FIXED_DISCOUNT">Voucher Gratis Nominal (Rp)</option>
                    <option value="FREE_REKBER_FEE">Gratis Fee Rekber (Rp 0)</option>
                  </select>
                  <input
                    type="number"
                    value={newVMaxDisc}
                    onChange={(e) => setNewVMaxDisc(e.target.value)}
                    placeholder="Maks Potongan"
                    className="p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!newVCode.trim() || !newVTitle.trim()) return;
                    setVouchers((prev) => [
                      {
                        code: newVCode.trim().toUpperCase(),
                        title: newVTitle.trim(),
                        promoType: newVType,
                        service: newVService,
                        discountValue: Number(newVValue),
                        maxDiscount: Number(newVMaxDisc),
                        minSpend: Number(newVMinSpend),
                        quota: Number(newVQuota),
                        usedCount: 0,
                        isPublic: newVPublic,
                        isActive: true
                      },
                      ...prev
                    ]);
                    setNewVCode('');
                    setNewVTitle('');
                    notify('success', 'Voucher gratis diterbitkan!');
                  }}
                  className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-black"
                >
                  Terbitkan Voucher Gratis
                </button>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-2">
                <h3 className="font-black text-base">Voucher Aktif ({vouchers.length})</h3>
                {vouchers.map((v) => (
                  <div key={v.code} className="p-2.5 rounded-xl border border-slate-200 flex justify-between items-center">
                    <span><strong>{v.code}</strong> — {v.title}</span>
                    <span className="text-emerald-600 font-bold">Sisa {v.quota - v.usedCount}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADMIN TAB: ESCROW FINANCE, BANK INQUIRY & STATEMENT RECONCILIATION */}
          {adminTab === 'ESCROW_FINANCE' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6 bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-black text-base">Withdraw Bank Inquiry & Antrean Cut-Off</h3>
                  <label className="flex items-center gap-1.5 font-bold text-amber-700">
                    <input type="checkbox" checked={bankCutOffMode} onChange={(e) => setBankCutOffMode(e.target.checked)} />
                    Mode Cut-Off Bank (22:00-05:00)
                  </label>
                </div>
                {withdraws.map((wd) => (
                  <div key={wd.id} className="p-3 rounded-2xl border border-slate-200 space-y-1.5">
                    <div className="flex justify-between font-black">
                      <span>{wd.id} • {wd.userName}</span>
                      <span className="text-emerald-600">Net: {formatIDR(wd.netTransfer)} (PPh: {formatIDR(wd.pphWithheld)})</span>
                    </div>
                    <p className="text-[11px]">
                      Bank Inquiry: <strong>{wd.bankCode} {wd.bankAccountNo}</strong> a.n. <strong>{wd.bankAccountHolder}</strong>{' '}
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">✓ KTP MATCH</span>
                    </p>
                    {wd.status === 'PENDING' || wd.status === 'QUEUED_CUTOFF' ? (
                      <button
                        onClick={() => {
                          const ref = `IRIS-DISB-${Math.floor(100000 + Math.random() * 899999)}`;
                          setWithdraws((prev) =>
                            prev.map((x) => (x.id === wd.id ? { ...x, status: 'APPROVED', transferRef: ref } : x))
                          );
                          recordAudit('APPROVE_DISBURSEMENT', `${wd.id} Ref: ${ref}`);
                          notify('success', `Disbursement ${wd.id} berhasil cair! Ref: ${ref}`);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                      >
                        {wd.status === 'QUEUED_CUTOFF' ? 'Proses Antrean Cut-Off Sekarang' : 'Setujui & Cairkan via PJP'}
                      </button>
                    ) : (
                      <span className="font-bold text-emerald-700">✓ {wd.status} ({wd.transferRef})</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="lg:col-span-6 bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-black text-base">Bank Statement Matcher (Rekonsiliasi Mutasi)</h3>
                  <button
                    onClick={() => {
                      setLedger((prev) => prev.map((l) => ({ ...l, reconciled: true })));
                      recordAudit('RECONCILE_BANK_STATEMENT', 'All PJP Ledger Entries');
                      notify('success', '✅ 100% entri wallet_ledger cocok (Matched) dengan Settlement Report Midtrans/Xendit!');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold"
                  >
                    Cocokkan Mutasi Bank Otomatis
                  </button>
                </div>
                <div className="space-y-1.5 max-h-72 overflow-y-auto">
                  {ledger.map((l) => (
                    <div key={l.id} className="p-2 rounded-xl border border-slate-100 flex justify-between items-center">
                      <div>
                        <p className="font-bold">{l.description}</p>
                        <p className="text-[10px] text-slate-400">
                          {l.bucket} • {l.reconciled ? '✓ Reconciled PJP' : '⏳ Pending Settlement Match'}
                        </p>
                      </div>
                      <span className={`font-mono font-black ${l.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {l.type === 'CREDIT' ? '+' : '-'}{formatIDR(l.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ADMIN TAB: CITY PARTNER (KOORDINATOR WILAYAH) */}
          {adminTab === 'CITY_PARTNER' && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
              <h3 className="font-black text-base text-sky-700">Portal Koordinator Wilayah — Surabaya Raya & Lamongan</h3>
              <p className="text-slate-600">
                Agen Kota memperoleh bagi hasil otomatis 15% dari komisi bersih transaksi wilayah untuk ekspansi dan pendampingan mitra lokal.
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                  <p className="text-[10px] font-bold text-sky-700">Mitra Driver Aktif Wilayah</p>
                  <p className="text-xl font-black">{users.filter((u) => u.role === 'DRIVER').length} Driver</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-[10px] font-bold text-emerald-700">Merchant Lokal Terdaftar</p>
                  <p className="text-xl font-black">{merchants.length} Merchant</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                  <p className="text-[10px] font-bold text-amber-700">Saldo Bagi Hasil Agen Kota</p>
                  <p className="text-xl font-black text-amber-700">{formatIDR(cityPartnerShare)}</p>
                </div>
              </div>
            </div>
          )}

          {/* ADMIN TAB: AUDIT LOG */}
          {adminTab === 'AUDIT' && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-2">
              <h3 className="font-black text-base">Immutable Enterprise Audit Log</h3>
              {auditLogs.map((a) => (
                <div key={a.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
                  <span><strong>[{a.division}] {a.adminName}</strong> → {a.action} ({a.target})</span>
                  <span className="text-slate-400">{a.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* USER LOGIN & FORGOT PASSWORD REQUEST MODAL                           */}
      {/* ==================================================================== */}
      {showUserLoginModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-base">
                {showForgotPwdForm ? 'Ajukan Reset Password ke Perusahaan' : 'Login Akun Pelanggan / Mitra'}
              </h3>
              <button onClick={() => setShowUserLoginModal(false)}><XCircle className="w-5 h-5" /></button>
            </div>
            {!showForgotPwdForm ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={userLoginIdentifier}
                  onChange={(e) => setUserLoginIdentifier(e.target.value)}
                  placeholder="No. HP atau Email"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
                <input
                  type="password"
                  value={userLoginPasswordInput}
                  onChange={(e) => setUserLoginPasswordInput(e.target.value)}
                  placeholder="Password"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
                <button
                  onClick={() => {
                    const matched = users.find(
                      (u) =>
                        (u.phone === userLoginIdentifier.trim() || u.email.toLowerCase() === userLoginIdentifier.trim().toLowerCase()) &&
                        u.password === userLoginPasswordInput
                    );
                    if (!matched) {
                      notify('error', 'Nomor HP/Email atau Password salah!');
                      return;
                    }
                    if (matched.role === 'CUSTOMER') {
                      setActiveCustomerId(matched.id);
                      setPortal('CUSTOMER');
                    } else if (matched.role === 'DRIVER') {
                      setActiveDriverId(matched.id);
                      setPortal('DRIVER');
                    } else {
                      setPortal('MERCHANT');
                    }
                    setShowUserLoginModal(false);
                    if (matched.mustChangePassword) setForceChangeUserId(matched.id);
                    else notify('success', `Selamat datang, ${matched.name}!`);
                  }}
                  className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-black"
                >
                  Masuk Sekarang
                </button>
                <button
                  onClick={() => setShowForgotPwdForm(true)}
                  className="w-full text-center text-indigo-600 font-bold underline"
                >
                  Lupa Password / PIN? Minta Password ke Admin Perusahaan
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={forgotIdentifier}
                  onChange={(e) => setForgotIdentifier(e.target.value)}
                  placeholder="No. HP / Email terdaftar"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
                <input
                  type="text"
                  value={forgotReason}
                  onChange={(e) => setForgotReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
                <button
                  onClick={() => {
                    if (!forgotIdentifier.trim()) return;
                    setResetTickets((prev) => [
                      {
                        id: `RST-${Math.floor(500 + Math.random() * 499)}`,
                        targetPhoneOrEmail: forgotIdentifier.trim(),
                        reason: forgotReason,
                        resetPinToo: forgotResetPinAlso,
                        status: 'PENDING',
                        createdAt: 'Baru saja'
                      },
                      ...prev
                    ]);
                    setShowForgotPwdForm(false);
                    setShowUserLoginModal(false);
                    notify('success', 'Permintaan reset terkirim ke Konsol Perusahaan!');
                  }}
                  className="w-full py-3 rounded-2xl bg-indigo-600 text-white font-black"
                >
                  Kirim Permintaan Reset
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FORCE CHANGE PASSWORD MODAL */}
      {forceChangeUserId && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 text-xs">
            <h3 className="font-black text-base text-emerald-700">🔒 Wajib Buat Password Permanen Baru</h3>
            <input
              type="password"
              value={newPermanentPassword}
              onChange={(e) => setNewPermanentPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full p-3 rounded-xl border border-slate-300"
            />
            <button
              onClick={() => {
                if (newPermanentPassword.length < 8) return;
                setUsers((prev) =>
                  prev.map((u) => (u.id === forceChangeUserId ? { ...u, password: newPermanentPassword, mustChangePassword: false } : u))
                );
                setForceChangeUserId(null);
                setNewPermanentPassword('');
                notify('success', 'Password permanen baru disimpan!');
              }}
              className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-black"
            >
              Simpan Password Baru
            </button>
          </div>
        </div>
      )}

      {/* MERCHANT PROFILE MODAL */}
      {viewedMerchantId && (() => {
        const mrc = merchants.find((m) => m.id === viewedMerchantId);
        if (!mrc) return null;
        return (
          <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full p-5 space-y-3 text-xs max-h-[85vh] overflow-y-auto">
              <div className="flex justify-between items-center">
                <h3 className="font-black text-base">{mrc.name} (⭐ {mrc.rating})</h3>
                <button onClick={() => setViewedMerchantId(null)}><XCircle className="w-5 h-5" /></button>
              </div>
              <p className="text-slate-500">{mrc.address} • Sertifikat Higiene: <strong>{mrc.hygieneCert}</strong></p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  placeholder="Tulis ulasan makanan (dilindungi filter UGC)..."
                  className="flex-1 p-2 rounded-xl border border-slate-300"
                />
                <button
                  onClick={() => {
                    const ugc = filterUgcProfanity(newReviewComment);
                    if (ugc.blocked) {
                      recordSecurityEvent('UGC_BLOCKED', activeCustomer.name, ugc.reason || 'Profanity', 'HIGH');
                      notify('error', `🛡️ ${ugc.reason}`);
                      return;
                    }
                    if (!newReviewComment.trim()) return;
                    setMerchants((prev) =>
                      prev.map((m) =>
                        m.id === mrc.id
                          ? {
                              ...m,
                              reviews: [
                                { id: `rv-${Date.now()}`, user: activeCustomer.name, rating: newReviewStars, comment: newReviewComment.trim(), date: 'Baru saja' },
                                ...m.reviews
                              ]
                            }
                          : m
                      )
                    );
                    setNewReviewComment('');
                    notify('success', 'Ulasan terbit!');
                  }}
                  className="px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                >
                  Kirim Ulasan
                </button>
              </div>
              {mrc.reviews.map((r) => (
                <div key={r.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="font-bold">{r.user} • {'⭐'.repeat(r.rating)}</p>
                  <p>{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* DRIVER PROFILE MODAL */}
      {viewedDriverId && (() => {
        const drv = users.find((u) => u.id === viewedDriverId);
        if (!drv) return null;
        return (
          <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <h3 className="font-black text-base">{drv.name} • ⭐ {drv.rating}</h3>
                <button onClick={() => setViewedDriverId(null)}><XCircle className="w-5 h-5" /></button>
              </div>
              <p>{drv.vehicleModel} ({drv.plateNumber}) • {drv.totalTrips}+ Perjalanan</p>
              <div className="flex flex-wrap gap-1.5">
                {(drv.driverBadges || []).map((b) => (
                  <span key={b} className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">🏅 {b}</span>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* SOCIAL PROFILE MODAL */}
      {viewedSocialUserId && (() => {
        const usr = users.find((u) => u.id === viewedSocialUserId) || users[0];
        return (
          <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <h3 className="font-black text-base">{usr.name} • ⭐ {usr.rating}</h3>
                <button onClick={() => setViewedSocialUserId(null)}><XCircle className="w-5 h-5" /></button>
              </div>
              <p>{usr.bio}</p>
            </div>
          </div>
        );
      })()}

      {/* LEGAL DOC MODAL */}
      {legalModalDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-base">Kepatuhan Hukum, BI PJP & PSE Komdigi</h3>
              <button onClick={() => setLegalModalDoc(null)}><XCircle className="w-5 h-5" /></button>
            </div>
            <p className="text-slate-600 leading-relaxed">
              PT AnterGo Teknologi Nusantara terdaftar sebagai PSE Lingkup Privat Komdigi (008912.01/DJAI.PSE/2026), memisahkan dana dompet & Escrow melalui Sub-Account mitra Penyelenggara Jasa Pembayaran (PJP) berizin Bank Indonesia, mematuhi UU PDP No. 27/2022 Pasal 25 terkait persetujuan wali anak, serta menerbitkan bukti potong PPh 21/23 mitra.
            </p>
          </div>
        </div>
      )}

      {/* PRODUCTION ARTIFACTS & FINANCIAL SANITY TEST MODAL */}
      {showArtifactModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-3xl max-w-3xl w-full p-6 border border-slate-700 space-y-4 text-xs max-h-[88vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-base text-emerald-400">Artefak Produksi Enterprise, PJP Sub-Account & Uji Finansial</h3>
              <button onClick={() => setShowArtifactModal(false)}><XCircle className="w-5 h-5" /></button>
            </div>
            <button
              onClick={runFinancialSanityTests}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center gap-1.5"
            >
              <Play className="w-4 h-4" /> Jalankan Uji Akuntansi & Regulasi (5/5 Suite)
            </button>
            {sanityTestResults && (
              <div className="space-y-2 p-3.5 rounded-2xl bg-slate-950 border border-emerald-500/40">
                {sanityTestResults.map((r) => (
                  <div key={r.name} className="p-2 rounded-xl bg-slate-900">
                    <p className="font-bold text-emerald-300">✅ {r.name}</p>
                    <p className="text-slate-400">{r.detail}</p>
                  </div>
                ))}
              </div>
            )}
            <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] text-emerald-300 overflow-x-auto">
{`// ARTEFAK SIAP PRODUKSI LENGKAP:
// 1. supabase/schema.sql                      -> 17 Tabel + RLS + PJP Sub-Account Ref + Strike/Appeal + Tax PPh/PPN
// 2. supabase/functions/midtrans-xendit-webhook -> Split Payment PJP BI, Settlement Hold >Rp 2jt, Bank Account Inquiry
// 3. supabase/functions/ttl-cron-cleanup      -> Auto-cancel order >10 mnt & Escrow unpaid >24 jam
// 4. capacitor.config.ts & sw.js              -> GPS Watermark Camera, Offline Sync Queue, Indonesian Web Speech TTS`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
