import { describe, expect, it } from "vitest";
import {
  planChangeTiming,
  planGrantsStorage,
  slugFromStoragePriceId,
  storagePriceId,
} from "../../supabase/functions/_shared/storagePlan";

describe("storage plan rules", () => {
  it("starts a bigger plan at once and a smaller plan at the next month", () => {
    expect(planChangeTiming(6, 20)).toBe("now");
    expect(planChangeTiming(60, 20)).toBe("next_period");
    expect(planChangeTiming(20, 20)).toBe("same");
  });

  it("keeps the plan until the paid month ends, then returns to free", () => {
    expect(planGrantsStorage("active")).toBe(true);
    expect(planGrantsStorage("past_due")).toBe(true);
    expect(planGrantsStorage("canceled")).toBe(false);
    expect(planGrantsStorage("unpaid")).toBe(false);
    expect(planGrantsStorage("incomplete_expired")).toBe(false);
  });

  it("maps plans to their prices and back, ignoring other prices", () => {
    expect(storagePriceId("archive")).toBe("storage_archive_monthly");
    expect(slugFromStoragePriceId("storage_estate_monthly")).toBe("estate");
    expect(slugFromStoragePriceId("donation_monthly_25")).toBeNull();
    expect(slugFromStoragePriceId("storage_free_monthly")).toBeNull();
  });
});
