import { addExifToDataUrl } from "./exif.js";

const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const captureButton = document.getElementById('captureButton');
const imageDialog = document.getElementById('imageDialog');
const dialogImage = document.getElementById('dialogImage');
const dialogMeta = document.getElementById('dialogMeta');
const dismissDialog = document.getElementById('dismissDialog');

let videoReady = false;
video.addEventListener('loadedmetadata', () => {
    videoReady = true;
});

navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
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

    navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const now = new Date();
        const dateStr = `${now.getUTCFullYear()}:${String(now.getUTCMonth()+1).padStart(2,'0')}:${String(now.getUTCDate()).padStart(2,'0')} ${String(now.getUTCHours()).padStart(2,'0')}:${String(now.getUTCMinutes()).padStart(2,'0')}:${String(now.getUTCSeconds()).padStart(2,'0')}`;

        const jpegWithExif = addExifToDataUrl(jpegData, lat, lng, dateStr);

        dialogImage.src = jpegWithExif;
        dialogMeta.textContent = `Lat: ${lat.toFixed(6)}, Long: ${lng.toFixed(6)}\nDate/Time: ${dateStr}`;
        imageDialog.showModal();

        // Store image in IndexedDB
        storeImage(jpegWithExif, { lat, lng, dateStr }).catch(err => {
            console.error("Failed to store image:", err);
        });
    }, err => {
        alert("Geolocation failed: " + err.message);
        dialogImage.src = jpegData;
        dialogMeta.textContent = `Location unavailable\nDate/Time: ${new Date().toISOString()}`;
        imageDialog.showModal();

        // Store image in IndexedDB (without location)
        storeImage(jpegData, { error: err.message, dateStr: new Date().toISOString() }).catch(err => {
            console.error("Failed to store image:", err);
        });
    });
});

dismissDialog.addEventListener('click', () => {
    imageDialog.close();
});