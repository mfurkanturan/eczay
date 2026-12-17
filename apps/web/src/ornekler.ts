// Demo için hazır vakalar. Hasta kimliği yoktur; rapor tarihleri bugüne göre hesaplanır.
// Beklenen sonuçlar packages/engine/test/ornek-vakalar.test.ts içinde sınanır.
import { bosForm, bosSatir, type Form, type Satir } from "./form";

export interface Ornek {
  id: string;
  baslik: string;
  aciklama: string;
  form: Form;
}

const gunKaydir = (iso: string, gun: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + gun);
  return d.toISOString().slice(0, 10);
};

const ilac = (sorgu: string, dozMetni = "1x1"): Satir => ({ ...bosSatir(), sorgu, dozMetni });

export function ornekler(bugun: string): Ornek[] {
  const rapor = (turu: "uzman" | "heyet", brans: string) => ({
    raporVar: true, raporTuru: turu, brans,
    raporBas: gunKaydir(bugun, -90), raporBit: gunKaydir(bugun, 180),
  });
  const vaka = (ek: Partial<Form>): Form => ({ ...bosForm(bugun), ...ek });

  return [
    {
      id: "brans",
      baslik: "Raporu yanlış doktor yazmış",
      aciklama: "Şeker ilacının raporunu cilt doktoru yazmış.",
      form: vaka({ yas: "58", receteBrans: "Aile Hekimliği", satirlar: [ilac("Sitagliptin 100 mg tablet")], ...rapor("uzman", "Dermatoloji") }),
    },
    {
      id: "etkilesim",
      baslik: "Birlikte içilmeyecek iki ilaç",
      aciklama: "Kolesterol ilacı ile antibiyotik aynı reçetede.",
      form: vaka({ yas: "55", satirlar: [ilac("Simvastatin 40 mg tablet"), ilac("Klaritromisin 500 mg tablet", "2x1")], ...rapor("uzman", "Kardiyoloji") }),
    },
    {
      id: "raporsuz",
      baslik: "Raporu olmayan reçete",
      aciklama: "Aile doktoru, raporsuz kan sulandırıcı yazmış.",
      form: vaka({ yas: "62", receteBrans: "Aile Hekimliği", satirlar: [ilac("Klopidogrel 75 mg tablet")] }),
    },
    {
      id: "uygun",
      baslik: "Güzel görünen reçete",
      aciklama: "Doktorlar doğru; rapora bakıp birkaç soru cevaplayacaksın.",
      form: vaka({ yas: "72", receteBrans: "Aile Hekimliği", satirlar: [ilac("Rivaroksaban 20 mg tablet")], lab: { eGFR: "80" }, ...rapor("heyet", "Kardiyoloji") }),
    },
  ];
}
