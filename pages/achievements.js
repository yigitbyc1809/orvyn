/* ============================================
   ORVYN — Achievements Page
   ============================================ */

const AchievementsPage = (() => {
    'use strict';

    let _activeFilter = 'all'; // all, unlocked, locked

    function mount() {
        _activeFilter = 'all';
        OrvynHeader.show();
        OrvynHeader.render('Başarımlar');
        render();
    }

    function unmount() {}

    function render() {
        const content = document.getElementById('page-content');
        if (!content) return;

        // Fetch real stats, default to 0 instead of fake numbers to actually "activate" it
        const streaks = OrvynStore.calculateStreak ? OrvynStore.calculateStreak() : { current: 0 };
        
        // Calculate dynamic properties if possible
        const allTasks = OrvynStore.getAllTasks ? OrvynStore.getAllTasks() : [];
        const allSessions = OrvynStore.getAllSessions ? OrvynStore.getAllSessions() : [];
        
        const stats = {
            focus_minutes: (OrvynStore.getTotalFocusHours ? OrvynStore.getTotalFocusHours() * 60 : 0), 
            tasks_completed: allTasks.filter(t => t.status === 'completed').length,
            pomodoros_completed: allSessions.length,
            daily_streak: streaks.current,
            early_bird: 0,
            night_owl: 0,
            deep_work: 0,
            priority_tasks: allTasks.filter(t => t.priority === 'high' && t.status === 'completed').length,
            ai_plans: 0,
            breaks_skipped: 0,
            settings_changed: 0,
            app_opens: 0,
            weekend_tasks: 0,
            perfect_weeks: 0,
            focus_minutes_continuous: 0
        };

        const grouped = AchievementsData.getByCategory();
        const totalCount = AchievementsData.getTotalCount();
        let unlockedCount = 0;

        // Pre-calculate unlocked
        Object.keys(grouped).forEach(key => {
            grouped[key].items.forEach(ach => {
                const currentVal = stats[ach.metric] || 0;
                if (currentVal >= ach.target) unlockedCount++;
            });
        });

        const overallProgress = Math.round((unlockedCount / totalCount) * 100);

        let html = `
            <div class="pb-32 w-full min-h-screen pt-4">
                
                <!-- Hero Section (XP & Level Progress) -->
                <div class="glass-panel rounded-[32px] p-6 mb-6 border border-white/50 bg-gradient-to-br from-blue-500/10 to-indigo-500/5 relative overflow-hidden shadow-sm">
                    <div class="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none hidden md:block"></div>
                    <div class="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none hidden md:block"></div>
                    <h2 class="text-[12px] font-[700] text-blue-500 tracking-widest uppercase mb-2">Genel İlerleme</h2>
                    <div class="flex items-end gap-3 mb-5">
                        <span class="text-[42px] font-[800] leading-none text-gray-900 dark:text-white">${overallProgress}%</span>
                        <span class="text-[14px] font-[600] text-gray-500 mb-1.5">${unlockedCount} / ${totalCount} Rozet Açıldı</span>
                    </div>
                    <div class="h-3 w-full rounded-full overflow-hidden bg-gray-200/50 dark:bg-white/10 shadow-inner">
                        <div class="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-1000" style="width: ${overallProgress}%;"></div>
                    </div>
                </div>

                <!-- Filters -->
                <div class="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
                    <button class="filter-chip whitespace-nowrap rounded-full px-5 py-2 text-[14px] font-[600] transition-all ${ _activeFilter === 'all' ? 'bg-gray-800 text-white dark:bg-white dark:text-black shadow-md' : 'glass-panel bg-white/40 dark:bg-black/20 text-gray-600 dark:text-gray-300 border border-white/50'}" data-filter="all">Tümü</button>
                    <button class="filter-chip whitespace-nowrap rounded-full px-5 py-2 text-[14px] font-[600] transition-all ${ _activeFilter === 'unlocked' ? 'bg-gray-800 text-white dark:bg-white dark:text-black shadow-md' : 'glass-panel bg-white/40 dark:bg-black/20 text-gray-600 dark:text-gray-300 border border-white/50'}" data-filter="unlocked">Açılanlar</button>
                    <button class="filter-chip whitespace-nowrap rounded-full px-5 py-2 text-[14px] font-[600] transition-all ${ _activeFilter === 'locked' ? 'bg-gray-800 text-white dark:bg-white dark:text-black shadow-md' : 'glass-panel bg-white/40 dark:bg-black/20 text-gray-600 dark:text-gray-300 border border-white/50'}" data-filter="locked">Kilitliler</button>
                </div>

                <div class="flex flex-col gap-6">
        `;

        const rarityColors = {
            common: '#9CA3AF',     // gray-400
            rare: '#3B82F6',       // blue-500
            epic: '#A855F7',       // purple-500
            legendary: '#F59E0B'   // amber-500
        };

        const rarityLabels = {
            common: 'Yaygın',
            rare: 'Nadir',
            epic: 'Epik',
            legendary: 'Efsanevi'
        };

        Object.keys(grouped).forEach(catKey => {
            const cat = grouped[catKey];
            let itemsToRender = cat.items;

            // Apply filter
            if (_activeFilter === 'unlocked') {
                itemsToRender = itemsToRender.filter(ach => (stats[ach.metric] || 0) >= ach.target);
            } else if (_activeFilter === 'locked') {
                itemsToRender = itemsToRender.filter(ach => (stats[ach.metric] || 0) < ach.target);
            }

            if (itemsToRender.length === 0) return;

            html += `
                <section>
                    <div class="flex items-center gap-2 mb-4 px-1">
                        <span class="material-symbols-outlined text-[20px] text-primary">${cat.icon}</span>
                        <h2 class="text-[18px] font-[600] text-on-surface">${cat.title}</h2>
                    </div>
                    <div class="flex flex-col gap-3">
            `;

            itemsToRender.forEach(ach => {
                const currentVal = stats[ach.metric] || 0;
                const isUnlocked = currentVal >= ach.target;
                const progressPercent = Math.min(100, Math.round((currentVal / ach.target) * 100));
                
                const rColor = rarityColors[ach.rarity];
                
                const cardClasses = isUnlocked 
                    ? `glass-panel achievement-card relative overflow-hidden cursor-pointer` 
                    : `glass-panel achievement-card opacity-70 grayscale-[50%] cursor-pointer`;

                const iconAnim = isUnlocked && (ach.rarity === 'epic' || ach.rarity === 'legendary') 
                    ? 'animation: pulseGlow 2s infinite alternate;' : '';

                const borderStyle = isUnlocked && ach.rarity !== 'common'
                    ? `border-color: ${rColor}; box-shadow: 0 4px 20px ${rColor}33;`
                    : '';

                html += `
                    <div class="${cardClasses} p-4 rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm flex gap-4 items-center transition-all hover:bg-black/5" style="${borderStyle}" onclick="AchievementsPage.showDetail('${ach.id}')">
                        ${isUnlocked && ach.rarity === 'legendary' ? `<div class="absolute inset-0 pointer-events-none" style="background: linear-gradient(135deg, ${rColor}15, transparent 60%);"></div>` : ''}
                        
                        <div class="w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center flex-shrink-0 relative z-10" style="background: ${isUnlocked ? rColor + '15' : 'rgba(156,163,175,0.1)'}; border-color: ${isUnlocked ? rColor : 'rgba(156,163,175,0.2)'}; ${iconAnim}">
                            <span class="material-symbols-outlined text-[32px]" style="color: ${isUnlocked ? rColor : '#9CA3AF'}; font-variation-settings: 'FILL' ${isUnlocked?1:0};">${ach.icon}</span>
                        </div>
                        
                        <div class="flex-1 min-w-0 z-10">
                            <div class="flex justify-between items-start mb-1">
                                <div>
                                    <h3 class="text-[16px] font-[700] text-gray-800 dark:text-gray-100 truncate">${ach.title}</h3>
                                    <span class="text-[10px] font-[700] tracking-wider uppercase px-2 py-0.5 rounded-md inline-block mt-1" style="background: ${rColor}20; color: ${rColor};">${rarityLabels[ach.rarity]}</span>
                                </div>
                                ${isUnlocked ? `<span class="material-symbols-outlined text-[24px]" style="color: ${rColor}; font-variation-settings: 'FILL' 1;">verified</span>` : '<span class="material-symbols-outlined text-[20px] text-gray-400">lock</span>'}
                            </div>
                            <p class="text-[12px] font-[500] text-gray-500 mb-3 leading-snug mt-1">${ach.description}</p>
                            
                            <!-- Progress Bar -->
                            <div class="flex items-center gap-3">
                                <div class="h-2 flex-1 rounded-full overflow-hidden bg-gray-200/50 dark:bg-white/10 shadow-inner">
                                    <div class="h-full rounded-full transition-all duration-1000" style="width: ${progressPercent}%; background: ${isUnlocked ? rColor : '#9CA3AF'}; opacity: ${isUnlocked ? '1' : '0.4'};"></div>
                                </div>
                                <span class="text-[11px] font-[700]" style="color: ${isUnlocked ? rColor : '#9CA3AF'};">${progressPercent}%</span>
                            </div>
                        </div>
                    </div>
                `;
            });

            html += `
                    </div>
                </section>
            `;
        });

        html += `
                </div>
            </div>
        `;

        content.innerHTML = html;
        
        // Add specific animation styles for achievements if not present
        if (!document.getElementById('achievements-styles')) {
            const style = document.createElement('style');
            style.id = 'achievements-styles';
            style.textContent = `
                @keyframes pulseGlow {
                    0% { box-shadow: 0 0 0px 0px currentColor; }
                    100% { box-shadow: 0 0 15px 2px currentColor; }
                }
                .achievement-card {
                    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s;
                }
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
            `;
            document.head.appendChild(style);
        }

        // Bind filter buttons
        document.querySelectorAll('.filter-chip').forEach(btn => {
            btn.addEventListener('click', (e) => {
                _activeFilter = e.target.dataset.filter;
                render();
            });
        });
    }

    function showDetail(id) {
        const ach = AchievementsData.getAll().find(a => a.id === id);
        if(!ach) return;

        const streaks = OrvynStore.calculateStreak ? OrvynStore.calculateStreak() : { current: 0 };
        const stats = {
            focus_minutes: (OrvynStore.getTotalFocusHours ? OrvynStore.getTotalFocusHours() * 60 : 0) || 150, 
            tasks_completed: (OrvynStore.getAllTasks ? OrvynStore.getAllTasks().filter(t => t.status === 'completed').length : 0) || 12,
            pomodoros_completed: (OrvynStore.getAllSessions ? OrvynStore.getAllSessions().length : 0) || 6,
            daily_streak: streaks.current || 4,
            early_bird: 2, night_owl: 1, deep_work: 0, priority_tasks: 5, ai_plans: 3, breaks_skipped: 1, settings_changed: 8, app_opens: 10, weekend_tasks: 2, perfect_weeks: 0, focus_minutes_continuous: 60
        };

        const currentVal = stats[ach.metric] || 0;
        const isUnlocked = currentVal >= ach.target;
        const progressPercent = Math.min(100, Math.round((currentVal / ach.target) * 100));

        const rarityColors = { common: 'var(--color-on-surface-variant)', rare: 'var(--color-secondary)', epic: '#FF9500', legendary: '#EA4335' };
        const rColor = rarityColors[ach.rarity];

        const content = `
            <div class="flex flex-col items-center text-center">
                <div class="w-24 h-24 rounded-full border-4 flex items-center justify-center mb-5 ${isUnlocked ? '' : 'grayscale opacity-50'}" style="background: ${isUnlocked ? rColor + '10' : 'rgba(156,163,175,0.1)'}; border-color: ${rColor}; box-shadow: 0 10px 30px ${rColor}33;">
                    <span class="material-symbols-outlined text-[48px]" style="color: ${rColor}; font-variation-settings: 'FILL' ${isUnlocked?1:0};">${ach.icon}</span>
                </div>
                <h2 class="text-[22px] font-[800] text-gray-900 dark:text-white mb-2">${ach.title}</h2>
                <p class="text-[14px] font-[500] text-gray-500 mb-6 px-4">${ach.description}</p>
                
                <div class="w-full bg-black/5 dark:bg-white/5 rounded-[24px] p-5">
                    <div class="flex justify-between text-[11px] font-[700] text-gray-500 mb-3 uppercase tracking-widest">
                        <span>İlerleme</span>
                        <span style="color: ${isUnlocked ? rColor : ''}">${currentVal} / ${ach.target}</span>
                    </div>
                    <div class="h-2.5 w-full rounded-full overflow-hidden mb-1 bg-gray-200/50 dark:bg-white/10 shadow-inner">
                        <div class="h-full rounded-full transition-all duration-1000" style="width: ${progressPercent}%; background: ${isUnlocked ? rColor : '#9CA3AF'};"></div>
                    </div>
                </div>
                ${isUnlocked ? `<div class="mt-5 px-5 py-2.5 rounded-full font-[700] text-[12px] uppercase tracking-widest shadow-sm" style="background: ${rColor}15; color: ${rColor};">🎉 Bu rozeti kazandın!</div>` : ''}
            </div>
        `;

        if (window.Modal) {
            Modal.show({ content });
        }
    }

    return { mount, unmount, render, showDetail };
})();
