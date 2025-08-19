import { addExifToDataUrl } from "./exif.js";

const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const captureButton = document.getElementById('captureButton');
const imageDialog = document.getElementById('imageDialog');
const dialogImage = document.getElementById('dialogImage');
const dialogMeta = document.getElementById('dialogMeta');
const dismissDialog = document.getElementById('dismissDialog');
const dialogLatLong = document.getElementById('dialogLatLong');
const dialogDateTime = document.getElementById('dialogDateTime');
const dialogQR = document.getElementById('dialogQR');

let videoReady = false;
video.addEventListener('loadedmetadata', () => {
    videoReady = true;
});

navigator.mediaDevices.getUserMedia({
    video: {
        facingMode: "environment",
        width: { ideal: 2000 },
        height: { ideal: 1500 }
    }
})
.then(stream => { video.srcObject = stream; })
.catch(err => alert("Camera access denied: " + err));

function openDB() {
    return new Promise((resolve, reject) => {
        const request = window.indexedDB.open("BugSnapDB", 1);
        request.onupgradeneeded = event => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains("images")) {
                db.createObjectStore("images", { keyPath: "id", autoIncrement: true });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function storeImage(dataUrl, meta) {
    return openDB().then(db => {
        return new Promise((resolve, reject) => {
            const tx = db.transaction("images", "readwrite");
            const store = tx.objectStore("images");
            store.add({ dataUrl, meta, timestamp: Date.now() });
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
    });
}

// Disable button initially
captureButton.disabled = true;

// Wait for jsQR to be loaded
function checkLibsReady() {
    if (window.jsQR) {
        captureButton.disabled = false;
    }
}

// Listen for DOMContentLoaded and window load
document.addEventListener('DOMContentLoaded', checkLibsReady);
window.addEventListener('load', checkLibsReady);

// Optionally, poll until both libraries are loaded
const libsInterval = setInterval(() => {
    if (window.jsQR) {
        captureButton.disabled = false;
        clearInterval(libsInterval);
    }
}, 100);

captureButton.addEventListener('click', () => {
    if (!videoReady || video.videoWidth === 0 || video.videoHeight === 0) {
        alert("Camera not ready yet. Please wait a moment and try again.");
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const jpegData = canvas.toDataURL('image/jpeg', 0.92);

    // QR code recognition
    let qrResult = "";
    try {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, canvas.width, canvas.height);
        if (code) {
            qrResult = code.data;
        }
    } catch (err) {
        console.warn("QR code scan failed:", err);
    }

    navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const now = new Date();
        const dateStr = `${now.getUTCFullYear()}:${String(now.getUTCMonth()+1).padStart(2,'0')}:${String(now.getUTCDate()).padStart(2,'0')} ${String(now.getUTCHours()).padStart(2,'0')}:${String(now.getUTCMinutes()).padStart(2,'0')}:${String(now.getUTCSeconds()).padStart(2,'0')}`;

        const jpegWithExif = addExifToDataUrl(jpegData, lat, lng, dateStr);

        dialogImage.src = jpegWithExif;
        dialogLatLong.textContent = `LatLong: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
        dialogDateTime.textContent = `Date/Time: ${dateStr}`;
        dialogQR.textContent = qrResult ? `QR Code: ${qrResult}` : "";
        imageDialog.showModal();

        // Store image in IndexedDB
        storeImage(jpegWithExif, { lat, lng, dateStr, qrResult }).catch(err => {
            console.error("Failed to store image:", err);
        });
    }, err => {
        alert("Geolocation failed: " + err.message);
        dialogImage.src = jpegData;
        dialogLatLong.textContent = `Location unavailable`;
        dialogDateTime.textContent = `Date/Time: ${new Date().toISOString()}`;
        dialogQR.textContent = qrResult ? `QR Code: ${qrResult}` : "";
        imageDialog.showModal();

        // Store image in IndexedDB (without location)
        storeImage(jpegData, { error: err.message, dateStr: new Date().toISOString(), qrResult }).catch(err => {
            console.error("Failed to store image:", err);
        });
    });
});

dismissDialog.addEventListener('click', () => {
    imageDialog.close();
});

