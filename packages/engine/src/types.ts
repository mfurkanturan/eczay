// Ortak tipler: Vaka (motorun tek girdisi), Bulgu (motorun çıktısı), bilgi tabanı kayıtları.
// Bkz. docs/ARCHITECTURE.md §5

export type Seviye = "engelleyici" | "dikkat" | "bilgi";
export type Modul = "rapor" | "etkilesim" | "yas" | "organ" | "mukerrer" | "sistem";

export interface Gecerlilik {
  baslangic: string; // ISO tarih (YYYY-MM-DD)
  bitis: string | null;
}

export interface Kaynak {
  ad: string;
  referans: string;
}

// ---------- Bilgi tabanı ----------

export interface Urun {
  id: string;
  ad: string;
  barkod?: string;
  form: string;
  etkenler: Array<{ ad: string; atc: string; miktarMg: number }>;
}

export interface EtkilesimKural {
  id: string;
  atcA: string; // tam ATC veya grup öneki (ör. "M01A")
  atcB: string;
  seviye: Seviye;
  mekanizma: string;
  oneri: string;
  kaynak: Kaynak;
  gecerlilik: Gecerlilik;
  ornek?: boolean;
}

export interface SutKural {
  id: string;
  ad: string;
  atcOnek: string[];
  raporGerekli: boolean;
  icd10Herhangi?: string[];
  hekimBransHerhangi?: string[];
  raporluDozKarsilar?: boolean;
  raporSuresiGunMax?: number;
  yasMin?: number;
  yasMax?: number;
  kaynak: Kaynak;
  gecerlilik: Gecerlilik;
  ornek?: boolean;
}

export interface YasKural {
  id: string;
  atcOnek: string[];
  yasAlt?: number; // dahil
  yasUst?: number; // dahil
  seviye: Seviye;
  mesaj: string;
  oneri?: string;
  kaynak: Kaynak;
  gecerlilik: Gecerlilik;
  ornek?: boolean;
}

export interface BilgiTabani {
  surum: string;
  urunler: Urun[];
  etkilesimler: EtkilesimKural[];
  sutKurallari: SutKural[];
  yasKurallari: YasKural[];
}

// ---------- Ham girdi (adaptörlerden gelir, PII içerebilir) ----------

export interface HamIlac {
  urunId?: string;
  sorgu?: string; // ürün adı veya barkod
  dozMetni?: string; // ör. "2x1", "1x1/2"
  kutu?: number;
  raporluDozMg?: number; // rapordaki günlük doz (mg/gün)
}

export interface HamVaka {
  degerlendirmeTarihi: string;
  yas?: number;
  dogumTarihi?: string;
  cinsiyet?: "K" | "E";
  kiloKg?: number;
  ilaclar: HamIlac[];
  rapor?: {
    icd10: string[];
    hekimBrans?: string;
    baslangic?: string;
    bitis?: string;
  };
  // Adaptörler isim, TC vb. alanlar taşıyabilir; PII filtresi bunları atar.
  [alan: string]: unknown;
}

// ---------- Vaka (kimliksiz, normalize edilmiş) ----------

export type EslemeDurumu = "eslesti" | "belirsiz" | "taninmadi";

export interface VakaIlac {
  ad: string;
  urunId?: string;
  atc: string[];
  gucMg?: number;
  gunlukDozMg: number | "bilinmiyor";
  kutu?: number;
  eslemeGuveni: number;
  durum: EslemeDurumu;
}

export interface Vaka {
  degerlendirmeTarihi: string;
  yas: { yil: number; ay?: number } | null;
  cinsiyet?: "K" | "E";
  kiloKg?: number;
  ilaclar: VakaIlac[];
  rapor?: {
    icd10: string[];
    hekimBrans?: string;
    baslangic?: string;
    bitis?: string;
    raporluDozlar: Array<{ atc: string; gunlukDozMg: number }>;
  };
}

// ---------- Bulgu ----------

export interface Bulgu {
  seviye: Seviye;
  modul: Modul;
  kuralId: string;
  ilgiliIlaclar: string[];
  mesaj: string;
  gerekce: string;
  kaynak: Kaynak & { gecerlilik: string };
  oneri?: string;
  ornek?: boolean;
}
