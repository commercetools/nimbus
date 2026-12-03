import { describe, expect, it } from "vitest";
import { toRechartsAngles } from "./chart-angles";

describe("toRechartsAngles", () => {
  it("turns 12 o'clock clockwise into the Recharts convention", () => {
    expect(toRechartsAngles(0, 360)).toEqual({
      startAngle: 90,
      endAngle: -270,
    });
  });

  it("converts a half circle that starts at the left", () => {
    // Nimbus 270 is 9 o'clock; 90 is 3 o'clock. Recharts: 180 and 0
    expect(toRechartsAngles(270, 450)).toEqual({
      startAngle: -180,
      endAngle: -360,
    });
  });

  it("limits a sweep above 360 degrees to 360 degrees", () => {
    expect(toRechartsAngles(-90, 380)).toEqual({
      startAngle: 180,
      endAngle: -180,
    });
  });

  it("limits a counterclockwise sweep above 360 degrees the same way", () => {
    expect(toRechartsAngles(0, -500)).toEqual({
      startAngle: 90,
      endAngle: 450,
    });
  });

  it("keeps a sweep of exactly 360 degrees", () => {
    expect(toRechartsAngles(90, -270)).toEqual({
      startAngle: 0,
      endAngle: 360,
    });
  });
});
