# eczay: Reçete Kontrol (MVP iskeleti)

Eczacı için kurala dayalı karar destek aracı: **rapor uygunluğu (SUT)**, **ilaç etkileşimi**, **yaş uygunluğu** ve **mükerrer etken madde** kontrolü.
Mimari: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

> ⚠️ SUT kuralları gerçek SUT metninden çıkarılmış **taslaklardır** ve alan uzmanı onayından geçmemiştir. Onaylı SUT kuralı **yoktur** (10 kuralın 10'u taslak). Etkileşim ve yaş kuralları yalnızca **biçim örneğidir**. Gerçek reçete kararı için kullanılamaz.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # kural tablosu kontrolü + motor + altın vaka testleri
npm run kb:derle   # kb/kaynak/sut-kurallari.csv → kb/sut-kurallari.json
node scripts/urun-derle.mjs   # TİTCK ilaç listesi (xlsx) → kb/yerel/urunler-titck.json
npm run typecheck
npm run build      # apps/web/dist → statik site, sunucu gerekmez
```

## Yapı

```
packages/engine/     Kural motoru (saf TypeScript, arayüzden bağımsız)
  src/types.ts         Vaka, Bulgu, bilgi tabanı tipleri
  src/vaka.ts          HamVaka → Vaka (PII beyaz liste filtresi + normalizasyon)
  src/normalize.ts     Ürün eşleme (güven eşiği 0,9), doz ayrıştırma
  src/yapistir.ts      Ekrandan yapıştırılan metni ayrıştırır, kimlik satırlarını atar
  src/modules/         rapor · etkilesim · yas · mukerrer
  src/motor.ts         degerlendir(vaka, bt) → Bulgu[]
  test/                Birim testleri + altın vaka seti
apps/web/            Eczacı arayüzü (React + Vite + Tailwind). Hasta kimliği alanı yoktur.
  src/sayfalar/        Reçete Kontrol, Kurallar, Hakkında
  src/ui/bilesenler.tsx  Kendi küçük bileşenlerimiz (yerel HTML öğeleri), arayüz kütüphanesi yok
  src/tema.css         Tasarım belirteçleri (renkler, yazı tipi)
apps/ui-lab/         Kütüphane karşılaştırma laboratuvarı (siteye girmez): npm run dev -w @eczay/ui-lab
kb/                  Bilgi tabanı (A1: JSON)
  urunler.json         Elle yazılmış jenerik örnek ürünler (testler bunları kullanır)
  urunler-titck.json   TİTCK ilaç listesinden üretilir, elle düzenlenmez
  sources/             İndirilen ham kaynaklar (TİTCK xlsx)
  etkilesimler.json    İkili etkileşim kuralları
  kaynak/              SUT kural tablosu (CSV, tek doğru kaynak) + kullanım kılavuzu
  sut-kurallari.json   Rapor kuralları (CSV'den üretilir, elle düzenlenmez)
  yas-kurallari.json   Yaş kuralları
  golden-cases/        Altın vakalar (her kuralın en az bir vakası olmak zorunda)
scripts/             kural-derle.mjs (SUT tablosu), urun-derle.mjs (ilaç listesi)
docs/                Mimari doküman; tasarim/ altında arayüz eleştirisi ve kütüphane karşılaştırması
```

## Arayüz

Sade, düz bir iş programı görünümü: açık zemin, ince çizgi, tek vurgu rengi; degrade, gölge ve süs yok. Bileşenler `apps/web/src/ui/bilesenler.tsx` içinde yerel HTML öğeleriyle yazılmıştır. Önceki kütüphane karşılaştırması ve sonradan verilen karar: [docs/tasarim/02-kutuphane-karsilastirma.md](docs/tasarim/02-kutuphane-karsilastirma.md).

## İlaç listesi

Ürün → etken madde → ATC eşlemesi TİTCK "E-Reçete İlaç Listesi"nden üretilir. Güncellemek için yeni dosyayı `kb/sources/titck-ilac-listesi.xlsx` olarak koyup `node scripts/urun-derle.mjs` çalıştırın (başka bir dosya yolu da verilebilir). Ürün gücü yalnızca addan güvenle okunabildiğinde doldurulur; emin olunamayan durumda 0 (bilinmiyor) kalır.

## Kural eklemek (alan uzmanı için)

**SUT kuralları:** `kb/kaynak/sut-kurallari.csv` tablosunu Excel veya Google Sheets ile düzenleyin. Sütunların anlamı ve kaydetme biçimi: [kb/kaynak/README.md](kb/kaynak/README.md).

1. Satırı ekleyin. `kaynak_metin` sütununa SUT'tan kelimesi kelimesine alıntı koyun. Durum `taslak` olsun.
2. `npm run kb:derle`: tablo doğrulanır, JSON üretilir.
3. `kb/golden-cases/altin-vakalar.json` dosyasına kuralın **geçen** ve **ihlal eden** en az birer vakasını ekleyin.
4. `npm test`: vakası olmayan kural testten geçmez.
5. Başka bir rol SUT metniyle karşılaştırıp onaylayınca `durum=onayli` ve `onaylayan_rol` doldurulur.

**Etkileşim ve yaş kuralları:** şimdilik doğrudan `kb/etkilesimler.json` ve `kb/yas-kurallari.json` (`ornek` alanını kaldırın, `kaynak.referans` doldurun).

## Mevcut SUT taslakları

| Kural | Kapsam | SUT |
|---|---|---|
| `SUT-4.2.28-A1-STATIN` | Statinler, yetişkin | 4.2.28.A-1 |
| `SUT-4.2.28-A1-YD-*` | Yüksek doz statin (rosuva ≥20, atorva/simva/prava ≥40, fluva ≥80 mg) | 4.2.28.A-1(4) |
| `SUT-4.2.15-A-KLOP` | Klopidogrel | 4.2.15.A |
| `SUT-4.2.15-D-YOAK` | Rivaroksaban, apiksaban, edoksaban, dabigatran | 4.2.15.D-1, D-2 |
| `SUT-4.2.38-4-DPP4` | DPP-4 inhibitörleri | 4.2.38(4) |
| `SUT-4.2.38-6-SGLT2` | Dapagliflozin, empagliflozin | 4.2.38(6), 4.2.74 |

Hepsi **taslaktır**; her satırın `not` sütununda alan uzmanının bakması gereken belirsizlikler yazılıdır.

## Bulgu kimlikleri

| Önek | Modül |
|---|---|
| `SUT-…/rapor-yok, tur, icd, brans, recete-brans, sure, sure-max, doz, max-doz, kutu, yas, lab-N` | Rapor kontrolü |
| `SUT-…/elle-N` | Elle kontrol listesi maddesi (sistem doğrulayamaz) |
| `SUT-…/…-yok` | Eksik veri: "kontrol edilemedi" (bilgi) |
| `ETK-…` | Etkileşim |
| `YAS-…` | Yaş |
| `MUK/<ATC>` | Mükerrer etken madde |
| `SIS/taninmadi, belirsiz, yas-yok` | Güvenli varsayılan (P7) |

## İlaç listesi

Site 30 örnek ilaçla açılır. Tam liste için TİTCK'nin Excel dosyası "İlaç listesi yükle" düğmesiyle seçilir; dosya cihazdan çıkmaz. Liste depoda tutulmaz.
