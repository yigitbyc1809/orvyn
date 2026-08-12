/* ============================================
   ORVYN — Achievements Data Module
   Generates 100+ achievements with rarities
   ============================================ */

const AchievementsData = (() => {
    'use strict';

    // Helper to generate tiered achievements
    function generateTiers(metric, titleBase, descTemplate, icon, category, tiers) {
        return tiers.map((t, i) => {
            let rarity = 'common';
            if (i >= 2) rarity = 'rare';
            if (i >= 5) rarity = 'epic';
            if (i >= 8) rarity = 'legendary';
            
            // Override rarity if provided
            if (t.rarity) rarity = t.rarity;

            const numStr = t.count >= 1000 ? (t.count/1000).toFixed(1).replace('.0','') + 'k' : t.count;

            return {
                id: `${metric}_${t.count}`,
                metric: metric,
                title: `${titleBase} ${['I','II','III','IV','V','VI','VII','VIII','IX','X'][i] || (i+1)}`,
                description: descTemplate.replace('{count}', t.count).replace('{numStr}', numStr),
                icon: icon,
                category: category,
                rarity: rarity,
                target: t.count
            };
        });
    }

    // Define tiers
    const defaultTiers = [
        { count: 1 }, { count: 5 }, { count: 10 }, { count: 25, rarity: 'rare' }, 
        { count: 50, rarity: 'rare' }, { count: 100, rarity: 'epic' }, 
        { count: 250, rarity: 'epic' }, { count: 500, rarity: 'legendary' },
        { count: 1000, rarity: 'legendary' }, { count: 5000, rarity: 'legendary' }
    ];

    const timeTiers = [
        { count: 25 }, { count: 60 }, { count: 120 }, { count: 300, rarity: 'rare' },
        { count: 600, rarity: 'rare' }, { count: 1500, rarity: 'epic' },
        { count: 3000, rarity: 'epic' }, { count: 6000, rarity: 'legendary' },
        { count: 10000, rarity: 'legendary' }, { count: 20000, rarity: 'legendary' }
    ];

    const streakTiers = [
        { count: 3 }, { count: 7 }, { count: 14, rarity: 'rare' }, { count: 30, rarity: 'rare' },
        { count: 60, rarity: 'epic' }, { count: 90, rarity: 'epic' }, { count: 180, rarity: 'legendary' },
        { count: 365, rarity: 'legendary' }
    ];

    // Generate ~100 achievements automatically
    const autoAchievements = [
        ...generateTiers('focus_minutes', 'Odak Ustası', 'Toplam {numStr} dakika odaklanarak çalış', 'timer', 'focus', timeTiers),
        ...generateTiers('tasks_completed', 'Görev Avcısı', 'Toplam {numStr} görev tamamla', 'check_circle', 'tasks', defaultTiers),
        ...generateTiers('pomodoros_completed', 'Pomodoro Uzmanı', 'Toplam {numStr} pomodoro oturumu bitir', 'local_florist', 'focus', defaultTiers),
        ...generateTiers('daily_streak', 'İstikrar', 'Uygulamayı aralıksız {numStr} gün kullan', 'local_fire_department', 'consistency', streakTiers),
        ...generateTiers('early_bird', 'Erkenci Kuş', 'Sabah 05:00-08:00 arası {numStr} görev tamamla', 'light_mode', 'tasks', defaultTiers.slice(0,6)),
        ...generateTiers('night_owl', 'Gece Kuşu', 'Gece 22:00-02:00 arası {numStr} görev tamamla', 'dark_mode', 'tasks', defaultTiers.slice(0,6)),
        ...generateTiers('deep_work', 'Derin Çalışma', 'Hiç ara vermeden tek seferde en az 60 dk süren {numStr} oturum yap', 'psychology', 'focus', defaultTiers.slice(0,6)),
        ...generateTiers('priority_tasks', 'Öncelik Sensin', '{numStr} adet yüksek öncelikli görev tamamla', 'star', 'tasks', defaultTiers.slice(0,7)),
        ...generateTiers('ai_plans', 'Yapay Zeka Dostu', 'AI Rota ile {numStr} kez günlük plan oluştur', 'auto_awesome', 'features', defaultTiers.slice(0,6)),
        ...generateTiers('breaks_skipped', 'Mola Düşmanı', '{numStr} kez molayı atla (Önerilmez!)', 'battery_alert', 'focus', defaultTiers.slice(0,5)),
        ...generateTiers('settings_changed', 'Kurcalayıcı', 'Ayarları {numStr} kez değiştir', 'settings', 'features', [{count:1},{count:5},{count:10}]),
    ];

    // Special hand-crafted achievements
    const specialAchievements = [
        {
            id: 'special_welcome',
            metric: 'app_opens',
            title: 'İlk Adım',
            description: 'Orvyn dünyasına hoş geldin.',
            icon: 'waving_hand',
            category: 'special',
            rarity: 'common',
            target: 1
        },
        {
            id: 'special_weekend_warrior',
            metric: 'weekend_tasks',
            title: 'Hafta Sonu Savaşçısı',
            description: 'Hafta sonu boyunca 10 görev tamamla.',
            icon: 'weekend',
            category: 'special',
            rarity: 'rare',
            target: 10
        },
        {
            id: 'special_perfect_week',
            metric: 'perfect_weeks',
            title: 'Kusursuz Hafta',
            description: 'Bir hafta boyunca her gün planındaki tüm görevleri tamamla.',
            icon: 'verified',
            category: 'special',
            rarity: 'epic',
            target: 1
        },
        {
            id: 'special_one_year',
            metric: 'app_opens',
            title: 'Kıdemli Üye',
            description: 'Orvyn ile 1. yılını doldur.',
            icon: 'workspace_premium',
            category: 'special',
            rarity: 'legendary',
            target: 365
        },
        {
            id: 'special_zen_mode',
            metric: 'focus_minutes_continuous',
            title: 'Zen Modu',
            description: 'Tek bir oturuşta 120 dakika kesintisiz çalış.',
            icon: 'self_improvement',
            category: 'special',
            rarity: 'legendary',
            target: 120
        }
    ];

    const allAchievements = [...autoAchievements, ...specialAchievements];

    // Helper to group by category
    function getByCategory() {
        const grouped = {
            focus: { title: 'Odaklanma', icon: 'timer', items: [] },
            tasks: { title: 'Görevler', icon: 'check_circle', items: [] },
            consistency: { title: 'İstikrar', icon: 'local_fire_department', items: [] },
            features: { title: 'Özellikler', icon: 'apps', items: [] },
            special: { title: 'Özel & Gizli', icon: 'star', items: [] }
        };

        allAchievements.forEach(ach => {
            if (grouped[ach.category]) {
                grouped[ach.category].items.push(ach);
            }
        });

        return grouped;
    }

    return {
        getAll: () => allAchievements,
        getByCategory,
        getTotalCount: () => allAchievements.length
    };

})();
