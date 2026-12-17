import { describe, expect, it } from "vitest";
import { anaDallar } from "../src/modules/rapor";

describe("yan dal", () => {
  it("yan dal ana dalına sayılır, ana dal yan dala sayılmaz", () => {
    expect(anaDallar("Nefroloji")).toContain("İç Hastalıkları");
    expect(anaDallar("Çocuk Nörolojisi")).toContain("Çocuk Sağlığı ve Hastalıkları");
    expect(anaDallar("Neonatoloji")).toContain("Çocuk Sağlığı ve Hastalıkları");
    expect(anaDallar("Çocuk Nörolojisi")).toContain("Nöroloji");
    expect(anaDallar("İç Hastalıkları")).toEqual([]);
    expect(anaDallar("Çocuk Cerrahisi")).toEqual([]);
  });
});
