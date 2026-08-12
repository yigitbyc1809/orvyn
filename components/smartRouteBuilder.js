/* ============================================
   ORVYN — Smart Route Builder Component
   ============================================ */

const SmartRouteBuilder = (() => {
    'use strict';

    let _state = {};
    let _modalOverlay = null;

    function _initState() {
        const now = new Date();
        const startH = String(now.getHours()).padStart(2, '0');
        const startM = String(now.getMinutes()).padStart(2, '0');
        
        _state = {
            step: 1,
            startTime: `${startH}:${startM}`,
            finishTime: '22:00',
            availableTasks: OrvynStore.getTasks().filter(t => !t.completed),
            selectedTaskIds: [],
            taskDurations: {},
            pomodoroDuration: 25,
            shortBreakDuration: 5,
            longBreakInterval: 4,
            longBreakDuration: 15,
            hasFixedEvent: false,
            fixedEventStart: '12:00',
            fixedEventEnd: '13:00'
        };
    }

    function open() {
        _initState();
        _renderModal();
    }

    function close() {
        if (_modalOverlay) {
            _modalOverlay.classList.remove('modal-enter');
            _modalOverlay.classList.add('modal-exit');
            setTimeout(() => {
                if (_modalOverlay) _modalOverlay.remove();
                _modalOverlay = null;
                document.body.style.overflow = '';
            }, 250);
        }
    }

    function _nextStep() {
        if (_state.step === 3 && _state.selectedTaskIds.length === 0) {
            Toast.show('Lütfen en az bir görev seçin.', 'warning');
            return;
        }
        if (_state.step === 8 && _state.hasFixedEvent) {
            if (_state.fixedEventStart >= _state.fixedEventEnd) {
                Toast.show('Sabit etkinlik bitiş saati başlangıçtan sonra olmalıdır.', 'warning');
                return;
            }
        }
        
        _state.step++;
        _updateModalContent();
    }

    function _prevStep() {
        if (_state.step > 1) {
            _state.step--;
            _updateModalContent();
        }
    }

    function _renderModal() {
        if (typeof Modal !== 'undefined' && Modal.close) Modal.close();

        _modalOverlay = document.createElement('div');
        _modalOverlay.className = 'modal-overlay modal-enter flex items-center justify-center';
        _modalOverlay.style.cssText = 'position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(8px); z-index: 1000;';

        const content = document.createElement('div');
        content.className = 'premium-modal-glass bg-[#F5F6F8]/80 dark:bg-[#1D1D1F]/80 w-[90%] max-w-[420px] max-h-[80vh] rounded-[24px] overflow-hidden shadow-2xl flex flex-col relative border border-white/20 backdrop-blur-xl';
        
        content.innerHTML = `
            <!-- Header -->
            <div class="px-6 py-5 border-b border-black/5 flex justify-between items-center relative z-10 shrink-0">
                <div>
                    <h3 class="text-[20px] font-[700] text-[#1D1D1F] dark:text-white leading-tight">Smart Route Builder</h3>
                    <p class="text-[#6E6E73] text-[13px] font-[500]">Bugünkü programını hazırlayalım.</p>
                </div>
                <button class="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center text-on-surface hover:bg-black/10 transition-colors" id="srb-close">
                    <span class="material-symbols-outlined text-[18px]">close</span>
                </button>
            </div>
            <!-- Body -->
            <div class="px-6 py-6 overflow-y-auto grow custom-scrollbar" id="srb-body"></div>
            <!-- Footer -->
            <div class="px-6 py-4 border-t border-black/5 flex justify-between items-center shrink-0 bg-transparent">
                <button class="text-[#6E6E73] font-bold px-4 py-2 opacity-50" id="srb-prev" style="visibility: hidden;">Geri</button>
                <div class="flex gap-1" id="srb-dots"></div>
                <button class="bg-primary text-white font-bold px-6 py-2.5 rounded-full shadow-md active:scale-95 transition-all" id="srb-next">İleri</button>
            </div>
        `;

        _modalOverlay.appendChild(content);
        document.body.appendChild(_modalOverlay);
        document.body.style.overflow = 'hidden';

        _modalOverlay.querySelector('#srb-close').addEventListener('click', close);
        _modalOverlay.querySelector('#srb-prev').addEventListener('click', _prevStep);
        _modalOverlay.querySelector('#srb-next').addEventListener('click', () => {
            if (_state.step === 9) _generateRoute();
            else _nextStep();
        });

        _updateModalContent();
    }

    function _updateModalContent() {
        const body = _modalOverlay.querySelector('#srb-body');
        const prevBtn = _modalOverlay.querySelector('#srb-prev');
        const nextBtn = _modalOverlay.querySelector('#srb-next');
        const dotsContainer = _modalOverlay.querySelector('#srb-dots');

        prevBtn.style.visibility = _state.step > 1 ? 'visible' : 'hidden';
        nextBtn.textContent = _state.step === 9 ? 'Rotayı Oluştur' : 'İleri';

        let dotsHtml = '';
        for (let i = 1; i <= 9; i++) {
            const isActive = i === _state.step;
            const isPast = i < _state.step;
            dotsHtml += `<div class="w-2 h-2 rounded-full ${isActive ? 'bg-primary w-4' : isPast ? 'bg-primary/50' : 'bg-black/10'} transition-all duration-300"></div>`;
        }
        dotsContainer.innerHTML = dotsHtml;

        body.style.opacity = '0';
        body.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
            body.innerHTML = _getStepHtml();
            _bindStepEvents();
            _bindTimePickers();
            body.style.transition = 'all 0.3s ease-out';
            body.style.opacity = '1';
            body.style.transform = 'translateY(0)';
        }, 150);
    }

    function _createTimePicker(id, value) {
        const [h, m] = value.split(':');
        return `
            <div class="flex items-center gap-3 custom-time-picker" id="${id}" data-val="${value}">
                <div class="flex flex-col items-center bg-white/50 dark:bg-black/20 rounded-2xl p-1 border border-black/5 shadow-sm">
                    <button class="w-12 h-10 flex items-center justify-center text-[#1D1D1F]/50 hover:bg-black/5 rounded-xl active:scale-95 transition-all tp-h-up">
                        <span class="material-symbols-outlined text-[24px]">expand_less</span>
                    </button>
                    <div class="text-[36px] font-[800] text-[#1D1D1F] dark:text-white w-14 text-center tp-h-val select-none">${h}</div>
                    <button class="w-12 h-10 flex items-center justify-center text-[#1D1D1F]/50 hover:bg-black/5 rounded-xl active:scale-95 transition-all tp-h-down">
                        <span class="material-symbols-outlined text-[24px]">expand_more</span>
                    </button>
                </div>
                <div class="text-[28px] font-[800] text-black/30 dark:text-white/30 pb-1">:</div>
                <div class="flex flex-col items-center bg-white/50 dark:bg-black/20 rounded-2xl p-1 border border-black/5 shadow-sm">
                    <button class="w-12 h-10 flex items-center justify-center text-[#1D1D1F]/50 hover:bg-black/5 rounded-xl active:scale-95 transition-all tp-m-up">
                        <span class="material-symbols-outlined text-[24px]">expand_less</span>
                    </button>
                    <div class="text-[36px] font-[800] text-[#1D1D1F] dark:text-white w-14 text-center tp-m-val select-none">${m}</div>
                    <button class="w-12 h-10 flex items-center justify-center text-[#1D1D1F]/50 hover:bg-black/5 rounded-xl active:scale-95 transition-all tp-m-down">
                        <span class="material-symbols-outlined text-[24px]">expand_more</span>
                    </button>
                </div>
            </div>
        `;
    }

    function _createSmallTimePicker(id, value) {
        const [h, m] = value.split(':');
        return `
            <div class="flex items-center gap-1 custom-time-picker" id="${id}" data-val="${value}">
                <div class="flex flex-col items-center bg-white border border-black/10 rounded-xl p-1">
                    <button class="w-10 h-8 flex items-center justify-center text-black/50 hover:bg-black/5 rounded-lg tp-h-up active:scale-95 transition-all">
                        <span class="material-symbols-outlined text-[20px]">expand_less</span>
                    </button>
                    <div class="text-[20px] font-[700] text-[#1D1D1F] w-10 text-center tp-h-val select-none">${h}</div>
                    <button class="w-10 h-8 flex items-center justify-center text-black/50 hover:bg-black/5 rounded-lg tp-h-down active:scale-95 transition-all">
                        <span class="material-symbols-outlined text-[20px]">expand_more</span>
                    </button>
                </div>
                <div class="text-[18px] font-[800] text-black/30 pb-1">:</div>
                <div class="flex flex-col items-center bg-white border border-black/10 rounded-xl p-1">
                    <button class="w-10 h-8 flex items-center justify-center text-black/50 hover:bg-black/5 rounded-lg tp-m-up active:scale-95 transition-all">
                        <span class="material-symbols-outlined text-[20px]">expand_less</span>
                    </button>
                    <div class="text-[20px] font-[700] text-[#1D1D1F] w-10 text-center tp-m-val select-none">${m}</div>
                    <button class="w-10 h-8 flex items-center justify-center text-black/50 hover:bg-black/5 rounded-lg tp-m-down active:scale-95 transition-all">
                        <span class="material-symbols-outlined text-[20px]">expand_more</span>
                    </button>
                </div>
            </div>
        `;
    }

    function _bindTimePickers() {
        _modalOverlay.querySelectorAll('.custom-time-picker').forEach(picker => {
            const id = picker.id;
            const hVal = picker.querySelector('.tp-h-val');
            const mVal = picker.querySelector('.tp-m-val');
            let [h, m] = picker.dataset.val.split(':').map(Number);
            
            const update = () => {
                const hStr = String(h).padStart(2, '0');
                const mStr = String(m).padStart(2, '0');
                hVal.textContent = hStr;
                mVal.textContent = mStr;
                const newVal = `${hStr}:${mStr}`;
                picker.dataset.val = newVal;
                
                if (id === 'inp-startTime') _state.startTime = newVal;
                else if (id === 'inp-finishTime') _state.finishTime = newVal;
                else if (id === 'inp-fixedStart') _state.fixedEventStart = newVal;
                else if (id === 'inp-fixedEnd') _state.fixedEventEnd = newVal;
            };

            picker.querySelector('.tp-h-up').addEventListener('click', () => { h = (h + 1) % 24; update(); });
            picker.querySelector('.tp-h-down').addEventListener('click', () => { h = (h - 1 + 24) % 24; update(); });
            picker.querySelector('.tp-m-up').addEventListener('click', () => { m = (m + 5) % 60; update(); });
            picker.querySelector('.tp-m-down').addEventListener('click', () => { m = (m - 5 + 60) % 60; update(); });
        });
    }

    function _getStepHtml() {
        const s = _state;
        
        switch (s.step) {
            case 1:
                return `
                    <div class="flex flex-col items-center justify-center py-4">
                        <span class="material-symbols-outlined text-[48px] text-primary mb-4">routine</span>
                        <h4 class="text-[18px] font-[600] text-[#1D1D1F] mb-6">Güne saat kaçta başlayacaksın?</h4>
                        ${_createTimePicker('inp-startTime', s.startTime)}
                    </div>`;
            case 2:
                return `
                    <div class="flex flex-col items-center justify-center py-4">
                        <span class="material-symbols-outlined text-[48px] text-primary mb-4">nightlight</span>
                        <h4 class="text-[18px] font-[600] text-[#1D1D1F] mb-6">Bugün saat kaçta bitirmek istiyorsun?</h4>
                        ${_createTimePicker('inp-finishTime', s.finishTime)}
                    </div>`;
            case 3:
                if (s.availableTasks.length === 0) {
                    return `
                        <div class="text-center py-8">
                            <span class="material-symbols-outlined text-[48px] text-[#F57C00] mb-4">warning</span>
                            <p class="text-[#1D1D1F] font-[600]">Tamamlanmamış görev bulunamadı.</p>
                            <p class="text-[#6E6E73] text-[13px] mt-2">Rota oluşturmak için lütfen görev ekleyin.</p>
                        </div>`;
                }
                const cards = s.availableTasks.map(t => {
                    const selected = s.selectedTaskIds.includes(t.id);
                    return `
                        <div class="p-3 mb-2 rounded-[16px] border ${selected ? 'border-primary bg-primary-container' : 'border-black/5 bg-white'} flex items-center justify-between cursor-pointer task-select-card transition-all" data-id="${t.id}">
                            <div class="flex items-center gap-3">
                                <span class="text-[20px]">${t.emoji || '📝'}</span>
                                <span class="font-[600] text-[#1D1D1F]">${t.name}</span>
                            </div>
                            <div class="w-6 h-6 rounded-full border-2 ${selected ? 'border-primary bg-primary' : 'border-black/20'} flex items-center justify-center">
                                ${selected ? '<span class="material-symbols-outlined text-white text-[16px]">check</span>' : ''}
                            </div>
                        </div>`;
                }).join('');
                return `
                    <h4 class="text-[17px] font-[600] text-[#1D1D1F] mb-4">Hangi görevleri planlamak istiyorsun?</h4>
                    <div class="flex flex-col gap-1 max-h-[300px] overflow-y-auto pr-1">${cards}</div>`;
            case 4:
                return `
                    <div class="flex flex-col items-center justify-center py-4">
                        <span class="material-symbols-outlined text-[48px] text-primary mb-4">timelapse</span>
                        <h4 class="text-[18px] font-[600] text-[#1D1D1F] mb-6">Pomodoro (Odak) Süresi</h4>
                        <div class="flex flex-wrap justify-center gap-3">
                            ${[25, 30, 40, 45, 50, 60].map(d => `
                                <button class="w-16 h-16 rounded-full flex flex-col items-center justify-center text-[16px] font-[700] border-2 ${s.pomodoroDuration === d ? 'border-primary bg-primary-container text-primary' : 'border-black/5 bg-white text-[#1D1D1F]'} pomo-dur-btn" data-val="${d}">${d}<span class="text-[10px] font-[500]">dk</span></button>
                            `).join('')}
                        </div>
                    </div>`;
            case 5:
                return `
                    <div class="flex flex-col items-center justify-center py-4">
                        <span class="material-symbols-outlined text-[48px] text-primary mb-4">local_cafe</span>
                        <h4 class="text-[18px] font-[600] text-[#1D1D1F] mb-6">Kısa Mola Süresi</h4>
                        <div class="flex flex-wrap justify-center gap-3">
                            ${[5, 10, 15, 20].map(d => `
                                <button class="w-16 h-16 rounded-full flex flex-col items-center justify-center text-[16px] font-[700] border-2 ${s.shortBreakDuration === d ? 'border-primary bg-primary-container text-primary' : 'border-black/5 bg-white text-[#1D1D1F]'} short-brk-btn" data-val="${d}">${d}<span class="text-[10px] font-[500]">dk</span></button>
                            `).join('')}
                        </div>
                    </div>`;
            case 6:
                return `
                    <div class="flex flex-col items-center justify-center py-4">
                        <span class="material-symbols-outlined text-[48px] text-[#F57C00] mb-4">signpost</span>
                        <h4 class="text-[18px] font-[600] text-[#1D1D1F] mb-6 text-center">Kaç pomodorodan sonra uzun mola?</h4>
                        <div class="flex flex-wrap justify-center gap-3">
                            ${[2, 3, 4, 5].map(d => `
                                <button class="w-16 h-16 rounded-full flex flex-col items-center justify-center text-[20px] font-[700] border-2 ${s.longBreakInterval === d ? 'border-[#F57C00] bg-[#FFF4E5] text-[#F57C00]' : 'border-black/5 bg-white text-[#1D1D1F]'} long-int-btn" data-val="${d}">${d}</button>
                            `).join('')}
                        </div>
                    </div>`;
            case 7:
                return `
                    <div class="flex flex-col items-center justify-center py-4">
                        <span class="material-symbols-outlined text-[48px] text-[#8E24AA] mb-4">weekend</span>
                        <h4 class="text-[18px] font-[600] text-[#1D1D1F] mb-6">Uzun Mola Süresi</h4>
                        <div class="flex flex-wrap justify-center gap-3">
                            ${[15, 20, 30, 45, 60].map(d => `
                                <button class="w-16 h-16 rounded-full flex flex-col items-center justify-center text-[16px] font-[700] border-2 ${s.longBreakDuration === d ? 'border-[#8E24AA] bg-[#F3E5F5] text-[#8E24AA]' : 'border-black/5 bg-white text-[#1D1D1F]'} long-brk-btn" data-val="${d}">${d}<span class="text-[10px] font-[500]">dk</span></button>
                            `).join('')}
                        </div>
                    </div>`;
            case 8:
                return `
                    <div class="flex flex-col items-center justify-center py-4">
                        <span class="material-symbols-outlined text-[48px] text-[#EA4335] mb-4">event</span>
                        <h4 class="text-[18px] font-[600] text-[#1D1D1F] mb-4">Bugün sabit bir etkinliğin var mı?</h4>
                        <p class="text-[#6E6E73] text-[13px] text-center mb-6">Okul, toplantı, spor gibi (bu saat aralığına görev atanmaz).</p>
                        
                        <div class="flex gap-4 mb-6">
                            <button class="px-6 py-2 rounded-full font-bold border-2 ${s.hasFixedEvent ? 'border-primary bg-primary-container text-primary' : 'border-black/10 bg-white text-[#1D1D1F]'} fixed-btn" data-val="true">Evet</button>
                            <button class="px-6 py-2 rounded-full font-bold border-2 ${!s.hasFixedEvent ? 'border-primary bg-primary-container text-primary' : 'border-black/10 bg-white text-[#1D1D1F]'} fixed-btn" data-val="false">Hayır</button>
                        </div>

                        ${s.hasFixedEvent ? `
                            <div class="flex items-center gap-4 animate-[slideUp_0.3s_ease-out]">
                                <div class="flex flex-col items-center">
                                    <label class="text-[12px] font-bold text-[#6E6E73] mb-2">Başlangıç</label>
                                    ${_createSmallTimePicker('inp-fixedStart', s.fixedEventStart)}
                                </div>
                                <span class="font-bold text-black/20 mt-8">-</span>
                                <div class="flex flex-col items-center">
                                    <label class="text-[12px] font-bold text-[#6E6E73] mb-2">Bitiş</label>
                                    ${_createSmallTimePicker('inp-fixedEnd', s.fixedEventEnd)}
                                </div>
                            </div>
                        ` : ''}
                    </div>`;
            case 9:
                const selTasks = s.availableTasks.filter(t => s.selectedTaskIds.includes(t.id));
                const totalMins = selTasks.reduce((sum, t) => sum + (t.duration || 45), 0);
                
                return `
                    <div class="py-2">
                        <div class="flex items-center justify-between mb-6">
                            <h4 class="text-[18px] font-[700] text-[#1D1D1F]">Özet</h4>
                            <span class="material-symbols-outlined text-primary text-[24px]">verified</span>
                        </div>
                        
                        <div class="glass-panel p-4 rounded-[16px] border border-primary/30 bg-primary-container/30 mb-4 shadow-sm">
                            <div class="flex justify-between mb-2">
                                <span class="text-[#6E6E73] font-[500] text-[13px]">Çalışma Aralığı</span>
                                <span class="font-[700] text-[#1D1D1F] text-[14px]">${s.startTime} - ${s.finishTime}</span>
                            </div>
                            <div class="flex justify-between mb-2">
                                <span class="text-[#6E6E73] font-[500] text-[13px]">Seçilen Görevler</span>
                                <span class="font-[700] text-[#1D1D1F] text-[14px]">${selTasks.length} görev (${Math.floor(totalMins/60)}s ${totalMins%60}d)</span>
                            </div>
                            <div class="flex justify-between mb-2">
                                <span class="text-[#6E6E73] font-[500] text-[13px]">Pomodoro Düzeni</span>
                                <span class="font-[700] text-[#1D1D1F] text-[14px]">${s.pomodoroDuration} / ${s.shortBreakDuration} (Uzun: ${s.longBreakDuration})</span>
                            </div>
                            ${s.hasFixedEvent ? `
                            <div class="flex justify-between">
                                <span class="text-[#6E6E73] font-[500] text-[13px]">Sabit Etkinlik</span>
                                <span class="font-[700] text-[#EA4335] text-[14px]">${s.fixedEventStart} - ${s.fixedEventEnd}</span>
                            </div>
                            ` : ''}
                        </div>
                        <p class="text-[13px] text-[#6E6E73] text-center">Tüm tercihlerin alındı. Rotanı oluşturmak için ilerle.</p>
                    </div>`;
        }
    }

    function _bindStepEvents() {
        const s = _state;
        
        if (s.step === 3) {
            _modalOverlay.querySelectorAll('.task-select-card').forEach(card => {
                card.addEventListener('click', () => {
                    const id = card.dataset.id;
                    if (s.selectedTaskIds.includes(id)) {
                        s.selectedTaskIds = s.selectedTaskIds.filter(x => x !== id);
                    } else {
                        s.selectedTaskIds.push(id);
                    }
                    _updateModalContent(); // re-render step 3
                });
            });
        }
        else if (s.step === 4) {
            _modalOverlay.querySelectorAll('.pomo-dur-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    s.pomodoroDuration = parseInt(btn.dataset.val);
                    _updateModalContent();
                });
            });
        }
        else if (s.step === 5) {
            _modalOverlay.querySelectorAll('.short-brk-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    s.shortBreakDuration = parseInt(btn.dataset.val);
                    _updateModalContent();
                });
            });
        }
        else if (s.step === 6) {
            _modalOverlay.querySelectorAll('.long-int-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    s.longBreakInterval = parseInt(btn.dataset.val);
                    _updateModalContent();
                });
            });
        }
        else if (s.step === 7) {
            _modalOverlay.querySelectorAll('.long-brk-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    s.longBreakDuration = parseInt(btn.dataset.val);
                    _updateModalContent();
                });
            });
        }
        else if (s.step === 8) {
            _modalOverlay.querySelectorAll('.fixed-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    s.hasFixedEvent = btn.dataset.val === 'true';
                    _updateModalContent();
                });
            });
        }
    }

    /**
     * Engine to generate the route using local JS
     */
    function _generateRoute() {
        const selTasks = _state.availableTasks.filter(t => _state.selectedTaskIds.includes(t.id));
        
        // Time parsing helper
        const parseTime = (timeStr, baseDate = new Date()) => {
            const [h, m] = timeStr.split(':').map(Number);
            const d = new Date(baseDate);
            d.setHours(h, m, 0, 0);
            return d;
        };
        
        let currentTime = parseTime(_state.startTime);
        let finishTimeObj = parseTime(_state.finishTime);
        if (finishTimeObj < currentTime) {
            // Assume finish time is next day
            finishTimeObj.setDate(finishTimeObj.getDate() + 1);
        }

        let fixedStart = _state.hasFixedEvent ? parseTime(_state.fixedEventStart) : null;
        let fixedEnd = _state.hasFixedEvent ? parseTime(_state.fixedEventEnd) : null;

        if (fixedStart && fixedEnd && fixedEnd < fixedStart) {
            fixedEnd.setDate(fixedEnd.getDate() + 1);
        }

        // Validation for overlap in fixed event
        if (fixedStart && fixedStart < currentTime && fixedEnd > currentTime) {
            currentTime = new Date(fixedEnd); 
        }

        const items = [];
        let pomodoroCounter = 0;
        let totalFocusMinutes = 0;
        let totalBreakMinutes = 0;

        for (let i = 0; i < selTasks.length; i++) {
            const t = selTasks[i];
            let remainingTaskDur = t.duration || 45;
            
            while (remainingTaskDur > 0) {
                // Determine duration for this chunk (pomodoro size or remaining task)
                let chunkDur = Math.min(remainingTaskDur, _state.pomodoroDuration);
                
                // Check if this chunk goes past finish time
                let tentativeEnd = new Date(currentTime.getTime() + chunkDur * 60000);
                
                // Check collision with fixed event
                if (fixedStart && currentTime < fixedStart && tentativeEnd > fixedStart) {
                    currentTime = new Date(fixedEnd);
                    tentativeEnd = new Date(currentTime.getTime() + chunkDur * 60000);
                }

                if (tentativeEnd > finishTimeObj) {
                    _showTimeWarning();
                    return; // Stop generation
                }

                // Create Pomodoro Item
                const startStr = OrvynPlanner.formatTime(currentTime);
                const endObj = tentativeEnd;
                const endStr = OrvynPlanner.formatTime(endObj);

                items.push({
                    id: OrvynStore.generateId(),
                    type: 'task',
                    taskId: t.id,
                    name: `${t.name}`,
                    emoji: t.emoji || OrvynPlanner.assignEmoji(t.name),
                    duration: chunkDur,
                    priority: t.priority || 'medium',
                    startTime: startStr,
                    endTime: endStr,
                    startTimestamp: currentTime.getTime(),
                    endTimestamp: endObj.getTime(),
                    status: 'not_started'
                });

                totalFocusMinutes += chunkDur;
                currentTime = endObj;
                remainingTaskDur -= chunkDur;
                pomodoroCounter++;

                // Add Break if not the very last task chunk
                if (remainingTaskDur > 0 || i < selTasks.length - 1) {
                    const isLongBreak = (pomodoroCounter % _state.longBreakInterval === 0);
                    const breakDur = isLongBreak ? _state.longBreakDuration : _state.shortBreakDuration;

                    let bEnd = new Date(currentTime.getTime() + breakDur * 60000);
                    
                    // Skip break if it collides with fixed event
                    if (fixedStart && currentTime < fixedStart && bEnd > fixedStart) {
                        currentTime = new Date(fixedEnd);
                        bEnd = new Date(currentTime.getTime() + breakDur * 60000);
                    }
                    
                    if (bEnd > finishTimeObj) {
                        // Break exceeds finish time, just stop adding break
                        break;
                    }

                    items.push({
                        id: OrvynStore.generateId(),
                        type: 'break',
                        name: isLongBreak ? 'Uzun Mola' : 'Mola',
                        emoji: isLongBreak ? '🛋️' : '☕',
                        duration: breakDur,
                        startTime: OrvynPlanner.formatTime(currentTime),
                        endTime: OrvynPlanner.formatTime(bEnd),
                        startTimestamp: currentTime.getTime(),
                        endTimestamp: bEnd.getTime(),
                        status: 'not_started'
                    });

                    totalBreakMinutes += breakDur;
                    currentTime = bEnd;
                }
            }
        }

        if (items.length === 0) return;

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
            taskCount: selTasks.length,
            items,
            completedTasks: 0,
            skippedTasks: 0,
            progress: 0,
            status: 'active'
        };

        OrvynStore.saveTodayPlan(plan);
        Toast.show('Rota başarıyla oluşturuldu! 🚀', 'success');
        
        close();
        if (typeof FocusPage !== 'undefined' && FocusPage.mount) {
            FocusPage.mount(); // Trigger refresh
        }
    }

    function _showTimeWarning() {
        const body = _modalOverlay.querySelector('#srb-body');
        const nextBtn = _modalOverlay.querySelector('#srb-next');
        nextBtn.style.display = 'none'; // hide next

        body.innerHTML = `
            <div class="text-center py-6 animate-[slideUp_0.3s_ease-out]">
                <span class="material-symbols-outlined text-[48px] text-[#EA4335] mb-4">error</span>
                <h4 class="text-[18px] font-[700] text-[#1D1D1F] mb-2">Zaman Yetersiz!</h4>
                <p class="text-[#6E6E73] text-[14px] mb-6">Seçtiğin görevler ve molalar belirttiğin bitiş saatine sığmıyor.</p>
                <div class="flex flex-col gap-3">
                    <button class="bg-black/5 text-[#1D1D1F] font-bold py-3 rounded-full hover:bg-black/10 transition-all" onclick="SmartRouteBuilder.goToStep(2)">Bitiş Saatini İleri Al</button>
                    <button class="bg-black/5 text-[#1D1D1F] font-bold py-3 rounded-full hover:bg-black/10 transition-all" onclick="SmartRouteBuilder.goToStep(3)">Bazı Görevleri Çıkar</button>
                </div>
            </div>
        `;
    }

    function goToStep(s) {
        _state.step = s;
        const nextBtn = _modalOverlay.querySelector('#srb-next');
        if (nextBtn) nextBtn.style.display = 'block';
        _updateModalContent();
    }

    /**
     * Dynamically synchronizes the active route with the global tasks list 
     * and shifts timelines for not_started items based on actual time elapsed.
     */
    function recalculateActiveRoute() {
        const plan = OrvynStore.getTodayPlan();
        if (!plan || plan.status !== 'active') return;

        const allTasks = OrvynStore.getTasks();
        const activeTasks = allTasks.filter(t => !t.completed);
        
        // 1. Remove not_started tasks from plan if they were deleted from global tasks
        plan.items = plan.items.filter(item => {
            if (item.type !== 'task') return true;
            if (item.status === 'not_started') {
                return activeTasks.some(t => t.id === item.taskId);
            }
            return true; // keep completed/in_progress even if deleted to keep history
        });

        // 2. We DO NOT automatically add new active tasks that are missing from the plan.
        // The user's route is a chosen set of tasks. If they want to add newly created tasks
        // to their route, they should use the 'Rebuild Route' feature. Auto-adding tasks
        // when a task is completed causes unexpected behavior.
        const newTasks = []; 
        
        newTasks.forEach(t => {
            // Append short break before new task if the last item wasn't a break
            const lastItem = plan.items[plan.items.length - 1];
            if (lastItem && lastItem.type !== 'break') {
                plan.items.push({
                    id: OrvynStore.generateId(),
                    type: 'break',
                    name: 'Mola',
                    emoji: '☕',
                    duration: 5,
                    status: 'not_started'
                });
            }
            // Append the new task
            plan.items.push({
                id: OrvynStore.generateId(),
                type: 'task',
                taskId: t.id,
                name: t.name,
                emoji: t.emoji || OrvynPlanner.assignEmoji(t.name),
                duration: t.duration || 25,
                priority: t.priority || 'medium',
                status: 'not_started'
            });
        });

        // 3. Shift timings for not_started items
        let currentTime = new Date();
        
        // Find the last item that is completed, skipped, or in_progress to determine where to start shifting
        let lastActiveItemEnd = null;
        for (let i = plan.items.length - 1; i >= 0; i--) {
            if (plan.items[i].status !== 'not_started' && plan.items[i].endTimestamp) {
                lastActiveItemEnd = new Date(plan.items[i].endTimestamp);
                break;
            }
        }
        
        if (lastActiveItemEnd && lastActiveItemEnd > currentTime) {
            currentTime = lastActiveItemEnd;
        }

        // Now update all not_started items
        plan.items.forEach(item => {
            if (item.status === 'not_started') {
                const endObj = new Date(currentTime.getTime() + item.duration * 60000);
                item.startTime = OrvynPlanner.formatTime(currentTime);
                item.endTime = OrvynPlanner.formatTime(endObj);
                item.startTimestamp = currentTime.getTime();
                item.endTimestamp = endObj.getTime();
                
                currentTime = endObj;
            }
        });

        // Update total counters
        let totalFocus = 0;
        let totalBreak = 0;
        let completed = 0;
        let skipped = 0;
        plan.items.forEach(i => {
            if (i.type === 'task') totalFocus += (i.actualDuration || i.duration);
            if (i.type === 'break') totalBreak += i.duration;
            if (i.type === 'task' && i.status === 'completed') completed++;
            if (i.type === 'task' && i.status === 'skipped') skipped++;
        });

        plan.totalFocusMinutes = totalFocus;
        plan.totalBreakMinutes = totalBreak;
        plan.completedTasks = completed;
        plan.skippedTasks = skipped;
        plan.endTime = plan.items.length > 0 ? plan.items[plan.items.length - 1].endTime : plan.startTime;

        OrvynStore.saveTodayPlan(plan);
        
        // Dispatch event so UI updates
        document.dispatchEvent(new Event('orvyn:plan_updated'));
    }

    return { open, close, goToStep, recalculateActiveRoute };
})();

window.SmartRouteBuilder = SmartRouteBuilder;
