const https = require("https");
const fs = require("fs");

function downloadFromDrive(id, output) {
    return new Promise((resolve, reject) => {
        const url = `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;

        const file = fs.createWriteStream(output);

        https.get(url, {
            headers: {
                "User-Agent": "Mozilla/5.0",
                "Accept": "*/*",
                "Connection": "keep-alive"
            }
        }, (res) => {

            res.pipe(file);

            file.on("finish", () => {
                file.close(() => resolve({ ok: true, path: output }));
            });

            res.on("error", reject);
            file.on("error", reject);

        }).on("error", reject);
    });
}

module.exports = { downloadFromDrive };
