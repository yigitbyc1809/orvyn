/* ============================================
   ORVYN — Task Card Component
   ============================================ */

const TaskCard = (() => {
    'use strict';

    /**
     * Render an editable task input row
     */
    function renderInput(task, options = {}) {
        const isPlaceholder = !task.name || !task.name.trim();
        const savedTasks = typeof OrvynStore !== 'undefined' ? OrvynStore.getSavedTasks() : [];
        const isSaved = !isPlaceholder && savedTasks.some(t => t.name.toLowerCase().trim() === task.name.toLowerCase().trim());

        return `
            <div class="task-input-item ${isPlaceholder ? 'is-placeholder' : ''}" data-task-id="${task.id}" id="task-input-${task.id}">
                <div class="task-name-input-wrap">
                    <input type="text" 
                           value="${_escapeHtml(task.name)}" 
                           placeholder="Yeni görev..."
                           class="task-name-input"
                           data-task-id="${task.id}">
                    ${!isPlaceholder ? `
                        <button class="task-save-btn ${isSaved ? 'is-saved' : ''}" data-task-id="${task.id}" aria-label="${isSaved ? 'Kaydı sil' : 'Görev şablonunu kaydet'}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                                <polyline points="17 21 17 13 7 13 7 21"/>
                                <polyline points="7 3 7 8 15 8"/>
                            </svg>
                        </button>
                    ` : ''}
                    ${options.removable !== false && !isPlaceholder ? `
                        <button class="task-remove-btn" data-task-id="${task.id}" aria-label="Görevi sil">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                    ` : ''}
                </div>
                <div class="task-duration-select" data-task-id="${task.id}" id="duration-select-${task.id}">
                    <span>${isPlaceholder ? 'Süre' : `${task.duration} dk`}</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </div>
            </div>
        `;
    }

    function renderTimeline(item, options = {}) {
        const isBreak = item.type === 'break';
        const isCompleted = item.status === 'completed';
        const isActive = item.status === 'in_progress';
        const isUpcoming = item.status === 'not_started';
        
        let statusClass = isCompleted ? 'completed' : isActive ? 'active' : 'upcoming';
        const checkIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

        if (isBreak && isActive) {
            // Render active break card
            return `
                <div class="timeline-item active-break-row" data-item-id="${item.id}">
                    <div class="timeline-dot active"></div>
                    <div class="active-break-card">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span style="font-size: 22px;">☕</span>
                            <div>
                                <div style="font-weight: 700; color: var(--color-primary); font-size: 15px;">Mola</div>
                                <div style="font-size: 12px; color: var(--color-on-surface-variant); font-weight: 500; margin-top: 2px;">10 dk kaldı</div>
                            </div>
                        </div>
                        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 8px; margin-left: auto;">
                            <span class="now-badge">ŞİMDİ</span>
                            <button class="break-finish-btn" data-item-id="${item.id}" id="finish-break-btn-${item.id}">BİTİR</button>
                        </div>
                    </div>
                </div>
            `;
        }

        const emoji = item.emoji || (isBreak ? '☕' : '📝');

        return `
            <div class="timeline-item ${isCompleted ? 'is-completed' : ''} ${isActive ? 'is-active' : ''}" data-item-id="${item.id}">
                <div class="timeline-dot ${statusClass}">
                    ${isCompleted ? checkIcon : ''}
                </div>
                <div class="timeline-content" style="margin-left: 12px;">
                    <div class="timeline-task-name" style="font-size: 16px; font-weight: 700; ${isCompleted ? 'text-decoration: line-through; color: var(--color-outline);' : 'color: var(--color-on-surface);'}">
                        <span class="task-emoji" style="margin-right: 4px;">${emoji}</span>
                        <span class="task-name-text">${_escapeHtml(item.name)}</span>
                    </div>
                    <div class="timeline-task-duration" style="font-size: 12px; color: var(--color-on-surface-variant); margin-top: 2px;">${item.duration} dk</div>
                </div>
                <div class="timeline-task-time" style="font-size: 12px; color: var(--color-on-surface-variant); font-weight: 500; text-align: right; flex-shrink: 0;">
                    ${item.startTime}
                </div>
            </div>
        `;
    }

    /**
     * Render a daily summary task item
     */
    function renderDailySummary(task) {
        const iconMap = {
            completed: { class: 'completed', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="16 8 10 16 7 13"/></svg>` },
            partial: { class: 'partial', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/></svg>` },
            skipped: { class: 'failed', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>` },
            not_started: { class: 'failed', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/></svg>` }
        };

        const icon = iconMap[task.status] || iconMap.not_started;
        const meta = task.status === 'completed' ? `${task.duration} dk, Tamamlandı` :
                     task.status === 'skipped' ? 'Yapılmadı' :
                     task.actualDuration ? `${task.actualDuration}/${task.duration} dk, Yarım kaldı` :
                     `${task.duration} dk`;

        return `
            <div class="daily-task-item">
                <div class="daily-task-icon ${icon.class}">${icon.svg}</div>
                <div class="daily-task-info">
                    <div class="daily-task-name">${task.emoji || ''} ${_escapeHtml(task.name)}</div>
                    <div class="daily-task-meta">${meta}</div>
                </div>
            </div>
        `;
    }

    /**
     * Escape HTML to prevent XSS
     */
    function _escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    return { renderInput, renderTimeline, renderDailySummary };
})();
