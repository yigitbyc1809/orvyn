/* ============================================
   ORVYN — Progress / Statistics Page (Futory Style)
   ============================================ */

const ProgressPage = (() => {
    'use strict';

    let _activeTab = 'stats'; // 'stats' or 'achievements'
    let _achievementFilter = 'all';

    function mount() {
        // If navigated directly to achievements
        if (window.location.hash.includes('achievements')) {
            _activeTab = 'achievements';
        }
        OrvynHeader.show();
        OrvynHeader.render('İstatistikler');
        render();
    }

    function unmount() {
        _activeTab = 'stats'; // Reset on unmount
    }

    function render() {
        const content = document.getElementById('page-content');
        if (!content) return;

        content.innerHTML = `
            <div class="pb-32 w-full min-h-screen pt-4">
                <!-- Header logic handled globally -->
                
                <!-- Tab Navigation -->
                <div class="flex bg-black/5 rounded-[20px] p-1 mt-4 mb-4 shadow-inner relative z-10">
                    <button class="flex-1 py-2.5 rounded-[16px] text-[13px] font-[400] opacity-70 font-bold transition-all ${
                        _activeTab === 'stats' 
                        ? 'bg-surface-solid text-primary shadow-sm border border-black/5' 
                        : 'text-on-surface-variant hover:text-on-surface'
                    }" id="tab-stats">İstatistikler</button>
                    <button class="flex-1 py-2.5 rounded-[16px] text-[13px] font-[400] opacity-70 font-bold transition-all ${
                        _activeTab === 'achievements' 
                        ? 'bg-surface-solid text-primary shadow-sm border border-black/5' 
                        : 'text-on-surface-variant hover:text-on-surface'
                    }" id="tab-achievements">Başarımlar</button>
                </div>
            </div>

            <div class="pb-20" id="tab-content">
                ${_activeTab === 'stats' ? _renderStatsTab() : _renderAchievementsTab()}
            </div>
        `;

        _bindEvents();
    }

    function _renderStatsTab() {
        const stats = OrvynStats.calculateWeeklyStats();
        const streaks = OrvynStore.calculateStreak();
        const completionRate = stats.completionPercent || 0;
        
        return `
            <div class="px-4 text-[15px] font-[400] opacity-80 text-on-surface-variant mb-6 font-medium">
                Son 30 günlük verileriniz
            </div>

            <!-- Weekly Completion Chart -->
            <div class="glass-panel rounded-[24px] p-6 mb-4 border border-white/50 shadow-sm">
                <div class="flex justify-between mb-4">
                    <div class="text-[17px] font-semibold text-on-surface">Haftalık Tamamlama</div>
                    <div class="text-[17px] font-[600] text-primary">+12%</div>
                </div>
                ${_renderWeeklyChart()}
            </div>

            <!-- Big Stats Row -->
            <div class="grid grid-cols-2 gap-4 px-1 mb-4">
                <div class="glass-panel rounded-[24px] p-6 border border-white/50 shadow-sm">
                    <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
                        <span class="material-symbols-outlined text-[20px]">schedule</span>
                    </div>
                    <div class="text-3xl font-bold text-on-surface">${Math.floor(stats.totalFocusMinutes / 60)}s ${stats.totalFocusMinutes % 60}d</div>
                    <div class="text-[13px] font-[400] opacity-70 text-on-surface-variant mt-1 font-semibold">Odaklanma Süresi</div>
                </div>
                <div class="glass-panel rounded-[24px] p-6 border border-white/50 shadow-sm">
                    <div class="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary mb-3">
                        <span class="material-symbols-outlined text-[20px]">check_circle</span>
                    </div>
                    <div class="text-3xl font-bold text-on-surface">%${completionRate}</div>
                    <div class="text-[13px] font-[400] opacity-70 text-on-surface-variant mt-1 font-semibold">Tamamlama Oranı</div>
                    <div class="w-full h-1.5 bg-black/5 rounded-full overflow-hidden mt-3">
                        <div class="h-full bg-secondary rounded-full" style="width: ${completionRate}%"></div>
                    </div>
                </div>
            </div>

            <!-- Heatmap -->
            <div class="glass-panel rounded-[24px] p-6 mb-4 border border-white/50 shadow-sm">
                <div class="text-[17px] font-semibold text-on-surface mb-4">Aktivite Haritası</div>
                ${_renderHeatmap()}
            </div>

            <!-- Badge Card -->
            <div class="glass-panel rounded-[24px] p-6 mb-4 text-center border border-white/50 shadow-sm">
                <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-3">
                    <span class="material-symbols-outlined text-[24px]">stars</span>
                </div>
                <div class="text-[17px] font-semibold text-on-surface mb-1">İstikrar Ustası</div>
                <div class="text-[13px] font-[400] opacity-70 text-on-surface-variant leading-relaxed">Üst üste 5 gün boyunca günlük hedeflerinize ulaştınız! Harika çalışmaya devam edin.</div>
            </div>
            
            <!-- Streak -->
            <div class="px-4 mb-6">
                <div class="glass-panel rounded-[24px] p-6 border border-white/50 flex items-center gap-4 shadow-sm">
                    <div class="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 border border-orange-500/10">
                        <span class="material-symbols-outlined text-[20px]">local_fire_department</span>
                    </div>
                    <div>
                        <div class="text-[13px] font-[400] opacity-70 text-on-surface-variant font-semibold">En Uzun Seri</div>
                        <div class="text-xl font-bold text-on-surface">${streaks.longest} gün</div>
                    </div>
                </div>
            </div>
        `;
    }

    function _renderAchievementsTab() {
        if (typeof AchievementsData === 'undefined') {
            return `<div class="p-6 text-center text-on-surface-variant">Başarımlar yüklenemedi.</div>`;
        }

        const profile = OrvynStore.getProfile();
        const badges = profile.badges || [];
        const categories = AchievementsData.getByCategory();
        
        let filterHtml = `
            <section class="mb-4 px-4 overflow-x-auto hide-scrollbar">
                <div class="flex space-x-2 min-w-max pb-1">
                    <button class="filter-chip rounded-full px-4 py-2 text-[17px] font-[600] transition-all ${_achievementFilter === 'all' ? 'bg-primary text-white shadow-sm' : 'glass-panel text-on-surface-variant shadow-sm border border-white/50'}" data-filter="all">Tümü</button>
                    ${Object.keys(categories).map(catKey => {
                        const cat = categories[catKey];
                        const isActive = _achievementFilter === catKey;
                        return `<button class="filter-chip rounded-full px-4 py-2 text-[17px] font-[600] transition-all ${isActive ? 'bg-primary text-white shadow-sm' : 'glass-panel text-on-surface-variant shadow-sm border border-white/50'}" data-filter="${catKey}">${cat.title}</button>`;
                    }).join('')}
                </div>
            </section>
        `;

        let listHtml = '<div class="grid grid-cols-1 gap-3 px-4 pb-6">';
        let achievementsToShow = AchievementsData.getAll();
        
        if (_achievementFilter !== 'all') {
            achievementsToShow = achievementsToShow.filter(a => a.category === _achievementFilter);
        }

        achievementsToShow.sort((a, b) => {
            const hasA = badges.includes(a.id) ? 1 : 0;
            const hasB = badges.includes(b.id) ? 1 : 0;
            if (hasA !== hasB) return hasB - hasA;
            
            const rarityOrder = { 'mythic': 5, 'legendary': 4, 'epic': 3, 'rare': 2, 'common': 1 };
            return (rarityOrder[b.rarity] || 1) - (rarityOrder[a.rarity] || 1);
        });

        const earnedCount = achievementsToShow.filter(a => badges.includes(a.id)).length;
        const totalCount = achievementsToShow.length;
        const progressPct = totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0;

        // Progress header
        listHtml += `
            <div class="glass-panel p-4 rounded-[24px] mb-2 flex items-center justify-between border border-primary/20">
                <div class="text-left">
                    <div class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider">İlerleme</div>
                    <div class="text-[18px] font-[600] text-primary">${earnedCount} / ${totalCount}</div>
                </div>
                <div class="w-12 h-12 rounded-full border-4 border-primary/20 flex items-center justify-center relative">
                    <div class="text-[12px] font-[500] opacity-65 text-primary">%${progressPct}</div>
                </div>
            </div>
        `;

        achievementsToShow.forEach(ach => {
            const isUnlocked = badges.includes(ach.id);
            let rarityColor = 'text-gray-500';
            let rarityBg = 'bg-gray-500/10';
            let rarityBorder = 'border-black/5';
            
            if (isUnlocked) {
                if (ach.rarity === 'legendary') { rarityColor = 'text-yellow-500'; rarityBg = 'bg-yellow-500/10'; rarityBorder = 'border-yellow-500/30'; }
                else if (ach.rarity === 'epic') { rarityColor = 'text-purple-500'; rarityBg = 'bg-purple-500/10'; rarityBorder = 'border-purple-500/30'; }
                else if (ach.rarity === 'rare') { rarityColor = 'text-blue-500'; rarityBg = 'bg-blue-500/10'; rarityBorder = 'border-blue-500/30'; }
                else { rarityColor = 'text-green-500'; rarityBg = 'bg-green-500/10'; rarityBorder = 'border-green-500/30'; }
            }

            listHtml += `
                <div class="glass-panel p-4 rounded-[20px] flex gap-4 items-center border ${rarityBorder} ${!isUnlocked ? 'opacity-60 grayscale' : ''} transition-all shadow-sm">
                    <div class="w-12 h-12 rounded-full ${rarityBg} ${rarityColor} flex items-center justify-center flex-shrink-0 text-[24px]">
                        ${isUnlocked ? `<span class="material-symbols-outlined">${ach.icon}</span>` : '🔒'}
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex justify-between items-start mb-1">
                            <h4 class="font-bold text-[15px] font-[400] opacity-80 text-on-surface line-clamp-1">${ach.title}</h4>
                            <span class="text-[12px] font-[500] opacity-65 uppercase tracking-wider px-2 py-0.5 rounded-md ${rarityBg} ${rarityColor}">${ach.rarity}</span>
                        </div>
                        <p class="text-[12px] font-[500] opacity-65 text-on-surface-variant leading-tight">${ach.description}</p>
                    </div>
                </div>
            `;
        });
        listHtml += '</div>';

        return filterHtml + listHtml;
    }

    function _renderWeeklyChart() {
        const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
        const data = [40, 70, 50, 90, 60, 30, 80]; 
        const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

        let html = '<div class="flex items-end justify-between h-20 gap-2">';
        
        days.forEach((day, i) => {
            const h = data[i];
            const isToday = i === todayIdx;
            
            html += `
                <div class="flex flex-col items-center gap-1.5 flex-1">
                    <div class="w-full rounded-md min-h-[8px] transition-all duration-300 ${isToday ? 'bg-primary' : 'bg-primary/20'}" style="height: ${h}px;"></div>
                    <div class="text-[12px] font-[500] opacity-65 ${isToday ? 'text-on-surface font-bold' : 'text-on-surface/40'}">${day}</div>
                </div>
            `;
        });
        
        html += '</div>';
        return html;
    }

    function _renderHeatmap() {
        let cells = '';
        for (let i = 0; i < 28; i++) {
            const level = Math.floor(Math.random() * 5);
            let intensityClass = 'bg-white/5';
            if (level === 1) intensityClass = 'bg-primary/10';
            if (level === 2) intensityClass = 'bg-primary/30';
            if (level === 3) intensityClass = 'bg-primary/60';
            if (level === 4) intensityClass = 'bg-primary';

            cells += `<div class="aspect-square rounded-md ${intensityClass}"></div>`;
        }

        return `
            <div class="grid grid-cols-7 gap-1">
                ${cells}
            </div>
            <div class="flex items-center gap-2 mt-4 text-[12px] font-[500] opacity-65 text-on-surface/40">
                <span>Az</span>
                <div class="flex gap-1">
                    <div class="w-3 h-3 rounded bg-white/5"></div>
                    <div class="w-3 h-3 rounded bg-primary/10"></div>
                    <div class="w-3 h-3 rounded bg-primary/30"></div>
                    <div class="w-3 h-3 rounded bg-primary/60"></div>
                    <div class="w-3 h-3 rounded bg-primary"></div>
                </div>
                <span>Çok</span>
            </div>
        `;
    }

    function _bindEvents() {
        document.getElementById('back-to-home')?.addEventListener('click', () => {
            OrvynApp.navigate('home');
        });
        
        document.getElementById('tab-stats')?.addEventListener('click', () => {
            _activeTab = 'stats';
            render();
        });

        document.getElementById('tab-achievements')?.addEventListener('click', () => {
            _activeTab = 'achievements';
            render();
        });

        document.querySelectorAll('.filter-chip').forEach(btn => {
            btn.addEventListener('click', (e) => {
                _achievementFilter = e.target.dataset.filter;
                render();
            });
        });
    }

    return { mount, unmount, render };
})();
