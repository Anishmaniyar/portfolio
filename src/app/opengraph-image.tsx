import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";

export const alt = "Anish — Backend Engineer";
export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

const WIDTH = size.width;
const HEIGHT = size.height;
const SKY_HEIGHT = 470;
const PAPER = "#faf9f6";

const imageData = async (url: URL) =>
  `data:image/png;base64,${(await readFile(url)).toString("base64")}`;

export default async function OpenGraphImage() {
  const [sky, avatar] = await Promise.all([
    imageData(new URL("../assets/ascii-sky-og.png", import.meta.url)),
    imageData(new URL("../assets/profile.png", import.meta.url)),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: WIDTH,
          height: HEIGHT,
          display: "flex",
          position: "relative",
          flexDirection: "column",
          background: PAPER,
        }}
      >
        <img
          src={sky}
          alt=""
          width={WIDTH}
          height={SKY_HEIGHT}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: WIDTH,
            height: SKY_HEIGHT,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            bottom: 0,
            height: HEIGHT - SKY_HEIGHT,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 36,
          }}
        >
          <img
            src={avatar}
            alt=""
            width={112}
            height={112}
            style={{
              width: 112,
              height: 112,
              borderRadius: 24,
              objectFit: "cover",
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 72,
                lineHeight: 1,
                fontWeight: 700,
                letterSpacing: -2,
                color: "#111111",
              }}
            >
              Anish
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 10,
                fontSize: 32,
                lineHeight: 1,
                color: "#555555",
              }}
            >
              Backend Engineer
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
