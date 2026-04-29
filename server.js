import { execSync } from "child_process";
import { platform } from "os";
import { existsSync, chmodSync, mkdirSync } from "fs";
import { join } from "path";

const BIN_DIR = "./bin";
const isWin = platform() === "win32";
const fileName = isWin ? "yt-dlp.exe" : "yt-dlp";
const outputPath = join(BIN_DIR, fileName);

const urlMap = {
  win32: "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe",
  linux: "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp",
  darwin: "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos" // macOS用
};

// ディレクトリ作成
if (!existsSync(BIN_DIR)) {
  mkdirSync(BIN_DIR, { recursive: true });
}

if (!existsSync(outputPath)) {
  console.log("📥 Downloading yt-dlp for " + platform() + "...");

  const downloadUrl = urlMap[platform()] || urlMap["linux"];
  
  try {
    execSync(`curl -L "${downloadUrl}" -o "${outputPath}"`, { stdio: "inherit" });

    if (!isWin) {
      chmodSync(outputPath, 0o755);
      console.log("🔓 Executable permission granted.");
    }

    console.log("✅ yt-dlp installed at:", outputPath);
  } catch (err) {
    console.error("❌ Download failed:", err.message);
    process.exit(1);
  }
} else {
  console.log("✨ yt-dlp already exists:", outputPath);
}
