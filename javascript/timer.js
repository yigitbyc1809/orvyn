/* ============================================
   ORVYN — Focus & Break Timer
   ============================================ */

const OrvynTimer = (() => {
    'use strict';

    let _interval = null;
    let _state = {
        status: 'idle',          // 'idle', 'running', 'paused', 'break', 'break_paused'
        totalSeconds: 0,
        remainingSeconds: 0,
        currentItem: null,       // plan item reference
        startedAt: null,
        pausedAt: null,
        onTick: null,            // callback(remainingSeconds, totalSeconds)
        onComplete: null,        // callback(item)
        onBreakComplete: null    // callback()
    };

    /**
     * Format seconds to "MM:SS"
     */
    function formatMMSS(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    /**
     * Start the internal interval
     */
    function _startTicking() {
        if (_interval) clearInterval(_interval);

        _interval = setInterval(() => {
            if (_state.remainingSeconds <= 0) {
                _stopTicking();
                _handleComplete();
                return;
            }

            _state.remainingSeconds--;

            if (_state.onTick) {
                _state.onTick(_state.remainingSeconds, _state.totalSeconds);
            }
        }, 1000);
    }

    /**
     * Stop the internal interval
     */
    function _stopTicking() {
        if (_interval) {
            clearInterval(_interval);
            _interval = null;
        }
    }

    /**
     * Handle timer completion
     */
    function _handleComplete() {
        const wasBreak = _state.status === 'break' || _state.status === 'break_paused';

        if (wasBreak) {
            _state.status = 'idle';
            if (window.OrvynApp) OrvynApp.notifyNative('Mola Bitti!', { body: 'Mola süreniz doldu, odaklanma zamanı geldi.' });
            if (_state.onBreakComplete) {
                _state.onBreakComplete();
            }
        } else {
            _state.status = 'idle';
            if (window.OrvynApp) OrvynApp.notifyNative('Odaklanma Tamamlandı!', { body: 'Harika iş çıkardınız. Pomodoro seansınız bitti.' });
            if (_state.onComplete) {
                _state.onComplete(_state.currentItem);
            }
        }

        // Try to vibrate
        try {
            if (navigator.vibrate) {
                navigator.vibrate([200, 100, 200, 100, 200]);
            }
        } catch (e) { /* ignore */ }
    }

    return {
        /**
         * Get current timer state
         */
        getState() {
            return {
                status: _state.status,
                totalSeconds: _state.totalSeconds,
                remainingSeconds: _state.remainingSeconds,
                currentItem: _state.currentItem,
                formattedTime: formatMMSS(_state.remainingSeconds),
                progress: _state.totalSeconds > 0
                    ? (_state.totalSeconds - _state.remainingSeconds) / _state.totalSeconds
                    : 0
            };
        },

        /**
         * Start a focus session
         */
        startFocus(item, callbacks = {}) {
            _stopTicking();

            const durationSeconds = (item.duration || 25) * 60;

            _state = {
                status: 'running',
                totalSeconds: durationSeconds,
                remainingSeconds: durationSeconds,
                currentItem: item,
                startedAt: Date.now(),
                pausedAt: null,
                onTick: callbacks.onTick || null,
                onComplete: callbacks.onComplete || null,
                onBreakComplete: callbacks.onBreakComplete || null
            };

            _startTicking();

            // Initial tick
            if (_state.onTick) {
                _state.onTick(_state.remainingSeconds, _state.totalSeconds);
            }
        },

        /**
         * Start a break timer
         */
        startBreak(durationMinutes, callbacks = {}) {
            _stopTicking();

            const durationSeconds = durationMinutes * 60;

            _state = {
                status: 'break',
                totalSeconds: durationSeconds,
                remainingSeconds: durationSeconds,
                currentItem: { type: 'break', duration: durationMinutes, name: 'Mola' },
                startedAt: Date.now(),
                pausedAt: null,
                onTick: callbacks.onTick || null,
                onComplete: callbacks.onComplete || null,
                onBreakComplete: callbacks.onBreakComplete || null
            };

            _startTicking();

            if (_state.onTick) {
                _state.onTick(_state.remainingSeconds, _state.totalSeconds);
            }
        },

        /**
         * Pause the timer
         */
        pause() {
            if (_state.status === 'running') {
                _state.status = 'paused';
                _state.pausedAt = Date.now();
                _stopTicking();
            } else if (_state.status === 'break') {
                _state.status = 'break_paused';
                _state.pausedAt = Date.now();
                _stopTicking();
            }
        },

        /**
         * Resume the timer
         */
        resume() {
            if (_state.status === 'paused') {
                _state.status = 'running';
                _state.pausedAt = null;
                _startTicking();
            } else if (_state.status === 'break_paused') {
                _state.status = 'break';
                _state.pausedAt = null;
                _startTicking();
            }
        },

        /**
         * Skip current timer (mark as done and trigger callback)
         */
        skip() {
            _stopTicking();
            const item = _state.currentItem;
            const wasBreak = _state.status === 'break' || _state.status === 'break_paused';
            _state.status = 'idle';

            if (wasBreak) {
                if (_state.onBreakComplete) _state.onBreakComplete();
            } else {
                if (_state.onComplete) _state.onComplete(item, true); // true = skipped
            }
        },

        /**
         * Stop the timer completely
         */
        stop() {
            _stopTicking();
            const elapsed = _state.totalSeconds - _state.remainingSeconds;
            const item = _state.currentItem;
            _state.status = 'idle';
            _state.remainingSeconds = 0;
            return { item, elapsedSeconds: elapsed };
        },

        /**
         * Finish current focus early (count as completed)
         */
        finishEarly() {
            _stopTicking();
            const item = _state.currentItem;
            _state.status = 'idle';
            if (_state.onComplete) _state.onComplete(item, false);
        },

        updateRemainingMinutes(minutes) {
            if (_state.status !== 'idle') {
                const seconds = minutes * 60;
                _state.remainingSeconds = seconds;
                if (_state.remainingSeconds > _state.totalSeconds) {
                    _state.totalSeconds = _state.remainingSeconds;
                }
                if (_state.currentItem) {
                    _state.currentItem.duration = Math.max(_state.currentItem.duration, minutes);
                }
                if (_state.onTick) {
                    _state.onTick(_state.remainingSeconds, _state.totalSeconds);
                }
                return true;
            }
            return false;
        },

        /**
         * Reset timer to starting duration and pause
         */
        reset() {
            if (_state.status !== 'idle') {
                _stopTicking();
                _state.remainingSeconds = _state.totalSeconds;
                if (_state.status === 'running') _state.status = 'paused';
                if (_state.status === 'break') _state.status = 'break_paused';
                if (_state.onTick) {
                    _state.onTick(_state.remainingSeconds, _state.totalSeconds);
                }
            }
        },

        /**
         * Get elapsed minutes
         */
        getElapsedMinutes() {
            const elapsed = _state.totalSeconds - _state.remainingSeconds;
            return Math.floor(elapsed / 60);
        },

        /**
         * Check if timer is active (running or paused)
         */
        isActive() {
            return ['running', 'paused', 'break', 'break_paused'].includes(_state.status);
        },

        /**
         * Check if currently on break
         */
        isBreak() {
            return _state.status === 'break' || _state.status === 'break_paused';
        },

        /**
         * Destroy timer
         */
        destroy() {
            _stopTicking();
            _state.status = 'idle';
        },

        formatMMSS
    };
})();
