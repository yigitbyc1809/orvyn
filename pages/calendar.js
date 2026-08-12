/* ============================================
   ORVYN — Calendar Page (Futory Style)
   ============================================ */

const CalendarPage = (() => {
    'use strict';

    let _currentDate = new Date();
    let _selectedDate = new Date();
    
    function mount() {
        _currentDate = new Date();
        _selectedDate = new Date();
        OrvynHeader.show();
        OrvynHeader.render('Takvim');
        render();
    }

    function unmount() {}

    function render() {
        const content = document.getElementById('page-content');
        if (!content) return;

        const year = _currentDate.getFullYear();
        const month = _currentDate.getMonth();
        
        const monthNames = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
                            "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
        
        content.innerHTML = `
            <!-- Header (Month & Arrows) -->
            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
                <div>
                    <div class="cal-month-title">${monthNames[month]}</div>
                    <div class="cal-year">${year}</div>
                </div>
                <div class="cal-nav-arrows">
                    <button class="cal-nav-btn" id="prev-month">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
                    </button>
                    <button class="cal-nav-btn" id="next-month">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
                    </button>
                </div>
            </div>

            <!-- Full Month Grid -->
            <div class="card border border-white/50 shadow-sm" style="padding: 16px; margin-bottom: 24px;">
                <div class="cal-grid-header">
                    <span>Pzt</span><span>Sal</span><span>Çar</span><span>Per</span><span>Cum</span><span>Cmt</span><span>Paz</span>
                </div>
                <div class="cal-grid">
                    ${_renderCalendarGrid(year, month)}
                </div>
            </div>

            <!-- Upcoming Today Section -->
            <div class="upcoming-section">
                <div class="upcoming-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    ${_isToday(_selectedDate) ? 'Bugün Yaklaşanlar' : 'Yaklaşan Görevler'}
                </div>
                <div style="display: flex; flex-direction: column; gap: 12px;">
                    ${_renderUpcomingCards()}
                </div>
            </div>
        `;

        _bindEvents();
    }

    function _renderCalendarGrid(year, month) {
        const firstDay = new Date(year, month, 1).getDay(); // 0 is Sun
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();
        
        const todayStr = OrvynStore.getToday();
        const selectedStr = _formatDateStr(_selectedDate);
        const calendarData = OrvynStore.getCalendarMonth(year, month);
        
        let html = '';
        
        // Prev month padding
        for (let i = firstDay - 1; i >= 0; i--) {
            html += `<div class="cal-day-cell other-month">${daysInPrevMonth - i}</div>`;
        }
        
        // Current month days
        for (let i = 1; i <= daysInMonth; i++) {
            const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const isToday = dStr === todayStr;
            const isSelected = dStr === selectedStr;
            const hasData = calendarData[dStr] ? 'has-event' : '';
            
            // Random events for demo styling matching Futory
            const fakeEvent = (i % 3 === 0) ? 'has-event' : '';
            const eventClass = hasData || fakeEvent;
            
            html += `
                <div class="cal-day-cell ${isToday ? 'today' : ''} ${isSelected && !isToday ? 'selected' : ''} ${eventClass}" 
                     data-day="${i}">
                    ${i}
                </div>
            `;
        }
        
        // Next month padding
        const totalCells = firstDay + daysInMonth;
        const remainingCells = 42 - totalCells; // 6 rows max
        for (let i = 1; i <= remainingCells; i++) {
            if (i > (35 - totalCells) && remainingCells <= 7) break; // Don't add a 6th row if empty
            html += `<div class="cal-day-cell other-month">${i}</div>`;
        }
        
        return html;
    }

    function _renderUpcomingCards() {
        // Mocking some events based on Futory screenshot
        // In a real app, this would query OrvynStore.getPlan(selectedDate)
        
        return `
            <div class="upcoming-card green">
                <div class="upcoming-card-info">
                    <div class="upcoming-card-name">Tasarım Toplantısı</div>
                    <div class="upcoming-card-time">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        10:00 - 11:30
                    </div>
                </div>
                <div class="upcoming-card-avatars">
                    <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop" alt="User">
                    <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop" alt="User">
                </div>
            </div>
            
            <div class="upcoming-card blue">
                <div class="upcoming-card-info">
                    <div class="upcoming-card-name">Hedef İncelemesi</div>
                    <div class="upcoming-card-time">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        14:00 - 15:00
                    </div>
                </div>
                <div class="upcoming-card-badge">UZAKTAN</div>
            </div>
            
            <div class="upcoming-card orange">
                <div class="upcoming-card-info">
                    <div class="upcoming-card-name">Fikir Fırtınası</div>
                    <div class="upcoming-card-time">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        16:00 - 17:00
                    </div>
                </div>
            </div>
        `;
    }

    function _bindEvents() {
        document.getElementById('prev-month')?.addEventListener('click', () => {
            _currentDate.setMonth(_currentDate.getMonth() - 1);
            render();
        });

        document.getElementById('next-month')?.addEventListener('click', () => {
            _currentDate.setMonth(_currentDate.getMonth() + 1);
            render();
        });

        document.querySelectorAll('.cal-day-cell:not(.other-month)').forEach(cell => {
            cell.addEventListener('click', (e) => {
                const day = parseInt(e.target.dataset.day);
                if (day) {
                    _selectedDate = new Date(_currentDate.getFullYear(), _currentDate.getMonth(), day);
                    render();
                }
            });
        });
    }
    
    function _formatDateStr(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }
    
    function _isToday(date) {
        const today = new Date();
        return date.getDate() === today.getDate() && 
               date.getMonth() === today.getMonth() && 
               date.getFullYear() === today.getFullYear();
    }

    return { mount, unmount, render };
})();
