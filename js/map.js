/**
 * GeoTag Pro - Map Engine Module
 * Manages Leaflet.js world maps and layer switcher engines with custom regional defaults.
 */
const MapEngine = (() => {
    let map = null;
    let marker = null;
    let currentLayer = null;
    
    const layers = {
        classic: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        terrain: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
    };

    // Regional Default Coordinates: Gania, Nayagarh, Odisha, India
    const defaultLat = 20.380962;
    const defaultLon = 84.996721;

    const init = () => {
        // Build sidebar baseline map element
        map = L.map('sidebarMap', {
            zoomControl: false,
            attributionControl: false
        }).setView([defaultLat, defaultLon], 13);

        currentLayer = L.tileLayer(layers.classic).addTo(map);
        document.body.classList.add('roadmap-active');

        // Clean marker positioned at default center point bounds
        marker = L.marker([defaultLat, defaultLon], { draggable: true }).addTo(map);

        marker.on('dragend', () => {
            const position = marker.getLatLng();
            updateInputs(position.lat, position.lng);
            window.App.onLocationChanged(position.lat, position.lng, true);
        });

        map.on('click', (e) => {
            const { lat, lng } = e.latlng;
            updateMarkerPosition(lat, lng);
            updateInputs(lat, lng);
            window.App.onLocationChanged(lat, lng, true);
        });

        document.getElementById('selectMapType').addEventListener('change', (e) => {
            setMapType(e.target.value);
        });

        document.getElementById('inputLat').addEventListener('input', handleManualInput);
        document.getElementById('inputLon').addEventListener('input', handleManualInput);

        updateInputs(defaultLat, defaultLon);
    };

    const setMapType = (typeKey) => {
        if (!map || !layers[typeKey]) return;

        map.removeLayer(currentLayer);
        currentLayer = L.tileLayer(layers[typeKey]).addTo(map);

        if (typeKey === 'classic') {
            document.body.classList.add('roadmap-active');
        } else {
            document.body.classList.remove('roadmap-active');
        }

        if (window.OverlayEngine && typeof window.OverlayEngine.setMiniMapType === 'function') {
            window.OverlayEngine.setMiniMapType(typeKey);
        }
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
            window.App.onLocationChanged(lat, lon, false);
        }
    };

    return {
        init,
        updateMarkerPosition,
        setMapType,
        getCoordinates: () => {
            const pos = marker.getLatLng();
            return { lat: pos.lat, lon: pos.lng };
        }
    };
})();