/**
 * GeoTag Pro - Map Engine Module
 * Manages Leaflet.js world maps, position pins, and coordinates sync pipelines.
 */
const MapEngine = (() => {
    let map = null;
    let marker = null;
    
    // Default system fallback coordinates (Gandhinagar, Gujarat center matching your reference data)
    const defaultLat = 23.156766;
    const defaultLon = 72.671036;

    const init = () => {
        // Initialize Leaflet map engine focused into sidebar element boundary
        map = L.map('sidebarMap', {
            zoomControl: false,
            attributionControl: false
        }).setView([defaultLat, defaultLon], 13);

        // Add standard clean OpenStreetMap tile textures
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

        // Create draggable marker object overlay
        marker = L.marker([defaultLat, defaultLon], { draggable: true }).addTo(map);

        // Event listener: Sync coordinate values when user finishes dragging marker pin
        marker.on('dragend', () => {
            const position = marker.getLatLng();
            updateInputs(position.lat, position.lng);
            window.App.onLocationChanged(position.lat, position.lng, true);
        });

        // Event listener: Move marker to location clicked on the map canvas
        map.on('click', (e) => {
            const { lat, lng } = e.latlng;
            updateMarkerPosition(lat, lng);
            updateInputs(lat, lng);
            window.App.onLocationChanged(lat, lng, true);
        });

        // Bind interactive form listeners to input number text boxes
        document.getElementById('inputLat').addEventListener('input', handleManualInput);
        document.getElementById('inputLon').addEventListener('input', handleManualInput);

        // Set baseline values inside forms on boot
        updateInputs(defaultLat, defaultLon);
    };

    const updateMarkerPosition = (lat, lon, triggerZoom = false) => {
        if (!map || !marker) return;
        const target = L.latLng(lat, lon);
        marker.setLatLng(target);
        if (triggerZoom) {
            map.setView(target, 16);
        } else {
            map.panTo(target);
        }
    };

    const updateInputs = (lat, lon) => {
        document.getElementById('inputLat').value = parseFloat(lat).toFixed(6);
        document.getElementById('inputLon').value = parseFloat(lon).toFixed(6);
    };

    const handleManualInput = () => {
        const lat = parseFloat(document.getElementById('inputLat').value);
        const lon = parseFloat(document.getElementById('inputLon').value);

        if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
            updateMarkerPosition(lat, lon);
            window.App.onLocationChanged(lat, lon, false); // false prevents geocode loops while typing
        }
    };

    return {
        init,
        updateMarkerPosition,
        getCoordinates: () => {
            const pos = marker.getLatLng();
            return { lat: pos.lat, lon: pos.lng };
        }
    };
})();