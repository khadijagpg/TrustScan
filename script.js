function analyzeURL() {

    let url = document.getElementById("urlInput").value;

    let score = 100;
    let issues = [];

    // Check if HTTPS is missing
    if (url.startsWith("http://")) {
        score -= 30;
        issues.push("❌ Website does not use HTTPS.");
    }

    // Check suspicious words
    let suspiciousWords = ["login", "verify", "bank", "gift", "free", "update", "password"];

    for (let word of suspiciousWords) {
        if (url.toLowerCase().includes(word)) {
            score -= 10;
            issues.push("⚠️ Suspicious word found: " + word);
        }
    }

    // Check URL length
    if (url.length > 60) {
        score -= 15;
        issues.push("⚠️ URL is unusually long.");
    }
    // Check for @ symbol
if (url.includes("@")) {
    score -= 20;
    issues.push("⚠️ URL contains '@' symbol.");
}

// Check for IP address
if (/https?:\/\/\d+\.\d+\.\d+\.\d+/.test(url)) {
    score -= 25;
    issues.push("⚠️ URL uses an IP address.");
}

// Check URL shorteners
let shorteners = ["bit.ly", "tinyurl", "t.co", "rb.gy"];

for (let site of shorteners) {
    if (url.includes(site)) {
        score -= 15;
        issues.push("⚠️ Shortened URL detected.");
    }
}

    // Final status
    let status = "";

    if (score >= 80) {
        status = "🟢 SAFE";
    }
    else if (score >= 50) {
        status = "🟡 SUSPICIOUS";
    }
    else {
        status = "🔴 HIGH RISK";
    }

    // Show result
    document.getElementById("result").innerHTML =
        "<h2>🔍 TrustScan Report</h2>" +
        "<p><strong>URL:</strong> " + url + "</p>" +
        "<h3>" + status + "</h3>" +
        "<p><strong>Risk Score:</strong> " + score + "/100</p>" +
        "<p>" + issues.join("<br>") + "</p>" +
        "<hr>" +
        "<h3>🛡️ Safety Tips</h3>" +
        "<p>✔ Don’t enter passwords on unknown sites<br>" +
        "✔ Check website carefully before login<br>" +
        "✔ Avoid QR codes from unknown sources</p>";

    // =========================
    // RISK BAR (IMPORTANT FIX)
    // =========================

    let bar = document.getElementById("riskBar");

    if (bar) {
        bar.style.width = score + "%";

        if (score >= 80) {
            bar.style.background = "#00ff88"; // green
        }
        else if (score >= 50) {
            bar.style.background = "#FFD700"; // yellow
        }
        else {
            bar.style.background = "#ff4d4d"; // red
        }
    }
}


// =========================
// QR CODE SCANNER PART
// =========================

document.getElementById("qrFile").addEventListener("change", function (event) {

    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {

        const img = new Image();

        img.onload = function () {

            const canvas = document.getElementById("canvas");
            const ctx = canvas.getContext("2d");

            canvas.width = img.width;
            canvas.height = img.height;

            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

            const code = jsQR(imageData.data, canvas.width, canvas.height);

            if (code) {
                document.getElementById("urlInput").value = code.data;
                alert("QR Code detected successfully!");
            }
            else {
                alert("No QR Code found in image.");
            }

        };

        img.src = e.target.result;
    };

    reader.readAsDataURL(file);
});
let scanner;

function startScanner() {

    document.getElementById("reader").innerHTML = "";

    scanner = new Html5Qrcode("reader");

    Html5Qrcode.getCameras().then(devices => {

        if (devices && devices.length) {

            let cameraId = devices[0].id;

            scanner.start(
                cameraId,
                {
                    fps: 10,
                    qrbox: 250
                },
                (decodedText, decodedResult) => {

                    // When QR is scanned
                    document.getElementById("urlInput").value = decodedText;

                    scanner.stop();

                    document.getElementById("reader").innerHTML =
                        "<p style='color:#00ff88;'>QR Scanned Successfully ✅</p>";

                },
                (errorMessage) => {
                    // ignore scan errors
                }
            );

        }

    }).catch(err => {
        alert("Camera access denied or not available");
    });
}
