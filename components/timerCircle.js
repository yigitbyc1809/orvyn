/* ============================================
   ORVYN — SVG Timer Circle Component
   ============================================ */

const TimerCircle = (() => {
    'use strict';

    /**
     * Create an SVG circular progress element
     * @param {Object} options
     * @returns {string} HTML string
     */
    function create(options = {}) {
        const size = options.size || 220;
        const strokeWidth = options.strokeWidth || 8;
        const progress = options.progress || 0; // 0 to 1
        const color = options.color || 'var(--color-primary)';
        const bgColor = options.bgColor || 'rgba(0, 0, 0, 0.04)';
        const id = options.id || 'timer-circle';

        const radius = (size - strokeWidth) / 2 - 4;
        const circumference = 2 * Math.PI * radius;
        const dashOffset = circumference * (1 - progress);

        return `
            <svg id="${id}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="timer-svg">
                <!-- Background ring -->
                <circle
                    cx="${size / 2}" cy="${size / 2}" r="${radius}"
                    fill="none"
                    stroke="${bgColor}"
                    stroke-width="${strokeWidth}"
                />
                <!-- Progress ring -->
                <circle
                    id="${id}-progress"
                    cx="${size / 2}" cy="${size / 2}" r="${radius}"
                    fill="none"
                    stroke="${color}"
                    stroke-width="${strokeWidth}"
                    stroke-linecap="round"
                    stroke-dasharray="${circumference}"
                    stroke-dashoffset="${dashOffset}"
                    transform="rotate(-90, ${size / 2}, ${size / 2})"
                    style="transition: stroke-dashoffset 0.3s ease;"
                />
            </svg>
        `;
    }

    /**
     * Update progress of an existing circle
     * @param {string} id - Element ID
     * @param {number} progress - 0 to 1
     * @param {number} size - Circle size
     * @param {number} strokeWidth
     */
    function updateProgress(id, progress, size = 220, strokeWidth = 8) {
        const circle = document.getElementById(`${id}-progress`);
        if (!circle) return;

        const radius = (size - strokeWidth) / 2 - 4;
        const circumference = 2 * Math.PI * radius;
        const dashOffset = circumference * (1 - Math.min(Math.max(progress, 0), 1));

        circle.setAttribute('stroke-dashoffset', dashOffset);
    }

    return { create, updateProgress };
})();
