export function addExifToDataUrl(jpegDataUrl, lat, lng, dateStr) {
    if (!window.piexifjs) {
        console.error("piexifjs is not loaded.");
        return jpegDataUrl; // fallback: return original image
    }
    const zeroth = {};
    const exif = { "DateTimeOriginal": dateStr };
    const gps = {
        GPSLatitude: toExifGpsCoord(lat),
        GPSLatitudeRef: lat >= 0 ? "N" : "S",
        GPSLongitude: toExifGpsCoord(lng),
        GPSLongitudeRef: lng >= 0 ? "E" : "W"
    };
    const exifObj = { "0th": zeroth, "Exif": exif, "GPS": gps };
    const exifBytes = window.piexifjs.dump(exifObj);
    return window.piexifjs.insert(exifBytes, jpegDataUrl);
}

function toExifGpsCoord(coord) {
    const absCoord = Math.abs(coord);
    const deg = Math.floor(absCoord);
    const minFloat = (absCoord - deg) * 60;
    const min = Math.floor(minFloat);
    const sec = Math.round((minFloat - min) * 60 * 100);
    return [[deg, 1], [min, 1], [sec, 100]];
}