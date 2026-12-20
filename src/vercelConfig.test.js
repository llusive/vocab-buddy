import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

const config = JSON.parse(
  fs.readFileSync(path.resolve("vercel.json"), "utf8"),
);

describe("Vercel routing", () => {
  test("proxies API requests before the SPA rewrite", () => {
    expect(config.rewrites[0]).toEqual({
      source: "/api/:path*",
      destination: "https://vocab-buddy.onrender.com/api/:path*",
    });
    expect(config.rewrites[1].destination).toBe("/index.html");
  });
});
