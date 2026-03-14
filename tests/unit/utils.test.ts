import { describe, expect, it } from "vitest";

import { createInitials, formatCurrency } from "@/lib/utils";

describe("utils", () => {
  it("formats IDR currency from cents", () => {
    expect(formatCurrency(185000)).toBe("Rp 1.850");
  });

  it("creates initials from a full name", () => {
    expect(createInitials("Berkah Preorder")).toBe("BP");
  });
});
