/**
 * GeoTag Pro - Image Export & Canvas Rendering Module
 * Renders the photo combined with checkbox dynamic textual data lists.
 */
const ExportEngine = (() => {

    const init = () => {
        document.getElementById('exportJpgBtn').addEventListener('click', () => saveCanvas('jpeg'));
        document.getElementById('exportPngBtn').addEventListener('click', () => saveCanvas('png'));
    };

    const saveCanvas = (format = 'jpeg') => {
        const file = UploadEngine.getCurrentFile();
        if (!file) {
            window.App.notify('No active image available in the workspace to export.', 'danger');
            return;
        }

        window.App.setLoading(true);
        window.App.setStatus(`Generating high-res ${format.toUpperCase()} asset...`, 'busy');

        const originalImg = new Image();
        originalImg.onload = () => {
            try {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                const w = originalImg.naturalWidth;
                const h = originalImg.naturalHeight;
                canvas.width = w;
                canvas.height = h;

                // Layer 1: Draw clean base camera image photo asset
                ctx.drawImage(originalImg, 0, 0, w, h);

                // Compute exact footprint multipliers
                const minDimension = Math.min(w, h);
                const baseScale = minDimension / 850;
                const userScaleFactor = parseFloat(document.getElementById('sliderFontSize').value) / 10;
                const scale = baseScale * userScaleFactor;

                // Load active parameter strings
                const proj = document.getElementById('inputProjName').value || '4th Sem - NEP 2020';
                const survey = document.getElementById('inputSurveyBy').value || 'Field Engineer';
                const custom = document.getElementById('inputCustomText').value || 'add extra details (optional)';
                const lat = parseFloat(document.getElementById('inputLat').value || '20.380962').toFixed(6);
                const lon = parseFloat(document.getElementById('inputLon').value || '84.996721').toFixed(6);
                const address = document.getElementById('inputAddress').value || 'Gania, Nayagarh, Odisha, India';
                
                const rawDate = document.getElementById('inputDate').value;
                let formattedDate = rawDate;
                if (rawDate) {
                    const parts = rawDate.split('-');
                    if (parts.length === 3) formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
                } else {
                    formattedDate = '02/07/2026';
                }
                const time = document.getElementById('inputTime').value || '12:00:00 PM';

                // Read Active Checkbox Filter Options Config Rules
                const showMap = document.getElementById('toggleMapThumbnail').checked;
                const showProj = document.getElementById('toggleShowProject').checked;
                const showAddress = document.getElementById('toggleShowAddress').checked;
                const showCoords = document.getElementById('toggleShowCoords').checked;
                const showTime = document.getElementById('toggleShowTimestamp').checked;
                const showSurveyor = document.getElementById('toggleShowSurveyor').checked;
                const showRemark = document.getElementById('toggleShowRemark').checked;

                // Assemble dynamic lines text array based on user checkbox clicks
                const textLines = [];
                if (showProj) textLines.push({ text: `Project: ${proj}`, bold: true });
                if (showAddress) textLines.push({ text: `Address: ${address}`, bold: false });
                if (showCoords) textLines.push({ text: `Lat: ${lat}°   Lon: ${lon}°`, bold: false });
                if (showTime) textLines.push({ text: `Date: ${formattedDate}   Time: ${time}`, bold: false });
                if (showSurveyor) textLines.push({ text: `Survey By: ${survey}`, bold: false });
                if (showRemark && custom.trim() !== '') textLines.push({ text: custom, bold: false });

                // Spacing configurations
                const padTopBottom = 16 * scale;
                const padLeftRight = 18 * scale;
                const gapBetweenMapAndText = 16 * scale;
                const lineSpacing = 6 * scale;
                const fontSize = Math.max(12, Math.round(13 * scale));
                
                // Map dimension calculations if active checkbox is checked
                const mapSize = showMap ? Math.max(80, Math.round(100 * scale)) : 0;

                ctx.font = `${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;

                // Calculate required box sizes safely
                let maxLineWidth = 0;
                textLines.forEach(line => {
                    ctx.font = line.bold ? `bold ${fontSize}px sans-serif` : `${fontSize}px sans-serif`;
                    const textWidth = ctx.measureText(line.text).width;
                    if (textWidth > maxLineWidth) maxLineWidth = textWidth;
                });

                // Compute total width footer spacing sizes
                const mapSectionWidth = showMap ? (mapSize + gapBetweenMapAndText) : 0;
                const boxWidth = mapSectionWidth + maxLineWidth + (padLeftRight * 2);
                
                const textLinesTotalHeight = textLines.length > 0 ? ((textLines.length * fontSize) + ((textLines.length - 1) * lineSpacing)) : 0;
                const contentMaxHeight = Math.max(mapSize, textLinesTotalHeight);
                const boxHeight = contentMaxHeight + (padTopBottom * 2);

                // Match layout alignment coordinates
                const positionMode = document.getElementById('selectPosition').value;
                const margin = 26 * scale;
                let boxX = margin;
                let boxY = h - boxHeight - margin;

                if (positionMode === 'position-top-left') {
                    boxX = margin; boxY = margin;
                } else if (positionMode === 'position-top-right') {
                    boxX = w - boxWidth - margin; boxY = margin;
                } else if (positionMode === 'position-bottom-right') {
                    boxX = w - boxWidth - margin; boxY = h - boxHeight - margin;
                } else if (positionMode === 'position-center') {
                    boxX = (w - boxWidth) / 2; boxY = (h - boxHeight) / 2;
                } else if (positionMode === 'position-bottom-center') {
                    boxX = (w - boxWidth) / 2; boxY = h - boxHeight - margin;
                }

                // Layer 2: Draw glass background container structure panel fill layout
                const opacityVal = parseInt(document.getElementById('sliderOpacity').value) / 100;
                const theme = document.documentElement.getAttribute('data-theme');
                
                if (theme === 'dark') {
                    ctx.fillStyle = `rgba(26, 26, 26, ${opacityVal})`;
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
                } else {
                    ctx.fillStyle = `rgba(255, 255, 255, ${opacityVal})`;
                    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
                }
                
                const radius = 8 * scale;
                ctx.beginPath();
                ctx.moveTo(boxX + radius, boxY);
                ctx.lineTo(boxX + boxWidth - radius, boxY);
                ctx.quadraticCurveTo(boxX + boxWidth, boxY, boxX + boxWidth, boxY + radius);
                ctx.lineTo(boxX + boxWidth, boxY + boxHeight - radius);
                ctx.quadraticCurveTo(boxX + boxWidth, boxY + boxHeight, boxX + boxWidth - radius, boxY + boxHeight);
                ctx.lineTo(boxX + radius, boxY + boxHeight);
                ctx.quadraticCurveTo(boxX, boxY + boxHeight, boxX, boxY + boxHeight - radius);
                ctx.lineTo(boxX, boxY + radius);
                ctx.quadraticCurveTo(boxX, boxY, boxX + radius, boxY);
                ctx.closePath();
                ctx.fill();
                ctx.lineWidth = Math.max(1, 1 * scale);
                ctx.stroke();

                // Layer 3: Render vector grid map thumbnail snippet only if checkbox remains active
                if (showMap) {
                    const mapX = boxX + padLeftRight;
                    const mapY = boxY + (boxHeight - mapSize) / 2;
                    
                    ctx.fillStyle = theme === 'dark' ? '#1f2937' : '#e5e7eb';
                    ctx.beginPath();
                    ctx.roundRect ? ctx.roundRect(mapX, mapY, mapSize, mapSize, 6 * scale) : ctx.rect(mapX, mapY, mapSize, mapSize);
                    ctx.fill();

                    // Grid outlines
                    ctx.strokeStyle = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
                    ctx.lineWidth = Math.max(0.8, 0.8 * scale);
                    const gridSpacing = mapSize / 4;
                    for (let i = 1; i < 4; i++) {
                        ctx.beginPath(); ctx.moveTo(mapX + (i * gridSpacing), mapY); ctx.lineTo(mapX + (i * gridSpacing), mapY + mapSize); ctx.stroke();
                        ctx.beginPath(); ctx.moveTo(mapX, mapY + (i * gridSpacing)); ctx.lineTo(mapX + mapSize, mapY + (i * gridSpacing)); ctx.stroke();
                    }

                    // Vector navigation rings
                    ctx.strokeStyle = theme === 'dark' ? 'rgba(59, 130, 246, 0.25)' : 'rgba(0, 113, 227, 0.25)';
                    ctx.beginPath(); ctx.arc(mapX + (mapSize / 2), mapY + (mapSize / 2), mapSize / 3, 0, 2 * Math.PI); ctx.stroke();

                    // Target crosshair indicators
                    ctx.strokeStyle = theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)';
                    const centerAxisX = mapX + (mapSize / 2);
                    const centerAxisY = mapY + (mapSize / 2);
                    const tickLen = 8 * scale;
                    ctx.beginPath();
                    ctx.moveTo(centerAxisX - tickLen, centerAxisY); ctx.lineTo(centerAxisX + tickLen, centerAxisY);
                    ctx.moveTo(centerAxisX, centerAxisY - tickLen); ctx.lineTo(centerAxisX, centerAxisY + tickLen);
                    ctx.stroke();

                    // Pointer core
                    const pinRadius = 4 * scale;
                    ctx.fillStyle = '#eb5757';
                    ctx.beginPath(); ctx.arc(centerAxisX, centerAxisY - (2 * scale), pinRadius, 0, 2 * Math.PI); ctx.fill();
                    ctx.beginPath();
                    ctx.moveTo(centerAxisX - pinRadius, centerAxisY - (2 * scale));
                    ctx.lineTo(centerAxisX + pinRadius, centerAxisY - (2 * scale));
                    ctx.lineTo(centerAxisX, centerAxisY + (4 * scale));
                    ctx.closePath();
                    ctx.fill();
                }

                // Layer 4: Render active textual rows next to it
                ctx.textAlign = 'left';
                const textStartX = boxX + padLeftRight + mapSectionWidth;
                let currentY = boxY + (boxHeight - textLinesTotalHeight) / 2 + fontSize - (2 * scale);
                
                const textMainColor = theme === 'dark' ? '#ffffff' : '#111111';
                const shadowColor = theme === 'dark' ? 'rgba(0, 0, 0, 0.7)' : 'rgba(255, 255, 255, 0.7)';

                textLines.forEach(line => {
                    ctx.font = line.bold ? `bold ${fontSize}px sans-serif` : `${fontSize}px sans-serif`;
                    
                    ctx.fillStyle = shadowColor;
                    ctx.fillText(line.text, textStartX + Math.max(1, 0.8 * scale), currentY + Math.max(1, 0.8 * scale));
                    
                    ctx.fillStyle = textMainColor;
                    ctx.fillText(line.text, textStartX, currentY);
                    
                    currentY += fontSize + lineSpacing;
                });

                // Output File Trigger Delivery
                const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
                const quality = format === 'png' ? undefined : 0.95;
                const fileExt = format === 'png' ? 'png' : 'jpg';

                const dataUrl = canvas.toDataURL(mimeType, quality);
                const downloadLink = document.createElement('a');
                
                const cleanName = file.name.substring(0, file.name.lastIndexOf('.')) || 'geotagged_photo';
                downloadLink.download = `${cleanName}_geotagged.${fileExt}`;
                downloadLink.href = dataUrl;
                document.body.appendChild(downloadLink);
                downloadLink.click();
                document.body.removeChild(downloadLink);

                window.App.notify(`File downloaded successfully as ${format.toUpperCase()}`, 'success');
            } catch (err) {
                console.error(err);
                window.App.notify('Export calculation failed inside canvas rendering configuration.', 'danger');
            } finally {
                window.App.setLoading(false);
                window.App.setStatus('System Status: Ready', 'ready');
            }
        };
        originalImg.src = document.getElementById('imagePreview').src;
    };

    return { init };
})();