# Eczacı soruları: kaynak araştırması

Tarih: 17.12.2026. Kaynak: yerel SUT tam metni (son değişiklikler dahil), SUT EK-4/E ve EK-4/F alıntıları, yan dal listesi için ikincil web kaynağı.
Soru listesi: [eczaciya-sorulacaklar.md](../eczaciya-sorulacaklar.md).

**Durum (17.12.2026, uygulandı):** 1. bölüm tablo satırlarıyla tek tek karşılaştırıldı. Gerçekten değişen 7 konu (testleri `packages/engine/test/arastirma-duzeltmeleri.test.ts`):
- Nebül LABA ürünleri branş kısıtından çıkarıldı (ad ile hariç).
- Osteoporoz zoledronik asidi (M05BA08) bifosfonat kuralına eklendi; 4 mg kanser formu hariç.
- Süresi boş 21 onkoloji kurul kuralına en fazla 366 gün verildi.
- Hepatit B kuralına "HIV için yazıldıysa" sorusu eklendi.
- Roksadustat reçete sorusu diyaliz türüne göre yazıldı.
- Çocuk Ürolojisi artık Çocuk Sağlığı'na değil Üroloji ve Çocuk Cerrahisi'ne bağlı.
- "KBB" ve "Plastik, Rekonstrüktif ve Estetik Cerrahi" eş adları eklendi.

Tablodaki diğer satırlar kuralda zaten vardı. Araştırma, soru listesindeki eski metne göre öneri yapmıştı; bu satırlara dokunulmadı:
- Diyaliz ilaçlarında branş engeli yok, sertifika zaten soruluyor.
- Trastuzumab, bevasizumab, kanakinumab/anakinra, bosentan, glukagon, pentosan, pemetreksed ve anagrelid soruları maddeyle aynı.
- Ribavirin hepatit C kuralına girmiyor.
- Akne kremi zaten ad ile hariç.

Bilerek değiştirilmeyenler:
- **SGLT2 4.2.74:** rapor zorunlu yapılmadı, çünkü aynı ilaç diyabette raporsuz da yazılıyor; şart soru olarak kalıyor.
- **LABA'daki İmmünoloji dalları:** listeden çıkarılmadı, çünkü bu dallar yan dal olarak İç Hastalıkları yetkisini taşıyor (4.1.1(7)).
- **Aile hekimi:** ekranda ayrı bir "pratisyen" seçeneği yok, bu yüzden değişiklik gerekmedi.

Güven: **kesin** = madde metni açık · **olası** = yorum ya da ikincil kaynak · **bulunamadı** = eczacıya sorulmalı.

## 1. Kesin: araştırmanın önerdiği düzeltmeler (yapılanlar yukarıda)

| Konu (kural) | Bulunan | Kaynak | Öneri |
|---|---|---|---|
| Nebül bronş açıcılar (`SUT-4.2.24-LABA`) | Astım/KOAH'ta nebül formu tüm hekimler raporsuz en fazla 1 kutu yazar; fazlası rapor ister. Arformoterol istisnası yalnız KOAH fıkrasında. | 4.2.24.A(11), B(13) | Nebülde 1 kutuya kadar branş engeli kaldırılsın. |
| Roksadustat, parikalsitol, etelkalsetid | Raporu diyaliz sertifikalı uzman da düzenleyebilir. Roksadustat: prediyaliz/periton hastasında reçete yalnız nefroloji; hemodiyalizde nefroloji, iç, çocuk ya da sertifikalı hekim. | 4.2.9.A(2), C(3), E(3) | Branş engeli yerine "Branş dışıysa diyaliz sertifikalı mı?" sorusu. |
| Hepatit B ilaçları HIV'de (`SUT-4.2.13.1-HBV`) | SUT 4.2'de HIV maddesi yok; HIV için EK-4/E 11-A geçerli. | EK-4/E 11-A | "HIV için yazıldıysa Evet" kaçışı eklensin. |
| Çocuk yan dalları (genel, motor) | Yan dal uzmanı ana dalın yetkisini kullanır; maddede geçen dal adı, aksi yazmadıkça çocuk yan dalını da kapsar. Çocuk Nörolojisi "nöroloji" yazan yerde yazabilir. | 4.1.1(7), 4.1.1(9) | Motordaki eşleme doğru yönde; soru listesindeki çocuk yan dalı sorularının çoğu kapanır. |
| Çocuk Ürolojisi (motor) | Ana dalları Üroloji ve Çocuk Cerrahisi; Çocuk Sağlığı değil. | Yan dal listesi (ikincil, olası) | `anaDallar()` istisnası: Çocuk Ürolojisi → Üroloji, Çocuk Cerrahisi. |
| Aile hekimi ve pratisyen | Aile hekimliği sözleşmeli pratisyen, aile hekimliği uzmanının yazabildiği her ilacı yazabilir; rapor düzenleme bazı maddelerde yalnız uzmanda. | 4.1.1(8) | Reçete kurallarında "Aile Hekimliği" pratisyeni de kapsasın; rapor kurallarında yalnız uzman. |
| SGLT2 kalp/böbrek (`SUT-4.2.74-*`) | Kalp yetmezliği: kardiyolog bulunan 1 yıllık kurul raporu, EF ≤ %40, NYHA II-IV. Böbrek: nefrolog bulunan kurul raporu. eGFR: empagliflozin ≥ 20, dapagliflozin ≥ 25. 4.2.38(6) yalnız tip 2 diyabete daraldı. | 4.2.74(1)-(2), 4.2.38(6) | 4.2.74 kurallarında rapor gerekli olsun, kalpte 366 gün. |
| Bifosfonatlar (`SUT-4.2.17.A-BIFOSFONAT`) | Kapsam tüm bifosfonatlar; zoledronik asit dahil. Onkolojik ibandronat 4.2.14.B'de. | 4.2.17.A(1) | M05BA08 eklensin; onkoloji ürünleri ad/doz ile hariç. |
| Bosentan (iki kural çakışıyor) | PAH: 3 aylık kurul raporu, kardiyoloji/KDC/göğüs/çocuk kardiyoloji. Sistemik skleroz ülseri: romatolog bulunan 6 aylık kurul raporu. | 4.2.30.A(4), 4.2.43(2)(b) | Rapor süresi ve dal, tanıya göre sorulsun. |
| Trastuzumab erken meme | 9 haftadan sonra 52 haftaya tamamlamak için ekokardiyografili 3 aylık kurul raporu. | 4.2.14.C(3)(a)(2) | Bu dönem için 92 gün ve ekokardiyografi sorusu. |
| Bevasizumab | "Kaçıncı doz" yalnız göz kullanımında yükleme dozu için. | 4.2.33(1)(c) | Soru "yükleme dozuysa…" diye koşullansın. |
| Süresi yazılmayan onkoloji kurul raporları | Özel süre yoksa en fazla bir yıl. | 4.2.14.C(3) | Süresi boş C kurallarına 366 gün. |
| Pemetreksed | Akciğer: küçük hücreli dışı, nonskuamöz, 1. basamak sonrası ilerleme; 6 aylık rapor; reçete tıbbi onkoloji ya da göğüs. | 4.2.14.C | Hastalık şartı soruya, göğüs hastalıkları listeye. |
| Anagrelid | 4.2.21 yalnız ET; 4.2.14.C(2) kurul raporuyla 2.-3. basamakta tüm uzmanlar. | 4.2.21, 4.2.14.C(2) | Kurul raporu varsa dal kısıtı kalksın. |
| Kanakinumab/anakinra (TRAPS/HIDS) | İkisi için de Sağlık Bakanlığı endikasyon dışı onayı şart. | 4.2.1.C-7(3)(ç) | Onay sorusu iki ilaca da. |
| Ribavirin Kırım Kongo | Enfeksiyon, çocuk ya da iç uzmanı yazar; hepatit C hükümlerinden ayrı. | 4.2.31(1) | Hepatit C dal kısıtı Kırım Kongo reçetesine uygulanmasın (endikasyon sorusu). |
| Amantadin | Parkinson: nöroloji/geriatri raporu. Grip profilaksisi: EK-4/F 50, kurul raporu. | 4.2.36(3)-(4), EK-4/F 50 | Endikasyon sorusuyla ayrılsın. |
| Pentosan polisülfat | İlk 6 ayda reçete dalı yazmıyor; yalnız rapor üroloji. Üroloji reçete şartı 6. aydan sonra. | EK-4/F 69 | İlk 6 ayda dal kısıtı kalksın. |
| Depo paliperidon | 3 ve 6 aylık form: 1 yıllık psikiyatrili kurul raporu, önceki tedavi şartları; yalnız psikiyatri yazar. | EK-4/F 39.1-39.2 | Rapor ve en fazla 366 gün denetlensin. |
| Piperasilin-tazobaktam | Enfeksiyon uzmanı; yoksa iç/çocuk; acilde iç/çocuk başlar. | EK-4/E açıklama 4 | Pratisyen engeli doğru; uzmanlar soruyla geçsin. |
| Amfoterisin B klasik | Ayaktan uzman ya da uzman raporuyla tüm hekimler; yatan hastada tüm hekimler. | EK-4/E açıklama 2, 5 | Dal listesi kullanılmasın. |
| Glukagon | Günlük 1 mg ve altı yalnız iç/çocuk uzmanı; üstü kurul raporuyla tüm hekimler. | EK-4/E | Kurul raporu 1 mg ve altında pratisyeni geçirmesin. |
| Akne kremleri | Metinde klindamisin+tretinoin yok. | EK-4/E Diğerleri 17 | D10AD51 kuraldan çıksın (şu an ad hariç tutmayla çözülü). |

## 2. Kesin: değişiklik gerekmiyor (kapatılabilir)

- **Glokom:** SUT etken madde saymıyor; programın listesinde asetazolamid zaten yok.
- **Nintedanib:** istisna üç ayrı durum (baş-boyun tümörü, trakeostomi, başlangıçta yoğun bakım); kural sorusu zaten içeriyor.
- **Gonadotropin:** "başka amaçsa Evet" mantığı doğru; yalnız erkek hipogonadizmi (4.2.66) için kaçış eklenebilir.
- **Faktör VIII/IX acil:** Acil Tıp listede zaten var; bir günlük doz sınırı ayrıca denetlenebilir.
- **Armodafinil:** en küçük yaş 18 tabloda zaten var.
- **Beslenme ürünleri:** dekstroz kuraldan zaten çıkarılmış; enteral ürünler ürün listesiyle eşlenmeli.
- **Everolimus SEGA:** listede Çocuk Hematolojisi ve Onkolojisi var.
- **Eş adlar:** resmî adlar Kulak Burun Boğaz Hastalıkları, Anesteziyoloji ve Reanimasyon, Çocuk Metabolizma Hastalıkları. "KBB" ve "Plastik, Rekonstrüktif ve Estetik Cerrahi" eş adları eklenebilir.

## 3. Olası: eczacı teyidi gerekli

- **Mepolizumab/benralizumab:** çocuk göğüs uzmanı "göğüs hastalıkları" sayılmıyor gibi; mevcut engel doğru görünüyor.
- **Trabektedin:** rahim liyomiyosarkomu "jinekolojik kanser" sayılır mı? Sayılırsa kadın doğum uzmanı 3. basamakta yazar (listede zaten var).
- **Kenodeoksikolik asit:** 4.2.50 "yalnızca CTX" diyor; EK-4/F 32 safra taşı hükmü eski kalmış olabilir.
- **A-72 onayı:** enfeksiyon uzmanı olmayan hastanede göğüs/iç/çocuk uzmanı onayı yeterli; resmî metinle karşılaştırılmalı.
- **Çocuk ve Ergen Ruh Sağlığı:** ayrı ana dal; "psikiyatri" yazan yerlerde kapsanmıyor sayılır. SUT'ta açık hüküm bulunamadı.
- **İmmünoloji ve Alerji Hastalıkları:** iç, göğüs ya da cildiye kökenli olabilir; hangisi olduğu reçeteden bilinemez.
- **Yoğun Bakım:** yedi ayrı ana daldan yapılabiliyor; tek ana dala bağlanamaz.

## 4. Bulunamadı: eczacıya sorulmalı

- **Rasburikaz:** beyaz küre > 100.000 şartı yalnız akut lösemiye mi ait?
- **Asetilsistein:** "600 mg üzeri" günlük doz mu, tek doz mu?
- **EK-4/F 51 (ARB, moksonidin) ve demans ilaçları:** metinler yerelde yok; aile hekimi ve çocuk psikiyatrisi ayrımı doğrulanamadı.
- **Tegaserod, kadın hormonları (4.2.29), testosteron:** reçete yetkisi satırı bulunamadı.
