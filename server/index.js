import express from "express";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ EXPRESS APP DEFINITION (THIS WAS MISSING)
const app = express();
app.use(cors());
app.use(express.json());

// ✅ Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// ✅ Downloads directory
const DOWNLOAD_DIR = path.join(__dirname, "../downloads");
if (!fs.existsSync(DOWNLOAD_DIR)) {
  fs.mkdirSync(DOWNLOAD_DIR);
}

// ✅ DOWNLOAD ROUTE
app.post("/download", (req, res) => {
  const { input, format } = req.body;

  if (!input || !format) {
    return res.status(400).send("Missing input or format");
  }

  const source = input.startsWith("http")
    ? input
    : `ytsearch1:${input}`;

  // 1️⃣ Get REAL title
  const titleCmd = `yt-dlp --print title "${source}"`;

  exec(titleCmd, (err, stdout) => {
    if (err || !stdout) {
      return res.status(500).send("Failed to fetch title");
    }

    const safeTitle = stdout
      .trim()
      .replace(/[<>:"/\\|?*]/g, "");

    const ext = format === "mp3" ? "mp3" : "mp4";
    const tempFile = path.join(DOWNLOAD_DIR, `${safeTitle}.${ext}`);

    // 2️⃣ Download using SAME source
    const downloadCmd =
      format === "mp3"
        ? `yt-dlp "${source}" -x --audio-format mp3 -o "${tempFile}"`
        : `yt-dlp "${source}" -f mp4 -o "${tempFile}"`;

    console.log("▶ Downloading:", downloadCmd);

    exec(downloadCmd, (error) => {
      if (error) {
        return res.status(500).send("Download failed");
      }

      // 3️⃣ Send file to browser
      res.download(tempFile, `${safeTitle}.${ext}`, () => {
        fs.unlink(tempFile, () => {});
      });
    });
  });
});

// ✅ START SERVER
app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000");
});
