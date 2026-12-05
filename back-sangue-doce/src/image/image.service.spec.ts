import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { ImageService } from "./image.service";

describe("recipe thumbnails", () => {
  it("resizes the complete image proportionally as WebP", async () => {
    const original = await sharp({ create: { width: 1600, height: 900, channels: 3, background: "red" } }).png().toBuffer();
    const result = await new ImageService().recipeThumbnail(original);
    const metadata = await sharp(result).metadata();
    expect(metadata.format).toBe("webp");
    expect(metadata.width).toBe(640);
    expect(metadata.height).toBe(360);
  });

  it("does not enlarge small images", async () => {
    const original = await sharp({ create: { width: 200, height: 300, channels: 3, background: "white" } }).png().toBuffer();
    const metadata = await sharp(await new ImageService().recipeThumbnail(original)).metadata();
    expect([metadata.width, metadata.height]).toEqual([200, 300]);
  });
});
