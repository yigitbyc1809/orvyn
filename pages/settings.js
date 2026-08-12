/* ============================================
   ORVYN — Settings Page
   ============================================ */

const SettingsPage = (() => {
    'use strict';

    function mount() {
        OrvynHeader.hide();
        render();
    }

    function unmount() {
        OrvynHeader.show();
    }

    function render() {
        const content = document.getElementById('page-content');
        if (!content) return;

        const profile = OrvynStore.getProfile();
        const settings = OrvynStore.getSettings();
        const streaks = OrvynStore.calculateStreak();
        const totalHours = OrvynStore.getTotalFocusHours() || 0;

        // Gamification
        const levelInfo = OrvynStore.getLevelInfo();
        const totalBadges = (profile.badges || []).length;
        
        let rarestBadgeHtml = '';
        if (typeof AchievementsData !== 'undefined' && profile.badges && profile.badges.length > 0) {
            const allAch = AchievementsData.getAll();
            const earned = allAch.filter(a => profile.badges.includes(a.id));
            const rarityOrder = { 'mythic': 5, 'legendary': 4, 'epic': 3, 'rare': 2, 'common': 1 };
            earned.sort((a, b) => (rarityOrder[b.rarity] || 1) - (rarityOrder[a.rarity] || 1));
            const rarest = earned[0];
            
            let colorClass = 'text-gray-500 bg-gray-500/10 border-black/5';
            if (rarest) {
                if (rarest.rarity === 'legendary') colorClass = 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.3)]';
                else if (rarest.rarity === 'epic') colorClass = 'text-purple-500 bg-purple-500/10 border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.2)]';
                else if (rarest.rarity === 'rare') colorClass = 'text-blue-500 bg-blue-500/10 border-blue-500/30';
                
                rarestBadgeHtml = `
                    <div class="mt-4 px-6 w-full">
                        <div class="glass-panel p-3 rounded-[24px] flex items-center gap-3 border ${colorClass}">
                            <div class="w-10 h-10 rounded-full glass-panel/20 flex items-center justify-center flex-shrink-0 backdrop-blur-md">
                                <span class="material-symbols-outlined text-[24px]">${rarest.icon}</span>
                            </div>
                            <div class="text-left flex-1 min-w-0">
                                <div class="text-[12px] font-[500] opacity-65 uppercase tracking-wider opacity-80 line-clamp-1">${I18n.t('settings.rarest_badge')}</div>
                                <div class="text-[13px] font-[400] opacity-70 font-bold leading-tight line-clamp-1">${rarest.title}</div>
                            </div>
                        </div>
                    </div>
                `;
            }
        }

        const username = (profile.username && profile.username !== 'Kullanıcı') ? profile.username : I18n.t('settings.guest');
        const bio = profile.bio || I18n.t('settings.default_bio');
        const avatar = profile.avatar || 'profile_avatar.png';
        const streakVal = streaks.current || 0;
        const totalHoursVal = totalHours || 0;

        // --- Real Stats Calculation ---
        
        // 1. Daily Target
        let dailyPomodoroCount = 0;
        let dailyTarget = settings.pomodorosUntilLongBreak || 4; // Using pomodorosUntilLongBreak as a target if dailyTarget isn't explicitly defined
        if (typeof OrvynStats !== 'undefined') {
            const dailyStats = OrvynStats.calculateDailyStats(OrvynStore.getToday());
            dailyPomodoroCount = dailyStats.pomodoroCount || 0;
        } else {
            // fallback
            const todaySessions = OrvynStore.getSessionsByDate(OrvynStore.getToday());
            const focusMinutes = todaySessions.filter(s => s.status === 'completed' || s.status === 'partial').reduce((sum, s) => sum + (s.duration || 0), 0);
            dailyPomodoroCount = Math.floor(focusMinutes / 25);
        }
        const dailyProgress = Math.min((dailyPomodoroCount / dailyTarget) * 100, 100);

        // 2. Weekly Chart
        let weeklyChartHtml = '';
        if (typeof OrvynStats !== 'undefined') {
            const weeklyStats = OrvynStats.calculateWeeklyStats();
            const days = weeklyStats.dailyBreakdown || [];
            
            // Map Mon-Sun properly
            // calculateWeeklyStats starts from Monday
            let maxFocus = 1;
            days.forEach(d => { if(d.totalFocusMinutes > maxFocus) maxFocus = d.totalFocusMinutes; });
            
            const dayNames = ['Pzt', 'Sal', 'Çrş', 'Prş', 'Cum', 'Cmt', 'Paz'];
            const todayIdx = (new Date().getDay() + 6) % 7; // 0 for Monday, 6 for Sunday
            
            let barsHtml = '';
            let labelsHtml = '';
            
            days.forEach((dayStat, idx) => {
                const heightPercent = Math.max((dayStat.totalFocusMinutes / maxFocus) * 100, 10); // min 10% for visibility
                const isToday = idx === todayIdx;
                const barClass = isToday ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]' : 'bg-orange-500/30';
                const labelClass = isToday ? 'font-bold text-orange-500' : '';
                
                barsHtml += `<div class="w-2.5 ${barClass} rounded-t-sm" style="height: ${heightPercent}%"></div>`;
                labelsHtml += `<span class="${labelClass}">${dayNames[idx]}</span>`;
            });
            
            weeklyChartHtml = `
                <div class="flex-1 flex items-end justify-between gap-1 mb-2 px-1 h-[70px]">
                    ${barsHtml}
                </div>
                <div class="flex items-center justify-between px-0.5 text-[8.5px] text-gray-400">
                    ${labelsHtml}
                </div>
            `;
        }

        // 3. Insight
        let insightHtml = '<p class="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed z-10 relative">Henüz yeterli veri yok. Odaklanmaya başla!</p>';
        if (typeof OrvynStats !== 'undefined') {
            const todayStats = OrvynStats.calculateDailyStats(OrvynStore.getToday());
            let yesterdayDate = new Date();
            yesterdayDate.setDate(yesterdayDate.getDate() - 1);
            const yDateStr = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;
            const yesterdayStats = OrvynStats.calculateDailyStats(yDateStr);
            
            const diff = todayStats.totalFocusMinutes - yesterdayStats.totalFocusMinutes;
            let diffText = "";
            if (diff > 0) diffText = `Düne göre <strong class="text-gray-800 dark:text-white">${diff} dk</strong> daha fazla odaklandın.`;
            else if (diff < 0) diffText = `Düne göre <strong class="text-gray-800 dark:text-white">${Math.abs(diff)} dk</strong> daha az odaklandın.`;
            else diffText = `Bugün <strong class="text-gray-800 dark:text-white">${todayStats.totalFocusMinutes} dk</strong> odaklandın.`;
            
            let bestTimeHtml = "";
            const distribution = OrvynStats.getFocusDistribution(OrvynStore.getToday());
            let bestHour = -1;
            let maxMin = 0;
            for (let h in distribution) {
                if(distribution[h] > maxMin) {
                    maxMin = distribution[h];
                    bestHour = parseInt(h);
                }
            }
            if (bestHour !== -1) {
                const nextHour = String(bestHour + 1).padStart(2, '0');
                const currHour = String(bestHour).padStart(2, '0');
                bestTimeHtml = `<br><br>En verimli saatlerin <strong class="text-gray-800 dark:text-white">${currHour}:00 - ${nextHour}:00</strong> arası.`;
            }
            
            if (todayStats.totalFocusMinutes > 0 || yesterdayStats.totalFocusMinutes > 0) {
                insightHtml = `<p class="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed z-10 relative">${diffText}${bestTimeHtml}</p>`;
            }
        }

        // 4. Recent Badge
        let recentBadgeHtml = '';
        if (typeof AchievementsData !== 'undefined' && profile.badges && profile.badges.length > 0) {
            const allAch = AchievementsData.getAll();
            const lastBadgeId = profile.badges[profile.badges.length - 1]; // Assuming appended sequentially
            const recentBadge = allAch.find(a => a.id === lastBadgeId);
            
            if (recentBadge) {
                let colorClass = 'text-gray-500 bg-gray-500/10';
                if (recentBadge.rarity === 'legendary') colorClass = 'text-yellow-500 bg-yellow-500/10';
                else if (recentBadge.rarity === 'epic') colorClass = 'text-purple-500 bg-purple-500/10';
                else if (recentBadge.rarity === 'rare') colorClass = 'text-blue-500 bg-blue-500/10';
                else if (recentBadge.rarity === 'mythic') colorClass = 'text-red-500 bg-red-500/10';
                
                recentBadgeHtml = `
                    <div class="flex items-center gap-2 mb-3">
                        <div class="w-10 h-10 flex-shrink-0 ${colorClass} rounded-lg flex items-center justify-center">
                            <span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">${recentBadge.icon}</span>
                        </div>
                        <div class="flex flex-col min-w-0">
                            <span class="text-[12px] font-[700] text-gray-800 dark:text-gray-100 truncate">${recentBadge.title}</span>
                            <span class="text-[9px] text-gray-500 truncate">En son kazanılan</span>
                        </div>
                    </div>
                `;
            }
        }
        
        if (!recentBadgeHtml) {
            recentBadgeHtml = `
                <div class="flex items-center gap-2 mb-3">
                    <div class="w-10 h-10 flex-shrink-0 bg-gray-500/10 rounded-lg flex items-center justify-center">
                        <span class="material-symbols-outlined text-gray-500 text-[20px]">lock</span>
                    </div>
                    <div class="flex flex-col min-w-0">
                        <span class="text-[12px] font-[700] text-gray-800 dark:text-gray-100 truncate">Rozet Yok</span>
                        <span class="text-[9px] text-gray-500 truncate">Odaklanıp kazanmaya başla</span>
                    </div>
                </div>
            `;
        }

        content.innerHTML = `
            <div class="settings-page pt-4" style="padding-bottom: 80px;">
                <!-- Top Profile Card -->
                <section class="mb-4">
                    <div class="glass-panel rounded-[32px] p-5 border border-white/50 shadow-sm relative overflow-hidden" style="background: linear-gradient(to bottom right, var(--color-primary-bg), transparent);">
                        <div class="flex items-center gap-4 relative z-10 mb-6">
                            <div id="settings-avatar-btn" class="relative flex-shrink-0 group w-20 h-20 rounded-full overflow-hidden border-2 border-white/50 shadow-md cursor-pointer hover:opacity-80 transition-opacity">
                                <img src="${avatar}" alt="Profil" class="w-full h-full object-cover pointer-events-none">
                                <div class="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white border border-gray-100 flex items-center justify-center shadow-sm">
                                    <span class="material-symbols-outlined text-[14px] text-orange-500">edit</span>
                                </div>
                            </div>
                            
                            <div class="flex-1 min-w-0 flex flex-col justify-center">
                                <h1 class="text-[24px] font-[700] text-gray-800 dark:text-gray-100 leading-tight mb-1">${username}</h1>
                                <p class="text-[12px] font-[400] text-gray-500 dark:text-gray-400 leading-snug mb-2">${bio} ✨</p>
                                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 dark:bg-black/20 border border-white/40 shadow-sm w-max">
                                    <span class="material-symbols-outlined text-[14px] text-primary">eco</span>
                                    <span class="text-[11px] font-[600] text-gray-700 dark:text-gray-200">Seviye ${levelInfo.level} - ${levelInfo.title}</span>
                                </div>
                            </div>
                            
                            <div class="flex flex-col items-center justify-center">
                                <div class="w-14 h-16 bg-white/60 dark:bg-white/10 rounded-2xl flex items-center justify-center border border-white/50 shadow-sm mb-1 relative overflow-hidden">
                                   <div class="absolute inset-0" style="background: var(--color-primary-bg);"></div>
                                   <span class="material-symbols-outlined text-primary text-[28px] z-10" style="font-variation-settings: 'FILL' 1;">star</span>
                                </div>
                                <span class="text-[11px] font-[700] text-primary">${levelInfo.xpIntoLevel} / ${levelInfo.xpRequired} XP</span>
                            </div>
                        </div>

                        <!-- 3 Stats Row in Top Card -->
                        <div class="w-full flex justify-between items-center mb-3 px-2">
                            <div class="flex flex-col items-center">
                                <div class="flex items-center gap-1 mb-0.5">
                                    <span class="material-symbols-outlined text-orange-500 text-[18px]" style="font-variation-settings: 'FILL' 1;">local_fire_department</span>
                                    <span class="text-[18px] font-[700] text-gray-800 dark:text-gray-100">${streakVal}</span>
                                </div>
                                <span class="text-[11px] font-[500] text-gray-500">Günlük Seri</span>
                            </div>
                            <div class="flex flex-col items-center">
                                <div class="flex items-center gap-1 mb-0.5">
                                    <span class="material-symbols-outlined text-orange-400 text-[18px]" style="font-variation-settings: 'FILL' 1;">star</span>
                                    <span class="text-[18px] font-[700] text-gray-800 dark:text-gray-100">${levelInfo.totalXP}</span>
                                </div>
                                <span class="text-[11px] font-[500] text-gray-500">Odak Puanı</span>
                            </div>
                            <div class="flex flex-col items-center">
                                <div class="flex items-center gap-1 mb-0.5">
                                    <span class="material-symbols-outlined text-red-500 text-[18px]" style="font-variation-settings: 'FILL' 1;">target</span>
                                    <span class="text-[18px] font-[700] text-gray-800 dark:text-gray-100">${dailyPomodoroCount} / ${dailyTarget}</span>
                                </div>
                                <span class="text-[11px] font-[500] text-gray-500">Günlük Hedef</span>
                            </div>
                        </div>
                        
                        <!-- Progress Bar Section -->
                        <div class="w-full h-2.5 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden shadow-inner">
                            <div class="h-full bg-orange-500 rounded-full transition-all duration-1000 ease-out" style="width: ${levelInfo.progressPercent}%"></div>
                        </div>
                    </div>
                </section>

                <!-- 3 Mini Stats Grid -->
                <section class="mb-4">
                    <div class="grid grid-cols-3 gap-3">
                        <div class="glass-panel rounded-[24px] p-4 flex flex-col items-start border border-white/50 shadow-sm bg-white/40 dark:bg-black/20">
                            <div class="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center mb-2">
                                <span class="material-symbols-outlined text-orange-500 text-[20px]" style="font-variation-settings: 'FILL' 1;">local_fire_department</span>
                            </div>
                            <div class="flex items-end gap-1 mb-1">
                                <span class="text-[20px] font-[700] text-gray-800 dark:text-gray-100 leading-none">${streakVal}</span>
                            </div>
                            <span class="text-[11px] font-[600] text-gray-800 dark:text-gray-200 mb-0.5">Günlük Seri</span>
                            <span class="text-[10px] font-[400] text-gray-500 truncate w-full">En uzun: ${streaks.longest || 0} gün</span>
                        </div>
                        
                        <div class="glass-panel rounded-[24px] p-4 flex flex-col items-start border border-white/50 shadow-sm bg-white/40 dark:bg-black/20">
                            <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                                <span class="material-symbols-outlined text-primary text-[20px]" style="font-variation-settings: 'FILL' 1;">schedule</span>
                            </div>
                            <div class="flex items-end gap-0.5 mb-1">
                                <span class="text-[20px] font-[700] text-gray-800 dark:text-gray-100 leading-none">${totalHoursVal}</span><span class="text-[12px] font-[600] text-gray-800 dark:text-gray-100 leading-none pb-0.5">s</span>
                            </div>
                            <span class="text-[11px] font-[600] text-gray-800 dark:text-gray-200 mb-0.5">Toplam Odak</span>
                            <span class="text-[10px] font-[400] text-gray-500 truncate w-full">Son 30 gün</span>
                        </div>
                        
                        <div class="glass-panel rounded-[24px] p-4 flex flex-col items-start border border-white/50 shadow-sm bg-white/40 dark:bg-black/20">
                            <div class="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center mb-2">
                                <span class="material-symbols-outlined text-purple-500 text-[20px]">emoji_events</span>
                            </div>
                            <div class="flex items-end gap-1 mb-1">
                                <span class="text-[20px] font-[700] text-gray-800 dark:text-gray-100 leading-none">${totalBadges}</span>
                            </div>
                            <span class="text-[11px] font-[600] text-gray-800 dark:text-gray-200 mb-0.5 truncate w-full">Kazanılan Rozet</span>
                            <span class="text-[10px] font-[400] text-gray-500 truncate w-full">Toplam rozet</span>
                        </div>
                    </div>
                </section>

                <!-- Insights & Weekly Focus -->
                <section class="mb-4">
                    <div class="grid grid-cols-2 gap-3">
                        <!-- Left: Günün İçgörüsü -->
                        <div class="glass-panel rounded-[24px] p-4 flex flex-col justify-between border border-white/50 shadow-sm bg-white/40 dark:bg-black/20 overflow-hidden relative min-h-[140px]">
                            <div class="flex items-start justify-between mb-2">
                                <div class="flex items-center gap-1.5">
                                    <span class="material-symbols-outlined text-yellow-500 text-[16px]" style="font-variation-settings: 'FILL' 1;">auto_awesome</span>
                                    <span class="text-[12px] font-[700] text-gray-800 dark:text-gray-100">Günün İçgörüsü</span>
                                </div>
                                <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                    <span class="material-symbols-outlined text-primary text-[16px]">insights</span>
                                </div>
                            </div>
                            ${insightHtml}
                            <!-- Fake chart curve at bottom -->
                            <div class="absolute bottom-0 left-0 right-0 h-12 flex items-end" style="background: linear-gradient(to top, var(--color-primary-bg-strong), transparent);">
                                <svg viewBox="0 0 100 30" preserveAspectRatio="none" class="w-full h-full" style="opacity:0.5; stroke:var(--color-primary); stroke-width:2; fill:none;">
                                    <path d="M0,30 Q20,15 40,22 T80,10 T100,0"></path>
                                </svg>
                            </div>
                        </div>

                        <!-- Right: Haftalık Odak -->
                        <div class="glass-panel rounded-[24px] p-4 flex flex-col justify-between border border-white/50 shadow-sm bg-white/40 dark:bg-black/20 min-h-[140px]">
                            <span class="text-[12px] font-[700] text-gray-800 dark:text-gray-100 mb-2">Haftalık Odak</span>
                            ${weeklyChartHtml}
                        </div>
                    </div>
                </section>

                <!-- Daily Target & Badges -->
                <section class="mb-6">
                    <div class="grid grid-cols-2 gap-3">
                        <!-- Left: Günlük Hedef -->
                        <div class="glass-panel rounded-[24px] p-4 flex flex-col justify-between border border-white/50 shadow-sm bg-white/40 dark:bg-black/20 min-h-[120px]">
                            <div class="flex items-center gap-1.5 mb-2">
                                <span class="material-symbols-outlined text-orange-500 text-[16px]" style="font-variation-settings: 'FILL' 1;">my_location</span>
                                <span class="text-[12px] font-[700] text-gray-800 dark:text-gray-100">Günlük Hedef</span>
                            </div>
                            <div class="mb-2">
                                <span class="text-[16px] font-[800] text-orange-500">${dailyPomodoroCount} / ${dailyTarget}</span>
                                <span class="text-[12px] font-[500] text-gray-600">Pomodoro</span>
                            </div>
                            <div class="w-full h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden mb-2">
                                <div class="h-full bg-orange-500 rounded-full transition-all duration-1000 ease-out" style="width: ${dailyProgress}%"></div>
                            </div>
                            <span class="text-[10px] text-gray-500 truncate">${dailyProgress >= 100 ? 'Hedefine ulaştın! 🎉' : 'Hedefine yaklaş! 🚀'}</span>
                        </div>

                        <!-- Right: Son Kazanılan -->
                        <div class="glass-panel rounded-[24px] p-4 flex flex-col justify-between border border-white/50 shadow-sm bg-white/40 dark:bg-black/20 min-h-[120px]">
                            <div class="flex items-center gap-1.5 mb-2">
                                <span class="material-symbols-outlined text-yellow-500 text-[16px]" style="font-variation-settings: 'FILL' 1;">military_tech</span>
                                <span class="text-[12px] font-[700] text-gray-800 dark:text-gray-100">Son Kazanılan</span>
                            </div>
                            ${recentBadgeHtml}
                            <button id="view-all-achievements-btn" class="w-full py-1.5 rounded-full border border-gray-200 dark:border-white/10 text-[10px] font-[600] text-gray-600 dark:text-gray-300 hover:bg-black/5 flex items-center justify-center gap-1 transition-colors">
                                Tüm rozetleri gör <span class="material-symbols-outlined text-[12px]">chevron_right</span>
                            </button>
                        </div>
                    </div>
                </section>

                <!-- HESAP Section -->
                <section class="mb-6">
                    <h3 class="text-[11px] font-[700] text-gray-500 tracking-wider uppercase mb-2 px-3">HESAP</h3>
                    <div class="grid grid-cols-2 gap-3">
                        <!-- Profil Düzenle -->
                        <button class="glass-panel rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm p-4 flex flex-col items-start justify-between hover:bg-black/5 transition-colors h-[110px]" id="edit-profile-btn">
                            <div class="w-9 h-9 rounded-full bg-gray-500/10 flex items-center justify-center">
                                <span class="material-symbols-outlined text-gray-600 dark:text-gray-300 text-[20px]">person_outline</span>
                            </div>
                            <div class="flex flex-col text-left">
                                <span class="text-[14px] font-[700] text-gray-800 dark:text-gray-100">Profil Düzenle</span>
                            </div>
                        </button>
                        
                        <!-- Verileri Yedekle -->
                        <button class="glass-panel rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm p-4 flex flex-col items-start justify-between hover:bg-black/5 transition-colors h-[110px]" id="settings-backup-btn">
                            <div class="w-9 h-9 rounded-full bg-blue-500/10 flex items-center justify-center">
                                <span class="material-symbols-outlined text-blue-500 text-[20px]">cloud_upload</span>
                            </div>
                            <div class="flex flex-col text-left">
                                <span class="text-[14px] font-[700] text-gray-800 dark:text-gray-100">Yedekle</span>
                                <span class="text-[10px] font-[500] text-gray-500">Cihaza indir</span>
                            </div>
                        </button>

                        <!-- Tüm Verileri Sil -->
                        <button class="col-span-2 glass-panel rounded-[28px] bg-red-500/5 dark:bg-red-500/10 border border-red-500/20 shadow-sm p-4 flex items-center justify-between hover:bg-red-500/10 transition-colors" id="settings-reset-btn">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                                    <span class="material-symbols-outlined text-red-500 text-[22px]">delete_outline</span>
                                </div>
                                <div class="flex flex-col text-left">
                                    <span class="text-[14px] font-[700] text-red-500">Tüm Verileri Sil</span>
                                    <span class="text-[10px] font-[500] text-red-400">Bu işlem geri alınamaz</span>
                                </div>
                            </div>
                            <span class="material-symbols-outlined text-red-300 text-[20px]">chevron_right</span>
                        </button>
                    </div>
                </section>

                <!-- GÖRÜNÜM Section -->
                <section class="mb-6">
                    <h3 class="text-[11px] font-[700] text-gray-500 tracking-wider uppercase mb-2 px-3">GÖRÜNÜM</h3>
                    <div class="glass-panel rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm p-5">
                        <div class="flex items-center gap-3 mb-4">
                            <div class="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                                <span class="material-symbols-outlined text-primary text-[20px]" style="font-variation-settings: 'FILL' 1;">palette</span>
                            </div>
                            <div class="flex flex-col">
                                <span class="text-[14px] font-[700] text-gray-800 dark:text-gray-100">Tema Rengi</span>
                                <span class="text-[10px] font-[500] text-gray-500">Uygulamanın ana rengini seç</span>
                            </div>
                        </div>
                        <div class="flex items-center justify-between gap-2 px-1" id="color-theme-picker">
                            ${OrvynTheme.getColorThemes().map(t => {
                                const isActive = OrvynTheme.getColorTheme() === t.id;
                                const activeStyle = isActive 
                                    ? `background: ${t.hex}; transform: scale(1.12); box-shadow: 0 0 0 3px white, 0 0 0 5.5px ${t.hex}, 0 4px 12px ${t.hex}44;`
                                    : `background: ${t.hex}; box-shadow: 0 2px 6px ${t.hex}33;`;
                                return `
                                    <button class="color-theme-btn relative flex flex-col items-center gap-1.5 group" data-color-theme="${t.id}" title="${t.label}">
                                        <div class="relative">
                                            <div class="w-11 h-11 rounded-full transition-all duration-300" style="${activeStyle}">
                                                ${isActive ? `<div class="absolute inset-0 flex items-center justify-center"><span class="material-symbols-outlined text-white text-[18px] drop-shadow-md" style="font-variation-settings: 'FILL' 1;">check</span></div>` : ''}
                                            </div>
                                        </div>
                                        <span class="text-[9px] font-[600] ${isActive ? 'text-gray-800 dark:text-gray-100' : 'text-gray-400'} transition-colors">${t.label}</span>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </section>

                <!-- UYGULAMA Section -->
                <section class="mb-6">
                    <h3 class="text-[11px] font-[700] text-gray-500 tracking-wider uppercase mb-2 px-3">UYGULAMA</h3>
                    <div class="grid grid-cols-2 gap-3">
                        
                        <!-- Odak Ayarları -->
                        <button class="glass-panel rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm p-4 flex flex-col items-start justify-between hover:bg-black/5 transition-colors h-[115px] w-full" id="duration-setting">
                            <div class="w-full flex items-start justify-between mb-1">
                                <div class="w-9 h-9 rounded-full bg-orange-500/10 flex items-center justify-center">
                                    <span class="material-symbols-outlined text-orange-500 text-[20px]">timer</span>
                                </div>
                                <span class="material-symbols-outlined text-gray-400 text-[18px]">chevron_right</span>
                            </div>
                            <div class="flex flex-col text-left">
                                <span class="text-[14px] font-[700] text-gray-800 dark:text-gray-100">Odak Ayarları</span>
                                <span class="text-[10px] font-[500] text-gray-500">${settings.defaultFocusDuration}dk / ${settings.defaultBreakDuration}dk</span>
                            </div>
                        </button>

                        <!-- Bildirimler -->
                        <div class="glass-panel rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm p-4 flex flex-col items-start justify-between transition-colors h-[115px] w-full cursor-pointer" onclick="document.getElementById('toggle-notifications').click()">
                            <div class="w-full flex items-start justify-between mb-1">
                                <div class="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                                    <span class="material-symbols-outlined text-primary text-[20px]">notifications</span>
                                </div>
                                <div class="toggle-switch scale-[0.7] origin-top-right">
                                    <input type="checkbox" id="toggle-notifications" ${settings.notifications ? 'checked' : ''} style="opacity: 0; width: 0; height: 0; position: absolute;">
                                    <span class="toggle-slider"></span>
                                </div>
                            </div>
                            <div class="flex flex-col text-left">
                                <span class="text-[14px] font-[700] text-gray-800 dark:text-gray-100">Bildirimler</span>
                                <span class="text-[10px] font-[500] text-gray-500">Hatırlatıcılar</span>
                            </div>
                        </div>
                        
                        <!-- Katı Mod -->
                        <div class="glass-panel rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm p-4 flex flex-col items-start justify-between transition-colors h-[115px] w-full cursor-pointer" onclick="document.getElementById('toggle-strict-mode').click()">
                            <div class="w-full flex items-start justify-between mb-1">
                                <div class="w-9 h-9 rounded-full bg-purple-500/10 flex items-center justify-center">
                                    <span class="material-symbols-outlined text-purple-500 text-[20px]">gpp_maybe</span>
                                </div>
                                <div class="toggle-switch scale-[0.7] origin-top-right">
                                    <input type="checkbox" id="toggle-strict-mode" ${settings.strictMode ? 'checked' : ''} style="opacity: 0; width: 0; height: 0; position: absolute;">
                                    <span class="toggle-slider"></span>
                                </div>
                            </div>
                            <div class="flex flex-col text-left">
                                <span class="text-[14px] font-[700] text-gray-800 dark:text-gray-100">Katı Mod</span>
                                <span class="text-[10px] font-[500] text-gray-500">Çıkmayı engeller</span>
                            </div>
                        </div>

                        <!-- Dil Seçimi -->
                        <div class="glass-panel rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm p-4 flex flex-col items-start justify-between transition-colors h-[115px] w-full">
                            <div class="w-full flex items-start justify-between mb-0.5">
                                <div class="w-9 h-9 rounded-full bg-blue-500/10 flex items-center justify-center">
                                    <span class="material-symbols-outlined text-blue-500 text-[20px]">language</span>
                                </div>
                            </div>
                            <div class="flex flex-col text-left w-full">
                                <span class="text-[14px] font-[700] text-gray-800 dark:text-gray-100 mb-1.5">Dil Seçimi</span>
                                <div class="flex items-center gap-1.5 flex-wrap" id="language-segmented-control">
                                    ${I18n.getLanguages().map(l => `
                                        <button class="w-6 h-6 flex items-center justify-center rounded-full text-[9px] font-[800] transition-colors ${I18n.getLanguage() === l ? 'bg-orange-500 text-white shadow-md' : 'bg-black/5 dark:bg-white/10 text-gray-500 dark:text-gray-400'}" data-lang="${l}">
                                            ${l.toUpperCase()}
                                        </button>
                                    `).join('')}
                                </div>
                            </div>
                        </div>

                    </div>
                </section>

                <!-- HAKKINDA Section -->
                <section class="mb-8">
                    <h3 class="text-[11px] font-[700] text-gray-500 tracking-wider uppercase mb-2 px-3">HAKKINDA</h3>
                    <div class="grid grid-cols-2 gap-3">
                        <button class="glass-panel rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm p-4 flex flex-col items-start justify-between hover:bg-black/5 transition-colors h-[110px]" id="about-btn">
                            <div class="w-full flex items-start justify-between mb-2">
                                <div class="w-9 h-9 rounded-full bg-gray-500/10 flex items-center justify-center">
                                    <span class="material-symbols-outlined text-gray-600 dark:text-gray-300 text-[20px]">info</span>
                                </div>
                                <span class="material-symbols-outlined text-gray-400 text-[18px]">chevron_right</span>
                            </div>
                            <div class="flex flex-col text-left">
                                <span class="text-[14px] font-[700] text-gray-800 dark:text-gray-100">Sürüm</span>
                                <span class="text-[10px] font-[500] text-gray-500">Orvyn v2.1.0</span>
                            </div>
                        </button>
                        
                        <button class="glass-panel rounded-[28px] bg-white/40 dark:bg-black/20 border border-white/50 shadow-sm p-4 flex flex-col items-start justify-between hover:bg-black/5 transition-colors h-[110px]" id="demo-data-btn">
                            <div class="w-full flex items-start justify-between mb-2">
                                <div class="w-9 h-9 rounded-full bg-teal-500/10 flex items-center justify-center">
                                    <span class="material-symbols-outlined text-teal-500 text-[20px]">science</span>
                                </div>
                                <span class="material-symbols-outlined text-gray-400 text-[18px]">chevron_right</span>
                            </div>
                            <div class="flex flex-col text-left">
                                <span class="text-[14px] font-[700] text-gray-800 dark:text-gray-100">Demo Verisi</span>
                                <span class="text-[10px] font-[500] text-gray-500">Test verisi yükle</span>
                            </div>
                        </button>
                    </div>
                </section>

                <!-- Çıkış Yap -->
                <button class="w-full h-[56px] rounded-[20px] border border-red-500/20 bg-red-500/5 text-red-500 font-[600] text-[14px] shadow-sm mb-4 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2" id="logout-btn">
                    <span class="material-symbols-outlined text-[18px]">logout</span>
                    ${I18n.t('btn.logout')}
                </button>
            </div>
        `;

        _bindEvents();
    }


    function _getGlassLabel(intensity) {
        return 'Yüksek';
    }

    function _bindEvents() {
        // Edit profile
        document.getElementById('edit-profile-btn')?.addEventListener('click', () => {
            _showEditProfileModal();
        });

        // Color Theme Picker
        const colorPicker = document.getElementById('color-theme-picker');
        if (colorPicker) {
            colorPicker.querySelectorAll('.color-theme-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const newColor = btn.dataset.colorTheme;
                    if (newColor && newColor !== OrvynTheme.getColorTheme()) {
                        OrvynTheme.setColorTheme(newColor);
                        
                        // Find the theme label
                        const themes = OrvynTheme.getColorThemes();
                        const themeName = themes.find(t => t.id === newColor)?.label || newColor;
                        
                        Toast.show(`Tema rengi "${themeName}" olarak değiştirildi ✨`, 'success');
                        
                        // Re-render settings page to update the active state
                        render();
                    }
                });
            });
        }

        // View All Achievements
        document.getElementById('view-all-achievements-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('achievements');
        });

        // Avatar click
        document.getElementById('settings-avatar-btn')?.addEventListener('click', () => {
            _handleAvatarUpload();
        });


        // Duration setting
        document.getElementById('duration-setting')?.addEventListener('click', () => {
            _showDurationSettingsModal();
        });

        // Toggle switches
        document.getElementById('toggle-auto-break')?.addEventListener('change', (e) => {
            OrvynStore.updateSettings({ autoStartBreak: e.target.checked });
        });

        document.getElementById('toggle-strict-mode')?.addEventListener('change', (e) => {
            OrvynStore.updateSettings({ strictMode: e.target.checked });
        });

        // Language segmented control
        const langBtns = document.querySelectorAll('#language-segmented-control button');
        langBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const newLang = btn.dataset.lang;
                if (I18n.setLanguage(newLang)) {
                    // Instantly reload app to apply changes globally "baştan sona"
                    window.location.reload();
                }
            });
        });

        // Toggle notifications
        document.getElementById('toggle-notifications')?.addEventListener('change', (e) => {
            if (e.target.checked) {
                if ('Notification' in window) {
                    Notification.requestPermission().then(permission => {
                        const granted = permission === 'granted';
                        OrvynStore.updateSettings({ notifications: granted });
                        if (!granted) {
                            e.target.checked = false;
                        }
                        Toast.show(
                            granted ? 'Bildirimler etkinleştirildi' : 'Bildirim izni reddedildi',
                            granted ? 'success' : 'warning'
                        );
                    });
                } else {
                    Toast.show('Bu tarayıcı bildirimleri desteklemiyor', 'warning');
                    e.target.checked = false;
                }
            } else {
                OrvynStore.updateSettings({ notifications: false });
                Toast.show('Bildirimler kapatıldı', 'info');
            }
        });

        // Calendar integration
        document.getElementById('calendar-integration-setting')?.addEventListener('click', () => {
            Toast.show('Takvim entegrasyonu yakında!', 'info');
        });

        // Backup / Export
        document.getElementById('settings-backup-btn')?.addEventListener('click', () => {
            const data = OrvynStore.exportData();
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `orvyn-backup-${OrvynStore.getToday()}.json`;
            a.click();
            URL.revokeObjectURL(url);
            Toast.show('Yedek dosyası indirildi', 'success');
        });

        // Reset All Data
        document.getElementById('settings-reset-btn')?.addEventListener('click', () => {
            Modal.showConfirm(
                'Tüm Verileri Sil',
                'Tüm çalışma geçmişiniz, istatistikleriniz ve şablonlarınız kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam etmek istiyor musunuz?',
                () => {
                    OrvynStore.resetAll();
                    OrvynTheme.setTheme('system');
                    OrvynTheme.setColorTheme('green');
                    Toast.show('Tüm veriler başarıyla silindi ve sıfırlandı.', 'success');
                    setTimeout(() => {
                        window.location.reload();
                    }, 800);
                }
            );
        });

        // About Orvyn
        document.getElementById('about-btn')?.addEventListener('click', () => {
            Modal.show({
                title: 'Orvyn Hakkında',
                content: `
                    <div style="text-align: center; padding: 16px;">
                        <h2 style="color: var(--color-primary); margin-bottom: 8px;">Orvyn v2.1.0</h2>
                        <p style="color: var(--color-on-surface-variant); line-height: 1.6;">Verimliliğinizi artıran, Apple Liquid Glass tasarımlı kişisel planlayıcı ve odaklanma yardımcısı.</p>
                    </div>
                `
            });
        });

        // Demo Data
        document.getElementById('demo-data-btn')?.addEventListener('click', () => {
            Modal.showConfirm(
                'Demo Verisi Yüklensin mi?',
                'Mevcut verilerinizin üzerine sahte (demo) veriler eklenecektir. Bu işlem istatistiklerinizi artırır, uygulamayı test etmenizi sağlar.',
                () => {
                    _loadDemoData();
                }
            );
        });

        // Logout
        document.getElementById('logout-btn')?.addEventListener('click', () => {
            Modal.showConfirm(
                'Çıkış Yap',
                'Hesabınızdan çıkış yapılacak. Devam etmek istiyor musunuz?',
                async () => {
                    // Clear local storage data so user logs out fully on device
                    localStorage.removeItem('orvyn_data');
                    localStorage.clear();
                    
                    if (window.FirebaseApp) {
                        try {
                            await window.FirebaseApp.logout();
                        } catch (e) {
                            console.error('Firebase logout failed', e);
                        }
                    }
                    
                    Toast.show('Çıkış yapılıyor...', 'info');
                    
                    // Reload app to login screen
                    setTimeout(() => {
                        window.location.hash = 'login';
                        window.location.reload();
                    }, 800);
                }
            );
        });
    }

    function _showEditProfileModal() {
        const profile = OrvynStore.getProfile();

        Modal.show({
            title: 'Profili Düzenle',
            content: `
                <div class="flex flex-col gap-4">
                    <div class="flex flex-col gap-1.5">
                        <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-widest pl-1">Kullanıcı Adı</label>
                        <input type="text" class="w-full h-12 bg-black/5 border border-black/5 rounded-[16px] px-4 font-semibold text-on-surface focus:glass-panel focus:border-primary/50 transition-colors" id="edit-username" value="${profile.username}" placeholder="İsminiz">
                    </div>
                    <div class="flex flex-col gap-1.5">
                        <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-widest pl-1">Kişisel Slogan (Bio)</label>
                        <input type="text" class="w-full h-12 bg-black/5 border border-black/5 rounded-[16px] px-4 font-semibold text-on-surface focus:glass-panel focus:border-primary/50 transition-colors" id="edit-bio" value="${profile.bio || ''}" placeholder="Kısa motivasyon sözünüz">
                    </div>
                    <div class="flex flex-col gap-1.5">
                        <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-widest pl-1">E-posta</label>
                        <input type="email" class="w-full h-12 bg-black/5 border border-black/5 rounded-[16px] px-4 font-semibold text-on-surface focus:glass-panel focus:border-primary/50 transition-colors" id="edit-email" value="${profile.email || ''}" placeholder="ornek@email.com">
                    </div>
                    <button class="btn btn-primary h-12 rounded-[16px] shadow-sm font-bold mt-2" id="save-profile-btn">Kaydet</button>
                </div>
            `
        });

        document.getElementById('save-profile-btn')?.addEventListener('click', () => {
            const username = document.getElementById('edit-username')?.value?.trim();
            const bio = document.getElementById('edit-bio')?.value?.trim();
            const email = document.getElementById('edit-email')?.value?.trim();

            if (username) {
                OrvynStore.updateProfile({ username, bio, email });
                Modal.close();
                render();
                Toast.show('Profil başarıyla güncellendi', 'success');
            }
        });
    }

    function _showDurationSettingsModal() {
        const settings = OrvynStore.getSettings();

        Modal.show({
            title: 'Varsayılan Süreler',
            content: `
                <div style="display: flex; flex-direction: column; gap: 20px;">
                    <div>
                        <label style="font-size: 11px; font-weight: 700; color: var(--color-on-surface-variant); text-transform: uppercase; display: block; margin-bottom: 8px;">Odak Süresi (dakika)</label>
                        <div class="duration-picker-grid" id="focus-dur-grid">
                            ${[15, 25, 30, 45, 50, 60].map(d => `
                                <button class="duration-option border border-black/5 shadow-sm ${d === settings.defaultFocusDuration ? 'selected' : ''}" data-dur="${d}">${d}</button>
                            `).join('')}
                        </div>
                    </div>
                    <div>
                        <label style="font-size: 11px; font-weight: 700; color: var(--color-on-surface-variant); text-transform: uppercase; display: block; margin-bottom: 8px;">Mola Süresi (dakika)</label>
                        <div class="duration-picker-grid" id="break-dur-grid">
                            ${[3, 5, 10, 15, 20, 30].map(d => `
                                <button class="duration-option border border-black/5 shadow-sm ${d === settings.defaultBreakDuration ? 'selected' : ''}" data-dur="${d}">${d}</button>
                            `).join('')}
                        </div>
                    </div>
                    <button class="btn btn-primary shadow-md" id="save-durations-btn">Kaydet</button>
                </div>
            `
        });

        let focusDur = settings.defaultFocusDuration;
        let breakDur = settings.defaultBreakDuration;

        document.getElementById('focus-dur-grid')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.duration-option');
            if (btn) {
                focusDur = parseInt(btn.dataset.dur);
                document.querySelectorAll('#focus-dur-grid .duration-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
            }
        });

        document.getElementById('break-dur-grid')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.duration-option');
            if (btn) {
                breakDur = parseInt(btn.dataset.dur);
                document.querySelectorAll('#break-dur-grid .duration-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
            }
        });

        document.getElementById('save-durations-btn')?.addEventListener('click', () => {
            OrvynStore.updateSettings({
                defaultFocusDuration: focusDur,
                defaultBreakDuration: breakDur
            });
            Modal.close();
            render();
            Toast.show('Süreler güncellendi', 'success');
        });
    }

    function _generateEmojiAvatar(emoji, bgColor) {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
            <rect width="200" height="200" fill="${bgColor}"/>
            <text x="50%" y="55%" font-size="100" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif">${emoji}</text>
        </svg>`;
        return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
    }

    function _handleAvatarUpload() {
        const presets = [
            { emoji: '🤖', color: '#E3F2FD' }, { emoji: '🐱', color: '#FCE4EC' },
            { emoji: '🐶', color: '#FFF3E0' }, { emoji: '🦊', color: '#FBE9E7' },
            { emoji: '🐼', color: '#E8F5E9' }, { emoji: '🐻', color: '#EFEBE9' },
            { emoji: '🦄', color: '#F3E5F5' }, { emoji: '🦖', color: '#E0F2F1' },
            { emoji: '🦁', color: '#FFFDE7' }, { emoji: '🐵', color: '#FFF8E1' },
            { emoji: '🐸', color: '#F1F8E9' }, { emoji: '👽', color: '#EDE7F6' }
        ];

        const presetHtml = presets.map((p, idx) => {
            const dataUrl = _generateEmojiAvatar(p.emoji, p.color);
            return `
                <div class="preset-avatar w-16 h-16 rounded-full border-2 border-transparent hover:border-primary cursor-pointer transition-all shadow-sm flex items-center justify-center overflow-hidden" data-idx="${idx}">
                    <img src="${dataUrl}" alt="${p.emoji}" class="w-full h-full object-cover">
                </div>
            `;
        }).join('');

        Modal.show({
            title: 'Profil Fotoğrafı Seç',
            content: `
                <div class="flex flex-col gap-6 w-full pb-2">
                    <div>
                        <h4 class="text-[13px] font-[400] opacity-70 font-bold text-on-surface-variant uppercase tracking-wider mb-3">Hazır İkonlar</h4>
                        <div class="grid grid-cols-4 gap-4 justify-items-center" id="avatar-presets-grid">
                            ${presetHtml}
                        </div>
                    </div>
                    
                    <div class="relative flex py-3 items-center">
                        <div class="flex-grow border-t border-black/10"></div>
                        <span class="flex-shrink-0 mx-4 text-on-surface-variant text-[12px] font-[500] opacity-65 uppercase tracking-wider">veya</span>
                        <div class="flex-grow border-t border-black/10"></div>
                    </div>
                    
                    <button class="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-primary to-secondary text-white font-bold text-[16px] py-4 rounded-[24px] shadow-[0_8px_20px_rgba(88,86,214,0.3)] hover:opacity-90 active:scale-[0.98] transition-all" id="custom-avatar-upload-btn">
                        <span class="material-symbols-outlined text-[24px]">add_a_photo</span>
                        Kendi Fotoğrafını Yükle
                    </button>
                    <input type="file" id="custom-avatar-input" accept="image/*" class="hidden">
                </div>
            `
        });

        // Preset click handler
        const grid = document.getElementById('avatar-presets-grid');
        if (grid) {
            grid.addEventListener('click', (e) => {
                const item = e.target.closest('.preset-avatar');
                if (item) {
                    const idx = item.dataset.idx;
                    const p = presets[idx];
                    const dataUrl = _generateEmojiAvatar(p.emoji, p.color);
                    OrvynStore.updateProfile({ avatar: dataUrl });
                    Modal.close();
                    render();
                    Toast.show('Profil fotoğrafı güncellendi', 'success');
                }
            });
        }

        // Custom upload handler
        const btn = document.getElementById('custom-avatar-upload-btn');
        const fileInput = document.getElementById('custom-avatar-input');
        
        if (btn && fileInput) {
            btn.addEventListener('click', () => {
                fileInput.click();
            });

            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        const img = new Image();
                        img.onload = () => {
                            Modal.close();
                            // Small delay for previous modal to close
                            setTimeout(() => {
                                _showCropperModal(img);
                            }, 300);
                        };
                        img.src = ev.target.result;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
    }

    function _showCropperModal(imageObj) {
        Modal.show({
            title: 'Fotoğrafı Kırp',
            content: `
                <div class="flex flex-col gap-4 w-full items-center pb-2">
                    <div class="relative bg-black/5 rounded-[24px] overflow-hidden flex items-center justify-center w-[280px] h-[280px] border border-black/10 touch-none" id="cropper-container">
                        <canvas id="cropper-canvas" width="280" height="280" class="absolute inset-0 cursor-move"></canvas>
                        
                        <!-- Overlay for cropping circle -->
                        <div class="absolute inset-0 pointer-events-none" style="background: radial-gradient(circle at center, transparent 139px, rgba(0,0,0,0.5) 140px);"></div>
                        <div class="absolute inset-0 pointer-events-none border-2 border-white rounded-full m-[10px]" style="width:260px; height:260px; left:0; top:0; box-sizing:border-box; box-shadow: 0 0 0 9999px rgba(0,0,0,0.5); display:none;"></div>
                    </div>
                    
                    <div class="flex items-center gap-3 w-[280px] mt-2">
                        <span class="material-symbols-outlined text-on-surface-variant text-[20px]">remove</span>
                        <input type="range" id="cropper-zoom" min="0.1" max="3" step="0.05" value="1" class="flex-grow accent-primary">
                        <span class="material-symbols-outlined text-on-surface-variant text-[20px]">add</span>
                    </div>

                    <button class="w-full bg-primary text-white font-bold text-[16px] py-4 rounded-[24px] shadow-sm active:scale-[0.98] transition-all mt-2" id="cropper-save-btn">
                        Onayla
                    </button>
                </div>
            `
        });

        const container = document.getElementById('cropper-container');
        const canvas = document.getElementById('cropper-canvas');
        const ctx = canvas.getContext('2d');
        const zoomInput = document.getElementById('cropper-zoom');
        const saveBtn = document.getElementById('cropper-save-btn');

        const C_SIZE = 280;
        
        let scale = 1;
        let minScale = 1;
        let imgX = 0;
        let imgY = 0;

        // Calculate initial fit
        const imgRatio = imageObj.width / imageObj.height;
        if (imgRatio > 1) {
            // Landscape
            minScale = C_SIZE / imageObj.height;
        } else {
            // Portrait or square
            minScale = C_SIZE / imageObj.width;
        }
        
        scale = minScale;
        zoomInput.min = minScale;
        zoomInput.max = minScale * 4;
        zoomInput.value = scale;

        // Center initially
        imgX = (C_SIZE - imageObj.width * scale) / 2;
        imgY = (C_SIZE - imageObj.height * scale) / 2;

        function draw() {
            ctx.clearRect(0, 0, C_SIZE, C_SIZE);
            ctx.drawImage(imageObj, imgX, imgY, imageObj.width * scale, imageObj.height * scale);
        }

        function constrain() {
            // Prevent panning outside image bounds
            if (imgX > 0) imgX = 0;
            if (imgY > 0) imgY = 0;
            if (imgX + imageObj.width * scale < C_SIZE) imgX = C_SIZE - imageObj.width * scale;
            if (imgY + imageObj.height * scale < C_SIZE) imgY = C_SIZE - imageObj.height * scale;
        }

        draw();

        zoomInput.addEventListener('input', (e) => {
            const oldScale = scale;
            scale = parseFloat(e.target.value);
            
            // Zoom towards center
            const centerX = C_SIZE / 2;
            const centerY = C_SIZE / 2;
            
            imgX = centerX - (centerX - imgX) * (scale / oldScale);
            imgY = centerY - (centerY - imgY) * (scale / oldScale);
            
            constrain();
            draw();
        });

        // Panning logic
        let isDragging = false;
        let startX, startY;

        const onDown = (x, y) => {
            isDragging = true;
            startX = x - imgX;
            startY = y - imgY;
        };
        const onMove = (x, y) => {
            if (!isDragging) return;
            imgX = x - startX;
            imgY = y - startY;
            constrain();
            draw();
        };
        const onUp = () => {
            isDragging = false;
        };

        // Mouse events
        canvas.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
        window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
        window.addEventListener('mouseup', onUp);

        // Touch events
        canvas.addEventListener('touchstart', (e) => {
            if(e.touches.length === 1) {
                e.preventDefault();
                onDown(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, {passive: false});
        canvas.addEventListener('touchmove', (e) => {
            if(e.touches.length === 1) {
                e.preventDefault();
                onMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, {passive: false});
        window.addEventListener('touchend', onUp);
        window.addEventListener('touchcancel', onUp);

        // Save logic
        saveBtn.addEventListener('click', () => {
            // Target output size: 280x280 (or higher resolution if we want)
            // But canvas is already 280x280.
            const base64 = canvas.toDataURL('image/jpeg', 0.85);
            OrvynStore.updateProfile({ avatar: base64 });
            Modal.close();
            render();
            Toast.show('Profil fotoğrafı güncellendi', 'success');
        });
    }

    function _loadDemoData() {
        // Clear tasks
        OrvynStore.clearTasks();

        const todayStr = OrvynStore.getToday();

        // Create tasks
        const t1 = OrvynStore.addTask({ name: 'Proje Analizi', duration: 45, emoji: '📊' });
        const t2 = OrvynStore.addTask({ name: 'UI Tasarımları', duration: 50, emoji: '🎨' });
        const t3 = OrvynStore.addTask({ name: 'Toplantı', duration: 30, emoji: '🤝' });

        // Create a plan for today with timeline items
        const planItems = [
            { id: OrvynStore.generateId(), type: 'task', taskId: t1.id, name: t1.name, duration: t1.duration, emoji: t1.emoji, startTime: '09:00', status: 'completed' },
            { id: OrvynStore.generateId(), type: 'break', name: 'Kısa Mola', duration: 10, startTime: '09:45', status: 'completed' },
            { id: OrvynStore.generateId(), type: 'task', taskId: t2.id, name: t2.name, duration: t2.duration, emoji: t2.emoji, startTime: '09:55', status: 'in_progress' },
            { id: OrvynStore.generateId(), type: 'break', name: 'Öğle Arası', duration: 45, startTime: '10:45', status: 'not_started' },
            { id: OrvynStore.generateId(), type: 'task', taskId: t3.id, name: t3.name, duration: t3.duration, emoji: t3.emoji, startTime: '11:30', status: 'not_started' }
        ];

        OrvynStore.saveTodayPlan({
            createdAt: new Date().toISOString(),
            status: 'active',
            progress: 40,
            items: planItems
        });

        // Add some past sessions
        for (let i = 0; i < 5; i++) {
            OrvynStore.addSession({
                taskId: 'demo',
                taskName: 'Demo Görev ' + i,
                duration: 25,
                planned: 25,
                status: 'completed',
                date: todayStr
            });
        }

        // Add 10 days of past calendar data for streaks
        const date = new Date();
        for (let i = 1; i <= 10; i++) {
            date.setDate(date.getDate() - 1);
            const dStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            OrvynStore.saveCalendarDay(dStr, {
                status: 'completed',
                completionPercent: 100,
                tasksCompleted: 4,
                totalTasks: 4
            });
            OrvynStore.addSession({
                taskId: 'demo',
                taskName: 'Geçmiş Görev',
                duration: 50,
                planned: 50,
                status: 'completed',
                date: dStr
            });
        }

        Toast.show('Demo verisi başarıyla yüklendi!', 'success');
        OrvynApp.navigate('home');
    }

    return { mount, unmount, render };
})();


