import { Grup, basHucre, hucre } from "../ui/bilesenler";

const BILGILER = [
  ["Ne işe yarar?", "İlacı vermeden önce reçetede bir sorun var mı diye bakar: rapor uyuyor mu, iki ilaç birlikte içilir mi, hastaya alerji, yaş, böbrek, karaciğer ya da gebelik yüzünden dokunur mu, aynı ilaç iki kez yazılmış mı."],
  ["Kim karar veriyor?", "Sen. Program yalnız yazılı kurallara bakar, tahmin yürütmez. Her uyarının altında nereden bildiği yazar."],
  ["Hasta bilgisi", "İsim, kimlik numarası, adres sorulmaz. Yazdıkların bu cihazda kalır, hiçbir yere gönderilmez."],
  ["Kurmak gerekir mi?", "Hayır. Telefonda ya da bilgisayarda internet tarayıcısından açılır."],
  ["Dikkat", "Bu bir deneme. Kurallara henüz bir eczacı bakmadı. Program hiçbir zaman “sorun yok” demez."],
] as const;

export function Hakkinda() {
  return (
    <main className="p-3">
      <Grup baslik="Bu nedir?" className="max-w-3xl">
        <p className="mb-2">Eczacıya yardım eden bir kontrol listesi.</p>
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
        <p className="mt-3"><a href="#kontrol" className="tiklanir inline-flex min-h-8 items-center !border-vurgu !bg-vurgu px-4 text-white">Reçeteye bak</a></p>
      </Grup>
    </main>
  );
}
