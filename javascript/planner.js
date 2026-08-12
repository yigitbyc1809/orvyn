/* ============================================
   ORVYN — Automatic Planning Algorithm
   ============================================ */

const OrvynPlanner = (() => {
    'use strict';

    /**
     * Determine break duration based on task length
     */
    function getBreakDuration(taskDuration, strategy = 'balanced') {
        let base = 5;
        if (taskDuration <= 30) base = 5;
        else if (taskDuration <= 45) base = 5;
        else if (taskDuration <= 60) base = 10;
        else if (taskDuration <= 90) base = 10;
        else base = 15;

        if (strategy === 'efficient') return Math.max(5, base - 5);
        if (strategy === 'relaxed') return base + 5;
        return base;
    }

    /**
     * Format time from Date object → "HH:MM"
     */
    function formatTime(date) {
        return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }

    /**
     * Round time to next 5-minute interval
     */
    function roundToNext5(date) {
        const d = new Date(date);
        const minutes = d.getMinutes();
        const remainder = minutes % 5;
        if (remainder > 0) {
            d.setMinutes(minutes + (5 - remainder));
        }
        d.setSeconds(0);
        d.setMilliseconds(0);
        return d;
    }

    /**
     * Assign emojis to tasks based on keywords
     */
    function assignEmoji(taskName) {
        const name = taskName.toLowerCase();
        const emojiMap = {
            'matematik': '📐',
            'math': '📐',
            'yazılım': '💻',
            'programlama': '💻',
            'programming': '💻',
            'kod': '💻',
            'code': '💻',
            'proje': '💼',
            'project': '💼',
            'ingilizce': '🇬🇧',
            'english': '🇬🇧',
            'türkçe': '📖',
            'okuma': '📖',
            'reading': '📖',
            'yazma': '✍️',
            'writing': '✍️',
            'makale': '✍️',
            'spor': '🏃',
            'sport': '🏃',
            'egzersiz': '🏋️',
            'exercise': '🏋️',
            'müzik': '🎵',
            'music': '🎵',
            'tasarım': '🎨',
            'design': '🎨',
            'çalış': '📚',
            'study': '📚',
            'ders': '📚',
            'toplantı': '👥',
            'meeting': '👥',
            'plan': '📋',
            'araştırma': '🔍',
            'research': '🔍',
            'sunum': '📊',
            'presentation': '📊'
        };

        for (const [keyword, emoji] of Object.entries(emojiMap)) {
            if (name.includes(keyword)) return emoji;
        }
        return '📝';
    }

    function _sortTasks(tasks, strategy) {
        const getPriVal = (p) => p === 'high' ? 3 : p === 'medium' ? 2 : 1;
        let sorted = [...tasks];
        
        if (strategy === 'efficient') {
            // ⚡ Efficient: High priority first, then shorter duration
            sorted.sort((a, b) => {
                const pA = getPriVal(a.priority);
                const pB = getPriVal(b.priority);
                if (pA !== pB) return pB - pA;
                return a.duration - b.duration;
            });
        } else if (strategy === 'balanced') {
            // ⚖️ Balanced: Group by category, then high priority
            sorted.sort((a, b) => {
                const cA = a.category || '';
                const cB = b.category || '';
                if (cA !== cB) return cA.localeCompare(cB);
                return getPriVal(b.priority) - getPriVal(a.priority);
            });
        } else if (strategy === 'relaxed') {
            // 🌿 Relaxed: Easy (short) tasks first, low priority to start
            sorted.sort((a, b) => {
                if (a.duration !== b.duration) return a.duration - b.duration;
                return getPriVal(a.priority) - getPriVal(b.priority); // Ascending priority (low first)
            });
        }
        return sorted;
    }

    /**
     * Generate a complete daily plan from tasks
     * @param {Array} tasks - Array of {id, name, duration, emoji, priority, category}
     * @param {Date} startTime - Optional start time (defaults to now)
     * @param {String} strategy - 'efficient', 'balanced', 'relaxed'
     * @returns {Object} Plan object
     */
    function generatePlan(tasks, startTime, strategy = 'balanced') {
        if (!tasks || tasks.length === 0) return null;

        const now = startTime || new Date();
        let currentTime = roundToNext5(now);
        const items = [];
        let totalFocusMinutes = 0;
        let totalBreakMinutes = 0;

        const sortedTasks = _sortTasks(tasks, strategy);

        for (let i = 0; i < sortedTasks.length; i++) {
            const task = sortedTasks[i];
            const duration = task.duration || 45;
            const start = new Date(currentTime);
            const end = new Date(currentTime.getTime() + duration * 60 * 1000);

            // Add task item
            items.push({
                id: OrvynStore.generateId(),
                type: 'task',
                taskId: task.id,
                name: task.name,
                emoji: task.emoji || assignEmoji(task.name),
                duration: duration,
                priority: task.priority || 'medium',
                category: task.category || 'work',
                startTime: formatTime(start),
                endTime: formatTime(end),
                startTimestamp: start.getTime(),
                endTimestamp: end.getTime(),
                status: 'not_started',
                actualDuration: 0,
                pomodoroCount: Math.ceil(duration / 25),
                currentPomodoro: 0
            });

            totalFocusMinutes += duration;
            currentTime = end;

            // Add break after each task except the last
            if (i < sortedTasks.length - 1) {
                const breakDuration = getBreakDuration(duration, strategy);
                const breakStart = new Date(currentTime);
                const breakEnd = new Date(currentTime.getTime() + breakDuration * 60 * 1000);

                items.push({
                    id: OrvynStore.generateId(),
                    type: 'break',
                    name: 'Mola',
                    emoji: '☕',
                    duration: breakDuration,
                    startTime: formatTime(breakStart),
                    endTime: formatTime(breakEnd),
                    startTimestamp: breakStart.getTime(),
                    endTimestamp: breakEnd.getTime(),
                    status: 'not_started'
                });

                totalBreakMinutes += breakDuration;
                currentTime = breakEnd;
            }
        }

        const planStartTime = items[0].startTime;
        const planEndTime = items[items.length - 1].endTime;

        const plan = {
            id: OrvynStore.generateId(),
            date: OrvynStore.getToday(),
            createdAt: new Date().toISOString(),
            startTime: planStartTime,
            endTime: planEndTime,
            totalDuration: totalFocusMinutes + totalBreakMinutes,
            totalFocusMinutes,
            totalBreakMinutes,
            taskCount: tasks.length,
            items,
            completedTasks: 0,
            skippedTasks: 0,
            progress: 0,
            status: 'active'       // 'active', 'completed', 'abandoned'
        };

        return plan;
    }

    /**
     * Calculate plan progress percentage
     */
    function calculateProgress(plan) {
        if (!plan || !plan.items) return 0;
        const taskItems = plan.items.filter(i => i.type === 'task');
        if (taskItems.length === 0) return 0;

        const completed = taskItems.filter(i => i.status === 'completed').length;
        const inProgress = taskItems.filter(i => i.status === 'in_progress');

        let progress = (completed / taskItems.length) * 100;

        // Add partial progress for in-progress task
        if (inProgress.length > 0) {
            const ip = inProgress[0];
            if (ip.duration > 0 && ip.actualDuration > 0) {
                const partial = Math.min(ip.actualDuration / ip.duration, 1);
                progress += (partial / taskItems.length) * 100;
            }
        }

        return Math.round(Math.min(progress, 100));
    }

    /**
     * Get the next item in the plan (task or break)
     */
    function getNextItem(plan) {
        if (!plan || !plan.items) return null;
        return plan.items.find(i => i.status === 'not_started') || null;
    }

    /**
     * Get the currently active item
     */
    function getActiveItem(plan) {
        if (!plan || !plan.items) return null;
        return plan.items.find(i => i.status === 'in_progress') || null;
    }

    /**
     * Check if all tasks are done
     */
    function isPlanComplete(plan) {
        if (!plan || !plan.items) return false;
        const taskItems = plan.items.filter(i => i.type === 'task');
        return taskItems.every(i => i.status === 'completed' || i.status === 'skipped');
    }

    /**
     * Format total minutes as "Xs Yd" (hours and minutes)
     */
    function formatDuration(totalMinutes) {
        const hours = Math.floor(totalMinutes / 60);
        const mins = totalMinutes % 60;
        if (hours === 0) return `${mins}d`;
        if (mins === 0) return `${hours}s`;
        return `${hours}s ${mins}d`;
    }

    return {
        generatePlan,
        calculateProgress,
        getNextItem,
        getActiveItem,
        isPlanComplete,
        formatDuration,
        assignEmoji,
        formatTime
    };
})();
