import { exec } from "child_process";
import path from "path";

export function downloadFromYouTube(input) {
  return new Promise((resolve) => {
    const output = path.resolve("../downloads/%(title)s.%(ext)s");

    const command = input.startsWith("http")
      ? `yt-dlp -f mp4 -o "${output}" "${input}"`
      : `yt-dlp "ytsearch1:${input}" -f mp4 -o "${output}"`;

    exec(command, (error) => {
      if (error) {
        resolve({ success: false, source: "youtube" });
      } else {
        resolve({ success: true, source: "youtube" });
      }
    });
  });
}
