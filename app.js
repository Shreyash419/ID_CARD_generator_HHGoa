/* ============================================
   Hacker House Goa – ID Card Generator
   Application Logic
   ============================================ */

(function () {
    'use strict';

    // ── DOM Elements ──
    const photoUpload = document.getElementById('photoUpload');
    const uploadArea = document.getElementById('uploadArea');
    const uploadPreview = document.getElementById('uploadPreview');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const removePhotoBtn = document.getElementById('removePhoto');

    const nameInput = document.getElementById('nameInput');
    const builderInput = document.getElementById('builderInput');
    const roleInput = document.getElementById('roleInput');

    const generateBtn = document.getElementById('generateBtn');
    const downloadBtn = document.getElementById('downloadBtn');

    const cardPhoto = document.getElementById('cardPhoto');
    const cardPhotoPlaceholder = document.getElementById('cardPhotoPlaceholder');
    const cardName = document.getElementById('cardName');
    const cardBuilder = document.getElementById('cardBuilder');
    const cardRole = document.getElementById('cardRole');
    const cardScene = document.getElementById('cardScene');

    // Cropper Modal Elements
    const cropperModal = document.getElementById('cropperModal');
    const cropperImage = document.getElementById('cropperImage');
    const saveCropBtn = document.getElementById('saveCropBtn');
    const cancelCropBtn = document.getElementById('cancelCropBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const zoomInBtn = document.getElementById('zoomInBtn');
    const zoomOutBtn = document.getElementById('zoomOutBtn');
    const rotateLeftBtn = document.getElementById('rotateLeftBtn');
    const rotateRightBtn = document.getElementById('rotateRightBtn');

    // ── State ──
    let currentPhotoData = null;
    let cropperInstance = null;

    // ── Default / Demo Data ──
    const defaults = {
        name: 'AYUSH',
        builder: 'ANALOG FOUNDER',
        role: 'BACKEND DEV',
    };

    // ── Initialize ──
    function init() {
        setupEventListeners();
        setDefaultPreview();
    }

    function setDefaultPreview() {
        cardName.textContent = defaults.name;
        cardBuilder.textContent = defaults.builder;
        cardRole.textContent = defaults.role;
        adjustTextSize(cardName, 15);
        adjustTextSize(cardBuilder, 15);
    }

    // ── Event Listeners ──
    function setupEventListeners() {
        // Photo upload - click
        uploadArea.addEventListener('click', () => photoUpload.click());
        uploadArea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                photoUpload.click();
            }
        });

        // Photo upload - file selected
        photoUpload.addEventListener('change', handlePhotoSelect);

        // Drag & Drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('drag-over');
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                processImage(file);
            }
        });

        // Remove photo
        removePhotoBtn.addEventListener('click', removePhoto);

        // Live typing updates (auto-uppercase for card style)
        nameInput.addEventListener('input', () => {
            const val = nameInput.value.trim();
            cardName.textContent = (val || defaults.name).toUpperCase();
            adjustTextSize(cardName, 15);
        });

        builderInput.addEventListener('input', () => {
            const val = builderInput.value.trim();
            cardBuilder.textContent = (val || defaults.builder).toUpperCase();
            adjustTextSize(cardBuilder, 15);
        });

        roleInput.addEventListener('input', () => {
            const val = roleInput.value.trim();
            cardRole.textContent = (val || defaults.role).toUpperCase();
        });

        // Generate button
        generateBtn.addEventListener('click', handleGenerate);

        // Download button
        downloadBtn.addEventListener('click', handleDownload);

        // Cropper Modal Controls
        saveCropBtn.addEventListener('click', applyCrop);
        cancelCropBtn.addEventListener('click', closeCropperModal);
        closeModalBtn.addEventListener('click', closeCropperModal);

        zoomInBtn.addEventListener('click', () => {
            if (cropperInstance) cropperInstance.zoom(0.1);
        });
        zoomOutBtn.addEventListener('click', () => {
            if (cropperInstance) cropperInstance.zoom(-0.1);
        });
        rotateLeftBtn.addEventListener('click', () => {
            if (cropperInstance) cropperInstance.rotate(-90);
        });
        rotateRightBtn.addEventListener('click', () => {
            if (cropperInstance) cropperInstance.rotate(90);
        });

        cropperModal.addEventListener('click', (e) => {
            if (e.target === cropperModal) {
                closeCropperModal();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && cropperModal.classList.contains('active')) {
                closeCropperModal();
            }
        });
    }

    // ── Photo Handling ──
    function handlePhotoSelect(e) {
        const file = e.target.files[0];
        if (file) {
            processImage(file);
        }
    }

    function processImage(file) {
        if (file.size > 5 * 1024 * 1024) {
            showToast('Image must be under 5MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            openCropperModal(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    function openCropperModal(imageSrc) {
        cropperImage.src = imageSrc;
        cropperModal.classList.add('active');
        cropperModal.setAttribute('aria-hidden', 'false');

        if (cropperInstance) {
            cropperInstance.destroy();
            cropperInstance = null;
        }

        if (typeof Cropper === 'undefined') {
            showToast('⚠️ Cropper library loading...');
            return;
        }

        cropperInstance = new Cropper(cropperImage, {
            aspectRatio: 4 / 5,
            viewMode: 1,
            autoCropArea: 0.9,
            responsive: true,
            restore: false,
            guides: true,
            center: true,
            highlight: false,
            cropBoxMovable: true,
            cropBoxResizable: true,
            toggleDragModeOnDblclick: false,
        });
    }

    function closeCropperModal() {
        cropperModal.classList.remove('active');
        cropperModal.setAttribute('aria-hidden', 'true');
        if (cropperInstance) {
            cropperInstance.destroy();
            cropperInstance = null;
        }
        photoUpload.value = '';
    }

    function applyCrop() {
        if (!cropperInstance) return;

        const canvas = cropperInstance.getCroppedCanvas({
            width: 800,
            height: 1000,
            imageSmoothingEnabled: true,
            imageSmoothingQuality: 'high',
        });

        if (canvas) {
            const croppedDataUrl = canvas.toDataURL('image/png');
            currentPhotoData = croppedDataUrl;

            // Update upload preview
            uploadPreview.src = croppedDataUrl;
            uploadArea.classList.add('has-image');

            // Update card preview
            cardPhoto.src = croppedDataUrl;
            cardPhoto.classList.add('visible');

            closeCropperModal();
            showToast('✨ Photo cropped & updated!');
        }
    }

    function removePhoto() {
        currentPhotoData = null;
        uploadPreview.src = '';
        uploadArea.classList.remove('has-image');
        photoUpload.value = '';
        cardPhoto.src = '';
        cardPhoto.classList.remove('visible');
    }

    // ── Text Auto-Sizing ──
    function adjustTextSize(element, maxChars) {
        const text = element.textContent;
        element.classList.remove('text-sm', 'text-xs');
        if (text.length > maxChars + 5) {
            element.classList.add('text-xs');
        } else if (text.length > maxChars) {
            element.classList.add('text-sm');
        }
    }

    // ── Generate Card ──
    function handleGenerate() {
        // Populate with current values or defaults
        const name = nameInput.value.trim() || defaults.name;
        const builder = builderInput.value.trim() || defaults.builder;
        const role = roleInput.value.trim() || defaults.role;

        cardName.textContent = name.toUpperCase();
        cardBuilder.textContent = builder.toUpperCase();
        cardRole.textContent = role.toUpperCase();

        adjustTextSize(cardName, 15);
        adjustTextSize(cardBuilder, 15);

        // Visual feedback
        generateBtn.classList.add('generating');
        cardScene.classList.add('pulse');

        setTimeout(() => {
            generateBtn.classList.remove('generating');
            downloadBtn.disabled = false;
            showToast('✨ ID Card generated! Ready to download.');
        }, 800);

        setTimeout(() => {
            cardScene.classList.remove('pulse');
        }, 600);
    }

    // ── Download as PNG ──
    function handleDownload() {
        if (typeof html2canvas === 'undefined') {
            showToast('⚠️ html2canvas not loaded. Please check your connection.');
            return;
        }

        downloadBtn.disabled = true;
        showToast('📸 Capturing your ID card...');

        html2canvas(cardScene, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: null,
            logging: false,
            width: cardScene.offsetWidth,
            height: cardScene.offsetHeight,
        }).then((canvas) => {
            const link = document.createElement('a');
            const name = nameInput.value.trim() || 'hacker-house';
            link.download = `${name.toLowerCase().replace(/\s+/g, '-')}-id-card.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();

            downloadBtn.disabled = false;
            showToast('✅ Downloaded successfully!');
        }).catch((err) => {
            console.error('Download error:', err);
            downloadBtn.disabled = false;
            showToast('❌ Download failed. Please try again.');
        });
    }

    // ── Toast Notifications ──
    let toastTimer = null;

    function showToast(message) {
        // Remove existing toast
        let toast = document.querySelector('.toast');
        if (toast) {
            toast.remove();
        }

        toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        // Trigger reflow for animation
        toast.offsetHeight;
        toast.classList.add('visible');

        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('visible');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // ── Input animations ──
    document.querySelectorAll('.form-input').forEach((input) => {
        input.addEventListener('focus', () => {
            input.closest('.form-group').style.transform = 'translateX(4px)';
            input.closest('.form-group').style.transition = 'transform 0.2s ease';
        });
        input.addEventListener('blur', () => {
            input.closest('.form-group').style.transform = 'translateX(0)';
        });
    });

    // ── Start ──
    init();
})();
