import { SayfaBasligi, sayfaSinifi } from "../ui/bilesenler";

const BILGILER = [
  ["Ne yapar", "Reçeteyi vermeden önce SUT rapor şartlarını, ilaç etkileşimlerini, alerjiyi, yaşı, böbrek, karaciğer ve gebelik durumunu, aynı etken maddenin tekrarını kontrol eder."],
  ["Karar kimde", "Eczacıda. Program yalnız yazılı kurallara bakar, tahmin yürütmez ve her uyarının kaynağını gösterir."],
  ["Hasta verisi", "Ad, kimlik numarası ve adres istenmez. Girilen bilgiler cihazdan çıkmaz."],
  ["Kurulum", "Gerekmez. Bilgisayarda ve telefonda tarayıcıdan açılır."],
  ["Sınırlar", "Deneme sürümüdür; kurallar eczacı onayından geçmedi. Engel çıkmaması reçetenin uygun olduğu anlamına gelmez."],
] as const;

export function Hakkinda() {
  return (
    <main className={sayfaSinifi}>
      <SayfaBasligi
        baslik="Hakkında"
        aciklama="Eczacı için reçete ön kontrolü: gözden kaçabilecek kural ihlallerini reçete verilmeden önce gösterir."
      />
      <dl className="cerceve max-w-[860px] bg-panel">
        {BILGILER.map(([baslik, metin]) => (
          <div key={baslik} className="flex flex-wrap gap-x-5 gap-y-1 border-b border-[#f2f4f7] px-5 py-4 last:border-0">
            <dt className="w-[120px] shrink-0 font-semibold">{baslik}</dt>
            <dd className="min-w-0 flex-[1_1_320px] text-ikincil">{metin}</dd>
          </div>
        ))}
      </dl>
      <a href="#kontrol" className="inline-flex min-h-10 items-center self-start rounded-md bg-vurgu px-5 font-semibold text-white hover:bg-[#0a3d32]">
        Reçete kontrolüne başla
      </a>
    </main>
  );
}
