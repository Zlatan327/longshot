import { describe, expect, it } from "vitest";
import { canonicalJson, verifyPayloadHash } from "./attestation";

describe("attestation payload hashing", () => {
  it("serializes object keys deterministically, including nested objects", () => {
    expect(canonicalJson({ z: 1, nested: { b: true, a: null }, a: "x" })).toBe(
      '{"a":"x","nested":{"a":null,"b":true},"z":1}',
    );
  });

  it("matches the fixture SHA-256 and reports a mismatch for a changed digest", async () => {
    const payload = { sample: true, mint: "EXAMPLE-ONLY-NOT-A-REAL-MINT", verdict: "go_small" };
    const fixtureHash = "1688fc173e4fc87ee0956b062887e30c4237ef91a28fd9a7d74df85f5bc4d1fe";
    await expect(verifyPayloadHash(payload, fixtureHash)).resolves.toEqual({ computedHash: fixtureHash, matches: true });
    await expect(verifyPayloadHash(payload, "0".repeat(64))).resolves.toMatchObject({ matches: false });
  });
});
