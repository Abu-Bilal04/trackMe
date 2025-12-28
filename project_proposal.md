# Project Proposal: SafeTrack - Personal Emergency Response System

## Overview
SafeTrack is a web-based personal safety application designed to assist users in emergency situations. It focuses on quick access to geolocation data, one-tap distress signaling (via SMS/WhatsApp protocols), and local storage of emergency contacts. It runs entirely in the browser using HTML, CSS, and Vanilla JavaScript.

## Tech Stack
-   **Structure**: HTML5 (Semantic, Accessible).
-   **Styling**: CSS3 (High contrast, "Emergency" aesthetic, Responsive).
-   **Logic**: Vanilla JavaScript (ES6+).
-   **External Libs**: Leaflet.js (for Map visualization - lightweight and standard for such projects).

## Key Features
1.  **One-Tap SOS**: A prominent button that immediately captures the user's location and prepares a distress message.
2.  **Live Geolocation**: Real-time tracking of latitude/longitude with accuracy indicators.
3.  **Interactive Map**: Visualizes current position on an OpenStreetMap layer.
4.  **Emergency Contacts Manager**: Add/Edit/Delete contacts (stored continuously in LocalStorage).
5.  **Offline-Ready UI**: The interface works even if the network is spotty (though map tiles need net, coordinates come from GPS hardware).

## Architecture
-   `index.html`: The single-page application structure.
-   `style.css`: Stylesheet focusing on usability and urgency (Red/Black/White palette).
-   `script.js`:
    -   `LocationManager`: Handles Geolocation API.
    -   `MapController`: Manages Leaflet map instance.
    -   `ContactService`: Wrapper for LocalStorage.
    -   `SOSHandler`: Generates `sms:` or `wa.me` links with coordinates.

## Why this fits
-   **Real-world Utility**: Solves a genuine problem.
-   **Technical Depth**: Uses Geolocation API, LocalStorage, and URI Schemes.
-   **No Frameworks**: Demonstrates mastery of core web technologies.
