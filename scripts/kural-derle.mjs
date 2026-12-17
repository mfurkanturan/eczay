#!/usr/bin/env node
// SUT kural tablosunu (CSV) doğrular ve kb/sut-kurallari.json dosyasına derler.
//
//   node scripts/kural-derle.mjs            → derler ve yazar
//   node scripts/kural-derle.mjs --kontrol  → yazmaz; JSON tabloyla uyuşmuyorsa hata verir (CI)
//
// Kaynak: kb/kaynak/sut-kurallari.csv (Excel/Sheets ile düzenlenir; ";" veya "," ayraç, UTF-8)
// Liste alanlarında öğe ayracı "|". Ayrıntılar: kb/kaynak/README.md

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const KOK = join(dirname(fileURLToPath(import.meta.url)), "..");
const KAYNAK = join(KOK, "kb", "kaynak", "sut-kurallari.csv");
const HEDEF = join(KOK, "kb", "sut-kurallari.json");

export const SUTUNLAR = [
  "kural_id", "durum", "ad", "atc_onekleri", "min_guc_mg", "rapor_gerekli", "rapor_turu", "rapor_branslari",
  "raporlu_recete_branslari", "raporsuz_recete_branslari", "icd10", "raporlu_doz_karsilar",
  "max_gunluk_doz_mg", "max_kutu", "rapor_suresi_gun_max", "yas_min", "yas_max", "lab_sartlari",
  "elle_kontrol", "kaynak_ad", "kaynak_referans", "kaynak_metin", "gecerlilik_baslangic",
  "gecerlilik_bitis", "giren_rol", "onaylayan_rol", "not",
];

// ---------- CSV ayrıştırma (tırnak, tırnak içi satır sonu ve "" kaçışı desteklenir) ----------
export function csvAyristir(metin) {
  // BOM'u at; satır sonlarını birleştir ki Windows (CRLF) ve Linux (LF) klonu aynı JSON'u üretsin
  metin = metin.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const ilkSatir = metin.split(/\r?\n/, 1)[0] ?? "";
  const ayrac = (ilkSatir.match(/;/g) ?? []).length >= (ilkSatir.match(/,/g) ?? []).length ? ";" : ",";
  const satirlar = [];
  let satir = [], alan = "", tirnak = false;
  for (let i = 0; i < metin.length; i++) {
    const c = metin[i];
    if (tirnak) {
      if (c === '"' && metin[i + 1] === '"') { alan += '"'; i++; }
      else if (c === '"') tirnak = false;
      else alan += c;
    } else if (c === '"') tirnak = true;
    else if (c === ayrac) { satir.push(alan); alan = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && metin[i + 1] === "\n") i++;
      satir.push(alan); alan = "";
      if (satir.some((x) => x.trim() !== "")) satirlar.push(satir);
      satir = [];
    } else alan += c;
  }
  satir.push(alan);
  if (satir.some((x) => x.trim() !== "")) satirlar.push(satir);
  return satirlar;
}

// ---------- Alan çevirileri ----------
const liste = (s) => s.split("|").map((x) => x.trim()).filter(Boolean);
const EVET = new Set(["evet", "e", "true", "1", "var"]);
const HAYIR = new Set(["hayır", "hayir", "h", "false", "0", "yok", ""]);

export function satirdanKural(ham, satirNo, hatalar) {
  const h = (m) => hatalar.push(`Satır ${satirNo} (${ham.kural_id || "?"}): ${m}`);
  const bool = (ad) => {
    const v = (ham[ad] ?? "").trim().toLocaleLowerCase("tr-TR");
    if (EVET.has(v)) return true;
    if (HAYIR.has(v)) return false;
    h(`${ad} "evet" veya "hayır" olmalı (girilen: "${ham[ad]}")`);
    return false;
  };
  const sayi = (ad) => {
    const v = (ham[ad] ?? "").trim().replace(",", ".");
    if (!v) return undefined;
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) { h(`${ad} pozitif sayı olmalı (girilen: "${ham[ad]}")`); return undefined; }
    return n;
  };
  const tarih = (ad, zorunlu) => {
    const v = (ham[ad] ?? "").trim();
    if (!v) { if (zorunlu) h(`${ad} zorunlu`); return null; }
    // GG.AA.YYYY de kabul edilir
    const tr = v.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    const iso = tr ? `${tr[3]}-${tr[2]}-${tr[1]}` : v;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || Number.isNaN(new Date(iso).getTime())) {
      h(`${ad} geçerli tarih olmalı (YYYY-AA-GG veya GG.AA.YYYY; girilen: "${v}")`);
      return null;
    }
    return iso;
  };

  const id = (ham.kural_id ?? "").trim();
  if (!/^SUT-[A-Z0-9.-]+$/.test(id)) h(`kural_id "SUT-" ile başlamalı, yalnız büyük harf/rakam/nokta/tire (girilen: "${id}")`);

  const durum = (ham.durum ?? "").trim().toLocaleLowerCase("tr-TR").replace("onaylı", "onayli");
  if (!["ornek", "taslak", "onayli"].includes(durum)) h(`durum ornek | taslak | onayli olmalı (girilen: "${ham.durum}")`);

  const ad = (ham.ad ?? "").trim();
  if (!ad) h("ad zorunlu");

  const atc = liste(ham.atc_onekleri ?? "").map((x) => x.toUpperCase());
  if (atc.length === 0) h("atc_onekleri zorunlu");
  for (const a of atc) if (!/^[A-Z](\d{2}([A-Z]([A-Z](\d{2})?)?)?)?$/.test(a)) h(`geçersiz ATC öneki "${a}"`);

  const raporTuru = (ham.rapor_turu ?? "").trim().toLocaleLowerCase("tr-TR");
  if (raporTuru && !["uzman", "heyet"].includes(raporTuru)) h(`rapor_turu boş, "uzman" veya "heyet" olmalı`);

  const icd = liste(ham.icd10 ?? "").map((x) => x.toUpperCase());
  for (const c of icd) if (!/^[A-Z]\d{2}(\.\d{1,2})?$/.test(c)) h(`geçersiz ICD-10 kodu "${c}"`);

  const lab = liste(ham.lab_sartlari ?? "").map((s) => {
    const m = s.match(/^([A-Za-z0-9]+)\s*(>=|<=|>|<)\s*(\d+(?:[.,]\d+)?)\s*(.*)$/);
    if (!m) { h(`lab şartı "${s}" anlaşılamadı (örnek: "LDL>=190 mg/dL")`); return null; }
    return { parametre: m[1], operator: m[2], deger: Number(m[3].replace(",", ".")), birim: m[4].trim() };
  }).filter(Boolean);

  const baslangic = tarih("gecerlilik_baslangic", true);
  const bitis = tarih("gecerlilik_bitis", false);
  if (baslangic && bitis && bitis < baslangic) h("gecerlilik_bitis başlangıçtan önce olamaz");

  const kaynakRef = (ham.kaynak_referans ?? "").trim();
  const kaynakMetin = (ham.kaynak_metin ?? "").trim();
  if (!kaynakRef) h("kaynak_referans zorunlu (ör. SUT madde numarası)");
  if (durum !== "ornek" && !kaynakMetin) h("taslak/onaylı kuralda kaynak_metin (SUT'tan alıntı) zorunlu");

  const giren = (ham.giren_rol ?? "").trim();
  const onaylayan = (ham.onaylayan_rol ?? "").trim();
  if (durum === "onayli") {
    if (!giren || !onaylayan) h("onaylı kuralda giren_rol ve onaylayan_rol zorunlu");
    else if (giren === onaylayan) h("iki anahtar ilkesi: giren ve onaylayan aynı rol olamaz");
  }

  const kural = {
    id, ad, atcOnek: atc,
    raporGerekli: bool("rapor_gerekli"),
    ...(raporTuru ? { raporTuru } : {}),
    ...(liste(ham.rapor_branslari ?? "").length ? { hekimBransHerhangi: liste(ham.rapor_branslari) } : {}),
    ...(liste(ham.raporlu_recete_branslari ?? "").length ? { raporluReceteBranslari: liste(ham.raporlu_recete_branslari) } : {}),
    ...(liste(ham.raporsuz_recete_branslari ?? "").length ? { raporsuzReceteBranslari: liste(ham.raporsuz_recete_branslari) } : {}),
    ...(icd.length ? { icd10Herhangi: icd } : {}),
    ...(bool("raporlu_doz_karsilar") ? { raporluDozKarsilar: true } : {}),
  };
  for (const [sutun, alan] of [
    ["min_guc_mg", "minGucMg"], ["max_gunluk_doz_mg", "maxGunlukDozMg"], ["max_kutu", "maxKutu"],
    ["rapor_suresi_gun_max", "raporSuresiGunMax"], ["yas_min", "yasMin"], ["yas_max", "yasMax"],
  ]) {
    const n = sayi(sutun);
    if (n !== undefined) kural[alan] = n;
  }
  if (lab.length) kural.labSartlari = lab;
  const elle = liste(ham.elle_kontrol ?? "");
  if (elle.length) kural.elleKontrol = elle;
  kural.kaynak = { ad: (ham.kaynak_ad ?? "").trim() || "SUT", referans: kaynakRef, ...(kaynakMetin ? { metin: kaynakMetin } : {}) };
  kural.gecerlilik = { baslangic, bitis };
  kural.durum = durum;
  if (giren) kural.girenRol = giren;
  if (onaylayan) kural.onaylayanRol = onaylayan;
  if ((ham.not ?? "").trim()) kural.not = ham.not.trim();
  return kural;
}

export function derle(csvMetni) {
  const satirlar = csvAyristir(csvMetni);
  const hatalar = [];
  const baslik = (satirlar.shift() ?? []).map((x) => x.trim());
  const eksik = SUTUNLAR.filter((s) => !baslik.includes(s));
  const fazla = baslik.filter((s) => s && !SUTUNLAR.includes(s));
  if (eksik.length) hatalar.push(`Eksik sütun(lar): ${eksik.join(", ")}`);
  if (fazla.length) hatalar.push(`Tanınmayan sütun(lar): ${fazla.join(", ")}`);
  if (hatalar.length) return { kurallar: [], hatalar };

  const kurallar = satirlar.map((s, i) => {
    const ham = Object.fromEntries(baslik.map((b, j) => [b, s[j] ?? ""]));
    return satirdanKural(ham, i + 2, hatalar);
  });
  const gorulen = new Set();
  for (const k of kurallar) {
    if (gorulen.has(k.id)) hatalar.push(`Tekrarlanan kural_id: ${k.id}`);
    gorulen.add(k.id);
  }
  return { kurallar, hatalar };
}

// ---------- Komut satırı ----------
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const kontrol = process.argv.includes("--kontrol");
  const { kurallar, hatalar } = derle(readFileSync(KAYNAK, "utf8"));
  if (hatalar.length) {
    console.error(`✗ ${hatalar.length} hata:\n  - ${hatalar.join("\n  - ")}`);
    process.exit(1);
  }
  const json = JSON.stringify(kurallar, null, 2) + "\n";
  const sayac = kurallar.reduce((a, k) => ((a[k.durum] = (a[k.durum] ?? 0) + 1), a), {});
  const ozet = Object.entries(sayac).map(([d, n]) => `${n} ${d}`).join(", ");
  if (kontrol) {
    let mevcut = "";
    try { mevcut = readFileSync(HEDEF, "utf8"); } catch {}
    if (mevcut.replace(/\r\n/g, "\n") !== json) {
      console.error("✗ kb/sut-kurallari.json tabloyla uyuşmuyor. `npm run kb:derle` çalıştırıp commit'leyin.");
      process.exit(1);
    }
    console.log(`✓ ${kurallar.length} kural (${ozet}) — JSON güncel.`);
  } else {
    writeFileSync(HEDEF, json);
    console.log(`✓ ${kurallar.length} kural (${ozet}) → kb/sut-kurallari.json`);
  }
}
