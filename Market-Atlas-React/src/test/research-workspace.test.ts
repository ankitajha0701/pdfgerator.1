import { describe, expect, it } from "vitest";

import { yearsBetween } from "@/lib/research-workspace";

describe("dynamic report years", () => {
  it("includes every year in the selected historical and forecast period", () => {
    expect(yearsBetween(2020, 2024)).toEqual([2020, 2021, 2022, 2023, 2024]);
  });

  it("returns no years when the period ends before it starts", () => {
    expect(yearsBetween(2030, 2028)).toEqual([]);
  });
});
