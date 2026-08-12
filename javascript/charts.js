/* ============================================
   ORVYN — Canvas Chart Rendering
   ============================================ */

const OrvynCharts = (() => {
    'use strict';

    const COLORS = {
        primary: '#E67E22',
        primaryLight: '#FF9D42',
        primaryBg: '#efeeeb',
        barDefault: '#dcc1b1',
        barActive: '#ba1a1a',
        barHigh: '#E67E22',
        barMedium: '#FF9D42',
        barLow: '#dac3aa',
        gridLine: '#E6E2DE',
        text: '#6d5b47',
        textDark: '#1b1c1a'
    };

    /**
     * Draw a bar chart on a canvas element
     * @param {HTMLCanvasElement} canvas
     * @param {Object} data - {labels: string[], values: number[]}
     * @param {Object} options
     */
    function drawBarChart(canvas, data, options = {}) {
        if (!canvas || !data) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        const width = rect.width;
        const height = rect.height;

        const padding = {
            top: 10,
            right: 10,
            bottom: 30,
            left: 10
        };

        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;

        const maxValue = Math.max(...data.values, 1);
        const barCount = data.values.length;
        const barGap = Math.max(chartWidth * 0.15 / barCount, 4);
        const barWidth = (chartWidth - barGap * (barCount + 1)) / barCount;
        const barRadius = Math.min(barWidth / 2, 6);

        // Clear
        ctx.clearRect(0, 0, width, height);

        // Draw bars with animation-friendly values
        data.values.forEach((value, i) => {
            const barHeight = (value / maxValue) * chartHeight;
            const x = padding.left + barGap + i * (barWidth + barGap);
            const y = padding.top + chartHeight - barHeight;

            // Determine bar color based on value intensity
            let color;
            const intensity = value / maxValue;
            if (options.highlightIndex !== undefined && i === options.highlightIndex) {
                color = COLORS.barActive;
            } else if (intensity > 0.7) {
                color = COLORS.barHigh;
            } else if (intensity > 0.4) {
                color = COLORS.barMedium;
            } else if (intensity > 0) {
                color = COLORS.barLow;
            } else {
                color = COLORS.barDefault;
            }

            // Draw rounded bar
            if (barHeight > 0) {
                ctx.beginPath();
                ctx.fillStyle = color;

                const r = Math.min(barRadius, barHeight / 2);
                ctx.moveTo(x, y + barHeight);
                ctx.lineTo(x, y + r);
                ctx.arcTo(x, y, x + r, y, r);
                ctx.arcTo(x + barWidth, y, x + barWidth, y + r, r);
                ctx.lineTo(x + barWidth, y + barHeight);
                ctx.closePath();
                ctx.fill();
            } else {
                // Draw minimal bar for zero values
                const minHeight = 3;
                ctx.fillStyle = COLORS.barDefault;
                ctx.beginPath();
                ctx.roundRect(x, padding.top + chartHeight - minHeight, barWidth, minHeight, [barRadius, barRadius, 0, 0]);
                ctx.fill();
            }

            // Draw label
            ctx.fillStyle = COLORS.text;
            ctx.font = `500 11px Inter, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(
                data.labels[i],
                x + barWidth / 2,
                height - 8
            );
        });
    }

    /**
     * Draw a donut/ring chart (score circle)
     * @param {HTMLCanvasElement} canvas
     * @param {number} value - 0 to 100
     * @param {Object} options
     */
    function drawScoreCircle(canvas, value, options = {}) {
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const size = options.size || 120;

        canvas.width = size * dpr;
        canvas.height = size * dpr;
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;
        ctx.scale(dpr, dpr);

        const centerX = size / 2;
        const centerY = size / 2;
        const lineWidth = options.lineWidth || 10;
        const radius = (size - lineWidth) / 2 - 4;

        // Background ring
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = COLORS.primaryBg;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Progress ring
        if (value > 0) {
            const startAngle = -Math.PI / 2;
            const endAngle = startAngle + (Math.PI * 2 * Math.min(value, 100)) / 100;

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.strokeStyle = COLORS.primary;
            ctx.lineWidth = lineWidth;
            ctx.lineCap = 'round';
            ctx.stroke();
        }

        // Center text
        const label = options.label !== undefined ? options.label : value;
        ctx.fillStyle = options.textColor || '#1A1A2E';
        ctx.font = `bold ${options.fontSize || 28}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, centerX, centerY - (options.sublabel ? 8 : 0));

        // Sublabel
        if (options.sublabel) {
            ctx.fillStyle = COLORS.text;
            ctx.font = `500 12px Inter, sans-serif`;
            ctx.fillText(options.sublabel, centerX, centerY + 16);
        }
    }

    /**
     * Animate a value from 0 to target
     */
    function animateValue(canvas, drawFn, targetValue, duration = 800) {
        const start = performance.now();

        function frame(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease out cubic
            const currentValue = Math.round(targetValue * eased);

            drawFn(canvas, currentValue);

            if (progress < 1) {
                requestAnimationFrame(frame);
            }
        }

        requestAnimationFrame(frame);
    }

    return {
        drawBarChart,
        drawScoreCircle,
        animateValue,
        COLORS
    };
})();
