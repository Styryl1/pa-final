import { COLORS, FONTS } from "../constants/ui-tokens";

describe("ui tokens", () => {
  it("exposes core color tokens", () => {
    expect(COLORS.primary).toBe("#197fe6");
    expect(COLORS.background).toBe("#f2f2f7");
  });

  it("exposes font families", () => {
    expect(FONTS.regular).toBe("Manrope-Regular");
    expect(FONTS.bold).toBe("Manrope-Bold");
  });
});
