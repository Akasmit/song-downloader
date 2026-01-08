async function downloadSong() {
  const input = document.getElementById("input").value.trim();
  const format = document.getElementById("format").value;
  const status = document.getElementById("status");

  if (!input) {
    status.innerText = "⚠️ Enter song name or link";
    return;
  }

  status.innerText = `⏳ Downloading as ${format.toUpperCase()}...`;

  try {
    const response = await fetch("/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input, format })
    });

    if (!response.ok) {
      status.innerText = "❌ Download failed";
      return;
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    // filename comes from backend headers
    const disposition = response.headers.get("Content-Disposition");
    const filename =
      disposition?.split("filename=")[1]?.replace(/"/g, "") ||
      `song.${format}`;

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();

    a.remove();
    window.URL.revokeObjectURL(url);

    status.innerText = "✅ Download started";
  } catch {
    status.innerText = "❌ Server error";
  }
}
