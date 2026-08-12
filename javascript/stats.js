/* ============================================
   ORVYN — Statistics Engine
   ============================================ */

const OrvynStats = (() => {
    'use strict';

    /**
     * Calculate daily statistics for a given date
     */
    function calculateDailyStats(date) {
        date = date || OrvynStore.getToday();
        const plan = OrvynStore.getPlan(date);
        const sessions = OrvynStore.getSessionsByDate(date);

        const stats = {
            date,
            score: 0,
            completionPercent: 0,
            completedTasks: 0,
            skippedTasks: 0,
            totalTasks: 0,
            totalFocusMinutes: 0,
            totalBreakMinutes: 0,
            breakCount: 0,
            avgFocusMinutes: 0,
            pomodoroCount: 0
        };

        if (plan && plan.items) {
            const taskItems = plan.items.filter(i => i.type === 'task');
            const breakItems = plan.items.filter(i => i.type === 'break');

            stats.totalTasks = taskItems.length;
            stats.completedTasks = taskItems.filter(i => i.status === 'completed').length;
            stats.skippedTasks = taskItems.filter(i => i.status === 'skipped').length;

            if (stats.totalTasks > 0) {
                stats.completionPercent = Math.round((stats.completedTasks / stats.totalTasks) * 100);
            }

            // Focus time from sessions
            stats.totalFocusMinutes = sessions
                .filter(s => s.status === 'completed' || s.status === 'partial')
                .reduce((sum, s) => sum + (s.duration || 0), 0);

            // Break count
            stats.breakCount = breakItems.filter(i => i.status === 'completed').length;
            stats.totalBreakMinutes = stats.breakCount > 0
                ? breakItems.filter(i => i.status === 'completed').reduce((sum, b) => sum + (b.duration || 0), 0)
                : 0;

            // Average focus time
            if (stats.completedTasks > 0) {
                stats.avgFocusMinutes = Math.round(stats.totalFocusMinutes / stats.completedTasks);
            }

            // Pomodoro count (25-min blocks)
            stats.pomodoroCount = Math.floor(stats.totalFocusMinutes / 25);

            // Calculate score (0-100)
            stats.score = _calculateScore(stats);
        }

        return stats;
    }

    /**
     * Calculate a score out of 100
     */
    function _calculateScore(stats) {
        if (stats.totalTasks === 0) return 0;

        // Completion weight: 60%
        const completionScore = stats.completionPercent * 0.6;

        // Focus time weight: 25% (based on planned vs actual)
        const focusScore = Math.min(stats.totalFocusMinutes / Math.max(stats.totalTasks * 30, 1), 1) * 25;

        // No skip bonus: 15%
        const skipPenalty = stats.skippedTasks > 0
            ? (stats.skippedTasks / stats.totalTasks) * 15
            : 0;
        const noSkipScore = 15 - skipPenalty;

        return Math.round(Math.min(completionScore + focusScore + noSkipScore, 100));
    }

    /**
     * Calculate weekly statistics
     */
    function calculateWeeklyStats() {
        const today = new Date();
        const dayOfWeek = today.getDay() || 7; // Monday = 1, Sunday = 7
        const monday = new Date(today);
        monday.setDate(today.getDate() - dayOfWeek + 1);

        const dailyStats = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            dailyStats.push(calculateDailyStats(dateStr));
        }

        return _aggregateStats(dailyStats, 'weekly');
    }

    /**
     * Calculate monthly statistics
     */
    function calculateMonthlyStats() {
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const dailyStats = [];
        for (let i = 1; i <= daysInMonth; i++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            dailyStats.push(calculateDailyStats(dateStr));
        }

        return _aggregateStats(dailyStats, 'monthly');
    }

    /**
     * Aggregate daily stats into a summary
     */
    function _aggregateStats(dailyStats, period) {
        const activeDays = dailyStats.filter(d => d.totalTasks > 0);
        const count = activeDays.length || 1;

        const agg = {
            period,
            score: Math.round(activeDays.reduce((s, d) => s + d.score, 0) / count),
            completionPercent: Math.round(activeDays.reduce((s, d) => s + d.completionPercent, 0) / count),
            completedTasks: activeDays.reduce((s, d) => s + d.completedTasks, 0),
            skippedTasks: activeDays.reduce((s, d) => s + d.skippedTasks, 0),
            totalTasks: activeDays.reduce((s, d) => s + d.totalTasks, 0),
            totalFocusMinutes: activeDays.reduce((s, d) => s + d.totalFocusMinutes, 0),
            totalBreakMinutes: activeDays.reduce((s, d) => s + d.totalBreakMinutes, 0),
            breakCount: activeDays.reduce((s, d) => s + d.breakCount, 0),
            avgFocusMinutes: 0,
            pomodoroCount: activeDays.reduce((s, d) => s + d.pomodoroCount, 0),
            activeDays: activeDays.length,
            dailyBreakdown: dailyStats
        };

        if (agg.completedTasks > 0) {
            agg.avgFocusMinutes = Math.round(agg.totalFocusMinutes / agg.completedTasks);
        }

        return agg;
    }

    /**
     * Get focus distribution by hour (for chart)
     */
    function getFocusDistribution(date) {
        date = date || OrvynStore.getToday();
        const sessions = OrvynStore.getSessionsByDate(date);
        const plan = OrvynStore.getPlan(date);

        // Distribution by hour (6 AM to 23 PM)
        const hours = {};
        for (let h = 6; h <= 23; h++) {
            hours[h] = 0;
        }

        // Use plan item times to distribute focus minutes
        if (plan && plan.items) {
            plan.items
                .filter(i => i.type === 'task' && (i.status === 'completed' || i.status === 'in_progress'))
                .forEach(item => {
                    if (!item.startTime) return;
                    const startHour = parseInt(item.startTime.split(':')[0]);
                    if (hours.hasOwnProperty(startHour)) {
                        hours[startHour] += item.duration || 0;
                    }
                });
        }

        return hours;
    }

    /**
     * Save end-of-day data to calendar
     */
    function saveEndOfDay(date) {
        date = date || OrvynStore.getToday();
        const stats = calculateDailyStats(date);
        const plan = OrvynStore.getPlan(date);

        let dayStatus = 'none';
        if (stats.totalTasks > 0) {
            if (stats.completionPercent >= 80) {
                dayStatus = 'completed';
            } else if (stats.completionPercent >= 40) {
                dayStatus = 'partial';
            } else {
                dayStatus = 'failed';
            }
        }

        const calendarDay = {
            date,
            status: dayStatus,
            score: stats.score,
            completionPercent: stats.completionPercent,
            completedTasks: stats.completedTasks,
            skippedTasks: stats.skippedTasks,
            totalTasks: stats.totalTasks,
            totalFocusMinutes: stats.totalFocusMinutes,
            pomodoroCount: stats.pomodoroCount,
            tasks: plan ? plan.items.filter(i => i.type === 'task').map(t => ({
                name: t.name,
                emoji: t.emoji,
                duration: t.duration,
                actualDuration: t.actualDuration || 0,
                status: t.status
            })) : []
        };

        OrvynStore.saveCalendarDay(date, calendarDay);
        return calendarDay;
    }

    /**
     * Get last 7 days summary
     */
    function getLast7Days() {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const calDay = OrvynStore.getCalendarDay(dateStr);

            const dayNames = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];
            days.push({
                date: dateStr,
                dayName: dayNames[d.getDay()],
                status: calDay ? calDay.status : 'none'
            });
        }
        return days;
    }

    return {
        calculateDailyStats,
        calculateWeeklyStats,
        calculateMonthlyStats,
        getFocusDistribution,
        saveEndOfDay,
        getLast7Days
    };
})();
