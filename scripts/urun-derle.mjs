// Yerel geliştirme için: TİTCK xlsx → kb/yerel/urunler-titck.json (depoya girmez; tam liste testleri bunu kullanır).
// Kullanım: npm run urun:derle [-- dosya.xlsx]   (varsayılan: kb/sources/titck-ilac-listesi.xlsx)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { derle, satirlariOku } from "../kb/titck.mjs";

const kaynak = process.argv[2] ?? "kb/sources/titck-ilac-listesi.xlsx";
const sonuc = derle(await satirlariOku(readFileSync(kaynak), inflateRawSync), JSON.parse(readFileSync("kb/urunler.json", "utf8")));
mkdirSync("kb/yerel", { recursive: true });
writeFileSync("kb/yerel/urunler-titck.json", JSON.stringify(sonuc));
console.log(`${sonuc.length} ürün, ${sonuc.filter((x) => x[4] > 0).length} tanesinde güç okundu`);
