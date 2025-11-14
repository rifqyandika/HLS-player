const path = require("path");
const fs = require("fs");
const response = require("../helpers/res");
const { downloadFromDrive } = require("../helpers/driveDownloader");
const { convertToHLS } = require("../helpers/hlsConverter");

const indexController = {
    submitVideo: async (req, res) => {
        const id = req.params.id;

        const tempDir = path.join(__dirname, "../../storage/temp");
        const hlsDir = path.join(__dirname, "../../storage/hls");

        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
        if (!fs.existsSync(hlsDir)) fs.mkdirSync(hlsDir, { recursive: true });

        const tempFile = path.join(tempDir, `${id}.mp4`);
        const outputHlsDir = path.join(hlsDir, id);
        const m3u8Path = `/hls/${id}/index.m3u8`;

        // 1️⃣ CEK APAKAH HLS SUDAH ADA
        if (fs.existsSync(outputHlsDir)) {
            console.log(`[${id}] HLS sudah ada → skip download.`);

            return response.success(res, {
                id,
                message: "Ready",
                hls_target: m3u8Path
            });
        }

        // Jika belum ada → buat foldernya
        fs.mkdirSync(outputHlsDir, { recursive: true });

        // 2️⃣ KIRIM RESPONSE AWAL (BIAR TIDAK DOUBLE)
        response.success(res, {
            id,
            message: "Processing started",
            hls_target: null
        });

        // 3️⃣ LANJUTKAN PROSES DI BACKGROUND
        try {
            console.log(`[${id}] Mulai download...`);

            const result = await downloadFromDrive(id, tempFile, (prog) => {
                if (prog.percent) {
                    console.log(`[${id}] Download ${prog.percent.toFixed(2)}%`);
                }
            });

            if (!result.ok) {
                console.log(`[${id}] Download gagal`);
                return; // tidak kirim response lagi
            }

            console.log(`[${id}] Download selesai ✔`);
            console.log(`[${id}] Mulai convert ke HLS...`);

            await convertToHLS(tempFile, outputHlsDir);

            console.log(`[${id}] Convert HLS selesai ✔`);

            // Hapus file .mp4
            if (fs.existsSync(tempFile)) {
                fs.unlinkSync(tempFile);
                console.log(`[${id}] File MP4 dihapus ✔`);
            }

        } catch (err) {
            console.error(`[${id}] ERROR`, err);
        }
    }
};

module.exports = indexController;
