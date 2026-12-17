import { test } from "node:test";
import assert from "node:assert/strict";
import { derle, gucOku } from "../kb/titck.mjs";

test("güç yalnızca emin olunan durumda okunur", () => {
  assert.equal(gucOku("AMVASTAN 20 MG 30 FILM KAPLI TABLET", "atorvastatin"), 20);
  assert.equal(gucOku("ELIQUIS 2,5 MG TABLET", "apixaban"), 2.5);
  assert.equal(gucOku("X 1.000 MG TABLET", "metformin"), 1000);
  assert.equal(gucOku("X 1 G TABLET", "metformin"), 1000);
  assert.equal(gucOku("EZEROS 10/10 MG 28 TABLET", "rosuvastatin and ezetimibe"), 0);
  assert.equal(gucOku("X 250 MG/5 ML SURUP", "clarithromycin"), 0);
  assert.equal(gucOku("ZOCOR 40 FILM TABLET", "simvastatin"), 0);
});

test("saşe ve toz flakonda birim başına güç okunur", () => {
  assert.equal(gucOku("ASIST 900 MG TOZ ICEREN 20 SASE", "acetylcysteine"), 900);
  assert.equal(gucOku("MONUROL 3 G GRANUL ICEREN SASE (1 SASE)", "fosfomycin"), 3000);
  assert.equal(gucOku("ASIST 400 MG ORAL COZELTI HAZIRLAMAK ICIN GRANUL (30 SASE)", "acetylcysteine"), 400);
  assert.equal(gucOku("OMEX 40 MG IV ENJEKSIYON ICIN LIYOFILIZE TOZ ICEREN FLAKON", "omeprazole"), 40);
  assert.equal(gucOku("ACNEGEN 20 MG 30 YUMUSAK JELATIN KAPSUL", "isotretinoin"), 20);
  assert.equal(gucOku("QALYVIZ 0,25 MCG YUMUSAK KAPSUL", "calcitriol"), 0.00025);
});

test("belirsiz biçimlerde güç okunmaz", () => {
  assert.equal(gucOku("MICRO-FINE KALEM IGNESI 31G 8MM", "other products"), 0);
  assert.equal(gucOku("APTAMIL 400 G", "other nutrients"), 0);
  assert.equal(gucOku("X 5 GR POMAD", "cortisone"), 0);
  assert.equal(gucOku("GONAL-F 300IU(22MCG)/0,5ML ENJEKSIYON KALEMI", "follitropin alfa"), 0);
  assert.equal(gucOku("X 250 MG ORAL SUSPANSIYON ICIN TOZ 1 FLAKON", "cefuroxime"), 0);
  assert.equal(gucOku("GENTA 40 MG 1 AMPUL", "gentamicin"), 0);
  assert.equal(gucOku("TESTOGEL 50 MG TRANSDERMAL JEL ICEREN SASE", "testosterone"), 0);
  assert.equal(gucOku("KLOGEL-A 75 MG 30 KAPSUL", "combinati̇ons"), 0);
});

test("kombine ürünün bileşenleri tekli ürünlerin ATC kodundan türetilir", () => {
  const r = (A, B, C, D) => ({ A, B, C, D });
  const sonuc = derle(
    [
      r("İlaç Adı", "Barkod", "ATC Kodu"),
      r("S 20 MG TABLET", "1", "C10AA07", "rosuvastatin"),
      r("A 100 MG TABLET", "2", "B01AC06", "acetylsalicylic acid"),
      r("A 500 MG TABLET", "3", "N02BA01", "acetylsalicylic acid"),
      r("I JEL", "4", "M02AA13", "ibuprofen"),
      r("I 400 MG TABLET", "5", "M01AE01", "ibuprofen"),
      r("K 10/10 MG TABLET", "6", "C10BA06", "rosuvastatin and ezetimibe"),
      r("P TABLET", "7", "N02BA51", "acetylsalicylic acid, combinations excl. psycholeptics"),
      r("J KREM", "8", "M02AC", "ibuprofen, combinati̇ons"),
    ],
    [],
  );
  assert.equal(sonuc[0].length, 5);
  assert.deepEqual(sonuc[5][5], [["rosuvastatin", ["C10AA07"]], ["ezetimibe", []]]);
  assert.deepEqual(sonuc[6][5][0][1], ["B01AC06", "N02BA01"]);
  assert.deepEqual(sonuc[7][5][0][1], ["M02AA13"]);
});
