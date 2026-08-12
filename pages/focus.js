/* ============================================
   ORVYN â€” Focus Page (Futory Daily Route Style)
   Pixel-perfect match to plan/plans.html
   ============================================ */

const FocusPage = (() => {
    'use strict';

    let _plan = null;
    let _activeItem = null;
    let _timerInterval = null;

    function mount() {
        _plan = OrvynStore.getTodayPlan();
        if (!_plan) {
            const tasks = OrvynStore.getTasks().filter(t => !t.completed);
            if (tasks.length > 0) {
                _plan = OrvynPlanner.generatePlan(tasks);
                OrvynStore.saveTodayPlan(_plan);
            }
        }
        render();
        OrvynHeader.hide();
        _startUIUpdateLoop();
    }

    function unmount() {
        if (_timerInterval) {
            clearInterval(_timerInterval);
            _timerInterval = null;
        }
        const existingFab = document.getElementById('rebuild-day-fab');
        if (existingFab) existingFab.remove();
    }

    // ---- Icon mapping by task type/name ----
    function _getIconForItem(item) {
        if (item.type === 'break') return 'local_cafe';
        const name = (item.name || '').toLowerCase();
        if (name.includes('sync') || name.includes('meeting') || name.includes('team')) return 'groups';
        if (name.includes('lunch') || name.includes('yemek')) return 'restaurant';
        if (name.includes('design') || name.includes('tasarÄ±m')) return 'palette';
        if (name.includes('review') || name.includes('inceleme')) return 'rate_review';
        if (name.includes('code') || name.includes('dev') || name.includes('deep')) return 'neurology';
        if (name.includes('write') || name.includes('yaz')) return 'edit_note';
        if (name.includes('plan') || name.includes('brainstorm')) return 'lightbulb';
        if (name.includes('email') || name.includes('mail')) return 'mail';
        if (name.includes('read') || name.includes('oku')) return 'menu_book';
        return 'task_alt';
    }

    function render() {
        const content = document.getElementById('page-content');
        if (!content) return;

        if (!_plan || !_plan.items || _plan.items.length === 0) {
            content.innerHTML = _renderEmptyState();
            _bindEmptyEvents();
            return;
        }

        _activeItem = _plan.items.find(i => i.status === 'in_progress');
        const quality = _plan ? Math.round(OrvynPlanner.calculateProgress(_plan) * 0.38 + 62) : 0;
        
        // Mockup Time for static layout feel (as requested)
        const now = new Date();
        const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const remainingTasks = _plan.items.filter(i => i.status !== 'completed' && i.status !== 'skipped' && i.type !== 'break').length;

        content.innerHTML = `
            <div class="w-full pb-10 pt-[env(safe-area-inset-top,20px)] bg-background flex flex-col relative" style="margin: -16px; width: calc(100% + 32px); padding-left: 20px; padding-right: 20px; min-height: 100vh;">
                
                <!-- Hero Abstract Compass Background (SVG) -->
                <div class="absolute top-0 left-0 right-0 h-[400px] z-0 overflow-hidden pointer-events-none flex justify-end">
                    <svg viewBox="0 0 400 400" class="w-full max-w-[500px] opacity-80" style="transform: translate(20%, -10%);">
                        <path d="M-50,250 C100,200 150,350 300,250 C400,200 450,150 500,150" fill="none" stroke="url(#softGreenGrad)" stroke-width="40" stroke-linecap="round" />
                        <path d="M-50,250 C100,200 150,350 300,250 C400,200 450,150 500,150" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" opacity="0.6"/>
                        <g transform="translate(250, 150)">
                            <circle cx="0" cy="0" r="120" fill="url(#glassGrad)" stroke="rgba(255,255,255,0.8)" stroke-width="2" />
                            <circle cx="0" cy="0" r="90" fill="none" stroke="var(--color-primary-bg)" stroke-width="1" stroke-dasharray="4 4" />
                            <!-- Removed compass needle to place button there -->
                        </g>
                        <circle cx="100" cy="300" r="8" fill="var(--color-primary-light)" stroke="#FFF" stroke-width="3" filter="drop-shadow(0 4px 8px rgba(52,168,83,0.4))" />
                        <circle cx="320" cy="220" r="6" fill="var(--color-primary-light)" stroke="#FFF" stroke-width="2" />
                        <circle cx="180" cy="360" r="5" fill="var(--color-primary)" opacity="0.5" />
                        <defs>
                            <linearGradient id="softGreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stop-color="var(--color-primary-bg)" stop-opacity="0.5"/>
                                <stop offset="100%" stop-color="var(--color-primary-light)" stop-opacity="0.1"/>
                            </linearGradient>
                            <radialGradient id="glassGrad" cx="30%" cy="30%" r="70%">
                                <stop offset="0%" stop-color="var(--color-surface)" stop-opacity="0.9"/>
                                <stop offset="100%" stop-color="var(--color-background)" stop-opacity="0.4"/>
                            </radialGradient>
                        </defs>
                    </svg>
                </div>

                <div class="w-full max-w-[500px] mx-auto relative z-10 flex flex-col">
                    
                    <!-- Header -->
                    <div class="mt-6 mb-8 flex items-start justify-between animate-[slideUp_0.4s_ease-out_forwards] relative">
                        <div>
                            <h1 class="text-[34px] font-[700] leading-tight text-on-surface leading-tight">Günlük<br><span class="text-primary">Rota</span></h1>
                            <p class="text-on-surface-variant text-[15px] font-[400] opacity-80 mt-3 max-w-[260px] leading-snug">Bugünkü programını takip et ve yönet.</p>
                        </div>
                        
                        <button class="absolute top-2 right-2 w-[64px] h-[64px] rounded-full text-white flex items-center justify-center hover:shadow-[0_16px_32px_var(--color-primary-bg-strong)] hover:-translate-y-1 active:scale-[0.92] transition-all cursor-pointer z-50 flex-shrink-0 border-4 border-white/20 backdrop-blur-md" style="background: linear-gradient(to bottom right, var(--color-primary-light), var(--color-primary)); box-shadow: 0 12px 28px var(--color-primary-bg-strong);" onclick="if(window.SmartRouteBuilder) SmartRouteBuilder.open();" id="rebuild-btn-visible" aria-label="Rotayı Yeniden Oluştur" title="Rotayı Yeniden Oluştur">
                            <span class="material-symbols-outlined text-[32px]" id="rebuild-icon">auto_awesome</span>
                        </button>
                    </div>

                    <!-- Status Summary -->
                    <div class="glass-panel rounded-[24px] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-[#ECECEC] flex items-center justify-between mb-4 animate-[slideUp_0.5s_ease-out_forwards]">
                        <div class="flex flex-col items-center flex-1 border-r border-[#ECECEC]">
                            <span class="material-symbols-outlined text-primary text-[20px] mb-1">schedule</span>
                            <span class="text-[12px] font-[500] opacity-65 text-[#6E6E73] font-medium mb-0.5">Şu An</span>
                            <span class="text-[20px] font-[700] text-[#1D1D1F] leading-none mb-1">${currentTime}</span>
                            <span class="bg-primary-container text-primary text-[12px] font-[500] opacity-65 px-2 py-0.5 rounded-full">Aktif</span>
                        </div>
                        <div class="flex flex-col items-center flex-1 border-r border-[#ECECEC]">
                            <span class="material-symbols-outlined text-primary text-[20px] mb-1">assignment</span>
                            <span class="text-[12px] font-[500] opacity-65 text-[#6E6E73] font-medium mb-0.5">Kalan Görev</span>
                            <span class="text-[20px] font-[700] text-[#1D1D1F] leading-none mb-1">${remainingTasks}</span>
                            <span class="text-[#6E6E73] text-[12px] font-[500] opacity-65">görev kaldı</span>
                        </div>
                        <div class="flex flex-col items-center flex-1 border-r border-[#ECECEC]">
                            <span class="material-symbols-outlined text-primary text-[20px] mb-1">flag</span>
                            <span class="text-[12px] font-[500] opacity-65 text-[#6E6E73] font-medium mb-0.5">Tahmini Bitiş</span>
                            <span class="text-[20px] font-[700] text-[#1D1D1F] leading-none mb-1">${_plan ? _plan.endTime : '--:--'}</span>
                            <span class="text-[#6E6E73] text-[12px] font-[500] opacity-65">bugün</span>
                        </div>
                        <div class="flex flex-col items-center flex-1">
                            <span class="material-symbols-outlined text-primary text-[20px] mb-1">trending_up</span>
                            <span class="text-[12px] font-[500] opacity-65 text-[#6E6E73] font-medium mb-0.5">Verimlilik</span>
                            <span class="text-[20px] font-[700] text-[#1D1D1F] leading-none mb-1">%${quality}</span>
                            <span class="bg-primary-container text-primary text-[12px] font-[500] opacity-65 px-2 py-0.5 rounded-full">Yüksek</span>
                        </div>
                    </div>

                    <!-- AI Changes -->
                    <div class="glass-panel rounded-[24px] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-[#ECECEC] mb-6 animate-[slideUp_0.6s_ease-out_forwards]">
                        <h3 class="text-[#1D1D1F] text-[17px] font-[600] mb-4">AI Neler Değiştirecek?</h3>
                        <div class="flex items-start justify-between text-center px-1">
                            <div class="flex flex-col items-center max-w-[70px]">
                                <div class="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center mb-2">
                                    <span class="material-symbols-outlined text-primary text-[18px]">trending_up</span>
                                </div>
                                <div class="text-primary text-[12px] font-[500] opacity-65 leading-tight">+18 dakika</div>
                                <div class="text-[#6E6E73] text-[12px] font-[500] opacity-65 mt-0.5 leading-tight">kazandıracak</div>
                            </div>
                            <div class="flex flex-col items-center max-w-[70px]">
                                <div class="w-10 h-10 rounded-full bg-[#FFF4E5] flex items-center justify-center mb-2">
                                    <span class="material-symbols-outlined text-[#F57C00] text-[18px]">shuffle</span>
                                </div>
                                <div class="text-[#F57C00] text-[12px] font-[500] opacity-65 leading-tight">3 görev</div>
                                <div class="text-[#6E6E73] text-[12px] font-[500] opacity-65 mt-0.5 leading-tight">yeniden sıralanacak</div>
                            </div>
                            <div class="flex flex-col items-center max-w-[70px]">
                                <div class="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center mb-2">
                                    <span class="material-symbols-outlined text-primary text-[18px]">local_cafe</span>
                                </div>
                                <div class="text-primary text-[12px] font-[500] opacity-65 leading-tight">1 mola</div>
                                <div class="text-[#6E6E73] text-[12px] font-[500] opacity-65 mt-0.5 leading-tight">eklenecek</div>
                            </div>
                            <div class="flex flex-col items-center max-w-[70px]">
                                <div class="w-10 h-10 rounded-full bg-[#F3E5F5] flex items-center justify-center mb-2">
                                    <span class="material-symbols-outlined text-[#8E24AA] text-[18px]">verified_user</span>
                                </div>
                                <div class="text-[#8E24AA] text-[12px] font-[500] opacity-65 leading-tight">Çakışmalar</div>
                                <div class="text-[#6E6E73] text-[12px] font-[500] opacity-65 mt-0.5 leading-tight">giderilecek</div>
                            </div>
                        </div>
                    </div>

                    <!-- New Daily Route -->
                    <div class="mb-8 animate-[slideUp_0.7s_ease-out_forwards]">
                        <div class="flex items-center justify-between px-1 mb-4">
                            <h3 class="text-[#1D1D1F] text-[17px] font-[600]">Yeni Günlük Rota</h3>
                            <button class="text-primary bg-primary-container px-3 py-1.5 rounded-full font-bold text-[12px] font-[500] opacity-65 flex items-center gap-1 hover:bg-[#D4EFDF] active:scale-95 transition-all cursor-pointer shadow-sm" id="export-plan-btn" title="Planı İndir">
                                <span class="material-symbols-outlined text-[16px]">download</span> İndir
                            </button>
                        </div>
                        <div class="relative">
                            <!-- Timeline line -->
                            <div class="absolute left-[38px] top-4 bottom-4 w-[2px] bg-primary-container z-0 timeline-draw"></div>
                            
                            <div class="flex flex-col gap-4 relative z-10">
                                ${_renderTimelineItems()}
                            </div>
                        </div>
                    </div>

                    <!-- Hidden Rebuild Button logic trigger -->
                    <button id="rebuild-btn" class="hidden"></button>

                </div>
            </div>
            <style>
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .timeline-draw {
                    transform-origin: top;
                    animation: scaleY 1s ease-out forwards;
                }
                @keyframes scaleY {
                    from { transform: scaleY(0); }
                    to { transform: scaleY(1); }
                }
            </style>
        `;

        _bindEvents();
        _updateTimerVisuals();
    }

    function _renderTimelineItems() {
        if (!_plan || !_plan.items) return '';
        return _plan.items.map((item, index) => {
            const isActive = item.status === 'in_progress';
            const isCompleted = item.status === 'completed' || item.status === 'skipped';
            
            if (isActive) return _renderActiveNode(item, index);
            return _renderInactiveNode(item, isCompleted, index);
        }).join('');
    }

    function _renderActiveNode(item, index) {
        const icon = _getIconForItem(item);
        const isBreak = item.type === 'break';
        const name = isBreak ? 'Mola' : item.name;
        
        let pColor = 'bg-primary-container text-primary';
        let pText = 'Odak';
        if (item.priority === 'high') { pColor = 'bg-[#FCE8E6] text-[#EA4335]'; pText = 'Yüksek Öncelik'; }
        else if (item.priority === 'medium') { pColor = 'bg-[#FEF7E0] text-[#FBBC04]'; pText = 'Orta Öncelik'; }
        else if (item.priority === 'low') { pColor = 'bg-primary-container text-primary'; pText = 'Düşük Öncelik'; }
        if (isBreak) { pColor = 'bg-[#F3E5F5] text-[#8E24AA]'; pText = 'Mola'; }

        return `
            <div class="relative flex items-center w-full group">
                <!-- Timeline dot -->
                <div class="w-[78px] flex justify-center z-10 relative">
                    <div class="w-[14px] h-[14px] rounded-full bg-primary shadow-[0_0_0_4px_#EAF7EE] animate-pulse"></div>
                </div>
                
                <!-- Content Card -->
                <div class="flex-1 glass-panel rounded-[20px] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)] border border-primary relative overflow-hidden">
                    <div class="flex items-center gap-3">
                        <div class="text-primary text-[13px] font-[400] opacity-70 font-bold w-[40px]">${item.startTime}</div>
                        <div class="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0 text-primary">
                            <span class="material-symbols-outlined text-[18px]">${icon}</span>
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex justify-between items-start mb-1">
                                <h3 class="text-[17px] font-[600] text-[#1D1D1F] truncate pr-2">${name}</h3>
                                <span class="bg-primary-container text-primary text-[12px] font-[500] opacity-65 px-2 py-0.5 rounded-full shrink-0">Şu anda çalışıyorsun</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="${pColor} text-[12px] font-[500] opacity-65 px-2 py-0.5 rounded-full">${pText}</span>
                                <span class="text-[#6E6E73] text-[12px] font-[500] opacity-65">•</span>
                                <span class="text-[#6E6E73] text-[12px] font-[500] opacity-65">${OrvynPlanner.formatDuration(item.duration)}</span>
                            </div>
                        </div>
                        ${item.type === 'task' ? `
                        <div class="w-[24px] h-[24px] rounded-full border-2 border-primary bg-white/50 flex items-center justify-center cursor-pointer hover:scale-110 active:scale-90 transition-all route-todo-checkbox shrink-0" data-id="${item.id}"></div>
                        ` : `
                        <span class="material-symbols-outlined text-[#1D1D1F] text-[20px]">chevron_right</span>
                        `}
                    </div>
                    
                    <!-- Progress Bar -->
                    <div class="mt-4 flex items-center gap-3">
                        <div class="h-[4px] flex-1 bg-[#F5F6F8] rounded-full overflow-hidden">
                            <div class="h-full bg-primary rounded-full w-[45%] transition-all duration-1000 ease-linear"></div>
                        </div>
                        <span class="text-primary text-[12px] font-[500] opacity-65 whitespace-nowrap">21 dk kaldı</span>
                    </div>
                </div>
            </div>
        `;
    }

    function _renderInactiveNode(item, isCompleted, index) {
        const icon = _getIconForItem(item);
        const isBreak = item.type === 'break';
        const name = isBreak ? 'Mola' : item.name;
        
        let pColor = 'bg-primary-container text-primary';
        let pText = 'Odak';
        if (item.priority === 'high') { pColor = 'bg-[#FCE8E6] text-[#EA4335]'; pText = 'Yüksek Öncelik'; }
        else if (item.priority === 'medium') { pColor = 'bg-[#FEF7E0] text-[#FBBC04]'; pText = 'Orta Öncelik'; }
        else if (item.priority === 'low') { pColor = 'bg-primary-container text-primary'; pText = 'Düşük Öncelik'; }
        if (isBreak) { pColor = 'bg-[#F3E5F5] text-[#8E24AA]'; pText = 'Mola'; }

        const dotColor = isCompleted ? 'bg-primary' : 'glass-panel border-2 border-primary';
        const cardBg = isCompleted ? 'bg-[#F9FAFB] opacity-75' : 'glass-panel shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#ECECEC]';
        
        return `
            <div class="relative flex items-center w-full group">
                <!-- Timeline dot -->
                <div class="w-[78px] flex justify-center z-10 relative">
                    <div class="w-[12px] h-[12px] rounded-full ${dotColor} flex items-center justify-center">
                        ${isCompleted ? '<span class="material-symbols-outlined text-[12px] font-[500] opacity-65 text-white font-bold">check</span>' : ''}
                    </div>
                </div>
                
                <!-- Content Card -->
                <div class="flex-1 rounded-[16px] p-3.5 flex items-center gap-3 ${cardBg}">
                    <div class="${isCompleted ? 'text-[#A1A1AA]' : 'text-[#6E6E73]'} text-[13px] font-[400] opacity-70 font-bold w-[40px]">${item.startTime}</div>
                    <div class="w-9 h-9 rounded-full ${isCompleted ? 'bg-gray-100 text-[#A1A1AA]' : (isBreak ? 'bg-[#F3E5F5] text-[#8E24AA]' : 'bg-primary-container text-primary')} flex items-center justify-center flex-shrink-0">
                        <span class="material-symbols-outlined text-[18px]">${icon}</span>
                    </div>
                    <div class="flex-1 min-w-0">
                        <h3 class="text-[17px] font-[600] ${isCompleted ? 'text-[#A1A1AA] line-through' : 'text-[#1D1D1F]'} mb-1 truncate pr-2">${name}</h3>
                        <div class="flex items-center gap-2">
                            <span class="${pColor} text-[12px] font-[500] opacity-65 px-2 py-0.5 rounded-full ${isCompleted ? 'opacity-50' : ''}">${pText}</span>
                            <span class="text-[#6E6E73] text-[12px] font-[500] opacity-65">•</span>
                            <span class="text-[#6E6E73] text-[12px] font-[500] opacity-65">${OrvynPlanner.formatDuration(item.duration)}</span>
                        </div>
                    </div>
                    ${item.type === 'task' ? `
                    <div class="w-[24px] h-[24px] rounded-full border-2 ${isCompleted ? 'bg-primary border-primary' : 'border-gray-300 dark:border-gray-600 bg-white/30'} flex items-center justify-center cursor-pointer hover:scale-110 active:scale-90 transition-all route-todo-checkbox shrink-0" data-id="${item.id}">
                        ${isCompleted ? '<span class="material-symbols-outlined text-white text-[14px]">check</span>' : ''}
                    </div>
                    ` : `
                    <span class="material-symbols-outlined text-[#C7C7CC] text-[20px]">chevron_right</span>
                    `}
                </div>
            </div>
        `;
    }
    function _renderEmptyState() {
        return `
            <!-- Header logic handled globally -->

            <section class="mb-6">
                <div class="glass-panel rounded-[32px] p-6 text-center relative overflow-hidden shadow-xl border border-white/50">
                    <div class="absolute -top-12 -right-12 w-40 h-40 bg-primary/5 rounded-full blur-xl pointer-events-none hidden md:block"></div>
                    <span class="material-symbols-outlined text-on-surface-variant text-[48px] mb-4 block">route</span>
                    <h2 class="text-[22px] font-semibold text-on-surface mb-2">${I18n.t('focus.no_plan_title')}</h2>
                    <p class="text-[15px] font-[400] opacity-80 text-on-surface-variant mb-6 leading-relaxed">
                        ${I18n.t('focus.no_plan_desc')}
                    </p>
                    <button class="btn btn-primary px-6 py-3 text-[17px] font-[600] active:scale-95 shadow-md w-auto inline-flex" id="go-home-btn">${I18n.t('focus.go_to_tasks')}</button>
                </div>
            </section>
        `;
    }


    function _bindEmptyEvents() {
        document.getElementById('go-home-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('statistics'); // Todo page is now on statistics tab
        });
        document.getElementById('menu-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('home');
        });
        document.getElementById('profile-btn-empty')?.addEventListener('click', () => {
            OrvynApp.navigate('settings');
        });
        document.getElementById('route-settings-btn-empty')?.addEventListener('click', () => {
            _showRouteSettingsModal();
        });
    }

    function _bindEvents() {
        document.getElementById('menu-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('home');
        });

        document.getElementById('profile-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('settings');
        });

        document.getElementById('export-plan-btn')?.addEventListener('click', () => {
            _showExportModal();
        });

        document.getElementById('route-settings-btn')?.addEventListener('click', () => {
            _showRouteSettingsModal();
        });

        // Active task card click -> navigate to pomodoro focus screen
        document.getElementById('active-task-card')?.addEventListener('click', () => {
            const state = OrvynTimer.getState();
            if (state.status === 'idle') {
                if (_activeItem) {
                    _startTimerForItem(_activeItem);
                    OrvynApp.navigate('pomodoro');
                }
            } else {
                OrvynApp.navigate('pomodoro');
            }
        });

        // Rebuild Day Strategy Selection
        document.getElementById('rebuild-btn')?.addEventListener('click', () => {
            const btnText = document.getElementById('rebuild-text');
            const btnIcon = document.getElementById('rebuild-icon');
            
            // Prevent multiple clicks if already loading
            if (btnText && btnText.textContent === 'Oluşturuluyor...') return;

            const content = `
                <div class="flex flex-col gap-4">
                    <button class="glass-panel p-4 rounded-[1.25rem] border border-black/5 flex items-center gap-4 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer text-left w-full strategy-option shadow-sm" data-strategy="efficient">
                        <div class="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center text-error flex-shrink-0 shadow-sm border border-error/10">
                            <span class="material-symbols-outlined text-[24px]">bolt</span>
                        </div>
                        <div>
                            <div class="font-bold text-[16px] text-on-surface mb-1">En Verimli</div>
                            <div class="text-[13px] font-[400] opacity-70 text-on-surface-variant font-medium">Yüksek öncelikliler önde, kısa molalar.</div>
                        </div>
                    </button>
                    <button class="glass-panel p-4 rounded-[1.25rem] border border-black/5 flex items-center gap-4 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer text-left w-full strategy-option shadow-sm" data-strategy="balanced">
                        <div class="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary flex-shrink-0 shadow-sm border border-secondary/10">
                            <span class="material-symbols-outlined text-[24px]">balance</span>
                        </div>
                        <div>
                            <div class="font-bold text-[16px] text-on-surface mb-1">Dengeli (Önerilen)</div>
                            <div class="text-[13px] font-[400] opacity-70 text-on-surface-variant font-medium">Kategorik gruplama, standart molalar.</div>
                        </div>
                    </button>
                    <button class="glass-panel p-4 rounded-[1.25rem] border border-black/5 flex items-center gap-4 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer text-left w-full strategy-option shadow-sm" data-strategy="relaxed">
                        <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 shadow-sm border border-primary/10">
                            <span class="material-symbols-outlined text-[24px]">spa</span>
                        </div>
                        <div>
                            <div class="font-bold text-[16px] text-on-surface mb-1">Rahat Tempo</div>
                            <div class="text-[13px] font-[400] opacity-70 text-on-surface-variant font-medium">Uzun molalar, kolay görevlerle başlangıç.</div>
                        </div>
                    </button>
                </div>
            `;
            Modal.show({ title: 'AI Rota Stratejisi 🗺️', content });

            document.querySelectorAll('.strategy-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    const strategy = opt.dataset.strategy;
                    Modal.close();
                    
                    const tasks = OrvynStore.getTasks().filter(t => !t.completed);
                    if (tasks.length > 0) {
                        // Show loading animation on the button
                        if (btnText) btnText.textContent = 'Oluşturuluyor...';
                        if (btnIcon) {
                            btnIcon.textContent = 'hourglass_empty';
                            btnIcon.classList.add('animate-spin');
                        }

                        // Simulate AI processing delay
                        setTimeout(() => {
                            _plan = OrvynPlanner.generatePlan(tasks, null, strategy);
                            OrvynStore.saveTodayPlan(_plan);
                            OrvynTimer.stop();
                            
                            // Restore button
                            if (btnText) btnText.textContent = 'Rotayı Yeniden Oluştur';
                            if (btnIcon) {
                                btnIcon.textContent = 'sync';
                                btnIcon.classList.remove('animate-spin');
                            }
                            
                            Toast.show('Rota yeni stratejiyle güncellendi! ⚡', 'success');
                            render();
                        }, 800);
                    } else {
                        Toast.show('Rota oluşturulacak görev yok.', 'warning');
                    }
                });
            });
        });

        // Start upcoming items -> navigate to pomodoro focus screen
        document.querySelectorAll('.upcoming-item').forEach(el => {
            el.addEventListener('click', () => {
                const id = el.dataset.id;
                const item = _plan.items.find(i => i.id === id);
                if (item && item.status === 'not_started') {
                    // Mark previous active as skipped
                    if (_activeItem) {
                        _activeItem.status = 'skipped';
                        OrvynStore.updatePlanItem(OrvynStore.getToday(), _activeItem.id, { status: 'skipped' });
                    }
                    item.status = 'in_progress';
                    OrvynStore.updatePlanItem(OrvynStore.getToday(), item.id, { status: 'in_progress' });
                    OrvynTimer.stop();
                    _activeItem = item;
                    _startTimerForItem(item);
                    OrvynApp.navigate('pomodoro');
                }
            });
        });

        // Toggle task completion from route checkbox
        document.querySelectorAll('.route-todo-checkbox').forEach(cb => {
            cb.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = cb.dataset.id;
                const item = _plan.items.find(i => i.id === id);
                if (item) {
                    if (item.status === 'completed') {
                        // Revert completion
                        item.status = 'not_started';
                        OrvynStore.updatePlanItem(OrvynStore.getToday(), item.id, { status: 'not_started' });
                        
                        const tasks = OrvynStore.getTasks();
                        const task = tasks.find(t => t.id === item.taskId);
                        if (task) {
                            task.completed = false;
                            OrvynStore.setTasks(tasks);
                        }
                        
                        if (window.SmartRouteBuilder && window.SmartRouteBuilder.recalculateActiveRoute) {
                            window.SmartRouteBuilder.recalculateActiveRoute();
                        }
                        _plan = OrvynStore.getTodayPlan();
                        render();
                    } else {
                        // Mark as completed
                        _handleItemComplete(item, false);
                    }
                }
            });
        });
    }

    function _startTimerForItem(item) {
        if (!item) return;
        
        item.status = 'in_progress';
        OrvynStore.updatePlanItem(OrvynStore.getToday(), item.id, { status: 'in_progress' });
        
        if (item.type === 'task') {
            OrvynTimer.startFocus(item, {
                onTick: _handleTick,
                onComplete: _handleItemComplete
            });
        } else {
            OrvynTimer.startBreak(item.duration, {
                onTick: _handleTick,
                onBreakComplete: () => _handleItemComplete(item, false)
            });
        }
    }

    function _handleTick() {
        _updateTimerVisuals();
    }

    function _updateTimerVisuals() {
        const state = OrvynTimer.getState();
        const display = document.getElementById('active-time-display');
        const fill = document.getElementById('active-progress-fill');
        
        if (display && state.status !== 'idle') {
            const remaining = state.remainingSeconds || 0;
            const mins = Math.ceil(remaining / 60);
            display.textContent = `~${mins}m left`;
        }
        if (fill && state.status !== 'idle') {
            fill.style.width = `${(state.progress || 0) * 100}%`;
        }
    }

    function _startUIUpdateLoop() {
        if (_timerInterval) clearInterval(_timerInterval);
        _timerInterval = setInterval(() => {
            if (OrvynTimer.isActive()) {
                _updateTimerVisuals();
            }
        }, 1000);
    }

    function _handleItemComplete(item, skipped = false) {
        if (!item) return;

        if (item.type === 'task') {
            OrvynStore.addSession({
                taskId: item.taskId,
                taskName: item.name,
                duration: skipped ? 0 : item.duration,
                planned: item.duration,
                status: skipped ? 'skipped' : 'completed'
            });

            if (!skipped) {
                const tasks = OrvynStore.getTasks();
                const task = tasks.find(t => t.id === item.taskId);
                if (task) {
                    task.completed = true;
                    OrvynStore.setTasks(tasks);
                }
                
                // --- XP SYSTEM HOOK ---
                // Award XP equal to the duration of the completed task
                const gainedXP = item.duration;
                OrvynStore.addXP(gainedXP, 'Görev tamamlandı');
                if (typeof Toast !== 'undefined') {
                    Toast.show(`Harika! +${gainedXP} XP kazandın!`, 'success');
                }
            }
        }

        item.status = skipped ? 'skipped' : 'completed';
        OrvynStore.updatePlanItem(OrvynStore.getToday(), item.id, { status: item.status });

        const plan = OrvynStore.getTodayPlan();
        if (plan) {
            const p = OrvynPlanner.calculateProgress(plan);
            OrvynStore.saveCalendarDay(OrvynStore.getToday(), {
                status: p >= 80 ? 'completed' : 'partial',
                completionPercent: p,
                tasksCompleted: plan.items.filter(i => i.type === 'task' && i.status === 'completed').length,
                totalTasks: plan.items.filter(i => i.type === 'task').length
            });
        }

        const nextItem = OrvynPlanner.getNextItem(plan);
        if (nextItem) {
            const settings = OrvynStore.getSettings();
            if (settings.autoStartBreak && nextItem.type === 'break') {
                _plan = plan;
                _startTimerForItem(nextItem);
            } else {
                nextItem.status = 'in_progress';
                OrvynStore.updatePlanItem(OrvynStore.getToday(), nextItem.id, { status: 'in_progress' });
            }
        } else {
            Toast.show('All tasks for today are completed! ğŸ‰', 'success');
        }
        
        // Sync dynamic route
        if (window.SmartRouteBuilder && window.SmartRouteBuilder.recalculateActiveRoute) {
            window.SmartRouteBuilder.recalculateActiveRoute();
        }
        
        _plan = OrvynStore.getTodayPlan();
        render();
    }

    function _showRouteSettingsModal() {
        const settings = OrvynStore.getSettings();
        const content = `
            <div class="flex flex-col gap-6 w-full pb-4">
                <!-- Focus Duration -->
                <div class="flex flex-col gap-2">
                    <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider pl-1">Ã‡alÄ±ÅŸma SÃ¼resi (dk)</label>
                    <input type="number" id="setting-focus-dur" class="w-full bg-black/5 border border-white/50 shadow-sm rounded-[24px] text-[16px] text-on-surface p-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold text-center" value="${settings.defaultFocusDuration || 25}" min="5" max="120">
                </div>
                
                <!-- Short Break -->
                <div class="flex flex-col gap-2">
                    <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider pl-1">KÄ±sa Mola (dk)</label>
                    <input type="number" id="setting-short-break" class="w-full bg-black/5 border border-white/50 shadow-sm rounded-[24px] text-[16px] text-on-surface p-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold text-center" value="${settings.defaultBreakDuration || 5}" min="1" max="60">
                </div>
                
                <!-- Long Break -->
                <div class="flex flex-col gap-2">
                    <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider pl-1">Uzun Mola (dk)</label>
                    <input type="number" id="setting-long-break" class="w-full bg-black/5 border border-white/50 shadow-sm rounded-[24px] text-[16px] text-on-surface p-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold text-center" value="${settings.longBreakDuration || 15}" min="5" max="60">
                </div>
                
                <!-- Interval -->
                <div class="flex flex-col gap-2">
                    <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider pl-1">Uzun Mola Aralığı</label>
                    <input type="number" id="setting-long-break-interval" class="w-full bg-black/5 border border-white/50 shadow-sm rounded-[24px] text-[16px] text-on-surface p-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold text-center" value="${settings.pomodorosUntilLongBreak || 4}" min="1" max="10">
                </div>
                
                <!-- Action Button -->
                <button class="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold text-[17px] py-4 rounded-[24px] shadow-[0_8px_20px_rgba(88,86,214,0.3)] hover:opacity-90 active:scale-[0.98] transition-all mt-4" id="save-route-settings">Kaydet & Güncelle</button>
            </div>
        `;

        Modal.show({ title: 'Rota Ayarları', content });

        document.getElementById('save-route-settings')?.addEventListener('click', () => {
            const updates = {
                defaultFocusDuration: parseInt(document.getElementById('setting-focus-dur').value) || 25,
                defaultBreakDuration: parseInt(document.getElementById('setting-short-break').value) || 5,
                longBreakDuration: parseInt(document.getElementById('setting-long-break').value) || 15,
                pomodorosUntilLongBreak: parseInt(document.getElementById('setting-long-break-interval').value) || 4
            };
            
            OrvynStore.updateSettings(updates);
            Modal.close();
            
            // Re-generate plan if exists
            const tasks = OrvynStore.getTasks().filter(t => !t.completed);
            if (tasks.length > 0) {
                const newPlan = OrvynPlanner.generatePlan(tasks);
                OrvynStore.saveTodayPlan(newPlan);
                _plan = newPlan;
                render();
            }
            Toast.show('Rota ayarları kaydedildi', 'success');
        });
    }

    function _showExportModal() {
        const content = `
            <div class="flex flex-col gap-6 max-h-[75vh] overflow-y-auto px-1 pb-4 hide-scrollbar">
                
                <!-- Theme Selection -->
                <div>
                    <h3 class="font-bold text-[16px] text-on-surface mb-3">Tasarım Seçimi</h3>
                    <div class="grid grid-cols-2 gap-3" id="export-theme-section">
                        <!-- Dark -->
                        <div class="export-template-card export-card selected border-[2px] border-primary bg-primary/5 rounded-[16px] p-3 cursor-pointer flex flex-col items-center justify-center text-center transition-all" data-theme="dark">
                            <div class="w-full h-16 rounded-[12px] mb-2 border border-black/10" style="background: linear-gradient(to bottom right, #0f0c29, #24243e);"></div>
                            <span class="text-[13px] font-bold text-on-surface">Koyu (Dark)</span>
                        </div>
                        <!-- Light -->
                        <div class="export-template-card export-card border-[2px] border-transparent bg-surface-variant rounded-[16px] p-3 cursor-pointer flex flex-col items-center justify-center text-center transition-all hover:bg-surface-variant/80" data-theme="light">
                            <div class="w-full h-16 rounded-[12px] mb-2 border border-black/10" style="background: linear-gradient(to bottom right, #ffffff, #e9ecef);"></div>
                            <span class="text-[13px] font-bold text-on-surface">Aydınlık (Light)</span>
                        </div>
                        <!-- Vibrant -->
                        <div class="export-template-card export-card border-[2px] border-transparent bg-surface-variant rounded-[16px] p-3 cursor-pointer flex flex-col items-center justify-center text-center transition-all hover:bg-surface-variant/80" data-theme="vibrant">
                            <div class="w-full h-16 rounded-[12px] mb-2 border border-black/10" style="background: linear-gradient(to bottom right, #FF512F, #F09819);"></div>
                            <span class="text-[13px] font-bold text-on-surface">Canlı (Vibrant)</span>
                        </div>
                        <!-- Glass -->
                        <div class="export-template-card export-card border-[2px] border-transparent bg-surface-variant rounded-[16px] p-3 cursor-pointer flex flex-col items-center justify-center text-center transition-all hover:bg-surface-variant/80" data-theme="glass">
                            <div class="w-full h-16 rounded-[12px] mb-2 border border-black/10" style="background: linear-gradient(to bottom right, #E0C3FC, #8EC5FC);"></div>
                            <span class="text-[13px] font-bold text-on-surface">Buzlu Cam (Glass)</span>
                        </div>
                    </div>
                </div>

                <!-- Aksiyonlar -->
                <div class="flex items-center gap-2 mt-2">
                    <button class="flex-1 bg-primary text-white py-3.5 rounded-[20px] font-bold shadow-[0_8px_16px_rgba(88,86,214,0.2)] hover:bg-primary-light transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer" id="export-save-btn">
                        <span class="material-symbols-outlined text-[20px]">download</span> Kaydet
                    </button>
                    <button class="w-14 h-14 bg-surface-variant text-on-surface rounded-[20px] flex items-center justify-center shadow-sm hover:glass-panel/50 active:scale-95 transition-all border border-black/5 cursor-pointer" title="Paylaş" id="export-share-btn">
                        <span class="material-symbols-outlined">share</span>
                    </button>
                    <button class="w-14 h-14 bg-surface-variant text-on-surface rounded-[20px] flex items-center justify-center shadow-sm hover:glass-panel/50 active:scale-95 transition-all border border-black/5 cursor-pointer" title="AirDrop" id="export-airdrop-btn">
                        <span class="material-symbols-outlined">sensors</span>
                    </button>
                </div>
            </div>
            <style>
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                .export-card.selected { border-color: var(--color-primary); background-color: rgba(var(--color-primary-rgb), 0.05); }
                .export-card.selected .export-icon { color: var(--color-primary); }
                .export-card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
            </style>
        `;

        Modal.show({
            title: 'Planı Dışa Aktar',
            content: content
        });

        let selectedTheme = 'dark';

        const templateCards = document.querySelectorAll('.export-template-card');
        templateCards.forEach(card => {
            card.addEventListener('click', () => {
                templateCards.forEach(c => {
                    c.classList.remove('selected', 'border-primary', 'bg-primary/5');
                    c.classList.add('border-transparent', 'bg-surface-variant');
                });
                card.classList.remove('border-transparent', 'bg-surface-variant');
                card.classList.add('selected', 'border-primary', 'bg-primary/5');
                selectedTheme = card.dataset.theme;
            });
        });

        document.getElementById('export-save-btn').addEventListener('click', () => {
            Modal.close();
            Toast.show('Plan hazırlanıyor...', 'info');
            
            setTimeout(() => {
                try {
                    if (typeof OrvynExport !== 'undefined') {
                        OrvynExport.exportAsPNG(_plan, selectedTheme);
                        Toast.show('Plan görseli başarıyla indirildi! 🎉', 'success');
                    } else {
                        Toast.show('PNG Dışa Aktarma desteklenmiyor.', 'error');
                    }
                } catch(e) {
                    console.error('Export error:', e);
                    Toast.show('Dışa aktarma başarısız oldu.', 'error');
                }
            }, 800);
        });

        document.getElementById('export-share-btn').addEventListener('click', () => {
            Toast.show('PaylaÅŸÄ±m menÃ¼sÃ¼ aÃ§Ä±lÄ±yor...', 'info');
        });

        document.getElementById('export-airdrop-btn').addEventListener('click', () => {
            Toast.show('YakÄ±ndaki cihazlar aranÄ±yor...', 'info');
        });
    }

    function _renderExportFormatCard(format, icon, title, desc) {
        return `
            <div class="export-format-card export-card glass-panel border-[2px] border-transparent rounded-[20px] p-4 cursor-pointer hover:glass-panel/40 active:scale-95 border-black/5" data-format="${format}">
                <span class="material-symbols-outlined text-[28px] text-on-surface-variant mb-2 export-icon transition-colors">${icon}</span>
                <h4 class="font-bold text-[15px] font-[400] opacity-80 text-on-surface mb-0.5">${title}</h4>
                <p class="text-[12px] font-[500] opacity-65 text-on-surface-variant font-medium leading-tight">${desc}</p>
            </div>
        `;
    }

    function _renderExportTemplateCard(id, title, desc) {
        const isSelected = id === 'modern';
        return `
            <div class="export-template-card export-card flex-shrink-0 w-[140px] glass-panel border-[2px] ${isSelected ? 'border-primary bg-primary/5 shadow-md selected' : 'border-black/5 border-transparent'} rounded-[20px] p-3 cursor-pointer hover:glass-panel/40 active:scale-95" data-template="${id}">
                <div class="w-full h-[80px] rounded-[20px] bg-gradient-to-br from-black/5 to-black/10 mb-2 border border-black/5 flex items-center justify-center">
                    <span class="material-symbols-outlined text-on-surface-variant/50">wallpaper</span>
                </div>
                <h4 class="font-bold text-[13px] font-[400] opacity-70 text-on-surface mb-0.5">${title}</h4>
                <p class="text-[12px] font-[500] opacity-65 text-on-surface-variant font-medium leading-tight line-clamp-2">${desc}</p>
            </div>
        `;
    }

    function _renderExportCheckbox(label, checked) {
        return `
            <label class="flex items-center gap-3 cursor-pointer group">
                <div class="relative flex items-center justify-center">
                    <input type="checkbox" class="peer sr-only" ${checked ? 'checked' : ''}>
                    <div class="w-5 h-5 rounded-[6px] border-[1.5px] border-on-surface-variant/30 peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center">
                        <span class="material-symbols-outlined text-[15px] font-[400] opacity-80 text-white opacity-0 peer-checked:opacity-100 transition-opacity" style="font-weight: 800;">check</span>
                    </div>
                </div>
                <span class="text-[13px] font-[400] opacity-70 text-on-surface group-hover:text-primary transition-colors">${label}</span>
            </label>
        `;
    }

    return { mount, unmount, render };
})();
