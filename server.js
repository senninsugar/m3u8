import express from "express";
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const execFileAsync = promisify(execFile);
const app = express();
const port = process.env.PORT || 3000;

const YT_DLP_PATH = "./bin/yt-dlp" + (process.platform === "win32" ? ".exe" : "");

app.use(express.static("public"));

app.get("/api/stream/:id", async (req, res) => {
    const { id } = req.params;
    if (!/^[\w-]{11}$/.test(id)) return res.status(400).json({ error: "Invalid ID" });

    const args = [
        "-J", "--skip-download", "--no-progress",
        "--proxy", "http://ytproxy-siawaseok.duckdns.org:3007",
        `https://www.youtube.com/watch?v=${id}`
    ];

    try {
        const { stdout } = await execFileAsync(YT_DLP_PATH, args, { maxBuffer: 10 * 1024 * 1024 });
        const data = JSON.parse(stdout);

        const result = {
            title: data.title,
            streams: { hls: [], mixed: [], video: [], audio: [] }
        };

        data.formats.forEach(f => {
            if (!f.url) return;
            const info = { url: f.url, res: f.resolution || (f.height ? `${f.height}p` : "audio"), ext: f.ext, itag: f.itag };

            if (f.url.includes(".m3u8")) {
                info.proxy = `https://proxy-siawaseok.duckdns.org/proxy/m3u8?url=${encodeURIComponent(f.url)}`;
                result.streams.hls.push(info);
            } else if (f.vcodec !== "none" && f.acodec !== "none") {
                result.streams.mixed.push(info);
            } else if (f.vcodec !== "none") {
                result.streams.video.push(info);
            } else {
                if (f.url.includes("lang=") && !f.url.includes("lang=ja")) return;
                result.streams.audio.push(info);
            }
        });

        res.json(result);
    } catch (err) {
        res.status(500).json({ error: "Failed", details: err.message });
    }
});

app.listen(port, () => console.log(`Listening: ${port}`));
