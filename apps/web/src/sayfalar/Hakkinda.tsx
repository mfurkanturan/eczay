import { Grup, basHucre, hucre } from "../ui/bilesenler";

const BILGILER = [
  ["Neyi kontrol eder?", "SUT rapor şartları (rapor türü, branş, süre, doz), ilaç etkileşimi, ilaç alerjisi, yaşa uygunluk, böbrek, karaciğer, gebelik ve emzirme uygunsuzluğu ve aynı etken maddenin iki kez yazılması."],
  ["Nasıl karar verir?", "Kararı yazılı kurallar verir, yapay zekâ değil. Her uyarının kaynağı ve gerekçesi sonuç ekranındaki ayrıntı bölümünde görünür."],
  ["Hasta verisi", "Ad, kimlik numarası veya adres sorulmaz. Girilen her şey tarayıcıda kalır; sunucuya veri gönderilmez."],
  ["Kurulum", "Kurulum yoktur: bilgisayar, tablet veya telefonun tarayıcısında çalışır."],
  ["Demo sınırları", "Kuralların tümü taslak ya da örnektir; alan uzmanı onayı beklemektedir. Araç hiçbir zaman “sorun yok” demez ve mesleki değerlendirmenin yerine geçmez."],
] as const;

export function Hakkinda() {
  return (
    <main className="p-3">
      <Grup baslik="Program hakkında" className="max-w-3xl">
        <p className="mb-2">Eczacının reçeteyi karşılamadan önce rapor uygunluğunu ve olası riskleri görmesi için hazırlanmış karar destek aracı.</p>
        <div className="cerceve">
          <table className="w-full border-collapse">
            <tbody>
              {BILGILER.map(([baslik, metin]) => (
                <tr key={baslik}>
                  <th scope="row" className={`${basHucre} w-36 align-top font-bold`}>{baslik}</th>
                  <td className={hucre}>{metin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3"><a href="#kontrol" className="tiklanir inline-flex min-h-8 items-center !border-vurgu !bg-vurgu px-4 text-white">Kontrole başla</a></p>
      </Grup>
    </main>
  );
}
