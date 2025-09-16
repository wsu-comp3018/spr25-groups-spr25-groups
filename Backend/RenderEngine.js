import path from "node:path";
import {v4 as uuidv4} from "uuid";
import fs from "node:fs";
import {spawn} from "node:child_process";
import {createRequire} from "module"

const require = createRequire(import.meta.url);
const subsrt = require("subsrt");

export default class RenderEngine {
    static async process({audioFile, backgroundFile, visualiserFile, bpm, lyricFile}) {

        const jobID = uuidv4();
        const basePath = path.join("temp", jobID);
        const uploadPath = path.join(basePath, "files");
        const outputPath = path.join(basePath, "output.mp4");

        const audioPath = path.join(uploadPath, audioFile.name);
        const backgroundPath = path.join(uploadPath, backgroundFile.name);
        const visualiserPath = path.join(uploadPath, visualiserFile.name);
        const lyricsPath = path.join(uploadPath, lyricFile.name);

        fs.mkdirSync(uploadPath, {recursive: true});

        await lyricFile.mv(lyricsPath);
        await audioFile.mv(audioPath);
        await backgroundFile.mv(backgroundPath);
        await visualiserFile.mv(visualiserPath);

        const lrcFile = fs.readFileSync(lyricsPath, "utf-8");

        const srtContent = subsrt.convert(lrcFile, { format: "srt" });

        const srtPath = path.join(uploadPath, "lyrics.srt");
        fs.writeFileSync(srtPath, srtContent);


        const safeSrtPath = this.escapeForFilter(srtPath);

        return new Promise((resolve, reject) => {
            const ffmpeg = spawn("ffmpeg", [
                // Background image as looping video
                "-loop", "1", "-framerate", "30", "-i", backgroundPath,

                // Visualiser with alpha, looped
                "-stream_loop", "-1", "-i", visualiserPath,

                // Audio track
                "-i", audioPath,

                // Filters
                "-filter_complex",
                [
                    `[1:v]colorkey=0x000000:0.30:0.05,format=rgba,setpts=PTS/${bpm/100}[viz]`,
                    `[0:v][viz]overlay=(W-w)/2:(H-h)/2:shortest=1[subbed]`,
                    `[subbed]subtitles='${safeSrtPath}',fps=30[outv]`
                ].join(";"),

                // Map video + audio
                "-map", "[outv]",
                "-map", "2:a",

                // Video encoding (H.264 MP4)
                "-c:v", "libx264",
                "-preset", "veryfast",
                "-pix_fmt", "yuv420p",   // final MP4 doesn’t support alpha, but alpha is respected in overlay
                "-r", "30",

                // Audio encoding
                "-c:a", "aac",
                "-b:a", "192k",

                // MP4 flags
                "-movflags", "+faststart",
                "-shortest",
                "-y", outputPath
            ]);

            ffmpeg.stderr.on("data", (data) => {
                console.error("ffmpeg:", data.toString());
            });

            ffmpeg.on("close", (code) => {
                if (code !== 0) {
                    fs.rmSync(basePath, { recursive: true, force: true });
                    reject(new Error("Video rendering failed."));
                } else {
                    resolve({outputPath, basePath});
                }
            });
        });
    }

    static escapeForFilter(p) {
        return path.resolve(p)      // absolute
            .replace(/\\/g, "/")      // backslashes -> forward slashes
            .replace(/:/g, "\\:");    // escape colons (C:\ -> C\:)
    }
}

