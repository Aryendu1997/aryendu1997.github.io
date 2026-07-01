/**
 * GeoTag Pro - Orchestrator Main Process Core
 * Integrates global file lifecycles, UI themes, loaders, and event pipelines.
 */
const App = (() => {

    const init = () => {
        UploadEngine.init();
        OverlayEngine.init();
        MapEngine.init();
        GeocodeEngine.init();
        ExportEngine.init();

        initThemeToggle();
        initSettingsBtn();

        console.log("GeoTag Pro: Desktop Core Engines Online.");
    };

    // Dark & Light Mode Theme Switcher Manager
    const initThemeToggle = () => {
        const toggleBtn = document.getElementById('themeToggle');
        const themeIcon = document.getElementById('themeIcon');

        toggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', targetTheme);

            // Force live layout canvas box transparency styling to refresh
            if (window.OverlayEngine && typeof window.OverlayEngine.updateOpacityStyle === 'function') {
                window.OverlayEngine.updateOpacityStyle();
            }

            // Dynamically toggle theme header layout icons
            if (targetTheme === 'light') {
                themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`; // Moon vector
                notify('Switched to Light studio mode.', 'info');
            } else {
                themeIcon.innerHTML = `<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`; // Sun vector
                notify('Switched to Dark studio mode.', 'info');
            }
        });
    };

    const initSettingsBtn = () => {
        document.getElementById('settingsBtn').addEventListener('click', () => {
            notify('Settings configuration panel active.', 'info');
        });
    };

    /* ==========================================================================
       Global Orchestration Notification Broadcast Streams
       ========================================================================== */

    const onImageLoaded = (imgElement) => {
        setStatus('Image Active', 'busy');
        const coords = MapEngine.getCoordinates();
        GeocodeEngine.reverseGeocode(coords.lat, coords.lon);
        OverlayEngine.updateLiveOverlayText();
    };

    const onImageRemoved = () => {
        setStatus('System Status: Idle', 'ready');
        OverlayEngine.updateLiveOverlayText();
    };

    const onLocationChanged = (lat, lon, fetchAddress = true) => {
        OverlayEngine.updateLiveOverlayText();
        if (fetchAddress) {
            GeocodeEngine.reverseGeocode(lat, lon);
        }
    };

    /* ==========================================================================
       Global Interface Utility Panels
       ========================================================================== */
    
    const setLoading = (show) => {
        const loader = document.getElementById('globalLoader');
        if (loader) {
            if (show) loader.classList.remove('hidden');
            else loader.classList.add('hidden');
        }
    };

    const setStatus = (text, mode = 'ready') => {
        const footerStatus = document.getElementById('statusIndicator');
        if (footerStatus) {
            footerStatus.textContent = text;
            footerStatus.className = mode === 'ready' ? 'status-ready' : 'status-busy';
        }
    };

    const notify = (message, type = 'info') => {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        if (type === 'danger') toast.style.borderLeftColor = 'var(--danger)';
        if (type === 'success') toast.style.borderLeftColor = 'var(--success)';
        if (type === 'info') toast.style.borderLeftColor = 'var(--accent)';

        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-10px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    };

    window.addEventListener('DOMContentLoaded', init);

    return {
        onImageLoaded,
        onImageRemoved,
        onLocationChanged,
        setLoading,
        setStatus,
        notify
    };
})();

window.App = App;