import { exec } from "child_process";
import path from "path";

export function downloadFromArchive(query) {
  return new Promise((resolve) => {
    const output = path.resolve("../downloads/%(title)s.%(ext)s");

    const command = `
yt-dlp "https://archive.org/search?query=${encodeURIComponent(query)}" \
-f mp4 -o "${output}"
`;

    exec(command, (error) => {
      if (error) {
        resolve({ success: false, source: "archive" });
      } else {
        resolve({ success: true, source: "archive" });
      }
    });
  });
}
