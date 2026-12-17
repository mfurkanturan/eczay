// DDInter CSV'leri → kb/yerel/etkilesim-ddinter.json (YALNIZ YEREL: lisansı CC BY-NC-SA 4.0, depoya girmez).
// Kullanım: npm run ddinter:derle  (kaynak: kb/sources/ddinter/*.csv ve TİTCK listesi)
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { derle, satirlariOku } from "../kb/titck.mjs";

const satirAyir = (s) => [...s.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"'));

// İngilizce ad → ATC: listedeki tek etkenli ürünlerden (Türkçeleştirilmemiş adlarla).
const sayfa = await satirlariOku(readFileSync("kb/sources/titck-ilac-listesi.xlsx"), inflateRawSync);
const adKod = new Map();
const ekle = (ad, kod) => {
  const a = ad.toLowerCase().trim();
  if (!adKod.has(a)) adKod.set(a, new Set());
  adKod.get(a).add(kod);
};
const tekKodlar = new Set(derle(sayfa, []).filter((u) => u.length === 5).map((u) => u[2]));
for (const r of sayfa) {
  const kod = (r.C ?? "").trim();
  if (tekKodlar.has(kod)) ekle(r.D ?? "", kod);
}

const kimlik = new Map(); // DDInter adı → sıra
const kodlar = {}; // ATC → sıra listesi
const no = (ad) => {
  const a = ad.toLowerCase().trim();
  if (!kimlik.has(a)) {
    kimlik.set(a, kimlik.size);
    for (const k of adKod.get(a) ?? []) (kodlar[k] ??= []).push(kimlik.get(a));
  }
  return kimlik.get(a);
};
const major = {}, orta = {};
const gorulen = new Set();
for (const dosya of readdirSync("kb/sources/ddinter").filter((d) => d.endsWith(".csv"))) {
  for (const satir of readFileSync(`kb/sources/ddinter/${dosya}`, "utf8").split(/\r?\n/).slice(1)) {
    const [, a, , b, duzey] = satirAyir(satir);
    const hedef = duzey === "Major" ? major : duzey === "Moderate" ? orta : null;
    if (!hedef) continue;
    const x = no(a), y = no(b);
    const [i, j] = x < y ? [x, y] : [y, x];
    if (gorulen.has(`${i},${j}`)) continue;
    gorulen.add(`${i},${j}`);
    (hedef[i] ??= []).push(j);
  }
}
mkdirSync("kb/yerel", { recursive: true });
writeFileSync("kb/yerel/etkilesim-ddinter.json", JSON.stringify({ kodlar, major, orta }));
console.log(`${gorulen.size} çift; listedeki ${Object.keys(kodlar).length} ATC kodu eşleşti`);
