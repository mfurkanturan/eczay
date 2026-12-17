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

## 2.5. İkinci araştırma (17.12.2026): kalan 11 sorunun cevapları

Bu turda resmî kaynaklara ulaşıldı:
- **SUT ekleri:** mevzuat.gov.tr SUT ek arşivinden EK-4/E ve EK-4/F (04.09.2026) ve EK-4/A, EK-4/C (14.12.2026).
- **Uzmanlık dalları:** 1219 sayılı Kanun'un EK-1 (ana dallar) ve EK-3 (yan dallar) çizelgeleri, son değişiklik 7496 s. Kanun (2024).

Aşağıdaki 3. ve 4. bölümler ilk turun hâli. Güncel cevaplar bu tablodadır.

**Uygulandı (17.12.2026; testleri `packages/engine/test/arastirma-duzeltmeleri.test.ts`):**
- EK-4/F 32 kenodeoksikolik kuralı kapatıldı (geçerlilik bitişi 04.09.2026). Yalnız SUT 4.2.50 (CTX) kuralı geçerli.
- 72 saat onay sorusu, A-72 işaretli 16 antibiyotik ve mantar ilacı kuralında resmî metne göre yazıldı.
- Dal eşlemeleri düzeltildi:
  - Çocuk Kalp ve Damar Cerrahisi artık Kalp ve Damar Cerrahisi'ne, Çocuk Radyolojisi Radyoloji'ye bağlı.
  - Sosyal ve Gelişimsel Pediatri Çocuk Sağlığı'na bağlandı.
  - Resmî adlar tanınıyor: Ruh Sağlığı ve Hastalıkları, Deri ve Zührevi Hastalıkları, Endokrinoloji ve Metabolizma Hastalıkları, Jinekolojik Onkoloji Cerrahisi. Resmî adla gelen yan dal da ana dalının yetkisini taşıyor.
- ARB kuralına moksonidin ve rilmenidin için "raporsuzsa rapor var mı?" sorusu eklendi.
- Trabektedine kadın doğum uzmanı için 3. basamak ve rahim kaynaklı tanı sorusu eklendi; kaynağına 4.2.14.C(4) yazıldı.
- Rasburikaz sorusu akut lösemi ve diğer kan kanserleri diye ikiye ayrıldı.

**Yapılmadı, karar bekliyor:**
- İmmünoloji-alerji, Yoğun Bakım ve Romatoloji birden çok ana dala bağlı. Şu an sırasıyla yalnız İç Hastalıkları'na, hiçbir dala ve yalnız İç Hastalıkları'na bağlılar.
- Çocuk psikiyatristinin "psikiyatri" yazan kurallarda kabul edilip edilmeyeceği henüz kararlaştırılmadı.
- Asetilsistein sınırının nasıl okunacağı henüz kararlaştırılmadı.

| Soru | Cevap | Kaynak | Güven | Programa etkisi (onay bekliyor) |
|---|---|---|---|---|
| A-72 onayı | Enfeksiyon uzmanı olmayan hastanede: zatürre, bronşektazi, KOAH alevlenmesi ve invaziv akciğer aspergillozunda göğüs, iç ya da çocuk uzmanı onayı; diğer endikasyonlarda yalnız iç ya da çocuk uzmanı onayı. | EK-4/E açıklama 5 | kesin | A-72 işaretli antibiyotik kurallarının sorusu bu iki durumu ayırsın. |
| Kenodeoksikolik asit | EK-4/F 32'de safra taşı hükmü yok, yalnız branş şartı var. 4.2.50 özel hüküm olduğu için önce gelir (4.1.8(1)); ödeme yalnız CTX'te. Türkiye'de ruhsatlı ürünü yok, yalnız yurt dışı listesinde var. | SUT 4.2.50, 4.1.8(1), EK-4/F 32, EK-4/C | kesin | `SUT-EK4F-32-KENODEOKSIKOLIK` kapatılsın; yalnız 4.2.50 kuralı kalsın. |
| Çocuk göğüs uzmanı (mepolizumab/benralizumab) | Yan dal yalnız Çocuk Sağlığı'na bağlı; ama 4.1.1(9) "göğüs hastalıkları" ifadesini çocuk yan dalına da genişletiyor. Çocuk göğüs uzmanı yazabilir. | Kanun EK-3 (10), SUT 4.1.1(9) | kesin | Program bunu zaten kabul ediyor; değişiklik yok. (İlk turdaki "engel doğru" yorumu yanlıştı.) |
| Çocuk ve Ergen Ruh Sağlığı | Ayrı ana dal; 4.1.1(7) ve (9) harfiyen kapsamaz. EK-4/F 16 (atomoksetin) çocuk hastada "psikiyatri" deyip ergende "ayrıca erişkin psikiyatri" ekliyor; bu, SUT'un "psikiyatri" ile çocuk psikiyatrisini de kastettiğini düşündürüyor. | Kanun EK-1 (11), EK-4/F 16 | olası | Tabloda tutarsızlık var: antidepresan ve antipsikotik kurallarında bu dal var; lamotrijin, pramipeksol, demans, riluzol ve modafinil kurallarında yok. Eczacı karar versin. |
| İmmünoloji ve Alerji Hastalıkları | Ana dalları: İç Hastalıkları, Göğüs Hastalıkları, Deri ve Zührevi Hastalıkları. | Kanun EK-3 (30) | kesin | Program yalnız İç Hastalıkları'na bağlıyor. Hekimin hangi ana daldan geldiği reçeteden bilinemez: göğüs ya da cildiye isteyen kurallarda soru sorulsun mu, üçü birden mi kabul edilsin? |
| Yoğun Bakım | Ana dalları: Anesteziyoloji, Genel Cerrahi, Göğüs, İç, Enfeksiyon, Nöroloji, Acil Tıp (2024). Çocuk Yoğun Bakımı ayrı yan dal, Çocuk Sağlığı'na bağlı. | Kanun EK-3 (45, 21) | kesin | Aynı belirsizlik var. Şu an hiçbir ana dala bağlı değil, yani güvenli tarafta. |
| Diğer yan dallar | Çocuk Kalp ve Damar Cerrahisi'nin ana dalı Kalp ve Damar Cerrahisi; Çocuk Radyolojisi'ninki Radyoloji. Sosyal Pediatri ve Gelişimsel Pediatri Çocuk Sağlığı'na bağlı. Romatoloji'nin ana dalı İç Hastalıkları ya da Fiziksel Tıp ve Rehabilitasyon. Resmî adlar: Jinekolojik Onkoloji Cerrahisi, Endokrinoloji ve Metabolizma Hastalıkları. | Kanun EK-3 | kesin | İlk iki dal yanlışlıkla Çocuk Sağlığı'na bağlanıyor, düzeltilsin. Pediatri dalları ve resmî adlar eklensin. |
| EK-4/F 51 (ARB) | Aile hekimleri (uzman olmayanlar dahil) raporsuz ayda en fazla 1 kutu yazar (RG 25/3/2025); diğer hekimler raporla. Ekleme yalnız "anjiotensin reseptör blokerleri" diyor. | EK-4/F 51 | ARB için kesin; moksonidin ve rilmenidin için olası | Kural moksonidin ve rilmenidini de aile hekimine raporsuz açıyor. Bu iki ilaç için "rapor var mı?" sorusu eklensin mi? |
| Demans ilaçları | Tek hüküm EK-4/F 7: nöroloji, geriatri ya da psikiyatri raporsuz yazar; bunların raporuyla tüm hekimler yazar. | EK-4/F 7 | kesin | Kural uyumlu. Çocuk psikiyatrisi sorusu yukarıda. |
| Tegaserod | EK-4/F 43: gastroenteroloji ya da iç hastalıkları raporsuz yazar; bunların raporuyla tüm hekimler yazar. İlaç birçok ülkede piyasadan çekildi; Türkiye ruhsatı doğrulanamadı. | EK-4/F 43 | hüküm için kesin | Kural uyumlu; değişiklik yok. |
| Kadın hormonları (4.2.29) | (1) endokrinoloji, kadın doğum, iç, ortopedi, FTR ya da aile hekimliği uzmanı yazar; bunların raporuyla tüm hekimler. (2) dienogest ve (3) vajinal progesteron yalnız kadın doğum. | SUT 4.2.29 | kesin | Üç kural uyumlu. Çocuk endokrinoloğu programda zaten Endokrinoloji sayılıyor. |
| Testosteron | EK-4/F 40: üroloji, endokrinoloji ya da çocuk cerrahisi raporsuz yazar; bunların raporuyla tüm hekimler. Hipogonadizm şartı yok. | EK-4/F 40 | kesin | Kural uyumlu; değişiklik yok. |
| Trabektedin | 6 aylık tıbbi onkolojili kurul raporu; reçeteyi tıbbi onkoloji yazar. Kadın doğum uzmanı yalnız 3. basamakta, jinekolojik kanserde ve kendisinin de bulunduğu kurul raporuyla yazar (4.2.14.C(4)). Rahim liyomiyosarkomu ICD-10'da C54/C55 (kadın genital organ kanserleri) altında. | SUT 4.2.14.C(3)(ş), C(4) | metin kesin; rahim liyomiyosarkomu yorumu olası | Kural kadın doğum uzmanını şartsız kabul ediyor. "Kadın doğum yazdıysa: 3. basamak, rahim kaynaklı ve kurulda kadın doğum var mı?" sorusu eklensin. |
| Rasburikaz | Dilbilgisine göre "beyaz küre >100.000" yalnız akut lösemiye ait. Diğer kan kanserlerinde şart: myeloablatif çoklu kemoterapi ve tümör yükü. | SUT 4.2.4(1) | olası (resmî yorum yok) | Soru iki duruma ayrılsın; eczacı onaylasın. |
| Asetilsistein | Resmî metin ("600 mg'ın üzerindeki dozları") ayırmıyor; ödenen ilaç listesi ürünleri gücüne göre ayırmıyor. Bu, sınırın günlük toplam doz olduğunu düşündürüyor. | EK-4/E Diğerleri 16 | bulunamadı | Günlük toplam doz 600 mg'ı aşınca uzman sorusu sorulsun. Kesin karar eczacının. |

## 3. Olası: eczacı teyidi gerekli (ilk tur; güncel cevaplar 2.5'te)

- **Mepolizumab/benralizumab:** çocuk göğüs uzmanı "göğüs hastalıkları" sayılmıyor gibi; mevcut engel doğru görünüyor.
- **Trabektedin:** rahim liyomiyosarkomu "jinekolojik kanser" sayılır mı? Sayılırsa kadın doğum uzmanı 3. basamakta yazar (listede zaten var).
- **Kenodeoksikolik asit:** 4.2.50 "yalnızca CTX" diyor; EK-4/F 32 safra taşı hükmü eski kalmış olabilir.
- **A-72 onayı:** enfeksiyon uzmanı olmayan hastanede göğüs/iç/çocuk uzmanı onayı yeterli; resmî metinle karşılaştırılmalı.
- **Çocuk ve Ergen Ruh Sağlığı:** ayrı ana dal; "psikiyatri" yazan yerlerde kapsanmıyor sayılır. SUT'ta açık hüküm bulunamadı.
- **İmmünoloji ve Alerji Hastalıkları:** iç, göğüs ya da cildiye kökenli olabilir; hangisi olduğu reçeteden bilinemez.
- **Yoğun Bakım:** yedi ayrı ana daldan yapılabiliyor; tek ana dala bağlanamaz.

## 4. Bulunamadı: eczacıya sorulmalı (ilk tur; güncel cevaplar 2.5'te)

- **Rasburikaz:** beyaz küre > 100.000 şartı yalnız akut lösemiye mi ait?
- **Asetilsistein:** "600 mg üzeri" günlük doz mu, tek doz mu?
- **EK-4/F 51 (ARB, moksonidin) ve demans ilaçları:** metinler yerelde yok; aile hekimi ve çocuk psikiyatrisi ayrımı doğrulanamadı.
- **Tegaserod, kadın hormonları (4.2.29), testosteron:** reçete yetkisi satırı bulunamadı.
