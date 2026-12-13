import { chromium } from "playwright-core";
import { writeFileSync, mkdirSync, renameSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { once } from "node:events";
const jobs = {
  ai: [
    134,
    [
      2.4, 7.4, 10.7, 14.4, 18.3, 22.7, 26.8, 30.5, 34.4, 38.2, 42.4, 47.3,
      50.7, 55.3, 59.7, 63.1, 68.4, 73.4, 78.6, 82.4, 86.4, 91.8, 98.5, 104.7,
      111.5, 119.6, 128.1, 132.9,
    ],
    "00 - From Punch Cards to AI",
  ],
  investments: [24, [0, 3.8, 6.8, 11.7, 17.4, 22.9], "01 - The Missing Line"],
  industries: [22, [0, 3, 6.5, 9.8, 13.3, 17.9, 21], "02 - What Carmakers Buy"],
  cities: [
    24,
    [0, 2.7, 6.1, 8.48, 11.8, 14.4, 19.5, 22.8],
    "03 - From Cities to Companies",
  ],
  poland: [
    22,
    [0, 6.1, 8.49, 11.3, 14.4, 19.35, 20.8],
    "04 - Warszawa w Capital Atlas",
  ],
};
mkdirSync("Films/review", { recursive: true });
const mode = process.argv[2] || "review";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: [
    "--allow-file-access-from-files",
    "--disable-background-timer-throttling",
    "--disable-backgrounding-occluded-windows",
  ],
});
async function run(id) {
  const [length, keys, title] = jobs[id];
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on("pageerror", (err) => console.error("page", id, err.message));
  p.on("console", (msg) => {
    if (msg.type() === "error") console.error(msg.text().slice(0, 200));
  });
  await p.goto(pathToFileURL("Films/" + id + "/index.html").href);
  await p.evaluate(() => window.__hf.buildReady);
  const frame = async (t, scale = 1) =>
    Buffer.from(
      await p.evaluate(
        ({ t, scale }) => {
          window.seekAtlas(t);
          const c = document.getElementById("screen");
          if (scale === 1)
            return c.toDataURL("image/jpeg", 0.965).split(",")[1];
          const small = document.createElement("canvas");
          small.width = 1920 * scale;
          small.height = 1080 * scale;
          const ctx = small.getContext("2d");
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(c, 0, 0, small.width, small.height);
          return small.toDataURL("image/jpeg", 0.93).split(",")[1];
        },
        { t, scale },
      ),
      "base64",
    );
  if (mode === "review") {
    for (const key of keys)
      writeFileSync(
        "Films/review/" + id + "-" + key + ".jpg",
        await frame(key, 0.5),
      );
  } else {
    const path = "Films/" + title + ".mp4";
    const child = spawn(
      "ffmpeg",
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-vcodec",
        "mjpeg",
        "-framerate",
        "30",
        "-i",
        "pipe:0",
        "-i",
        "Films/" + id + "/assets/score.wav",
        ...(id === "ai"
          ? [
              "-f",
              "ffmetadata",
              "-i",
              "scripts/films/ai.ffmeta",
              "-map_metadata",
              "2",
              "-map_chapters",
              "2",
            ]
          : []),
        "-vf",
        "scale=iw:ih:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-threads",
        "4",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "16",
        "-movflags",
        "+faststart",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-t",
        String(length),
        path + ".part.mp4",
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    );
    const done = once(child, "exit");
    for (let f = 0; f < length * 30; f++) {
      const pixels = await frame(f / 30);
      if (!child.stdin.write(pixels)) await once(child.stdin, "drain");
      if (f % 120 === 0) console.log(id, f, length * 30);
    }
    child.stdin.end();
    if ((await done)[0] !== 0) throw Error("encoder error");
    renameSync(path + ".part.mp4", path);
  }
  await p.close();
  console.log(id, mode, "complete");
}
try {
  const queue =
    process.argv.length > 3
      ? process.argv.slice(3)
      : Object.keys(jobs).filter((id) =>
          existsSync("Films/" + id + "/index.html"),
        );
  const worker = async () => {
    while (queue.length) await run(queue.shift());
  };
  await Promise.all([worker(), worker()]);
} finally {
  await browser.close();
}
