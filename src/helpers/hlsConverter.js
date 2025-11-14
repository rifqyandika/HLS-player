const { exec } = require("child_process");
const path = require("path");

function convertToHLS(input, outputDir) {
    return new Promise((resolve, reject) => {
        const outputFile = path.join(outputDir, "index.m3u8");

        const cmd = `ffmpeg -y -i "${input}" \
        -vf "scale=-2:480" \
        -c:v libx264 -preset veryfast -crf 23 \
        -c:a aac -b:a 96k \
        -hls_time 6 -hls_list_size 0 \
        -force_key_frames "expr:gte(t,n_forced*2)" \
        -hls_segment_filename "${outputDir}/index%d.ts" \
        "${outputFile}"`;

        exec(cmd, (err) => {
            if (err) return reject(err);
            resolve(outputFile);
        });
    });
}

module.exports = { convertToHLS };
