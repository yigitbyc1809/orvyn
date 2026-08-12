/* ============================================
   ORVYN — Modal / Bottom Sheet Component
   ============================================ */

const Modal = (() => {
    'use strict';

    let _activeModal = null;

    /**
     * Show a bottom sheet modal
     * @param {Object} options
     * @param {string} options.title - Modal title
     * @param {string} options.content - HTML content
     * @param {Function} options.onClose - Callback when closed
     */
    function show(options = {}) {
        close(); // Close any existing modal

        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay modal-enter';
        overlay.id = 'modal-overlay';
        overlay.innerHTML = `
            <div class="modal-content premium-modal-glass relative" id="modal-content">
                <!-- Premium Glass Close Button (Top Left) -->
                <button class="absolute top-5 left-5 w-9 h-9 rounded-full premium-glass-icon flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:scale-105 active:scale-95 transition-all z-50 cursor-pointer" id="modal-glass-close-btn">
                    <span class="material-symbols-outlined text-[20px]">close</span>
                </button>
                
                <div class="modal-handle"></div>
                ${options.title ? `<h3 class="modal-title mt-2">${options.title}</h3>` : ''}
                <div class="modal-body">${options.content || ''}</div>
            </div>
        `;

        // Close on overlay click
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                close();
                if (options.onClose) options.onClose();
            }
        });

        // Close on X button click
        const closeBtn = overlay.querySelector('#modal-glass-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                close();
                if (options.onClose) options.onClose();
            });
        }

        document.body.appendChild(overlay);
        _activeModal = overlay;

        // Prevent body scroll
        document.body.style.overflow = 'hidden';

        return overlay;
    }

    /**
     * Show a duration picker modal
     * @param {number} currentDuration - Currently selected duration
     * @param {Function} onSelect - Callback with selected duration
     */
    function showDurationPicker(currentDuration, onSelect) {
        const durations = [15, 30, 45, 60, 90, 120];

        const content = `
            <div class="duration-picker-grid">
                ${durations.map(d => `
                    <button class="duration-option ${d === currentDuration ? 'selected' : ''}"
                            data-duration="${d}">
                        ${d} dk
                    </button>
                `).join('')}
            </div>
            <div class="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-black/5">
                <div class="flex items-center gap-2 bg-black/5 px-3 py-2 rounded-[20px] flex-1">
                    <input type="number" id="custom-duration-input"
                           placeholder="Özel" min="5" max="300"
                           class="w-full text-center font-semibold text-on-surface bg-transparent focus:outline-none"
                           value="${!durations.includes(currentDuration) ? currentDuration : ''}">
                    <span class="text-xs text-on-surface-variant font-medium">dk</span>
                </div>
                <button class="btn-secondary px-4 py-2 rounded-[20px] text-sm font-semibold h-10 border border-black/5 shadow-sm active:scale-95 transition-all" id="custom-duration-btn">Uygula</button>
            </div>
        `;

        const overlay = show({
            title: 'Süre Seç',
            content
        });

        // Bind duration buttons
        overlay.querySelectorAll('.duration-option').forEach(btn => {
            btn.addEventListener('click', () => {
                const dur = parseInt(btn.dataset.duration);
                close();
                if (onSelect) onSelect(dur);
            });
        });

        // Custom duration
        const customBtn = overlay.querySelector('#custom-duration-btn');
        const customInput = overlay.querySelector('#custom-duration-input');

        if (customBtn && customInput) {
            customBtn.addEventListener('click', () => {
                const val = parseInt(customInput.value);
                if (val && val >= 5 && val <= 300) {
                    close();
                    if (onSelect) onSelect(val);
                }
            });

            customInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    customBtn.click();
                }
            });
        }
    }

    /**
     * Show a confirmation dialog
     */
    function showConfirm(title, message, onConfirm, onCancel) {
        const content = `
            <p class="modal-body">${message}</p>
            <div style="display: flex; gap: 12px; margin-top: 8px;">
                <button class="ios-alert-btn cancel-btn" id="modal-cancel-btn">İptal</button>
                <button class="ios-alert-btn confirm-btn" id="modal-confirm-btn">Onayla</button>
            </div>
        `;

        const overlay = show({ title, content });

        overlay.querySelector('#modal-cancel-btn')?.addEventListener('click', () => {
            close();
            if (onCancel) onCancel();
        });

        overlay.querySelector('#modal-confirm-btn')?.addEventListener('click', () => {
            close();
            if (onConfirm) onConfirm();
        });
    }

    /**
     * Close the active modal
     */
    function close() {
        if (_activeModal) {
            const modalToClose = _activeModal;
            modalToClose.classList.remove('modal-enter');
            modalToClose.classList.add('modal-exit');
            
            _activeModal = null; // Unlink immediately so show() can create a new one safely
            document.body.style.overflow = '';
            
            // Wait for exit animation (250ms)
            setTimeout(() => {
                modalToClose.remove();
            }, 250);
        }
    }

    return { show, showDurationPicker, showConfirm, close };
})();
