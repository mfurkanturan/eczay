# SUT kural tablosu: nasıl doldurulur

SUT rapor kurallarının **tek doğru kaynağı** bu klasördeki `sut-kurallari.csv` dosyasıdır.
`kb/sut-kurallari.json` bu tablodan üretilir, elle düzenlenmez.

```
sut-kurallari.csv  ──(npm run kb:derle)──▶  kb/sut-kurallari.json  ──▶  motor + site
```

- `sut-kurallari-sablon.csv`: boş başlık ve bir doldurma örneği. Yeni tabloya başlarken kopyalayın.
- `npm run kb:derle`: tabloyu doğrular ve JSON'u yazar. Hata varsa satır numarasıyla söyler, hiçbir şey yazmaz.
- `npm test` ve CI, JSON'un tabloyla aynı olduğunu kontrol eder (`kb:kontrol`). Tablo değişip JSON derlenmediyse test kırılır.

## Excel / Google Sheets ile çalışma

- **Excel:** Dosyayı açın, düzenleyin, **Farklı Kaydet → "CSV UTF-8 (virgülle ayrılmış)"** seçin. Türkçe Excel ayraç olarak `;` kullanır; dönüştürücü `;` ve `,` ikisini de tanır.
- **Google Sheets:** Dosya → İçe aktar ile yükleyin; bitince Dosya → İndir → **CSV** seçin ve bu klasöre aynı adla koyun.
- Bir hücrede birden çok değer varsa **`|`** ile ayırın: `Kardiyoloji|İç Hastalıkları`.
- Uzun metinler (SUT alıntısı) çok satırlı olabilir. Excel bunları tırnak içinde kendisi saklar.

## Sütunlar

| Sütun | Zorunlu | Açıklama | Örnek |
|---|---|---|---|
| `kural_id` | ✔ | `SUT-` ile başlar; büyük harf, rakam, nokta, tire | `SUT-4.2.28-A1-STATIN` |
| `durum` | ✔ | `ornek` / `taslak` / `onayli` | `taslak` |
| `ad` | ✔ | Kısa ad (ekranda görünür) | `Statinler — uzman raporu` |
| `atc_onekleri` | ✔ | ATC kodu veya öneki | `C10AA` veya `B01AF01\|B01AF02` |
| `min_guc_mg` | | Yalnız bu güç ve üstündeki ürünlere uygulanır | `40` |
| `rapor_gerekli` | ✔ | `evet` / `hayır` | `evet` |
| `rapor_turu` | | `uzman` / `heyet`. Boşsa tür kontrol edilmez | `uzman` |
| `rapor_branslari` | | Raporu düzenleyebilecek branşlar | `Kardiyoloji\|Nöroloji` |
| `raporlu_recete_branslari` | | Raporla reçete edebilecek branşlar. **Boş = tüm hekimler** | `Kardiyoloji\|Aile Hekimliği` |
| `raporsuz_recete_branslari` | | Rapor olmadan yazabilecek branşlar | `Endokrinoloji` |
| `icd10` | | Rapordaki tanılardan biri bunlarla başlamalı | `E78\|I25` |
| `raporlu_doz_karsilar` | | `evet` ise reçete dozu rapordaki dozu aşamaz | `evet` |
| `max_gunluk_doz_mg` | | Günlük en yüksek doz | `80` |
| `max_kutu` | | Reçete başına en çok kutu | `3` |
| `rapor_suresi_gun_max` | | Raporun en uzun geçerlilik süresi (gün) | `366` |
| `yas_min` / `yas_max` | | Yaş sınırları | `18` |
| `lab_sartlari` | | `PARAMETRE OPERATÖR DEĞER BİRİM`. Parametreler: LDL, HbA1c, eGFR, kreatinin, ALT, AST | `LDL>=190 mg/dL` |
| `elle_kontrol` | | Sistemin doğrulayamadığı şartlar. Eczacıya işaretlenecek liste olarak çıkar | `Raporda X yazılı mı?` |
| `kaynak_ad` | ✔ | | `SUT` |
| `kaynak_referans` | ✔ | Madde numarası | `SUT 4.2.15.A(3)` |
| `kaynak_metin` | taslak/onaylıda ✔ | SUT'tan **kelimesi kelimesine** alıntı. Ekranda "Neden?" altında görünür | |
| `gecerlilik_baslangic` | ✔ | `2026-10-02` veya `02.10.2026` | |
| `gecerlilik_bitis` | | Boş = süresiz | |
| `giren_rol` | | Kuralı giren rol (kişi adı yazılmaz) | `alan uzmanı` |
| `onaylayan_rol` | onaylıda ✔ | Girenden farklı bir rol olmalı (iki anahtar ilkesi) | `klinik doğrulayıcı` |
| `not` | | Belirsizlikler, varsayımlar | |

## Kural yaşam döngüsü

1. **taslak**: Kural girildi, alıntı var, henüz onaylanmadı. Ekranda **"TASLAK — ONAYSIZ"** rozeti çıkar.
2. **onayli**: Başka bir rol SUT metniyle karşılaştırıp onayladı (`onaylayan_rol` dolu). Rozet çıkmaz.
3. SUT değişince eski satırın `gecerlilik_bitis` alanı doldurulur, yeni satır eklenir. Satır silinmez; geçmiş tarihli reçeteler eski kurala göre değerlendirilir.

Her yeni kural için `kb/golden-cases/altin-vakalar.json` dosyasına en az bir vaka eklenmelidir; vakası olmayan kural testten geçmez.

## Kural yazarken dikkat

- **Yanlış engelleme, kaçırılan uyarıdan daha zararlıdır.** Bir şart birden fazla yola bağlıysa (ör. ilk 24 ay heyet, sonrası uzman raporu) otomatik alana yazmayın, `elle_kontrol` maddesine çevirin.
- "VEYA" ile bağlanan laboratuvar kriterleri `lab_sartlari` ile yazılamaz (o alan "VE" demektir). Bunları `elle_kontrol` maddesine yazın.
- SUT ICD kodu vermiyorsa `icd10` alanını boş bırakın; tahmin edilen kod yanlış engellemeye yol açar.

## İlaç listesi (TİTCK)

Liste depoda ve sitede **yayımlanmaz**. Kullanıcı güncel "E-Reçete İlaç Listesi" dosyasını
https://www.titck.gov.tr/dinamikmodul/43 adresinden indirip uygulamadaki "İlaç listesi yükle" düğmesiyle seçer;
dosya tarayıcıda okunur ve yalnız o tarayıcıda saklanır. Okuyucu: `kb/titck.mjs`.

Geliştirme için: dosyayı `kb/sources/titck-ilac-listesi.xlsx` adıyla kaydedip `npm run urun:derle` çalıştırın;
tam liste testleri ancak o zaman koşar (yoksa atlanır).

Bilinen sınırlar: kombine üründe bileşenlerin bir kısmı tanımlanamaz ("kontrol yapılamadı" denir);
güç okunamayan üründe doz hesabı yapılmaz.
