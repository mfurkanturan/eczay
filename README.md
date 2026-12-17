# eczay: Reçete Kontrol (MVP iskeleti)

Eczacı için kurala dayalı karar destek aracı: **rapor uygunluğu (SUT)**, **ilaç etkileşimi**, **yaş uygunluğu** ve **mükerrer etken madde** kontrolü.
Mimari: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

> ⚠️ `kb/` içindeki tüm kurallar **biçim örneğidir**. Gerçek SUT maddesi değildir ve klinik olarak doğrulanmamıştır.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # motor + altın vaka testleri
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
apps/web/            Eczacı arayüzü (React + Vite). Hasta kimliği alanı yoktur.
kb/                  Bilgi tabanı (A1: JSON)
  urunler.json         Ürün → etken madde → ATC
  etkilesimler.json    İkili etkileşim kuralları
  sut-kurallari.json   Rapor kuralları
  yas-kurallari.json   Yaş kuralları
  golden-cases/        Altın vakalar (her kuralın en az bir vakası olmak zorunda)
docs/                Mimari doküman
```

## Kural eklemek (alan uzmanı için)

1. İlgili JSON dosyasına kuralı ekleyin (`ornek` alanını kaldırın, `kaynak.referans` alanına gerçek SUT maddesini / KÜB bölümünü yazın).
2. `kb/golden-cases/altin-vakalar.json` dosyasına kuralın **geçen** ve **ihlal eden** en az birer vakasını ekleyin.
3. `npm test`: testi olmayan kural test aşamasını geçemez.

İleride bu adım Google Sheets → JSON derleme scriptine ve kural editörüne taşınacak (ARCHITECTURE §4.7, §4.8).

## Bulgu kimlikleri

| Önek | Modül |
|---|---|
| `SUT-…/rapor-yok, icd, brans, sure, sure-max, doz, yas` | Rapor kontrolü |
| `SUT-…/…-yok` | Eksik veri: "kontrol edilemedi" (bilgi) |
| `ETK-…` | Etkileşim |
| `YAS-…` | Yaş |
| `MUK/<ATC>` | Mükerrer etken madde |
| `SIS/taninmadi, belirsiz, yas-yok` | Güvenli varsayılan (P7) |
