/**
 * GeoTag Pro - Live Overlay Management Module
 * Synchronizes layout control forms and component checkboxes instantly into the viewports.
 */
const OverlayEngine = (() => {
    let previewMiniMap = null;
    let previewMiniMarker = null;
    let miniMapCurrentLayer = null;

    const layers = {
        classic: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        terrain: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
    };

    const defaultLat = 20.380962;
    const defaultLon = 84.996721;
    const defaultAddress = 'Gania, Nayagarh, Odisha, India';
    const defaultProj = '4th Sem - NEP 2020';
    const defaultRemark = 'add extra details (optional)';

    const init = () => {
        const inputProjName = document.getElementById('inputProjName');
        const inputSurveyBy = document.getElementById('inputSurveyBy');
        const inputCustomText = document.getElementById('inputCustomText');
        const selectPosition = document.getElementById('selectPosition');
        const sliderOpacity = document.getElementById('sliderOpacity');
        const sliderFontSize = document.getElementById('sliderFontSize');
        
        const inputLat = document.getElementById('inputLat');
        const inputLon = document.getElementById('inputLon');
        const inputDate = document.getElementById('inputDate');
        const inputTime = document.getElementById('inputTime');
        const inputAddress = document.getElementById('inputAddress');

        // Apply Custom Form Defaults
        inputProjName.value = defaultProj;
        inputCustomText.value = defaultRemark;
        inputAddress.value = defaultAddress;
        inputLat.value = defaultLat.toFixed(6);
        inputLon.value = defaultLon.toFixed(6);

        // Inputs Event Listeners
        const textInputs = [inputProjName, inputSurveyBy, inputCustomText, inputLat, inputLon, inputDate, inputTime, inputAddress];
        textInputs.forEach(input => {
            input.addEventListener('input', updateLiveOverlayText);
        });

        // Checkbox Click Target Event Listeners
        const checkboxes = [
            'toggleMapThumbnail', 'toggleShowProject', 'toggleShowAddress', 
            'toggleShowCoords', 'toggleShowTimestamp', 'toggleShowSurveyor', 'toggleShowRemark'
        ];
        checkboxes.forEach(id => {
            document.getElementById(id).addEventListener('change', updateLiveOverlayText);
        });

        selectPosition.addEventListener('change', (e) => {
            const container = document.getElementById('liveOverlay');
            container.className = 'canvas-overlay ' + e.target.value;
            setTimeout(() => { if (previewMiniMap) previewMiniMap.invalidateSize(); }, 200);
        });

        sliderOpacity.addEventListener('input', updateOpacityStyle);

        sliderFontSize.addEventListener('input', (e) => {
            const val = e.target.value / 10;
            document.getElementById('valFontSize').textContent = `${val.toFixed(1)}x`;
            document.documentElement.style.setProperty('--font-scale-factor', val);
            setTimeout(() => { if (previewMiniMap) previewMiniMap.invalidateSize(); }, 50);
        });

        initMiniMap();
        setDefaultTimestamps();
        updateLiveOverlayText();
    };

    const initMiniMap = () => {
        previewMiniMap = L.map('overlayMapThumbnail', {
            zoomControl: false,
            attributionControl: false,
            dragging: false,
            scrollWheelZoom: false,
            doubleClickZoom: false,
            boxZoom: false
        }).setView([defaultLat, defaultLon], 14);

        miniMapCurrentLayer = L.tileLayer(layers.classic).addTo(previewMiniMap);
        previewMiniMarker = L.marker([defaultLat, defaultLon]).addTo(previewMiniMap);
    };

    const setMiniMapType = (typeKey) => {
        if (!previewMiniMap || !layers[typeKey]) return;
        previewMiniMap.removeLayer(miniMapCurrentLayer);
        miniMapCurrentLayer = L.tileLayer(layers[typeKey]).addTo(previewMiniMap);
        previewMiniMap.invalidateSize();
    };

    const updateMiniMapPosition = (lat, lon) => {
        if (!previewMiniMap || !previewMiniMarker) return;
        const loc = L.latLng(lat, lon);
        previewMiniMarker.setLatLng(loc);
        previewMiniMap.setView(loc, 14);
        previewMiniMap.invalidateSize();
    };

    const updateOpacityStyle = () => {
        const val = document.getElementById('sliderOpacity').value;
        document.getElementById('valOpacity').textContent = `${val}%`;
        const theme = document.documentElement.getAttribute('data-theme');
        const colorRgb = theme === 'dark' ? '30, 30, 30' : '255, 255, 255';
        document.getElementById('liveOverlay').style.backgroundColor = `rgba(${colorRgb}, ${val / 100})`;
    };

    const setDefaultTimestamps = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        document.getElementById('inputDate').value = `${year}-${month}-${day}`;

        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        document.getElementById('inputTime').value = `${hours}:${minutes}:${seconds}`;
    };

    const updateLiveOverlayText = () => {
        const proj = document.getElementById('inputProjName').value || defaultProj;
        const survey = document.getElementById('inputSurveyBy').value || 'Field Engineer';
        const custom = document.getElementById('inputCustomText').value || defaultRemark;
        const lat = document.getElementById('inputLat').value || defaultLat.toFixed(6);
        const lon = document.getElementById('inputLon').value || defaultLon.toFixed(6);
        const address = document.getElementById('inputAddress').value || defaultAddress;
        
        const rawDate = document.getElementById('inputDate').value;
        let formattedDate = rawDate;
        if (rawDate) {
            const parts = rawDate.split('-');
            if (parts.length === 3) formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
        } else {
            formattedDate = '02/07/2026';
        }
        const time = document.getElementById('inputTime').value || '12:00:00 PM';

        // Read Checkbox Option Settings States
        const showMap = document.getElementById('toggleMapThumbnail').checked;
        const showProj = document.getElementById('toggleShowProject').checked;
        const showAddress = document.getElementById('toggleShowAddress').checked;
        const showCoords = document.getElementById('toggleShowCoords').checked;
        const showTime = document.getElementById('toggleShowTimestamp').checked;
        const showSurveyor = document.getElementById('toggleShowSurveyor').checked;
        const showRemark = document.getElementById('toggleShowRemark').checked;

        // Toggle Live Left Map View Visibility
        const mapBox = document.getElementById('overlayMapThumbnail');
        if (showMap) mapBox.classList.remove('hidden');
        else mapBox.classList.add('hidden');

        // Toggle Line Content Blocks
        const pEl = document.getElementById('ovProject');
        if (showProj) { pEl.textContent = `Project: ${proj}`; pEl.classList.remove('hidden'); }
        else pEl.classList.add('hidden');

        const aEl = document.getElementById('ovAddress');
        if (showAddress) { aEl.textContent = `Address: ${address}`; aEl.classList.remove('hidden'); }
        else aEl.classList.add('hidden');

        const cEl = document.getElementById('ovCoordsRow');
        if (showCoords) {
            document.getElementById('ovLat').textContent = `Lat: ${parseFloat(lat).toFixed(6)}°`;
            document.getElementById('ovLon').textContent = `Lon: ${parseFloat(lon).toFixed(6)}°`;
            cEl.classList.remove('hidden');
        } else cEl.classList.add('hidden');

        const tEl = document.getElementById('ovTimeRow');
        if (showTime) {
            document.getElementById('ovDate').textContent = `Date: ${formattedDate}`;
            document.getElementById('ovTime').textContent = `Time: ${time}`;
            tEl.classList.remove('hidden');
        } else tEl.classList.add('hidden');

        const sEl = document.getElementById('ovSurvey');
        if (showSurveyor) { sEl.textContent = `Survey By: ${survey}`; sEl.classList.remove('hidden'); }
        else sEl.classList.add('hidden');

        const rEl = document.getElementById('ovCustom');
        if (showRemark && custom.trim() !== "") { rEl.textContent = custom; rEl.classList.remove('hidden'); }
        else rEl.classList.add('hidden');

        // Keep mini map positioning refreshed
        const numLat = parseFloat(lat);
        const numLon = parseFloat(lon);
        if (!isNaN(numLat) && !isNaN(numLon) && showMap) {
            updateMiniMapPosition(numLat, numLon);
        }
    };

    return { init, updateLiveOverlayText, updateMiniMapPosition, setMiniMapType, updateOpacityStyle };
})();

window.OverlayEngine = OverlayEngine;