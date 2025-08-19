# bug-snap app

## Overview
The bug-snap app is a simple web application that allows users to capture images using their device's camera. The app adds EXIF metadata to the captured images, including the current date and time, as well as the user's geographical location (latitude and longitude).

## Features
- Capture images directly from the camera.
- Automatically add EXIF metadata to images.
- Optimized for mobile devices.

## File Structure
```
bug-snap
├── src
│   ├── index.html        # Main HTML document
│   ├── styles.css       # Styles for the web app
│   ├── app.js           # Main JavaScript logic
│   └── exif.js          # EXIF data manipulation
└── README.md            # Project documentation
```

## Getting Started
To run the bug-snap app, follow these steps:

1. **Clone the repository**:
   ```
   git clone <repository-url>
   cd camera-capture-app
   ```

2. **Open the app**:
   Open `src/index.html` in a web browser that supports camera access (e.g., Chrome, Firefox).

3. **Capture an image**:
   Click the "Capture Image" button to open the camera interface. After capturing an image, the app will automatically add the current date, time, and location to the image's EXIF metadata.

## Requirements
- A modern web browser with camera access capabilities.
- Mobile device or emulator for optimal experience.

## Notes
- Ensure that you grant the necessary permissions for camera and location access when prompted.
- The app is designed to be lightweight and runs entirely on the client side, with no server-side components required. 

## License
This project is licensed under the MIT License. See the LICENSE file for more details.