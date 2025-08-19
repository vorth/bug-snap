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
    }, err => {
        alert("Geolocation failed: " + err.message);
        dialogImage.src = jpegData;
        dialogMeta.textContent = `Location unavailable\nDate/Time: ${new Date().toISOString()}`;
        imageDialog.showModal();
    });
});

dismissDialog.addEventListener('click', () => {
    imageDialog.close();
});