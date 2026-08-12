/* ============================================
   ORVYN — Home Page (Futory Dashboard Tailwind Style)
   (Mapped to the 1st Tab / Route)
   ============================================ */

const HomePage = (() => {
    'use strict';

    let _plan = null;
    let _profile = null;

    // Helper to escape HTML characters
    function _escapeHtml(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function mount() {
        _profile = OrvynStore.getProfile();
        _plan = OrvynStore.getTodayPlan();
        
        // Auto generate plan if one doesn't exist and there are tasks
        if (!_plan) {
            const tasks = OrvynStore.getTasks().filter(t => !t.completed);
            if (tasks.length > 0) {
                _plan = OrvynPlanner.generatePlan(tasks);
                OrvynStore.saveTodayPlan(_plan);
            }
        }
        
        OrvynHeader.show();
        OrvynHeader.render(); // empty title -> greeting
        render();
        
        document.addEventListener('orvyn:plan_updated', _handlePlanUpdate);
    }

    function _handlePlanUpdate() {
        _plan = OrvynStore.getTodayPlan();
        render();
    }

    function unmount() {
        document.removeEventListener('orvyn:plan_updated', _handlePlanUpdate);
    }

    function _getDailyStats() {
        const today = OrvynStore.getToday();
        const plan = OrvynStore.getTodayPlan();
        const sessions = OrvynStore.getSessionsByDate(today);
        
        let completedTasks = 0;
        let totalTasks = 0;
        let uncompletedTasks = [];
        let completedTaskNames = [];
        if (plan && plan.items) {
            const taskItems = plan.items.filter(i => i.type === 'task');
            totalTasks = taskItems.length;
            completedTasks = taskItems.filter(i => i.status === 'completed').length;
            uncompletedTasks = taskItems.filter(i => i.status !== 'completed');
            completedTaskNames = taskItems.filter(i => i.status === 'completed').map(i => i.name);
        }

        const completedPomodoros = sessions.filter(s => s.status === 'completed' && s.duration > 0).length;
        const totalFocusMinutes = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
        
        // XP Calculation (estimation based on today's actions)
        const gainedXP = (completedPomodoros * 15) + (completedTasks * 10);
        
        const streak = OrvynStore.calculateStreak().current;
        const percentage = plan ? OrvynPlanner.calculateProgress(plan) : 0;
        
        let score = 0;
        if (totalTasks > 0 || totalFocusMinutes > 0) {
            score = Math.min(Math.round((percentage * 0.6) + (Math.min(totalFocusMinutes / 120, 1) * 40)), 100);
        }
        
        return {
            completedTasks,
            totalTasks,
            uncompletedTasks,
            completedTaskNames,
            completedPomodoros,
            totalFocusMinutes,
            gainedXP,
            streak,
            percentage,
            score,
            sessions
        };
    }

    function render() {
        const content = document.getElementById('page-content');
        if (!content) return;

        // Fetch data
        const username = _profile.username || 'Yiğit';
        const avatar = _profile.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150';
        
        const stats = _getDailyStats();
        const progress = stats.percentage;
        const dashOffset = Math.round(283 * (1 - progress / 100));

        // Find "Up Next" item (currently in progress or first upcoming)
        let upNextItem = null;
        let laterTodayItems = [];
        
        if (_plan && _plan.items) {
            upNextItem = _plan.items.find(i => i.status === 'in_progress');
            if (!upNextItem) {
                upNextItem = _plan.items.find(i => i.status === 'not_started');
            }
            
            // "Later Today" represents tasks that are not_started
            laterTodayItems = _plan.items.filter(i => i.type === 'task' && i.status === 'not_started' && i.id !== (upNextItem ? upNextItem.id : ''));
        }

        const totalTasks = _plan && _plan.items ? _plan.items.filter(i => i.type === 'task').length : 0;
        const completedTasks = _plan && _plan.items ? _plan.items.filter(i => i.type === 'task' && i.status === 'completed').length : 0;

        const currentHour = new Date().getHours();
        let greeting = I18n.t('home.greeting.evening');
        let greetingIcon = "🌙";
        if (currentHour >= 5 && currentHour < 12) {
            greeting = I18n.t('home.greeting.morning');
            greetingIcon = "☀️";
        } else if (currentHour >= 12 && currentHour < 18) {
            greeting = I18n.t('home.greeting.afternoon');
            greetingIcon = "🌤️";
        } else if (currentHour >= 18 && currentHour < 22) {
            greeting = I18n.t('home.greeting.evening');
            greetingIcon = "🌆";
        }

        content.innerHTML = `
            <div class="flex flex-col items-center mb-10 pt-6 animate-fade-in-down relative">
                <!-- Soft top glow (Hidden on mobile for performance) -->
                <div class="absolute -top-10 w-full h-40 blur-2xl pointer-events-none hidden md:block" style="background: linear-gradient(to bottom, var(--color-primary-bg-strong), transparent);"></div>
                
                <div class="relative z-10 flex flex-col items-center">
                    <!-- Profile Picture -->
                    <div class="w-20 h-20 rounded-[1.5rem] border-[3px] border-white dark:border-[#202124] overflow-hidden mb-4 bg-white dark:bg-[#303134]" style="box-shadow: 0 8px 20px var(--color-primary-bg-strong);">
                        <img src="${_profile.avatar || 'profile_avatar.png'}" alt="Profil" class="w-full h-full object-cover" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 24 24\\' fill=\\'%239CA3AF\\'><path d=\\'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z\\'/></svg>'">
                    </div>
                    
                    <div class="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-primary/10 border border-primary/20 shadow-sm mb-3 backdrop-blur-md">
                        <span class="text-[16px]">${greetingIcon}</span>
                        <span class="text-[12px] font-[500] opacity-65 text-primary uppercase tracking-widest">${greeting}</span>
                    </div>
                    
                    <h1 class="text-[34px] font-[700] leading-tight text-gray-900 dark:text-white leading-tight mb-2 text-center">
                        ${I18n.t('home.greeting')}, <span class="text-primary">${username}</span>
                    </h1>
                    
                    <p class="text-[15px] font-medium text-gray-500 dark:text-gray-400 text-center px-4">${I18n.t('home.motto')}</p>
                </div>
            </div>

            ${_plan && _plan.items && _plan.items.length > 0 ? `
            <!-- Route Ready Card -->
            <section class="mb-6 animate-fade-in-up" id="route-card">
                <div class="glass-panel rounded-[32px] p-5 relative overflow-visible shadow-xl border border-primary/20 dark:border-white/10 mt-4" style="background: var(--glass-bg); box-shadow: inset 0 0 40px var(--color-primary-bg), 0 12px 32px rgba(0,0,0,0.04);">
                    
                    <!-- Curved Arrow pointing to AI Button -->
                    <div class="absolute -top-1 right-[75px] z-40 text-primary opacity-70 rotate-[15deg] pointer-events-none animate-pulse" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));">
                        <svg width="42" height="42" viewBox="0 0 100 100" fill="none">
                            <path d="M10,80 Q40,30 85,35" stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none" stroke-dasharray="6,6"/>
                            <path d="M65,15 L90,36 L65,55" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                        </svg>
                    </div>
                    <!-- AI Button Floating -->
                    <button class="absolute -top-6 right-4 w-[56px] h-[56px] rounded-full text-white flex items-center justify-center hover:-translate-y-1 active:scale-[0.92] transition-all cursor-pointer z-50 flex-shrink-0 border-4 border-white/20 backdrop-blur-md" style="background: linear-gradient(to bottom right, var(--color-primary-light), var(--color-primary)); box-shadow: 0 12px 28px var(--color-primary-bg-strong);" onclick="if(window.SmartRouteBuilder) SmartRouteBuilder.open();" aria-label="Rotayı Yeniden Oluştur">
                        <span class="material-symbols-outlined text-[28px]">auto_awesome</span>
                    </button>

                    <div class="flex items-center gap-3 mb-5 mt-1 cursor-pointer" onclick="document.getElementById('action-route').click()">
                        <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <span class="material-symbols-outlined text-primary text-[24px]" style="font-variation-settings: 'FILL' 1;">route</span>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-[18px] font-[700] text-gray-800 dark:text-gray-100 leading-tight">Rotan Hazır</span>
                            <span class="text-[12px] font-[500] text-gray-500">%${progress} Tamamlandı</span>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-3 gap-2 border-t border-black/5 dark:border-white/10 pt-4 cursor-pointer" onclick="document.getElementById('action-route').click()">
                        <div class="flex flex-col items-center justify-center border-r border-black/5 dark:border-white/10">
                            <span class="material-symbols-outlined text-gray-400 text-[20px] mb-1">play_circle</span>
                            <span class="text-[10px] font-[600] text-gray-500 uppercase tracking-widest mb-0.5">Başlangıç</span>
                            <span class="text-[16px] font-[700] text-gray-800 dark:text-gray-100">${_plan.startTime || '--:--'}</span>
                        </div>
                        <div class="flex flex-col items-center justify-center border-r border-black/5 dark:border-white/10">
                            <span class="material-symbols-outlined text-gray-400 text-[20px] mb-1">task_alt</span>
                            <span class="text-[10px] font-[600] text-gray-500 uppercase tracking-widest mb-0.5">Görev</span>
                            <span class="text-[16px] font-[700] text-gray-800 dark:text-gray-100">${stats.completedTasks}/${stats.totalTasks}</span>
                        </div>
                        <div class="flex flex-col items-center justify-center">
                            <span class="material-symbols-outlined text-gray-400 text-[20px] mb-1">flag</span>
                            <span class="text-[10px] font-[600] text-gray-500 uppercase tracking-widest mb-0.5">Bitiş</span>
                            <span class="text-[16px] font-[700] text-gray-800 dark:text-gray-100">${_plan.endTime || '--:--'}</span>
                        </div>
                    </div>
                </div>
            </section>
            ` : `
            <!-- No Route Card -->
            <section class="mb-6 animate-fade-in-up">
                <div class="glass-panel rounded-[32px] p-6 relative overflow-visible shadow-xl border border-white/50 flex flex-col items-center text-center mt-4">
                    
                    <!-- Curved Arrow pointing to AI Button -->
                    <div class="absolute -top-1 right-[75px] z-40 text-primary opacity-70 rotate-[15deg] pointer-events-none animate-pulse" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));">
                        <svg width="42" height="42" viewBox="0 0 100 100" fill="none">
                            <path d="M10,80 Q40,30 85,35" stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none" stroke-dasharray="6,6"/>
                            <path d="M65,15 L90,36 L65,55" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                        </svg>
                    </div>
                    <!-- AI Button Floating -->
                    <button class="absolute -top-6 right-4 w-[56px] h-[56px] rounded-full text-white flex items-center justify-center hover:-translate-y-1 active:scale-[0.92] transition-all cursor-pointer z-50 flex-shrink-0 border-4 border-white/20 backdrop-blur-md" style="background: linear-gradient(to bottom right, var(--color-primary-light), var(--color-primary)); box-shadow: 0 12px 28px var(--color-primary-bg-strong);" onclick="if(window.SmartRouteBuilder) SmartRouteBuilder.open();" aria-label="AI Rota Oluştur">
                        <span class="material-symbols-outlined text-[28px]">auto_awesome</span>
                    </button>

                    <div class="w-14 h-14 rounded-full bg-orange-500/10 flex items-center justify-center mb-3 mt-2">
                        <span class="material-symbols-outlined text-orange-500 text-[28px]" style="font-variation-settings: 'FILL' 1;">explore</span>
                    </div>
                    <h3 class="text-[18px] font-[700] text-gray-800 dark:text-gray-100 mb-1">Bugün ne yapacaksın?</h3>
                    <p class="text-[12px] text-gray-500 mb-4 px-4">Günlük rotanı henüz oluşturmadın. AI ile otomatik oluştur veya kendin belirle.</p>
                    <button class="px-6 py-2.5 rounded-full bg-orange-500 text-white text-[13px] font-[600] shadow-md hover:bg-orange-600 transition-colors flex items-center gap-2" onclick="document.getElementById('action-route').click()">
                        <span class="material-symbols-outlined text-[18px]">add_circle</span>
                        Rotanı Kendin Oluştur
                    </button>
                </div>
            </section>
            `}


            <!-- Next Task Card -->
            <section class="mb-6 animate-fade-in-up">
                <h2 class="text-[17px] font-semibold text-on-surface mb-3 ml-2">${I18n.t('home.up_next')}</h2>
                ${upNextItem ? `
                    <div class="glass-panel rounded-[2rem] p-6 flex items-start gap-4 cursor-pointer hover:glass-panel/40 transition-colors border border-primary/10 shadow-sm" id="up-next-card" style="background: var(--glass-bg); box-shadow: inset 0 0 20px var(--color-primary-bg);">
                        <div class="w-2 h-16 rounded-full bg-gradient-to-b from-primary to-secondary/50 mt-1 shrink-0"></div>
                        <div>
                            <h3 class="text-[20px] font-[600] text-on-surface mb-1">${_escapeHtml(upNextItem.name)}</h3>
                            <div class="flex items-center gap-2 text-on-surface-variant text-[13px] font-[400] opacity-70">
                                <span class="material-symbols-outlined text-[16px]">schedule</span>
                                <span>${upNextItem.startTime} - ${upNextItem.endTime || (upNextItem.duration + ' dk')}</span>
                            </div>
                        </div>
                    </div>
                ` : `
                    <div class="glass-panel rounded-[2rem] p-6 flex items-center justify-center text-on-surface-variant text-[15px] border border-white/50 shadow-sm">
                        ${I18n.t('home.empty_plan')}
                    </div>
                `}
            </section>

            <!-- Upcoming Tasks (Later Today) -->
            <section class="mb-6 animate-fade-in-up">
                <h2 class="text-[17px] font-semibold text-on-surface mb-3 ml-2">${I18n.t('home.rest_of_day')}</h2>
                <div class="space-y-4 relative">
                    ${laterTodayItems.length > 0 ? `
                        <!-- Route Line connecting tasks -->
                        <div class="absolute left-[23px] top-8 bottom-8 w-[2px] bg-primary/20 border-dashed border-l-[2px] -z-10"></div>
                        
                        ${laterTodayItems.map(item => `
                            <div class="glass-panel rounded-[24px] p-4 flex items-center gap-4 hover:glass-panel/40 border border-white/50 transition-colors cursor-pointer upcoming-route-item shadow-sm" data-id="${item.id}">
                                <div class="w-4 h-4 rounded-full border-[3px] border-white bg-primary shrink-0 shadow-sm relative z-10 ml-2"></div>
                                <div class="flex-grow">
                                    <h4 class="text-[15px] font-medium text-on-surface">${_escapeHtml(item.name)}</h4>
                                    <p class="text-[12px] font-[500] opacity-65 text-on-surface-variant">${item.startTime}</p>
                                </div>
                            </div>
                        `).join('')}
                    ` : `
                        <div class="text-[15px] font-[400] opacity-80 text-on-surface-variant text-center py-4">
                            ${I18n.t('home.no_more_tasks')}
                        </div>
                    `}
                </div>
            </section>

            <!-- Removed Quick Add Task Input Card -->
        `;

        _bindEvents();
    }

    function _bindEvents() {
        // Navigation / Settings
        document.getElementById('profile-avatar-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('settings');
        });

        document.getElementById('menu-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('calendar');
        });

        // Click next task card to open Pomodoro view
        document.getElementById('up-next-card')?.addEventListener('click', () => {
            OrvynApp.navigate('pomodoro');
        });

        // Click progress card to view focus daily route
        document.getElementById('progress-hero-card')?.addEventListener('click', () => {
            OrvynApp.navigate('focus');
        });

        // Click daily stats card to view details
        document.getElementById('daily-stats-card')?.addEventListener('click', () => {
            _showDailyStatsModal();
        });

        // Click any upcoming route item to start focus on it
        document.querySelectorAll('.upcoming-route-item').forEach(item => {
            item.addEventListener('click', () => {
                OrvynApp.navigate('focus');
            });
        });

        // Quick Action: ADD TASK
        document.getElementById('action-add-task')?.addEventListener('click', () => {
            // Navigate to Todo page (which is now under statistics tab)
            OrvynApp.navigate('statistics');
            setTimeout(() => {
                const fab = document.getElementById('fab-add');
                if (fab) fab.click();
            }, 150);
        });

        // Quick Action: AI ROUTE
        document.getElementById('action-ai-route')?.addEventListener('click', () => {
            const tasks = OrvynStore.getTasks().filter(t => !t.completed);
            if (tasks.length > 0) {
                const plan = OrvynPlanner.generatePlan(tasks);
                OrvynStore.saveTodayPlan(plan);
                Toast.show('AI Rota başarıyla oluşturuldu! ✨', 'success');
                render();
            } else {
                Toast.show('Planlanacak bekleyen görev yok.', 'warning');
            }
        });

        // Quick Action: POMODORO
        document.getElementById('action-pomodoro')?.addEventListener('click', () => {
            OrvynApp.navigate('pomodoro');
        });

        // Quick Action: ROUTE
        document.getElementById('action-route')?.addEventListener('click', () => {
            OrvynApp.navigate('focus');
        });

        // Quick Add Task event
        document.getElementById('quick-add-input')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const name = e.target.value.trim();
                if (!name) return;
                
                const newTask = {
                    id: OrvynStore.generateId(),
                    name: name,
                    duration: 25, // default 25 min
                    emoji: OrvynPlanner.assignEmoji(name),
                    priority: 'medium',
                    category: 'work',
                    date: 'Today',
                    completed: false
                };

                // Add to store
                const tasks = OrvynStore.getTasks();
                tasks.push(newTask);
                OrvynStore.setTasks(tasks);

                // Auto-rebuild plan to include new task
                const incomplete = tasks.filter(t => !t.completed);
                _plan = OrvynPlanner.generatePlan(incomplete);
                OrvynStore.saveTodayPlan(_plan);

                e.target.value = '';
                Toast.show('Task added & route updated! ⚡', 'success');
                render();
            }
        });
    }

    function _showDailyStatsModal() {
        const stats = _getDailyStats();
        
        // Generate Hourly Distribution Chart Data
        const hourlyData = new Array(24).fill(0);
        stats.sessions.forEach(s => {
            if(s.status === 'completed' || s.status === 'partial') {
                const hour = new Date(s.completedAt).getHours();
                hourlyData[hour] += (s.duration || 0);
            }
        });
        const maxHourly = Math.max(...hourlyData, 1);
        
        // Generate Chart HTML
        let chartHTML = '';
        for(let i = 8; i <= 23; i+=2) {
            const h1 = hourlyData[i];
            const h2 = hourlyData[i+1] || 0;
            const sum = h1 + h2;
            const height = (sum / (maxHourly * 2)) * 100;
            chartHTML += `
                <div class="flex flex-col justify-end items-center h-32 flex-1 group relative">
                    <div class="w-full bg-gradient-to-t from-primary to-secondary rounded-t-lg transition-all duration-500 ease-out shadow-sm" style="height: ${height}%; opacity: ${sum > 0 ? '1' : '0.2'}"></div>
                    <span class="text-[12px] font-[500] opacity-65 text-on-surface-variant mt-2">${String(i).padStart(2,'0')}</span>
                    ${sum > 0 ? `<div class="absolute -top-6 bg-surface text-on-surface text-[12px] font-[500] opacity-65 px-2 py-1 rounded shadow-md border border-black/5 opacity-0 group-hover:opacity-100 transition-opacity font-bold">${sum}dk</div>` : ''}
                </div>
            `;
        }

        const content = `
            <div class="flex flex-col gap-6 w-full pb-6">
                <!-- Top Hero Graphic -->
                <div class="glass-panel rounded-[32px] p-6 relative overflow-hidden shadow-xl border border-white/50 text-center">
                    <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/10 to-secondary/10 pointer-events-none"></div>
                    <div class="relative z-10 flex flex-col items-center justify-center">
                        <div class="w-24 h-24 relative mb-4">
                            <svg class="w-full h-full -rotate-90 drop-shadow-md" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(124,52,177,0.1)" stroke-width="8"></circle>
                                <circle cx="50" cy="50" r="45" fill="none" stroke="url(#gradient)" stroke-width="8" stroke-dasharray="282.7" stroke-dashoffset="${282.7 - (282.7 * stats.score) / 100}" class="transition-all duration-1000 ease-out" stroke-linecap="round"></circle>
                                <defs>
                                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stop-color="var(--color-primary)" />
                                        <stop offset="100%" stop-color="var(--color-secondary)" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <div class="absolute inset-0 flex flex-col items-center justify-center">
                                <span class="text-[34px] font-[700] leading-tight text-on-surface leading-noneer">${stats.score}</span>
                            </div>
                        </div>
                        <h2 class="text-[22px] font-[700] text-on-surface mb-1">Günlük Performans</h2>
                        <p class="text-[13px] font-[400] opacity-70 text-on-surface-variant font-medium">Hedeflerine ulaşma oranın ${stats.percentage}%</p>
                    </div>
                </div>

                <!-- 2-Column Grid -->
                <div class="grid grid-cols-2 gap-3">
                    <div class="glass-panel rounded-[24px] p-4 border border-white/50 shadow-sm flex flex-col gap-1">
                        <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-1">
                            <span class="material-symbols-outlined text-[18px]">timer</span>
                        </div>
                        <span class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider">Pomodoro</span>
                        <span class="text-[20px] font-bold text-on-surface">${stats.completedPomodoros} Adet</span>
                    </div>
                    <div class="glass-panel rounded-[24px] p-4 border border-white/50 shadow-sm flex flex-col gap-1">
                        <div class="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center text-secondary mb-1">
                            <span class="material-symbols-outlined text-[18px]">local_fire_department</span>
                        </div>
                        <span class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider">Kazanılan XP</span>
                        <span class="text-[20px] font-bold text-on-surface">+${stats.gainedXP}</span>
                    </div>
                </div>

                <!-- Hourly Chart -->
                <div class="glass-panel rounded-3xl p-5 border border-white/50 shadow-sm">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-[17px] font-[600] text-on-surface uppercase tracking-wider">Odaklanma Dağılımı</h3>
                        <span class="text-[12px] font-[500] opacity-65 text-on-surface-variant">Saatlik (Dk)</span>
                    </div>
                    <div class="flex items-end gap-1 px-1">
                        ${chartHTML}
                    </div>
                </div>

                <!-- Tasks Summary -->
                <div class="glass-panel rounded-3xl p-5 border border-white/50 shadow-sm flex flex-col gap-3">
                    <h3 class="text-[17px] font-[600] text-on-surface uppercase tracking-wider mb-2">Görev Özeti</h3>
                    
                    <div class="flex items-center justify-between p-3 rounded-[24px] bg-black/5 border border-white/40">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                <span class="material-symbols-outlined text-[16px]">check_circle</span>
                            </div>
                            <span class="text-[17px] font-[600] text-on-surface">Tamamlananlar</span>
                        </div>
                        <span class="text-[18px] font-[600] text-on-surface">${stats.completedTasks}</span>
                    </div>
                    
                    ${stats.completedTaskNames.length > 0 ? `
                        <div class="pl-12 flex flex-wrap gap-2 mb-2">
                            ${stats.completedTaskNames.map(n => `<span class="text-[12px] font-[500] opacity-65 text-on-surface-variant bg-surface-solid px-2 py-1 rounded-md border border-black/5 shadow-sm">${_escapeHtml(n)}</span>`).join('')}
                        </div>
                    ` : ''}

                    <div class="flex items-center justify-between p-3 rounded-[24px] bg-black/5 border border-white/40">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
                                <span class="material-symbols-outlined text-[16px]">pending_actions</span>
                            </div>
                            <span class="text-[17px] font-[600] text-on-surface">Kalan Görevler</span>
                        </div>
                        <span class="text-[18px] font-[600] text-on-surface">${stats.totalTasks - stats.completedTasks}</span>
                    </div>
                    
                    ${stats.uncompletedTasks.length > 0 ? `
                        <div class="pl-12 flex flex-wrap gap-2">
                            ${stats.uncompletedTasks.map(t => `<span class="text-[12px] font-[500] opacity-65 text-on-surface-variant bg-surface-solid px-2 py-1 rounded-md border border-black/5 shadow-sm">${_escapeHtml(t.name)}</span>`).join('')}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        Modal.show({ title: 'Günlük Performans', content });
    }

    return { mount, unmount, render };
})();


