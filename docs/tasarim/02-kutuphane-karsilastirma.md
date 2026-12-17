# Arayüz kütüphanesi karşılaştırması

Tarih: 2026-12-17. Laboratuvar: `apps/ui-lab` (`npm run dev -w @eczay/ui-lab`, http://localhost:5174).
Dört ücretsiz (MIT/Apache) seçenekle **aynı ekran** yapıldı: iki sütun + yapışkan sonuç, giriş yöntemi sekmeleri, rapor türü seçimi, seviye ikonlu bulgu kartları, katlanır "Neden?", elle kontrol listesi. Veri sabit; ikonlar hepsinde lucide-react.

## Ölçümler

| | shadcn/ui (Radix + Tailwind) | Mantine 8 | React Aria Components (+ Tailwind) | Chakra UI 3 |
|---|---|---|---|---|
| Sayfa toplamı (JS+CSS, gzip) | **99,7 KB** | 131,7 KB | 117,2 KB | 134,9 KB |
| Kütüphane payı (≈ toplam − React ve ortak kod) | **≈ +50 KB** | ≈ +83 KB | ≈ +68 KB | ≈ +86 KB |
| Mevcut uygulama (motor + bilgi tabanı dahil) | 63,9 KB | | | |
| 24 px altı dokunma hedefi | yok | yok | yok¹ | onay kutusu 20 px |
| Etiketsiz form alanı | yok | yok² | yok | yok |
| "Neden?" `aria-expanded` | ✔ | ✔ (elle eklendi) | ✔ (yerleşik, başlık içinde) | ✔ |
| Türkçe büyük harf (İ) | — | ✔ (`lang="tr"` ile) | — | — |
| Görünüm kimin | **Bizim** (kod depoda) | Kütüphanenin teması | Bizim | Kütüphanenin teması |
| Çalışma zamanı CSS-in-JS | yok | yok (statik CSS) | yok | **var** (Emotion) |
| React 18 desteği | ✔ | yalnız 8.x (9.x React 19 istiyor) | ✔ | ✔ |
| Tarih alanı (tr-TR) | yerel `<input type=date>` | ek paket (@mantine/dates + dayjs) | **yerleşik DatePicker, tr-TR yerelleştirme** | yerel |

¹ Ölçüm aracı 13 px gizli yerel girişleri yakaladı; görünen kutular 24 px. ² Otomatik boyutlanan metin alanının gizli kopyası, yanlış pozitif.

Görsel olarak dördü de aynı düzeni tutarlı biçimde çizdi; fark ayrıntıda: Mantine ve Chakra'nın rozetleri 11–12 px büyük harf (kalabalık ekranda okunması zor), shadcn/Aria sürümünde rozetleri biz belirliyoruz.

## Karar: hangi iş için hangisi

| İhtiyaç | Seçim | Neden |
|---|---|---|
| Temel bileşenler (düğme, kart, rozet, girdi, onay kutusu, seçim, sekme, katlanır) | **shadcn/ui yaklaşımı: Radix + Tailwind + cva** | En küçük paket; kod depoda olduğu için eczane ekranına göre (büyük hedef, renk körlüğü için ikon) istediğimiz gibi değişir; çalışma zamanı CSS yok; tek tasarım belirteci dosyası |
| İkonlar | **lucide-react** | Ağaç sallama ile yalnız kullanılan ikon pakete girer (~0,3 KB/ikon) |
| Tarih seçici | Şimdilik **yerel `<input type="date">`** | React Aria DatePicker Türkçe yerelleştirmede en iyisi ama tek alan için ~+60 KB. Eczacılar tarih yazmakta zorlanırsa yalnız o alan için eklenir |
| Mantine | Kullanılmaz | Hızlı başlangıç sağlıyor ama tema kütüphaneye bağlı, React 19'a geçmeden güncellenemiyor |
| Chakra UI | Kullanılmaz | En büyük paket, çalışma zamanı Emotion, onay kutusu hedefi küçük |

Seçimin bedeli: shadcn bileşenleri paket olarak güncellenmez; kod bizde olduğu için bakımı da bizde. Bileşen sayısı az (≈10) olduğundan kabul edilebilir.

## Onay bekliyor
- Kütüphane seçimi (shadcn yaklaşımı) bu ölçümlere dayanarak benim verdiğim karar.
- Ana renk olarak koyu deniz yeşili (#0f766e) seçildi; eczane/sağlık çağrışımı ve beyaz yazıyla 5,5:1 kontrast.
- Laboratuvar (`apps/ui-lab`) depoda kalıyor; ana derlemeye ve siteye girmiyor. İstenirse silinebilir.

## Sonradan verilen karar

Yukarıdaki "Karar" ve "Onay bekliyor" bölümleri geçerliliğini yitirdi; karşılaştırma ve ölçümler kayıt olarak korunur.

- Ana uygulamada (`apps/web`) arayüz kütüphanesi **kullanılmıyor**. Radix, cva, clsx, tailwind-merge ve lucide-react bağımlılıkları kaldırıldı.
- Görünüm sade, düz bir iş programı: açık zemin, ince çizgi, tek vurgu rengi; degrade, gölge ve süs yok.
- Bileşenler yerel HTML öğeleriyle `apps/web/src/ui/bilesenler.tsx` içinde; renkler `apps/web/src/tema.css` içinde. Ana renk artık mavi (#0969da), deniz yeşili (#0f766e) değil.
- Tarih alanı yerel `<input type="date">` olarak kaldı.
- `apps/ui-lab` depoda duruyor, kendi bağımlılıklarını kullanıyor ve ana derlemeye girmiyor.

Tablodaki "Mevcut uygulama 63,9 KB" ölçümü de eskidir. Güncel derleme, TİTCK ilaç listesi dahil, gzip ile yaklaşık 245 KB'dir (JS 241 KB + CSS 4,3 KB).
