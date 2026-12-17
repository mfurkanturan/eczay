// Kural tablosu dönüştürücüsünün testleri: node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import { csvAyristir, derle, SUTUNLAR } from "./kural-derle.mjs";

const bos = Object.fromEntries(SUTUNLAR.map((s) => [s, ""]));
const tablo = (satirlar, ayrac = ";") => {
  const q = (v) => (/[;,"\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return [SUTUNLAR.join(ayrac), ...satirlar.map((s) => SUTUNLAR.map((c) => q({ ...bos, ...s }[c])).join(ayrac))].join("\r\n");
};
const gecerli = {
  kural_id: "SUT-T-001", durum: "taslak", ad: "Test", atc_onekleri: "C10AA", rapor_gerekli: "evet",
  rapor_branslari: "Kardiyoloji|İç Hastalıkları", icd10: "E78|I25.1", raporlu_doz_karsilar: "hayır",
  lab_sartlari: "LDL>=190 mg/dL|HbA1c<7,5 %", elle_kontrol: "Raporda önceki tedavi yazılı mı?",
  kaynak_referans: "SUT 4.2.x", kaynak_metin: 'Metin; "tırnaklı"\nikinci satır', gecerlilik_baslangic: "01.01.2026",
};

test("geçerli satır doğru derlenir (';' ayraç, TR tarih, çok satırlı alıntı)", () => {
  const { kurallar, hatalar } = derle("﻿" + tablo([gecerli]));
  assert.deepEqual(hatalar, []);
  const k = kurallar[0];
  assert.equal(k.gecerlilik.baslangic, "2026-01-01");
  assert.deepEqual(k.icd10Herhangi, ["E78", "I25.1"]);
  assert.deepEqual(k.labSartlari[1], { parametre: "HbA1c", operator: "<", deger: 7.5, birim: "%" });
  assert.equal(k.kaynak.metin, 'Metin; "tırnaklı"\nikinci satır');
  assert.equal(k.durum, "taslak");
});

test("',' ayraçlı tablo da okunur", () => {
  const { hatalar } = derle(tablo([gecerli], ","));
  assert.deepEqual(hatalar, []);
});

test("hatalı alanlar satır numarasıyla raporlanır", () => {
  const { hatalar } = derle(
    tablo([
      { ...gecerli, kural_id: "yanlis", atc_onekleri: "XYZ", icd10: "E7", rapor_gerekli: "belki" },
      { ...gecerli, kaynak_metin: "" },
      { ...gecerli, durum: "onayli", giren_rol: "alan uzmanı", onaylayan_rol: "alan uzmanı" },
    ]),
  );
  const metin = hatalar.join("\n");
  assert.match(metin, /Satır 2 .*kural_id/);
  assert.match(metin, /ATC öneki "XYZ"/);
  assert.match(metin, /ICD-10 kodu "E7"/);
  assert.match(metin, /rapor_gerekli/);
  assert.match(metin, /Satır 3 .*kaynak_metin/);
  assert.match(metin, /iki anahtar/);
  assert.match(metin, /Tekrarlanan kural_id: SUT-T-001/);
});

test("eksik sütun yakalanır", () => {
  const { hatalar } = derle("kural_id;durum\nSUT-X;taslak");
  assert.match(hatalar[0], /Eksik sütun/);
});

test("CSV ayrıştırıcı tırnak içi ayraç ve satır sonunu korur", () => {
  assert.deepEqual(csvAyristir('a;b\n"x;y";"1\n2"\n'), [["a", "b"], ["x;y", "1\n2"]]);
});
