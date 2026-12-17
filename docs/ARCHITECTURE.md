# Eczane Karar Destek Sistemi: Mimari Doküman

> Sürüm: 0.1 (taslak) · Tarih: 2026-12-17
> Durum: Taslak. "Açık kararlar" bölümündeki maddeler ekip onayı bekliyor.

---

## 1. Amaç ve kapsam

Eczacının reçete karşılama sırasında üç tür hatayı yakalamasına yardım eden bir karar destek aracı:

1. **Rapor uygunluk hataları:** İlacın SUT'a göre rapor gerektirip gerektirmediği, rapordaki tanı (ICD-10), hekim branşı, doz ve süre sınırlarıyla reçetenin uyumu. Sahada hatanın en çok yaşandığı alan olduğu için **ürünün ana değeri** budur.
2. **İlaç–ilaç etkileşimleri:** Aynı anda kullanılan ilaçların ikili etkileşim riski.
3. **Hastaya özgü uygunsuzluklar:** Yaşa göre (yaşlı ve pediatrik), ileride böbrek/karaciğer fonksiyonuna göre uygun olmayan ilaç veya doz.

### Kapsam dışı (şimdilik)
- Hekime tanı veya tedavi önerisi (Aşama 4; düzenleyici süreç gerektirir, bkz. §11).
- MEDULA veya eczane otomasyon yazılımlarına doğrudan entegrasyon (izin gerektirir).
- Hasta kimlik bilgisi işleyen her türlü özellik.

### Kullanıcı rolleri

| Rol | Ne yapar |
|---|---|
| **Eczacı (son kullanıcı)** | Vakayı girer, uyarıları görür, kararı kendisi verir |
| **Alan uzmanı / kural editörü** | SUT, etkileşim ve yaş kurallarını girer, günceller, onaylar |
| **Geliştirici** | Motoru, arayüzü ve veri hattını geliştirir |
| **Klinik doğrulayıcı** | Kural setini ve test vakalarını bağımsız olarak gözden geçirir |

---

## 2. Tasarım ilkeleri

| # | İlke | Somut karşılığı |
|---|---|---|
| P1 | **Kimliksiz çalışma** | İsim, TC, adres, telefon, protokol no hiçbir katmana geçmez. Girişte filtrelenir, hiçbir yerde saklanmaz ve loglanmaz. |
| P2 | **Kararı kurallar verir** | Her uyarıyı deterministik bir kural üretir. AI yalnızca yardımcıdır (açıklama, taslak) ve uyarı üretmez. |
| P3 | **Açıklanabilirlik** | Her uyarıda kural kimliği, kaynak (ör. SUT maddesi, KÜB bölümü) ve kuralın geçerlilik tarihi görünür. |
| P4 | **Kurallar veridir** | Kurallar kodda değil bilgi tabanında durur. Alan uzmanı kod yazmadan kural ekler. |
| P5 | **Zamana duyarlılık** | SUT ve ilaç listeleri değiştiği için her kuralın başlangıç ve bitiş tarihi vardır. Değerlendirme reçete tarihine göre yapılır. |
| P6 | **Tak-çıkar giriş** | Tüm giriş yolları aynı "Vaka" nesnesine dönüşür. Yeni bir giriş yolu eklemek çekirdeği değiştirmez. |
| P7 | **Güvenli varsayılan** | İlaç tanınmazsa veya veri eksikse sistem "sorun yok" demez, "kontrol edilemedi" der. |

---

## 3. Genel mimari

```
┌────────────────────────────────────────────────────────────────────┐
│                        ECZANE BİLGİSAYARI                          │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 1. GİRİŞ ADAPTÖRLERİ                                         │  │
│  │   Manuel form │ Yapıştır-ayrıştır │ (A3) Ekran okuma (yerel) │  │
│  └───────────────────────────┬──────────────────────────────────┘  │
│                              ▼                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 2. PII FİLTRESİ   isim/TC/doğum tarihi → atılır, yalnız yaş  │  │
│  └───────────────────────────┬──────────────────────────────────┘  │
│                              ▼                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 3. NORMALİZASYON  ad/barkod → ürün → etken madde → ATC       │  │
│  │                   doz metni → mg/gün, ICD metni → kod        │  │
│  └───────────────────────────┬──────────────────────────────────┘  │
│                              ▼  Vaka                               │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ 4. KURAL MOTORU                                              │  │
│  │   ├─ RaporKontrol   (SUT)              ← MVP çekirdeği       │  │
│  │   ├─ Etkileşim      (ikili matris)                           │  │
│  │   ├─ YaşKontrol     (yaşlı / pediatrik)                      │  │
│  │   ├─ OrganKontrol   (böbrek / karaciğer) ← A2                │  │
│  │   └─ Mükerrer       (aynı etken madde iki kez)               │  │
│  └──────────┬────────────────────────────────────┬──────────────┘  │
│             │ okur                               ▼ Bulgu[]         │
│  ┌──────────┴──────────────┐   ┌───────────────────────────────┐   │
│  │ 5. YEREL BİLGİ TABANI   │   │ 6. SUNUM                      │   │
│  │   (imzalı, sürümlü      │   │   Kırmızı / sarı / bilgi      │   │
│  │    paket, salt okunur)  │   │   "Neden?" + kaynak           │   │
│  └──────────▲──────────────┘   └───────────────────────────────┘   │
└─────────────┼──────────────────────────────────────────────────────┘
              │ yalnızca bilgi tabanı paketi indirilir
              │ (hasta verisi hiçbir zaman yukarı gitmez)
┌─────────────┴──────────────────────────────────────────────────────┐
│                         MERKEZ (bulut)                             │
│  ┌──────────────────┐   ┌──────────────────┐   ┌────────────────┐  │
│  │ 7. KURAL EDİTÖRÜ │──▶│ 8. VERİ HATTI    │──▶│ 9. YAYIN       │  │
│  │   (alan uzmanı)  │   │  doğrula, test   │   │  imzala, sürüm │  │
│  │   + onay akışı   │   │  et, derle       │   │  ver, dağıt    │  │
│  └──────────────────┘   └────────▲─────────┘   └────────────────┘  │
│                                  │                                 │
│               Dış kaynaklar: TİTCK listeleri, SGK EK-4/A,          │
│               SUT, etkileşim veritabanı, yaş kriterleri            │
│                                                                    │
│  10. AI YARDIMCI (opsiyonel, çevrimdışı): KÜB/SUT metninden        │
│      kural TASLAĞI çıkarır → editörde insan onayına düşer          │
└────────────────────────────────────────────────────────────────────┘
```

**Temel ayrım:** Hasta verisinin işlendiği taraf (eczane) ile bilginin üretildiği taraf (merkez) birbirinden ayrıdır. Merkezden eczaneye yalnızca bilgi tabanı paketi akar; eczaneden merkeze hasta verisi hiç gitmez.

---

## 4. Bileşenler

### 4.1 Giriş adaptörleri
Her adaptör ham girdiyi alır ve bir `HamVaka` üretir.

| Adaptör | Aşama | Açıklama |
|---|---|---|
| Manuel form | A1 | İlaç arama (otomatik tamamlama), doz, yaş, rapor alanları |
| Yapıştır-ayrıştır | A1 | Eczane ekranından kopyalanan metni satır satır ayrıştırır |
| Ekran okuma | A3 | Masaüstü uygulaması, aktif pencereyi yerelde OCR'lar. Görüntü diske yazılmaz, bellekte işlenir ve atılır |
| Dosya / API | A4+ | Otomasyon yazılımı firmalarıyla resmi entegrasyon (izinli) |

### 4.2 PII filtresi
- Tüm adaptörlerin çıkışında **zorunlu** olarak çalışır; atlanamaz.
- Doğum tarihini **yaşa** (yıl; 2 yaş altında ay) çevirir ve tarihi atar.
- TC kimlik deseni (11 hane + algoritma), isim alanları ve telefon gibi bilinen desenleri temizler.
- Testleri, PII'nin `Vaka` nesnesine sızmadığını doğrular (bkz. §12).

### 4.3 Normalizasyon
Sistemin en zor ve en kritik katmanı. Tüm kurallar **ATC kodu** (ve gerektiğinde etken madde kimliği) üzerinden çalışır.

```
"CONCOR 5 MG 30 FTB" ─┐
barkod 869...       ──┼─▶ Ürün ──▶ Etken madde(ler) ──▶ ATC (C07AB07)
"bisoprolol"        ──┘           + güç (5 mg) + form (tablet)
```

- **Ürün eşleme:** barkod (birincil) → ürün adı (bulanık eşleme, bkz. §13 eşik kuralı).
- **Kombine ürünler:** Bir ürün birden çok etken madde ve ATC'ye bağlanır; etkileşim kontrolü bileşen bazında yapılır.
- **Doz:** "2x1", "1x1/2", "günde 3 kez 500 mg" gibi metinler `mg/gün` değerine çevrilir. Ayrıştırılamazsa sonuç `bilinmiyor` olur ve doz kuralları "kontrol edilemedi" bulgusu üretir (P7).
- **Tanı:** ICD-10 kodu doğrudan alınır, metinse kod sözlüğünden eşlenir.

### 4.4 Kural motoru
Saf fonksiyonlardan oluşur, yan etkisizdir ve aynı girdiye her zaman aynı çıktıyı verir.

```
değerlendir(vaka: Vaka, bt: BilgiTabanı, tarih: Tarih) → Bulgu[]
```

Modüller birbirinden bağımsızdır ve her biri `Bulgu[]` döndürür. Motor sonuçları birleştirir, tekrarları ayıklar ve önem sırasına dizer.

| Modül | Girdi | Kontrol ettiği |
|---|---|---|
| **RaporKontrol** | ilaçlar, rapor, yaş, tarih | Rapor gerekli mi, ICD uyumu, hekim branşı, raporlu doz ≥ reçete dozu, rapor süresi geçerli mi, kutu/süre sınırı, yaş şartı |
| **Etkileşim** | ilaçlar (ATC) | Tüm ikililer için matris araması: n ilaç → n(n−1)/2 kontrol |
| **YaşKontrol** | ilaçlar, yaş | Yaşlıda kaçınılacak ilaçlar, pediatrik yaş sınırı ve mg/kg doz (kilo varsa) |
| **OrganKontrol** | ilaçlar, lab (kreatinin, kilo, eGFR, ALT/AST, Child-Pugh) | Böbrek fonksiyonuna göre doz ayarı veya kontrendikasyon, hepatik uyarılar |
| **Mükerrer** | ilaçlar | Aynı etken madde veya aynı terapötik sınıf iki kez |

**Kural değerlendirme sırası:** Önce normalizasyon kalitesi kontrol edilir. Tanınmayan ilaç varsa bir "bilgi" bulgusu üretilir ve diğer modüller tanınan ilaçlarla devam eder.

### 4.5 Bilgi tabanı
- Merkezde **Postgres** (A2+); eczanede **salt okunur, imzalı paket** (SQLite veya JSON).
- Her kayıt şu alanları taşır: `kaynak`, `kaynak_referansı`, `geçerlilik_başlangıç`, `geçerlilik_bitiş`, `durum (taslak/onaylı/arşiv)`, `onaylayan_rol`, `sürüm`.

Şema için bkz. §5.3.

### 4.6 Sunum
- Üç seviye: **🔴 Engelleyici** (rapor geçersiz, ciddi etkileşim), **🟡 Dikkat** (doz ayarı, orta etkileşim), **ℹ️ Bilgi** (kontrol edilemedi, izlem önerisi).
- Her bulguda bir "Neden?" bağlantısı bulunur: kuralın metni, kaynağı ve geçerlilik tarihi.
- "Kontrol edilemedi" bulguları hiçbir zaman gizlenmez.
- Ekranda hasta kimliği alanı **yoktur**.

### 4.7 Kural editörü (merkez)
- Alan uzmanının kural girdiği web paneli. A1'de bunun yerine yapılandırılmış bir tablo (Sheets/CSV) kullanılır.
- **İki anahtar ilkesi:** Kuralı giren ile onaylayan farklı kişiler olur (klinik doğrulayıcı rolü).
- Her kural kaydedilirken kendi örnek vakalarıyla test edilir (bkz. §12).

**A1'de uygulanan biçim (2026-12):**
- Tablo: `kb/kaynak/sut-kurallari.csv` (`;` ayraçlı, UTF-8). Dönüştürücü: `scripts/kural-derle.mjs`. Sütun kılavuzu: `kb/kaynak/README.md`.
- Kural durumu: `ornek` → `taslak` → `onayli`. Taslak ve onaylı kurallarda SUT'tan birebir alıntı (`kaynak_metin`) zorunludur; onaylıda `onaylayan_rol` girenden farklı olmalıdır.
- Ekranda taslak kural bulguları "TASLAK — ONAYSIZ" rozetiyle gösterilir.
- Sistemin doğrulayamadığı şartlar (VEYA'lı laboratuvar kriterleri, heyet bileşimi, önceki tedavi geçmişi) `elle_kontrol` alanına yazılır. Eczacıya işaretlenecek kontrol listesi olarak çıkar; engelleyici üretmez.
- **AI taslak akışı:** SUT metni (mevzuat.gov.tr) indirilir, ilgili madde bulunur, AI kural satırı önerir; alıntı metinden program ile kesilir (yeniden yazılmaz). Satır `taslak` olarak girer ve insan onayı olmadan `onayli` olamaz (P2).

### 4.8 Veri hattı ve yayın
```
Dış kaynak indir → ayrıştır → ATC eşle → kural editörü kayıtlarıyla birleştir
  → şema doğrulama → altın vaka testleri → paket derle → imzala → sürüm yayınla
```
- Paket sürümü anlamsal değil tarih bazlıdır (`bt-2026.12.17-1`).
- Eczane uygulaması açılışta yeni paket olup olmadığını kontrol eder. İmza doğrulanmazsa paketi yüklemez ve eski paketle çalışır.
- Ekranda her zaman "Bilgi tabanı: bt-2026.12.17-1" görünür.

### 4.9 AI yardımcı (opsiyonel)
| Kullanım | İzinli mi? | Koşul |
|---|---|---|
| KÜB/SUT metninden kural **taslağı** çıkarma | Evet | Çevrimdışı çalışır, çıktısı "taslak" durumunda editöre düşer, insan onayı zorunludur |
| Bulgu açıklamasını sade dile çevirme | Evet | Girdisi yalnızca kural metni ve ilaç adlarıdır, hasta verisi gitmez |
| Uyarı üretme / "sorun yok" kararı | **Hayır** | P2 |
| Hasta verisini dış bir modele gönderme | **Hayır** | P1 |

---

## 5. Veri modeli

### 5.1 Vaka (motorun tek girdisi)
```ts
type Vaka = {
  degerlendirmeTarihi: string;          // reçete tarihi
  yas: { yil: number; ay?: number };
  cinsiyet?: "K" | "E";
  kiloKg?: number;
  ilaclar: Array<{
    urunId?: string;                    // eşlendiyse
    atc: string[];                      // kombine ürünlerde birden fazla
    ad: string;
    gucMg?: number;
    gunlukDozMg?: number | "bilinmiyor";
    kutu?: number;
    eslemeGuveni: number;               // 0–1
  }>;
  rapor?: {
    icd10: string[];
    hekimBrans?: string;
    baslangic?: string; bitis?: string;
    raporluDozlar?: Array<{ atc: string; gunlukDozMg: number }>;
  };
  lab?: { kreatininMgDl?: number; eGFR?: number; alt?: number; ast?: number; childPugh?: "A"|"B"|"C" };
};
```

### 5.2 Bulgu (motorun çıktısı)
```ts
type Bulgu = {
  seviye: "engelleyici" | "dikkat" | "bilgi";
  modul: "rapor" | "etkilesim" | "yas" | "organ" | "mukerrer" | "sistem";
  kuralId: string;                      // ör. SUT-RK-0042
  ilgiliIlaclar: string[];              // ATC
  mesaj: string;                        // eczacıya kısa cümle
  gerekce: string;                      // "Neden?" metni
  kaynak: { ad: string; referans: string; gecerlilik: string };
  oneri?: string;                       // ör. "Rapor dozu güncellenmeli"
};
```

### 5.3 Bilgi tabanı şeması (özet)

| Tablo | Ana alanlar |
|---|---|
| `urun` | barkod, ad, form, güç, ruhsat_durumu, sgk_odeme_durumu |
| `urun_etken` | urun_id, etken_madde_id, miktar_mg |
| `etken_madde` | id, ad, atc |
| `etkilesim` | atc_a, atc_b, seviye, mekanizma, öneri, kaynak, geçerlilik |
| `sut_kural` | id, durum, atc (veya ilaç grubu), min_güç, rapor_gerekli, rapor_türü, rapor branşları, raporlu/raporsuz reçete branşları, icd_listesi, raporlu doz, max_doz, max_kutu, max_süre_gün, yaş_şartı, lab şartları, elle kontrol maddeleri, sut_maddesi + alıntı, geçerlilik, giren/onaylayan rol |
| `yas_kural` | atc, yaş_alt, yaş_üst, seviye, öneri, kaynak |
| `organ_kural` | atc, parametre (eGFR/CrCl/Child-Pugh), eşik, eylem (doz %, kontrendike), kaynak |
| `test_vaka` | id, vaka_json, beklenen_bulgular_json, ilgili_kural_id |
| `degisiklik_log` | kayıt, eski, yeni, değiştiren_rol, onaylayan_rol, zaman |

### 5.4 Kural tanım biçimi (örnek)
> Aşağıdaki örnek **biçimi göstermek için uydurulmuştur**; gerçek bir SUT maddesi değildir.

```yaml
id: SUT-RK-0042
ad: "Örnek grup — uzman raporu şartı"
kapsam:
  atc_onek: ["X99"]            # örnek
kosullar:
  rapor_gerekli: true
  icd10_herhangi: ["E11"]
  hekim_brans_herhangi: ["Endokrinoloji", "İç Hastalıkları"]
  raporlu_doz_karsilar: true
  rapor_suresi_gun_max: 365
  yas_min: 18
seviye_ihlalde: engelleyici
mesaj: "Rapordaki tanı/branş bu ilacın SUT şartını karşılamıyor."
kaynak:
  ad: "SUT"
  referans: "Madde x.x.x"
  gecerlilik: { baslangic: "2026-01-01", bitis: null }
test_vakalari: [tv-0042-gecer, tv-0042-brans-hatali, tv-0042-doz-asimi]
```

Koşul sözlüğü kapalı ve sınırlıdır: yeni bir koşul türü eklemek geliştirici işidir, mevcut türlerle yeni kural yazmak alan uzmanı işidir. Bu ayrım, kural dilinin kontrolsüz büyümesini engeller.

---

## 6. Veri kaynakları ve lisans

| Kaynak | Ne için | Lisans / durum | Not |
|---|---|---|---|
| **SUT** (SGK) | Rapor kuralları | Resmi mevzuat, kamuya açık | Sık değişir; değişiklik takibi gerekir |
| **SGK EK-4/A ilaç listesi** | Ödeme durumu, barkod, eşdeğer grup | Kamuya açık | Periyodik güncellenir |
| **TİTCK ruhsatlı ürün listeleri** | Ürün → etken madde → ATC | Kamuya açık | ATC alanının kapsamı doğrulanmalı |
| **TİTCK KÜB/KT** | Doz, böbrek/karaciğer ayarı, kontrendikasyon | Kamuya açık metin | Yapılandırılmamış; AI taslak + insan onayı |
| **DDInter** | İlaç–ilaç etkileşim | Akademik, ücretsiz | **Ticari kullanım koşulları doğrulanmalı** |
| **Yaşlıda uygunsuz ilaç kriterleri** (Beers, STOPP/START) | Yaş kontrolü | Yayıncı telifli | Ticari üründe kullanım için izin gerekebilir |
| **Lexidrug** (eski adı Lexicomp) | Etkileşim, doz, organ ayarı | **Ticari lisans** | Ücretsiz modelde kullanılmaz (bkz. §6.1) |
| "Stanford" kaynağı | Henüz belirsiz | Belirsiz | Hangi kaynak kastedildiği netleştirilmeli |

**Not:** ABD NLM'nin RxNav etkileşim API'si 2024'te kapatıldı; ona güvenilmemeli.

**A1'de ilaç listesi:** Ürün → etken madde → ATC eşlemesi TİTCK "E-Reçete İlaç Listesi"nden `scripts/urun-derle.mjs` ile yerelde üretilir (`kb/yerel/`, depoya girmez). Yayındaki site listeyi depoda taşımaz: eczacı kendi indirdiği TİTCK dosyasını yükler, liste yalnız onun tarayıcısında tutulur. `kb/urunler.json` içindeki jenerik örnekler önde durur ve testlerde kullanılır.

**Kuralların durumu (17.12.2026):** 539 SUT rapor kuralı, 52 etkileşim, 50 böbrek/karaciğer/gebelik ve 18 yaş kuralı vardır. Hepsi **taslaktır**, onaylı kural yoktur. Eczacı onayı Kurallar sayfasındaki "Doğru / Hatalı" düğmeleriyle toplanır (bkz. §15).

**Strateji:** A1'de kamuya açık kaynaklar (SUT, EK-4/A, TİTCK) ile alan uzmanının girdiği kurallar kullanılır. Etkileşim verisinin lisansı netleşmeden ticari dağıtım yapılmaz.

### 6.1 Ücretsiz model kararı
Ürün şimdilik **tamamen ücretsizdir**: kullanıcıdan ücret alınmaz, ücretli veri kaynağı ve ücretli altyapı kullanılmaz.

| Kaynak | Ücretsiz modelde durumu |
|---|---|
| SUT, EK-4/A, TİTCK listeleri, KÜB/KT | ✅ Kullanılır (kamuya açık) |
| Alan uzmanının girdiği kurallar | ✅ Ana kaynak |
| DDInter | ✅ Kullanılabilir. Lisansı ticari olmayan kullanıma izin veriyorsa ücretsiz ürün bu kapsama girebilir; **lisans metni yine de okunmalı**. Atıf şartı varsa arayüzde kaynak gösterilir |
| Beers / STOPP-START | ⚠️ Ücretsiz üründe de yazılıma gömmek için yayıncı izni gerekebilir. İzin alınana kadar kriter metni kopyalanmaz; alan uzmanı kendi kurallarını yazar ve yalnızca kaynağa atıf yapar |
| Lexidrug | ❌ Kullanılmaz (ücretli lisans) |

**Dikkat:** "Ücretsiz" ile "ticari olmayan" her lisansta aynı anlama gelmez. İleride ücret, reklam, sponsorluk ya da şirket üzerinden dağıtım gündeme gelirse tüm lisanslar yeniden değerlendirilir.

**Altyapı (ücretsiz katmanlar):**
- Eczacı arayüzü: statik site (GitHub Pages / Cloudflare Pages / Netlify ücretsiz katmanı)
- Kural kaynağı (A1): depodaki CSV tablosu (`kb/kaynak/`), Excel ya da Google Sheets ile düzenlenir
- Merkez veritabanı (A2): Supabase ücretsiz katmanı (limitleri pilot için yeterli; aşılırsa yeniden değerlendirilir)
- Masaüstü (A3): Tauri ve yerel OCR motoru (açık kaynak)
- AI yardımcı: A1–A2'de kullanılmaz (ücretli API gerektirir). İhtiyaç olursa yerel/açık modeller değerlendirilir.

---

## 7. Dağıtım modeli

| Seçenek | Artı | Eksi |
|---|---|---|
| **A. Yerel motor + merkezden paket** (önerilen) | Hasta verisi eczaneden çıkmaz; çevrimdışı çalışır; hızlıdır | Paket dağıtımı ve sürüm yönetimi gerekir |
| B. Bulut API | Güncellemesi tek noktadan; kurulum yok | Kimliksiz de olsa veri dışarı çıkar; her eczacıya açıklanması gerekir; internet bağımlılığı |
| C. Tamamen yerel, elle güncelleme | En basit kurulum | Güncel olmayan kural riski yüksek |

**A1'de:** Statik web uygulaması. Arayüz sade, düz bir iş programı görünümündedir; bileşenler kendi küçük kodumuzdur (`apps/web/src/ui/bilesenler.tsx`), arayüz kütüphanesi kullanılmaz. Motor ve bilgi tabanı (JSON) tarayıcıda çalışır. Sunucu gerekmez.
**A3'te:** Ekran okuma için aynı arayüzü sarmalayan bir masaüstü uygulaması (Tauri).

---

## 8. Güvenlik ve KVKK

- **Veri minimizasyonu:** Yalnızca yaş, cinsiyet (opsiyonel), kilo (opsiyonel), ilaçlar, rapor tanı/branş/doz ve lab değerleri işlenir.
- **Kalıcılık yok:** Vaka bellekte değerlendirilir; geçmiş tutulmaz. İleride "son 10 vaka" gibi bir özellik istenirse yalnızca yerelde, şifreli ve kısa süreli tutulur.
- **Telemetri:** Yalnızca anonim kullanım sayaçları toplanır (ör. "rapor modülü kaç kez engelleyici bulgu üretti"). Vaka içeriği gönderilmez.
- **Paket bütünlüğü:** Bilgi tabanı paketleri imzalıdır; imzası doğrulanmayan paket yüklenmez.
- **Kimliksiz veri bile yeniden tanımlanabilir:** Nadir ilaç kombinasyonu, yaş ve konum birlikte bir kişiyi işaret edebilir. Bu, B seçeneğinin (bulut) neden tercih edilmediğinin bir gerekçesidir.
- **Hukuki görüş:** A3 (ekran okuma) öncesinde KVKK açısından hukuk danışmanı görüşü alınmalı.

---

## 9. Hata ve belirsizlik yönetimi

| Durum | Sistem davranışı |
|---|---|
| İlaç tanınmadı | ℹ️ "X tanınmadı, bu ilaç için kontrol yapılamadı" |
| Eşleme güveni düşük (< eşik) | Eczacıdan seçim istenir; otomatik eşleme yapılmaz |
| Doz ayrıştırılamadı | Doz kuralları için ℹ️ "kontrol edilemedi" |
| Kural ilgili tarih için geçerli değil | Kural uygulanmaz; tarihe uygun sürüm aranır |
| Bilgi tabanı X günden eski | Ekranda sarı uyarı bandı |
| Rapor bilgisi girilmedi ama ilaç rapor gerektiriyor | 🟡 "Bu ilaç rapor gerektirir; rapor bilgisi girilmedi" |

---

## 10. Teknoloji yığını

| Katman | A1 (MVP) | A2+ |
|---|---|---|
| Dil | TypeScript (tüm katmanlarda) | Aynı |
| Kural motoru | Bağımsız paket, saf fonksiyonlar | Aynı paket, hem tarayıcıda hem sunucuda test edilir |
| Arayüz | React + Vite, statik | Aynı + Tauri masaüstü sarmalayıcı (A3) |
| Bilgi tabanı (kaynak) | Yapılandırılmış tablo (Sheets/CSV) | Postgres (Supabase) + kural editörü paneli |
| Bilgi tabanı (dağıtım) | JSON | SQLite veya sıkıştırılmış JSON, imzalı |
| Test | Vitest + altın vaka seti | + kural başına otomatik test (CI) |
| OCR (A3) | — | Yerel OCR motoru (bulut OCR yok) |

### Klasör yapısı (monorepo)

> A1 iskeletinde sadeleştirmeler: `packages/schema` yerine tipler `packages/engine/src/types.ts` içinde; `kb-builder` yerine bilgi tabanı doğrudan `kb/*.json` + `kb/index.ts`. Kural sayısı büyüyünce aşağıdaki hedef yapıya ayrılır.

```
eczay/
├─ packages/
│  ├─ engine/            # kural motoru (saf, bağımsız)
│  │  ├─ src/modules/    # rapor, etkilesim, yas, organ, mukerrer
│  │  ├─ src/normalize/  # ilaç, doz, ICD
│  │  ├─ src/pii/        # PII filtresi
│  │  └─ test/
│  ├─ schema/            # Vaka, Bulgu, kural tipleri + doğrulayıcılar
│  └─ kb-builder/        # kaynakları indirir, birleştirir, test eder, paketler
├─ apps/
│  ├─ web/               # eczacı arayüzü
│  ├─ editor/            # kural editörü (A2)
│  └─ desktop/           # Tauri sarmalayıcı (A3)
├─ kb/
│  ├─ rules/             # YAML kurallar (A1'de tablodan üretilir)
│  ├─ golden-cases/      # altın test vakaları
│  └─ sources/           # indirilen ham kaynaklar (git dışı)
└─ docs/
   └─ ARCHITECTURE.md
```

---

## 11. Düzenleyici çerçeve

- Klinik karar destek yazılımları, Türkiye Tıbbi Cihaz Yönetmeliği'ne (AB MDR ile uyumlu) göre **tıbbi cihaz yazılımı** sayılabilir. Hastaya özgü öneri ürettikçe bu ihtimal artar.
- **A1–A2 konumlandırması:** "Eczacıya mevzuat (SUT) uyum kontrolü ve bilgi kaynağı gösterimi; nihai karar eczacıdadır." Rapor/SUT kontrolü idari bir uyum işlevidir ve en düşük risk bu taraftadır.
- **A4 (hekime öneri) öncesinde:** Mevzuat danışmanlığı ve TİTCK süreci netleşmeden başlanmamalı. Bu noktada Sağlık Bakanlığı veya TİTCK tarafıyla temas kurulması gerekir.
- Her ekranda sabit bir uyarı yer alır: "Karar destek aracıdır; mesleki değerlendirmenin yerine geçmez."

---

## 12. Test ve doğrulama stratejisi

1. **Birim testleri:** Normalizasyon (doz ayrıştırma, barkod eşleme) ve her modül için.
2. **Kural başına test vakası:** Her kural en az bir "geçer" ve bir "ihlal" vakasıyla gelir. Testi olmayan kural yayına giremez.
3. **Altın vaka seti:** Alan uzmanının hazırladığı, gerçek reçetelerden **kimliksizleştirilmiş** 100+ vaka ve her biri için beklenen bulgular. Her paket yayınından önce çalışır.
4. **PII sızıntı testi:** Bilinen PII içeren girdilerle `Vaka` nesnesinde PII kalmadığı doğrulanır.
5. **Saha ölçümü (A2):** Pilot eczanede şu metrikler izlenir:
   - Yakalanan gerçek hata sayısı (asıl başarı metriği)
   - Yanlış pozitif oranı (uyarı yorgunluğunun göstergesi; hedef < %10)
   - Vaka başına süre (hedef < 30 sn)

---

## 13. Yol haritası

| Aşama | Süre (tahmini) | Çıktı | Başarı ölçütü |
|---|---|---|---|
| **A0: Hazırlık** | 1 hafta | En sık rapor hatası yapılan 30–50 ilacın listesi ve SUT kuralları (tablo) + 30 altın vaka | Liste alan uzmanınca onaylı |
| **A1: MVP** | 2–3 hafta | Web arayüz + rapor kontrolü + temel etkileşim + yaş kontrolü, manuel giriş | Altın vakaların ≥ %90'ında doğru sonuç |
| **A2: Pilot** | 4–6 hafta | Tek eczanede gerçek kullanım, kural editörü, Postgres, imzalı paket | Haftalık yakalanan gerçek hata sayısı; yanlış pozitif < %10 |
| **A3: Genişleme** | 2–3 ay | Masaüstü uygulama + ekran okuma, böbrek/karaciğer modülü, kapsam 200+ ilaç | Birden çok pilot eczane |
| **A4: Hekim tarafı** | Belirsiz | Lab sonucuna göre öneri | Düzenleyici süreç tamamlanmadan başlanmaz |

**Eşleme eşiği kuralı:** Bulanık eşlemede güven 0,9'un altındaysa otomatik seçim yapılmaz (A1 varsayılanı; pilotta ayarlanır).

---

## 14. Riskler

| Risk | Etki | Önlem |
|---|---|---|
| Yanlış "sorun yok" sonucu | Yüksek | P7 (güvenli varsayılan), altın vaka seti, kaynak gösterimi |
| Uyarı yorgunluğu | Yüksek | Seviyelendirme, yanlış pozitif takibi, kural ince ayarı |
| SUT değişikliğinin kaçırılması | Yüksek | Değişiklik takibi, tarihli kurallar, eski paket uyarısı |
| Etkileşim verisinin lisans sorunu | Orta–Yüksek | Ticari dağıtımdan önce lisans netleştirme |
| Normalizasyon hataları (yanlış ürün eşleme) | Yüksek | Barkod öncelikli eşleme, düşük güvende kullanıcı onayı |
| Ekran okumanın KVKK veya yazılım lisansı sorunu | Orta | Yerel işleme, hukuki görüş, resmi entegrasyon arayışı |
| Tıbbi cihaz kapsamına girme | Orta | A1–A2 konumlandırması, A4 öncesi mevzuat danışmanlığı |

---

## 15. Açık kararlar (onay bekliyor)

Aşağıdakiler bu dokümanda **önerilmiş ama henüz onaylanmamış** kararlardır:

1. **Kuralların onayı (en önemlisi):** 539 SUT kuralı ve 120 klinik kural taslak. Eczacı Kurallar sayfasında her kuralı "Doğru" ya da "Hatalı + not" diye işaretler, indirdiği CSV dosyası kurallara işlenir; onaylananlar `onayli` olur. Onaya kalan açık sorular: [eczaciya-sorulacaklar.md](eczaciya-sorulacaklar.md) ve [araştırma notu](arastirma/eczaci-sorulari-arastirma.md).
2. **Dağıtım modeli:** A (yerel motor + merkezden paket) önerildi. Şu an motor ve kurallar statik sitenin içinde, tarayıcıda çalışıyor.
3. **Ortak anahtar:** ATC kodu. Uygulamada kullanılıyor; onay bekliyor.
4. **Teknoloji:** TypeScript + React/Vite uygulandı. A2'de Supabase Postgres önerildi.
5. **Etkileşim kaynağı:** DDInter yalnız yerelde geliştirme için kullanılıyor (CC BY-NC-SA 4.0); yayına ve depoya girmiyor. Yayındaki 52 etkileşim kuralı elle yazıldı.
6. **MVP ilaç kapsamı:** İlk öneri 30–50 ilaçtı; SUT 4.2 ve EK-4/E, EK-4/F'nin tamamı girildi (539 kural).
7. **Eşleme güven eşiği:** 0,9 (uygulamada).
8. **"Stanford" kaynağı:** Hangi kaynak kastedildiği netleştirilmeli.

**Kesinleşen kararlar:**
- ✅ **Ücretsiz model:** Ürün şimdilik ücretsiz; ücretli kaynak ve altyapı kullanılmaz (bkz. §6.1).
- ✅ **A1 kural kaynağı:** CSV tablosu → JSON derleme (`kb/kaynak/`, `npm run kb:derle`).
- ✅ **İlaç listesi depoda yok:** TİTCK listesi ve barkodlar yayınlanmaz; eczacı kendi dosyasını yükler.

---

## 16. Sözlük

| Terim | Anlamı |
|---|---|
| **SUT** | Sağlık Uygulama Tebliği; SGK'nın ödeme ve rapor kurallarını belirleyen mevzuat |
| **EK-4/A** | SGK'nın bedeli ödenecek ilaçlar listesi |
| **KÜB / KT** | Kısa Ürün Bilgisi / Kullanma Talimatı |
| **ATC** | Anatomik Terapötik Kimyasal sınıflandırma kodu |
| **ICD-10** | Uluslararası hastalık sınıflandırma kodu |
| **eGFR / CrCl** | Böbrek fonksiyonu ölçüleri |
| **Child-Pugh** | Karaciğer fonksiyon sınıflaması |
| **PII** | Kişiyi tanımlayabilen bilgi |
| **Altın vaka** | Beklenen sonucu uzmanca belirlenmiş test vakası |
