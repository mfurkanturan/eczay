# Tasarım eleştirisi: Reçete Kontrol ekranı (mevcut hâl)

Kapsam: `apps/web` — 2026-12-17 yerel sürüm. Kullanıcı: eczane tezgâhında saniyeler içinde karar veren eczacı.
Yöntem: `/design-critique` çerçevesi + tarayıcıda ölçüm (kontrast, hedef boyu, etiket).

## Genel izlenim
Kural şeffaflığı (rozet, kaynak, birebir SUT alıntısı, elle kontrol listesi) güçlü. En büyük sorun **sonucun formun altında kalması**: eczacı kararı görmek için her seferinde ekranın sonuna kaydırmak zorunda.

## Kullanılabilirlik

| Bulgu | Önem | Öneri |
|---|---|---|
| Sonuç bölümü formun en altında; geniş ekranda bile 1–2 ekran aşağıda | 🔴 Kritik | Masaüstünde iki sütun (solda vaka, sağda yapışkan sonuç); mobilde üstte yapışkan özet şeridi ("1 engelleyici · 3 elle kontrol") |
| Gerçek kullanımda ana giriş "Ekrandan yapıştır"; şu an ilaç tablosunun altında katlanmış | 🟡 Orta | Giriş yöntemini sekme yap: "Yapıştır" / "Elle gir"; yapıştır varsayılan |
| Bulgu başlığında teknik kimlik (`SUT-4.2.38-4-DPP4/brans`) ilk sırada | 🟡 Orta | Kimliği "Neden?" içine taşı; başlıkta ilaç adı + tek cümle |
| SUT alıntısı 12 px, kaydırmalı kutuda; uzun metin okunmuyor | 🟡 Orta | 14 px, ilgili cümleyi vurgula, tam metni "tamamını göster" ile aç |
| Rapor ve laboratuvar alanları her vakada görünüyor/katlanıyor; hangi ilacın neye ihtiyaç duyduğu belli değil | 🟢 Küçük | Seçilen ilaçların kuralları rapor/lab istiyorsa ilgili bölüm otomatik açılsın, istemiyorsa sönük kalsın |
| Uyarı şeridi 3 satır, her ekranda tekrar okunuyor | 🟢 Küçük | Tek satır + "ayrıntı" bağlantısı |

## Görsel hiyerarşi
- **Gözün ilk gittiği yer:** sarı uyarı şeridi ve "Reçete Kontrol" başlığı — doğru değil; karar (engelleyici sayısı) olmalı.
- **Okuma akışı:** form → sonuç doğrusal; tekrar eden kontrollerde form bilgisi zaten biliniyor, sonuç aranıyor.
- **Vurgu:** Engelleyici sol kırmızı çizgi iyi; ama "dikkat" ve "bilgi" aynı kart biçiminde, ayırt etmek renge kalıyor (renk körlüğü). İkon eklenmeli.

## Tutarlılık

| Öğe | Sorun | Öneri |
|---|---|---|
| Yazı boyları | 11 / 12 / 13 / 14 / 16 / 20 px karışık; ölçek yok | 4 kademeli ölçek: 12 · 14 · 16 · 20 |
| Boşluklar | Kartlar arası ve form satırları arası farklı | 4 px tabanlı boşluk ölçeği (tasarım belirteçleri) |
| Rozetler | Seviye rozetleri ile durum rozeti (TASLAK) aynı biçimde | Seviye = dolu, durum = çerçeveli |
| Düğmeler | "+ İlaç ekle" ikincil, "Ayrıştır ve ekle" pasifken çok soluk | Birincil/ikincil/pasif durumları tek bileşenden |

## Erişilebilirlik (ölçüm)
- **Kontrast:** gövde 5,27:1, etiket 5,65:1, rozet 4,92:1, "Neden?" 4,63:1 → AA geçiyor ama küçük yazılarda sınırda.
- **Hedef boyu:** onay kutuları **13 px**, "Ekrandan yapıştır"/"Laboratuvar" özetleri **19 px**, "Neden?" **17 px**, satır silme **31 px** → 24 px (WCAG 2.2 AA 2.5.8) altında. Kalabalık tezgâhta, eldivenle dokunmada sorun.
- **Etiketler:** ilaç satırındaki **4 alan** erişilebilir ada sahip değil (yalnızca tablo başlığı var) → ekran okuyucu "metin kutusu" diyor.
- **Metin:** 11 px birim yazısı ve 12 px alıntı okunabilirlik için küçük.

## İyi olanlar
- Hasta kimliği alanının hiç olmaması ve bunun başlıkta söylenmesi güven veriyor.
- Taslak kuralların "TASLAK — ONAYSIZ" rozeti ve birebir SUT alıntısı: eczacı kurala neden uyulduğunu görebiliyor.
- "Elle kontrol edilecekler" sayaçlı liste: sistemin bilmediğini açıkça söylüyor (P7).
- Ürün eşlemesinin satırın altında ✓ ile gösterilmesi.

## Öncelikli öneriler
1. **Sonucu görünür yap** — iki sütun + yapışkan özet. Kararı aramak yerine görmek.
2. **Bileşen tabanına geç** — erişilebilir Checkbox/Select/Tabs/Collapsible (24 px+ hedef, etiket, klavye) ve tek tasarım belirteci seti; elle CSS'te bunların hepsini tek tek düzeltmek pahalı. Bu yüzden kütüphane karşılaştırması yapılıyor (bkz. `02-kutuphane-karsilastirma.md`).
3. **Bulgu kartını sadeleştir** — ilaç + tek cümle + seviye ikonu; kimlik ve alıntı "Neden?" içinde, alıntı 14 px.

## Sonradan verilen karar

Yukarıdaki eleştiri arayüzün ilk hâlini anlatır ve kayıt olarak korunur. Düzen önerileri (iki sütun, dar ekranda yapışkan özet, giriş yöntemi sekmeleri) güncel arayüzde vardır; sekmelerde varsayılan "Yapıştır" değil "İlaç listesi"dir.

2 numaralı öneride öngörülen kütüphaneye geçiş yerine, arayüz sade ve düz bir iş programı görünümünde, kendi küçük bileşenleriyle (`apps/web/src/ui/bilesenler.tsx`) yazıldı. Ayrıntı: `02-kutuphane-karsilastirma.md`.
