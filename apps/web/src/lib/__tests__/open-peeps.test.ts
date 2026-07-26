import { getOpenPeepsAvatarUrl, OPEN_PEEPS_SEEDS } from "../open-peeps";

describe("getOpenPeepsAvatarUrl", () => {
  it("builds a DiceBear open-peeps URL with the given seed", () => {
    expect(getOpenPeepsAvatarUrl("Nova", "violet")).toContain("seed=Nova");
  });

  it("encodes the seed for use in a query string", () => {
    expect(getOpenPeepsAvatarUrl("a b", "violet")).toContain("seed=a%20b");
  });

  it("sets the background color to the presence color's canonical hex, without the leading #", () => {
    const url = getOpenPeepsAvatarUrl("Nova", "coral");
    expect(url).toContain("backgroundColor=FF6B6B");
    expect(url).not.toContain("#FF6B6B");
  });

  it("returns a different URL for a different color, same seed", () => {
    expect(getOpenPeepsAvatarUrl("Nova", "coral")).not.toBe(getOpenPeepsAvatarUrl("Nova", "teal"));
  });
});

describe("OPEN_PEEPS_SEEDS", () => {
  it("has no duplicate seeds", () => {
    expect(new Set(OPEN_PEEPS_SEEDS).size).toBe(OPEN_PEEPS_SEEDS.length);
  });
});
