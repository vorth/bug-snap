export function addExifToDataUrl(jpegDataUrl, lat, lng, dateStr) {
    if (!window.piexif) {
        console.error("piexif is not loaded.");
        return jpegDataUrl; // fallback: return original image
    }
    const zeroth = {};
    const exif = {
      [window.piexif.ExifIFD.DateTimeOriginal] : dateStr,
    };
    const gps = {
      [window.piexif.GPSIFD.GPSLatitude]     : toExifGpsCoord(lat),
      [window.piexif.GPSIFD.GPSLatitudeRef]  : lat >= 0 ? "N" : "S",
      [window.piexif.GPSIFD.GPSLongitude]    : toExifGpsCoord(lng),
      [window.piexif.GPSIFD.GPSLongitudeRef] : lng >= 0 ? "E" : "W"
    };
    const exifObj = { "0th": zeroth, "Exif": exif, "GPS": gps };
    const exifBytes = window.piexif.dump(exifObj);
    return window.piexif.insert(exifBytes, jpegDataUrl);
}

function toExifGpsCoord(coord) {
    const absCoord = Math.abs(coord);
    const deg = Math.floor(absCoord);
    const minFloat = (absCoord - deg) * 60;
    const min = Math.floor(minFloat);
    const sec = Math.round((minFloat - min) * 60 * 100);
    return [[deg, 1], [min, 1], [sec, 100]];
}