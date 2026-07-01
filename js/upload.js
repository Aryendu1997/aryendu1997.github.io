/**
 * GeoTag Pro - Upload Engine Module
 * Manages photo file inputs, viewport drag-and-drop, and metadata display layouts.
 */
const UploadEngine = (() => {
    let currentFile = null;
    let originalImageDataUrl = null;

    const init = () => {
        const fileInput = document.getElementById('fileInput');
        const dropZone = document.getElementById('dropZone');
        const removeBtn = document.getElementById('removeImgBtn');
        const resetBtn = document.getElementById('resetImgBtn');

        // File browser selection event
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                processFile(e.target.files[0]);
            }
        });

        // Click on dropzone area to trigger file selection if empty
        dropZone.addEventListener('click', (e) => {
            if (!currentFile && e.target.closest('#uploadPlaceholder')) {
                fileInput.click();
            }
        });

        // Drag and Drop styling handlers
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('dragover');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                processFile(e.dataTransfer.files[0]);
            }
        });

        // Clear workspace event
        removeBtn.addEventListener('click', clearWorkspace);

        // Reset workspace event
        resetBtn.addEventListener('click', () => {
            if (originalImageDataUrl) {
                document.getElementById('imagePreview').src = originalImageDataUrl;
                window.App.notify('Image layout reverted to original settings.', 'info');
            }
        });
    };

    const processFile = (file) => {
        if (!file.type.match('image/jpeg') && !file.type.match('image/png')) {
            window.App.notify('Unsupported format! Please upload a JPG or PNG image.', 'danger');
            return;
        }

        currentFile = file;
        window.App.setLoading(true);

        const reader = new FileReader();
        reader.onload = (event) => {
            const imgDataUrl = event.target.result;
            originalImageDataUrl = imgDataUrl;

            const img = new Image();
            img.onload = () => {
                // Populate Information Panel fields
                document.getElementById('infoFilename').textContent = file.name;
                document.getElementById('infoSize').textContent = formatBytes(file.size);
                document.getElementById('infoResolution').textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
                document.getElementById('infoType').textContent = file.type.split('/')[1].toUpperCase();

                // Swap placeholder UI layout for preview viewports
                document.getElementById('imagePreview').src = imgDataUrl;
                document.getElementById('uploadPlaceholder').classList.add('hidden');
                document.getElementById('previewContainer').classList.remove('hidden');

                // Toggle application control utility states
                document.getElementById('removeImgBtn').disabled = false;
                document.getElementById('resetImgBtn').disabled = false;
                document.getElementById('exportJpgBtn').disabled = false;
                document.getElementById('exportPngBtn').disabled = false;

                window.App.setLoading(false);
                window.App.notify('Image imported successfully.', 'success');

                // Emit notice event to trigger downstream updates
                window.App.onImageLoaded(img);
            };
            img.src = imgDataUrl;
        };
        reader.readAsDataURL(file);
    };

    const clearWorkspace = () => {
        currentFile = null;
        originalImageDataUrl = null;
        
        document.getElementById('fileInput').value = '';
        document.getElementById('imagePreview').src = '';
        document.getElementById('uploadPlaceholder').classList.remove('hidden');
        document.getElementById('previewContainer').classList.add('hidden');

        // Clear dynamic info tags
        const placeholderIds = ['infoFilename', 'infoSize', 'infoResolution', 'infoType'];
        placeholderIds.forEach(id => document.getElementById(id).textContent = '--');

        // Disable toolbar action rows
        document.getElementById('removeImgBtn').disabled = true;
        document.getElementById('resetImgBtn').disabled = true;
        document.getElementById('exportJpgBtn').disabled = true;
        document.getElementById('exportPngBtn').disabled = true;

        window.App.notify('Workspace cleared.', 'info');
        window.App.onImageRemoved();
    };

    const formatBytes = (bytes, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    };

    return { init, getCurrentFile: () => currentFile };
})();