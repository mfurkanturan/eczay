# Ücretsiz veri kaynakları araştırması: reçete uyarı programı

Tarih: 2026-12-17. Hiçbir veri dosyası indirilmedi, form doldurulmadı, üyelik açılmadı. Boyutlar kaynak sayfalarında yazan değerlerdir.
Bu belge hukuki görüş değildir.

**İşaretler:**
- **Doğrulandı:** lisans ya da koşul metni kaynağın kendi sayfasında görüldü.
- **İkincil:** lisans, yayın dizini (Europe PMC) ya da arama sonucu üzerinden görüldü; yayıncı sayfasından teyit edilemedi.
- **Doğrulanamadı:** metne ulaşılamadı. "İzin var" anlamına gelmez.

## Önce bilinmesi gerekenler

1. **SGK sitesinin yasal uyarısı serbest yeniden yayıma izin vermiyor.** İçerik, önceden izin alınmadan ve kaynak gösterilmeden çoğaltılamaz, yeniden yayımlanamaz, dağıtılamaz. `ARCHITECTURE.md` §6'daki "kamuya açık" ifadesi "yeniden yayımlanabilir" anlamına gelmiyor.
2. **TİTCK sayfalarında açık lisans yok;** alt bilgide "Tüm hakları saklıdır" yazıyor.
3. **ATC sınıflandırmasının da koşulu var** (aşağıda, §5).
4. **DDInter ticari kullanıma kapalı ve "aynı lisansla paylaş" şartlı.** Depo herkese açık olduğu için bu şart doğrudan önemli.

## 1. TİTCK ve SGK: kullanım koşulları

| Kaynak | Adres | Biçim, boyut | Koşul | Durum |
|---|---|---|---|---|
| TİTCK SKRS E-Reçete İlaç Listesi | https://www.titck.gov.tr/dinamikmodul/43 | XLSX indirilebilir, tarihli sürümler (görülen en yeni 15.12.2026). Boyut yazmıyor | Yeniden kullanıma dair lisans metni bulunamadı | Doğrulanamadı |
| TİTCK Ruhsatlı Ürünler Listesi | https://www.titck.gov.tr/dinamikmodul/85 | XLSX (görülen en yeni 11.12.2026). Boyut yazmıyor | Aynı | Doğrulanamadı |
| TİTCK KÜB/KT | https://titck.gov.tr/kubkt | İlaç başına PDF. Toplu indirme görülmedi; sayı ve boyut bilinmiyor | Alt bilgi: "Tüm hakları saklıdır" (© 2026). Ayrı kullanım koşulu metni görülmedi | Telif notu doğrulandı; izin koşulu doğrulanamadı |
| SGK EK-4/A | https://www.sgk.gov.tr (duyurulardaki XLSX ekleri) | XLSX. Boyut bilinmiyor | Site yasal uyarısı: https://www.sgk.gov.tr/yasaluyari. İzin ve kaynak gösterimi olmadan çoğaltma, yeniden yayım ve dağıtım yok; telif hakları Kuruma ait | Doğrulandı |

TİTCK'nin bir alt hizmeti olan ÜTS'nin sözleşmesinde izinsiz yayımlamayı yasaklayan hükümler var (arama sonucu). Bu sözleşme ilaç listelerini kapsamıyor; yalnızca Kurumun genel tutumu hakkında fikir verir.

**Genel mevzuat (5846 sayılı Kanun, https://www.mevzuat.gov.tr/MevzuatMetin/1.3.5846.pdf, metinden doğrulandı):**
- **Madde 31:** resmen yayımlanan kanun, kararname, yönetmelik, tebliğ, genelge ve yargı kararlarının çoğaltılması ve yayılması serbest. SUT bir tebliğ olduğu için kural alıntıları bu kapsamda görünüyor.
- **Ek Madde 8:** esaslı yatırım yapan veri tabanı yapımcısına, içeriğin tamamının ya da önemli bir kısmının aktarılmasına ve topluma iletilmesine izin verme veya yasaklama hakkı tanıyor (15 yıl).
- **Yorum (kesin değil):** EK-4/A ve TİTCK listelerinin Madde 31'e mi yoksa Ek Madde 8'e mi girdiği belirsiz. Hukukçuya ya da kuruma sorulmalı.

**Yapılabilecek:** `docs/yazisma/titck-izin-yazisi.md` taslağı gönderilmeli; SGK için benzer bir yazı hazırlanmalı.

## 2. İlaç-ilaç etkileşimi

| Kaynak | Adres | Biçim, boyut | Ticari kullanım / yeniden dağıtım | Durum |
|---|---|---|---|---|
| **DDInter 2.0** | https://ddinter2.scbdd.com/download/ ve /terms/ | CSV. İndirme sayfasında 8 dosya, toplam yaklaşık 13 MB. Yayın özeti: 2.310 ilaç, 302.516 etkileşim kaydı | CC BY-NC-SA 4.0: ticari yok; dağıtım atıfla ve aynı lisansla | Doğrulandı. Not: makale kaydı "CC BY-NC" diyor |
| ONC yüksek öncelikli liste | JAMIA 2012, DOI 10.1136/amiajnl-2011-000612 | Makale içinde tablo; 15 etkileşim. Toplu veri dosyası görülmedi | Açık lisans kaydı yok | Doğrulanamadı |
| CredibleMeds QTdrugs (yalnız QT riski) | https://crediblemeds.org/licenses | Site üzerinden, kayıtla | Ticari kullanım ücretli lisans ister. Ticari olmayan kullanımda yazılıma gömme ve yeniden dağıtım koşulu net değil | İkincil |
| Liverpool (HIV, hepatit) | https://www.hiv-druginteractions.org | Sorgu aracı; toplu indirme görülmedi | Koşul metni bulunamadı | Doğrulanamadı |
| DrugBank | https://go.drugbank.com/releases/latest | Çoğu veri CC BY-NC 4.0; CC0 olan yalnız sözlük ve yapılar (etkileşim yok). Akademik indirmeler duraklatılmış | Etkileşim verisi için ticari yok | Doğrulandı |
| ANSM Thésaurus (Fransa) | https://ansm.sante.fr/documents/reference/thesaurus-des-interactions-medicamenteuses-1 | PDF, Fransızca. Son sürüm Eylül 2023, artık güncellenmiyor; 15.06.2027'ye kadar erişimde | Yeniden kullanım lisansı bulunamadı | Doğrulanamadı |
| nSIDES / TWOSIDES | https://nsides.io | İstatistiksel yan etki sinyalleri; klinik uyarı listesi değil | Kaynaklar çelişkili | Doğrulanamadı |

**DDInter'de kapsam uyarısı:** indirme sayfasında yalnız ATC A, B, D, H, L, P, R, V dosyaları göründü. C (kalp-damar), G, J (antiinfektif), M, N (sinir sistemi), S dosyaları görünmedi. Bu gruplardaki ilaçlar listedeki bir grupla eşleşiyorsa dosyalarda yer alabilir, ama ikisi de eksik gruplardansa (örneğin C-C, C-N, J-C) çift bulunmayabilir. İndirmeden doğrulanamaz; kullanmadan önce mutlaka kontrol edilmeli.

NLM'nin RxNav etkileşim API'si 2024'te kapatıldı.

## 3. Yaşa uygunluk

### Yaşlı

| Kaynak | Adres | Biçim | Ticari kullanım / yeniden dağıtım | Durum |
|---|---|---|---|---|
| **TIME ölçütleri** (Türkiye kaynaklı) | DOI 10.1007/s41999-020-00297-z (PMC7280176) | Makale ve tablolar; elle aktarılır | CC BY 4.0: atıfla ticari dahil serbest | İkincil (Europe PMC) |
| **STOPP/START v3** | DOI 10.1007/s41999-023-00777-y (PMC10447584) | Aynı | CC BY 4.0 | İkincil (Europe PMC) |
| AGS Beers 2023 | DOI 10.1111/jgs.18372 | Makale | Açık erişim değil; yazılıma gömme için izin gerekir varsayılmalı | Lisans koşulu doğrulanamadı |
| PRISCUS 2.0 (Almanya) | https://pmc.ncbi.nlm.nih.gov/articles/PMC10035347 (arama sonucu) | Makale | Bulunamadı | Doğrulanamadı |
| EU(7)-PIM | 2015 tarihli makale | Makale | Bulunamadı | Doğrulanamadı |

`ARCHITECTURE.md` STOPP/START'ı "yayıncı telifli" sayıyor. Bulgular v3 metninin CC BY olduğunu gösteriyor; yayıncı sayfasından teyit edilip doküman güncellenebilir.

### Çocuk

| Kaynak | Adres | Biçim | Koşul | Durum |
|---|---|---|---|---|
| KIDs List 2025 | https://ppag.org/resources/publications/kids-list/ | Makale/PDF; 39 ilaç veya sınıf, 10 yardımcı madde | Sayfada "All Rights Reserved"; izinsiz gömülmemeli | Doğrulandı |
| POPI (Fransa) | Makale | Makale | Bulunamadı | Doğrulanamadı |
| TİTCK KÜB (yaş sınırı, kontrendikasyon) | https://titck.gov.tr/kubkt | PDF | §1'deki koşul | Metin kopyalamadan, kaynak göstererek kendi kuralını yazmak en güvenli yol |

## 4. Böbrek ve karaciğer yetmezliğinde doz

Yapılandırılmış, açık lisanslı, hazır bir doz ayarı tablosu **bulunamadı** (arama sınırlıydı).

| Kaynak | Adres | Biçim, boyut | Lisans | Durum |
|---|---|---|---|---|
| **openFDA ilaç etiketleri** | https://open.fda.gov/data/downloads/ (dizin: https://api.fda.gov/download.json) | JSON (zip), 14 parça, toplam yaklaşık 1,8 GB, 266.000 kayıt (16.12.2026) | CC0: ticari dahil serbest; aksi belirtilen içerik hariç | Doğrulandı: https://open.fda.gov/license/ |
| DailyMed | https://dailymed.nlm.nih.gov/dailymed/spl-resources-all-drug-labels.cfm | SPL zip. Reçeteli tam sürüm yaklaşık 17 GB (6 parça) | İndirme sayfasında koşul yazmıyor | Doğrulanamadı |
| TİTCK KÜB | https://titck.gov.tr/kubkt | PDF, yapılandırılmamış | §1'deki koşul | İzin koşulu doğrulanamadı |

openFDA metinleri İngilizce ve ABD etiketidir. Türkiye'deki ürünün KÜB'ü ile farklı olabilir; yalnız kural taslağı ve çapraz kontrol için kullanılmalı.

## 5. Gebelik ve emzirme

| Kaynak | Adres | Biçim | Ticari kullanım / yeniden dağıtım | Durum |
|---|---|---|---|---|
| **LactMed** (emzirme) | https://www.ncbi.nlm.nih.gov/books/NBK501922/ | Çevrimiçi kitap; toplu indirme ve boyut teyit edilemedi | Bookshelf'te her sayfanın kendi telif notu geçerli | Doğrulanamadı (sayfa bot kontrolü istedi, geçilmedi) |
| e-lactancia (emzirme) | https://e-lactancia.org/creditos/ | Web sorgusu; toplu indirme görülmedi | CC BY-NC-SA 4.0: ticari yok, aynı lisansla paylaşım | Doğrulandı |
| UKTIS / Bumps (gebelik) | https://www.medicinesinpregnancy.org/about-us/terms-and-conditions/ | Hasta broşürleri | Ticari kuruluşlarca çoğaltma ve siteye bağlantı yazılı izne bağlı; serbest çoğaltma yalnız İngiltere NHS içinde | Doğrulandı. Kullanılamaz |
| openFDA etiketleri (gebelik ve emzirme bölümleri) | §4 | JSON | CC0 | Doğrulandı |
| TİTCK KÜB bölüm 4.6 | https://titck.gov.tr/kubkt | PDF | §1'deki koşul | İzin koşulu doğrulanamadı |

### ATC kodları

WHO İlaç İstatistikleri İşbirliği Merkezi koşulu (https://atcddd.fhi.no/copyright_disclaimer/, doğrulandı): kullanımda Merkeze atıf zorunlu, ticari amaçla kopyalama ve dağıtım yasak, materyali değiştirmek yasak. Ücretsiz modelde atıf eklenmeli; ileride gelir modeli olursa yeniden değerlendirilmeli.

## 6. Öneri: neyle başlanmalı

1. **Yaşlı kontrolü: TIME ve STOPP/START v3.** Lisansı en elverişli klinik kaynak (CC BY 4.0), dosyası küçük, Türkiye'ye uygun. Önce yayıncı sayfasından lisans teyidi, sonra alan uzmanı onayıyla 20-30 kural. Atıf gösterilir, değişiklik yapıldığı belirtilir.
2. **Etkileşim: DDInter 2.0, yalnız geliştirme ve pilotta.** Önce eksik ATC grupları kontrol edilmeli. Veri ayrı klasörde, kendi CC BY-NC-SA lisans dosyasıyla tutulmalı; koda karıştırılmamalı. Kapsam yetmezse alan uzmanının yazdığı kısa bir yüksek riskli çift listesi ana kaynak olmalı.
3. **Böbrek, karaciğer, gebelik, emzirme: sonraya.** Kural taslağı için openFDA (CC0), doğrulama için KÜB; her kural insan onaylı.
4. **Paralelde:** TİTCK ve SGK'ya yazılı izin başvurusu. Yanıt gelene kadar ham listeleri herkese açık depoya koymamak en az riskli yol.

## Açık kalanlar

- TİTCK listelerinin yeniden kullanım izni.
- SGK EK-4/A için yazılı izin.
- LactMed, Beers, PRISCUS 2.0, EU(7)-PIM, POPI, ANSM, Liverpool, ONC lisansları.
- TIME ve STOPP/START lisanslarının yayıncı sayfasından teyidi.
- DDInter indirme dosyalarının kapsamı ve sütunları.
