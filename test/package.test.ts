import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { private?: boolean };

// the command line ships inside the vn-design skill (skills/vn-design/scripts), not through npm
describe("the package", () => {
  it("cannot be published to npm by mistake", () => {
    expect(pkg.private).toBe(true);
  });
});
