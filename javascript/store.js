/* ============================================
   ORVYN — Data Store (localStorage)
   ============================================ */

const OrvynStore = (() => {
    'use strict';

    const STORAGE_KEY = 'orvyn_data';

    // Default data structure
    const DEFAULT_DATA = {
        profile: {
            username: '',
            email: '',
            avatar: 'profile_avatar.png', // base64 string or local image path
            bio: 'Geleceği inşa et. ✨',
            xp: 0,
            level: 1,
            badges: [],
            createdAt: new Date().toISOString(),
            hasOnboarded: false
        },
        settings: {
            theme: 'system',           // 'light', 'dark', 'system'
            themeColor: 'green',       // 'green', 'blue', 'red', 'orange', 'black', 'purple'
            glassIntensity: 'high',    // 'low', 'medium', 'high'
            defaultFocusDuration: 25,   // minutes
            defaultBreakDuration: 5,    // minutes
            longBreakDuration: 15,      // minutes
            pomodorosUntilLongBreak: 4,
            autoStartBreak: true,
            strictMode: false,
            planSuggestions: true,
            endOfDayAnalysis: true,
            notifications: false,
            waterReminder: false,
            language: 'tr'
        },
        tasks: [],          // Current day's task list (before planning)
        savedTasks: [],     // Templates/saved tasks for quick selection
        categories: [
            { id: 'work', name: '💼 İş' },
            { id: 'personal', name: '🏠 Kişisel' },
            { id: 'learning', name: '📚 Eğitim' }
        ],
        taskTemplates: [],   // Reusable templates for tasks
        plans: {},           // Plans keyed by date (YYYY-MM-DD)
        calendar: {},        // Calendar history keyed by date
        sessions: [],        // All completed focus sessions
        statistics: {}       // Aggregated stats
    };

    /**
     * Load all data from localStorage
     */
    function loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                // Deep merge with defaults to ensure all keys exist
                return deepMerge(structuredClone(DEFAULT_DATA), parsed);
            }
        } catch (e) {
            console.error('OrvynStore: Failed to load data', e);
        }
        return structuredClone(DEFAULT_DATA);
    }

    function saveData(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            
            // Sync to Firestore if logged in
            if (window.FirebaseApp && window.FirebaseApp.auth && window.FirebaseApp.auth.currentUser) {
                window.FirebaseApp.syncDataToFirestore(data).catch(err => {
                    console.error('OrvynStore: Failed to sync with Firebase', err);
                });
            }
        } catch (e) {
            console.error('OrvynStore: Failed to save data', e);
        }
    }

    /**
     * Deep merge source into target (non-destructive)
     */
    function deepMerge(target, source) {
        for (const key of Object.keys(source)) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                if (!target[key] || typeof target[key] !== 'object') {
                    target[key] = {};
                }
                deepMerge(target[key], source[key]);
            } else {
                target[key] = source[key];
            }
        }
        return target;
    }

    // Internal data store
    let _data = loadData();

    /**
     * Get today's date string (YYYY-MM-DD)
     */
    function getToday() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    /**
     * Generate unique ID
     */
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }

    function _getLevelTitle(level) {
        if (level < 5) return 'Acemi Çaylak';
        if (level < 15) return 'Odak Çırağı';
        if (level < 30) return 'Zaman Bükücü';
        if (level < 50) return 'Verimlilik Ustası';
        if (level < 75) return 'Planlama Gurusu';
        if (level < 100) return 'Orvyn Efsanesi';
        return 'Mistik Varlık';
    }

    // ---- Public API ----
    return {
        getToday,
        generateId,
        
        reloadData() {
            _data = loadData();
        },

        // ---- Profile ----
        getProfile() {
            return { ..._data.profile };
        },

        updateProfile(updates) {
            Object.assign(_data.profile, updates);
            saveData(_data);
        },

        // ---- Gamification / XP ----
        addXP(amount, reason) {
            const profile = _data.profile;
            profile.xp = (profile.xp || 0) + amount;
            
            // Calculate Level
            const currentLevel = profile.level || 1;
            const newLevel = Math.floor(Math.sqrt(profile.xp / 100)) + 1;
            
            if (newLevel > currentLevel) {
                profile.level = newLevel;
                if (typeof Toast !== 'undefined') {
                    Toast.show(`🎉 Seviye Atladın! Seviye ${newLevel}`, 'success');
                }
                document.dispatchEvent(new CustomEvent('orvyn:levelup', { detail: newLevel }));
            }
            saveData(_data);
        },

        getLevelInfo() {
            const xp = _data.profile.xp || 0;
            const currentLevel = Math.floor(Math.sqrt(xp / 100)) + 1;
            const currentLevelBaseXP = Math.pow(currentLevel - 1, 2) * 100;
            const nextLevelBaseXP = Math.pow(currentLevel, 2) * 100;
            
            const xpIntoLevel = xp - currentLevelBaseXP;
            const xpRequired = nextLevelBaseXP - currentLevelBaseXP;
            const progress = (xpIntoLevel / xpRequired) * 100;
            
            return {
                level: currentLevel,
                totalXP: xp,
                currentLevelBaseXP,
                nextLevelBaseXP,
                xpIntoLevel,
                xpRequired,
                progressPercent: progress,
                title: _getLevelTitle(currentLevel)
            };
        },

        unlockAchievement(id) {
            if (!_data.profile.badges) _data.profile.badges = [];
            if (!_data.profile.badges.includes(id)) {
                _data.profile.badges.push(id);
                saveData(_data);
                
                if (typeof AchievementsData !== 'undefined') {
                    const ach = AchievementsData.getAll().find(a => a.id === id);
                    if (ach && typeof Toast !== 'undefined') {
                        Toast.show(`🏆 Başarım Açıldı: ${ach.title}`, 'success');
                    }
                }
                document.dispatchEvent(new CustomEvent('orvyn:achievement_unlocked', { detail: id }));
            }
        },

        hasAchievement(id) {
            return (_data.profile.badges || []).includes(id);
        },

        // ---- Settings ----
        getSettings() {
            return { ..._data.settings };
        },

        updateSettings(updates) {
            Object.assign(_data.settings, updates);
            saveData(_data);
        },

        getSetting(key) {
            return _data.settings[key];
        },

        // ---- Tasks (pre-plan) ----
        getTasks() {
            return [..._data.tasks];
        },

        setTasks(tasks) {
            _data.tasks = tasks;
            saveData(_data);
            
            // Sync with active route
            if (window.SmartRouteBuilder && window.SmartRouteBuilder.recalculateActiveRoute) {
                window.SmartRouteBuilder.recalculateActiveRoute();
            }
        },

        // ---- Categories ----
        getCategories() {
            if (!_data.categories) {
                _data.categories = [
                    { id: 'work', name: '💼 İş' },
                    { id: 'personal', name: '🏠 Kişisel' },
                    { id: 'learning', name: '📚 Eğitim' }
                ];
                saveData(_data);
            }
            return [..._data.categories];
        },

        addCategory(category) {
            if (!_data.categories) this.getCategories();
            _data.categories.push(category);
            saveData(_data);
        },

        updateCategory(id, updates) {
            if (!_data.categories) return;
            const idx = _data.categories.findIndex(c => c.id === id);
            if (idx !== -1) {
                _data.categories[idx] = { ..._data.categories[idx], ...updates };
                saveData(_data);
            }
        },

        deleteCategory(id) {
            if (!_data.categories) return;
            _data.categories = _data.categories.filter(c => c.id !== id);
            saveData(_data);
        },

        // ---- Saved Tasks ----
        getSavedTasks() {
            return [...(_data.savedTasks || [])];
        },

        addSavedTask(task) {
            if (!_data.savedTasks) _data.savedTasks = [];
            const exists = _data.savedTasks.some(t => t.name.toLowerCase().trim() === task.name.toLowerCase().trim());
            if (exists) return null;

            const newTask = {
                id: generateId(),
                name: task.name,
                duration: task.duration || 45,
                emoji: task.emoji || '📝'
            };
            _data.savedTasks.push(newTask);
            saveData(_data);
            return newTask;
        },

        removeSavedTask(id) {
            if (!_data.savedTasks) _data.savedTasks = [];
            _data.savedTasks = _data.savedTasks.filter(t => t.id !== id);
            saveData(_data);
        },

        // ---- Task Templates ----
        getTaskTemplates() {
            if (!_data.taskTemplates || _data.taskTemplates.length === 0) {
                // Initialize defaults if empty
                _data.taskTemplates = [
                    { id: generateId(), name: '📚 Ders Çalışma', duration: 45, category: 'learning', priority: 'high', emoji: '📚' },
                    { id: generateId(), name: '💻 Proje Geliştirme', duration: 60, category: 'work', priority: 'high', emoji: '💻' },
                    { id: generateId(), name: '🏋️ Spor', duration: 45, category: 'personal', priority: 'medium', emoji: '🏋️' },
                    { id: generateId(), name: '📖 Kitap Okuma', duration: 30, category: 'learning', priority: 'low', emoji: '📖' },
                    { id: generateId(), name: '🇬🇧 İngilizce Çalışma', duration: 45, category: 'learning', priority: 'medium', emoji: '🇬🇧' },
                    { id: generateId(), name: '📝 Sınav Hazırlığı', duration: 90, category: 'learning', priority: 'high', emoji: '📝' }
                ];
                saveData(_data);
            }
            return [..._data.taskTemplates];
        },

        addTaskTemplate(template) {
            if (!_data.taskTemplates) _data.taskTemplates = [];
            const newTemplate = {
                id: generateId(),
                name: template.name || 'Yeni Şablon',
                duration: template.duration || 25,
                category: template.category || 'work',
                priority: template.priority || 'medium',
                emoji: template.emoji || '📝'
            };
            _data.taskTemplates.push(newTemplate);
            saveData(_data);
            return newTemplate;
        },
        
        removeTaskTemplate(id) {
            if (!_data.taskTemplates) return;
            _data.taskTemplates = _data.taskTemplates.filter(t => t.id !== id);
            saveData(_data);
        },

        addTask(task) {
            const newTask = {
                id: generateId(),
                name: task.name || '',
                duration: task.duration || 45,
                emoji: task.emoji || '📝',
                createdAt: new Date().toISOString()
            };
            _data.tasks.push(newTask);
            saveData(_data);
            
            // Sync with active route
            if (window.SmartRouteBuilder && window.SmartRouteBuilder.recalculateActiveRoute) {
                window.SmartRouteBuilder.recalculateActiveRoute();
            }
            return newTask;
        },

        updateTask(id, updates) {
            const idx = _data.tasks.findIndex(t => t.id === id);
            if (idx !== -1) {
                Object.assign(_data.tasks[idx], updates);
                saveData(_data);
                
                // Sync with active route
                if (window.SmartRouteBuilder && window.SmartRouteBuilder.recalculateActiveRoute) {
                    window.SmartRouteBuilder.recalculateActiveRoute();
                }
            }
        },

        removeTask(id) {
            _data.tasks = _data.tasks.filter(t => t.id !== id);
            saveData(_data);
            
            // Sync with active route
            if (window.SmartRouteBuilder && window.SmartRouteBuilder.recalculateActiveRoute) {
                window.SmartRouteBuilder.recalculateActiveRoute();
            }
        },

        clearTasks() {
            _data.tasks = [];
            saveData(_data);
        },

        // ---- Plans ----
        getPlan(date) {
            date = date || getToday();
            return _data.plans[date] ? JSON.parse(JSON.stringify(_data.plans[date])) : null;
        },

        getTodayPlan() {
            return this.getPlan(getToday());
        },

        savePlan(date, plan) {
            _data.plans[date] = JSON.parse(JSON.stringify(plan));
            saveData(_data);
        },

        saveTodayPlan(plan) {
            this.savePlan(getToday(), plan);
        },

        updatePlanItem(date, itemId, updates) {
            date = date || getToday();
            const plan = _data.plans[date];
            if (plan && plan.items) {
                const item = plan.items.find(i => i.id === itemId);
                if (item) {
                    Object.assign(item, updates);
                    saveData(_data);
                }
            }
        },

        deletePlan(date) {
            date = date || getToday();
            delete _data.plans[date];
            saveData(_data);
        },

        // ---- Calendar ----
        getCalendarDay(date) {
            return _data.calendar[date] || null;
        },

        saveCalendarDay(date, dayData) {
            _data.calendar[date] = dayData;
            saveData(_data);
        },

        getCalendarMonth(year, month) {
            const result = {};
            const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
            for (const [key, val] of Object.entries(_data.calendar)) {
                if (key.startsWith(prefix)) {
                    result[key] = val;
                }
            }
            return result;
        },

        getAllCalendarDays() {
            return { ..._data.calendar };
        },

        // ---- Sessions ----
        addSession(session) {
            const newSession = {
                id: generateId(),
                taskId: session.taskId,
                taskName: session.taskName,
                date: session.date || getToday(),
                duration: session.duration,       // actual minutes focused
                planned: session.planned,         // planned duration
                completedAt: new Date().toISOString(),
                status: session.status            // 'completed', 'skipped', 'partial'
            };
            _data.sessions.push(newSession);
            saveData(_data);
            return newSession;
        },

        getSessionsByDate(date) {
            date = date || getToday();
            return _data.sessions.filter(s => s.date === date);
        },

        getAllSessions() {
            return [..._data.sessions];
        },

        // ---- Statistics ----
        getStatistics() {
            return { ..._data.statistics };
        },

        updateStatistics(updates) {
            Object.assign(_data.statistics, updates);
            saveData(_data);
        },

        // ---- Streaks ----
        calculateStreak() {
            const dates = Object.keys(_data.calendar)
                .filter(d => _data.calendar[d].status === 'completed' || _data.calendar[d].completionPercent >= 80)
                .sort()
                .reverse();

            if (dates.length === 0) return { current: 0, longest: 0 };

            let currentStreak = 0;
            let longestStreak = 0;
            let tempStreak = 1;

            // Check if today or yesterday is in the list
            const today = getToday();
            const yesterday = (() => {
                const d = new Date();
                d.setDate(d.getDate() - 1);
                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            })();

            const startsFromRecent = dates[0] === today || dates[0] === yesterday;

            for (let i = 0; i < dates.length - 1; i++) {
                const curr = new Date(dates[i]);
                const next = new Date(dates[i + 1]);
                const diffDays = Math.round((curr - next) / (1000 * 60 * 60 * 24));

                if (diffDays === 1) {
                    tempStreak++;
                } else {
                    if (i === 0 || longestStreak < tempStreak) {
                        longestStreak = Math.max(longestStreak, tempStreak);
                    }
                    if (startsFromRecent && currentStreak === 0) {
                        currentStreak = tempStreak;
                    }
                    tempStreak = 1;
                }
            }

            longestStreak = Math.max(longestStreak, tempStreak);
            if (startsFromRecent && currentStreak === 0) {
                currentStreak = tempStreak;
            }

            return { current: currentStreak, longest: longestStreak };
        },

        /**
         * Calculate total focus hours from all sessions
         */
        getTotalFocusHours() {
            const totalMinutes = _data.sessions
                .filter(s => s.status === 'completed' || s.status === 'partial')
                .reduce((sum, s) => sum + (s.duration || 0), 0);
            return Math.round(totalMinutes / 60);
        },

        // ---- Backup & Restore ----
        exportData() {
            return JSON.stringify(_data, null, 2);
        },

        importData(jsonString) {
            try {
                const imported = JSON.parse(jsonString);
                _data = deepMerge(structuredClone(DEFAULT_DATA), imported);
                saveData(_data);
                return true;
            } catch (e) {
                console.error('OrvynStore: Import failed', e);
                return false;
            }
        },

        resetAll() {
            _data = structuredClone(DEFAULT_DATA);
            saveData(_data);
        },

        // ---- Reload (for when data changes externally) ----
        reload() {
            _data = loadData();
        }
    };
})();
