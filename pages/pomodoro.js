/* ============================================
   ORVYN — Pomodoro Focus Page (Futory Style)
   ============================================ */

const PomodoroPage = (() => {
    'use strict';

    let _timerInterval = null;
    let _selectedTaskForCustom = null;
    let _customDuration = 25; // default 25 mins
    let _fullscreenHandler = null;
    let _milestoneTriggeredForId = null;
    let _summaryData = null;

    function mount() {
        OrvynHeader.hide();
        render();
        _startUIUpdateLoop();

        if (!_fullscreenHandler) {
            _fullscreenHandler = () => {
                const icon = document.getElementById('fullscreen-icon');
                if (document.fullscreenElement) {
                    document.body.classList.add('full-screen-active');
                    if (icon) icon.textContent = 'fullscreen_exit';
                } else {
                    document.body.classList.remove('full-screen-active');
                    if (icon) icon.textContent = 'fullscreen';
                }
            };
            document.addEventListener('fullscreenchange', _fullscreenHandler);
        }
    }

    function unmount() {
        if (_timerInterval) {
            clearInterval(_timerInterval);
            _timerInterval = null;
        }
        
        // Ensure navbar is visible when leaving pomodoro page
        const nav = document.getElementById('bottom-nav');
        if (nav) nav.style.display = '';
        OrvynHeader.show();
    }

    function render() {
        const content = document.getElementById('page-content');
        if (!content) return;

        const state = OrvynTimer.getState();
        const isActive = OrvynTimer.isActive();

        // Hide navbar if timer is actively running/paused or showing summary
        const nav = document.getElementById('bottom-nav');
        if (nav) {
            nav.style.display = (isActive || _summaryData) ? 'none' : '';
        }

        if (_summaryData) {
            content.innerHTML = _renderTripSummary(_summaryData);
            _bindTripSummaryEvents();
        } else if (isActive) {
            content.innerHTML = _renderRunningTimer(state);
            _bindRunningEvents(state);
        } else {
            content.innerHTML = _renderIdleTimer();
            _bindIdleEvents();
        }
    }

    function _generateRandomRoute(durationMins = 25) {
        const speedPxPerSec = 15;
        const totalDistance = durationMins * 60 * speedPxPerSec;
        
        const tilesNeeded = Math.max(2, Math.ceil(totalDistance / 800));
        const startY = tilesNeeded * 800;
        const endY = 0;
        
        let pathData = `M 200 ${startY} `;
        let currentX = 200;
        let startX = 200;
        let endX = 200;
        
        const nodes = [{x: startX, y: startY}];
        
        // Generate a curvy route
        const stepY = 400; // a node every 400px
        const numNodes = Math.ceil(startY / stepY);
        
        for (let i = 1; i < numNodes; i++) {
            const nextY = startY - i * stepY;
            // random X between 100 and 300
            const nextX = 100 + Math.random() * 200;
            nodes.push({x: nextX, y: nextY});
        }
        nodes.push({x: 200, y: endY});
        endX = 200;
        
        // Build path data with bezier curves for smooth roads
        for (let i = 1; i < nodes.length; i++) {
            const prev = nodes[i - 1];
            const curr = nodes[i];
            const cpY = prev.y - (prev.y - curr.y) / 2;
            pathData += `C ${prev.x} ${cpY}, ${curr.x} ${cpY}, ${curr.x} ${curr.y} `;
        }
        
        const sceneryItems = [];
        const streetLabels = [];
        const streetNames = ["Main St", "Park Ave", "Central Rd", "Oak St", "Pine Ln", "Maple Dr"];
        
        const blockSizeY = 400;
        const numBlocks = Math.ceil(startY / blockSizeY);
        
        const blockShades = ['#E1E3E5', '#E6E8EA', '#DBDDDF', '#EAECEE'];
        
        for (let i = 0; i <= numBlocks; i++) {
            const blockCenterY = startY - (i * blockSizeY);
            
            // Street Label
            if (i > 0 && i < numBlocks) {
                const sName = streetNames[i % streetNames.length];
                streetLabels.push({ name: sName, x: 200, y: blockCenterY });
            }
            
            // Generate flat 2D blocks
            // Left side
            let cy = blockCenterY - 20;
            while (cy > blockCenterY - blockSizeY + 20) {
                if (Math.random() > 0.1) {
                    const w = 40 + Math.random() * 80;
                    const h = 40 + Math.random() * 100;
                    const x = 20 + Math.random() * 40; // close to left edge
                    const color = blockShades[Math.floor(Math.random() * blockShades.length)];
                    sceneryItems.push({ type: 'building', x, y: cy - h, w, h, color });
                    cy -= (h + 10 + Math.random() * 15);
                } else {
                    cy -= 40;
                }
            }
            
            // Right side
            cy = blockCenterY - 20;
            while (cy > blockCenterY - blockSizeY + 20) {
                if (Math.random() > 0.1) {
                    const w = 40 + Math.random() * 80;
                    const h = 40 + Math.random() * 100;
                    const x = 340 - w - Math.random() * 40; // close to right edge
                    const color = blockShades[Math.floor(Math.random() * blockShades.length)];
                    sceneryItems.push({ type: 'building', x, y: cy - h, w, h, color });
                    cy -= (h + 10 + Math.random() * 15);
                } else {
                    cy -= 40;
                }
            }
        }
        
        return {
            pathData: pathData.trim(),
            startX, startY, endX, endY,
            sceneryItems,
            streetLabels
        };
    }

    let _currentRoute = null;

    function _renderRunningTimer(state) {
        const item = state.currentItem || { name: 'Odaklanma', duration: _customDuration, id: 'custom' };
        const isBreak = state.status === 'break' || state.status === 'break_paused';
        const taskName = isBreak ? 'Mola Zamanı' : (item.name || 'Özel Oturum');
        
        const isPlaying = state.status === 'running' || state.status === 'break';
        const remaining = state.remainingSeconds || 0;
        const total = state.totalSeconds || (25 * 60);
        
        const formattedTime = state.formattedTime || '25:00';

        if (!_currentRoute || _currentRoute.taskId !== item.id) {
            const durationMins = item.duration || 25;
            _currentRoute = _generateRandomRoute(durationMins);
            _currentRoute.taskId = item.id;
            
            let numStops = 1;
            if (durationMins >= 60) numStops = 4;
            else if (durationMins >= 45) numStops = 3;
            else if (durationMins >= 25) numStops = 2;
            else if (durationMins <= 15) numStops = 1; 
            
            _currentRoute.milestones = [];
            for (let i = 1; i <= numStops; i++) {
                const expectedFrac = i / (numStops + 1);
                const frac = expectedFrac + (Math.random() * 0.1 - 0.05);
                _currentRoute.milestones.push({ fraction: frac, triggered: false, id: `ms-${i}` });
            }
        }
        
        const progressFraction = total > 0 ? (total - remaining) / total : 0;
        
        return `
            <style>
                .pomodoro-screen {
                    background-color: #F5F6F7; /* Light gray map base */
                    touch-action: none;
                }
                .dark .pomodoro-screen { background-color: #1A1A1C; }
                
                /* 2D Map Container */
                .pomodoro-2d-container {
                    width: 100%; 
                    height: 100%; 
                    position: absolute; 
                    inset: 0;
                }

                .city-building {
                    stroke: rgba(0,0,0,0.04);
                }
                .dark .city-building {
                    stroke: rgba(255,255,255,0.02);
                }

                /* Glass Panels */
                .pomodoro-glass {
                    background: rgba(255, 255, 255, 0.9);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.8);
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
                }
                .dark .pomodoro-glass {
                    background: rgba(28, 28, 30, 0.85);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
                }

                /* Floating action buttons */
                .pomodoro-fab {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
                    border: 1px solid rgba(0,0,0,0.05);
                }
                .dark .pomodoro-fab {
                    background: rgba(44, 44, 46, 0.95);
                    border: 1px solid rgba(255,255,255,0.1);
                }
            </style>

            <!-- Main Screen Container (100dvh, full width) -->
            <div class="pomodoro-screen absolute inset-0 w-full h-[100dvh] overflow-hidden z-0 flex flex-col">
                
                <!-- 2D Top-Down SVG Map -->
                <div class="pomodoro-2d-container flex justify-center items-center pointer-events-none">
                    <svg class="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
                        <defs>
                            <filter id="markerShadow">
                                <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity="0.2"/>
                            </filter>
                        </defs>
                        
                        <g id="focusMapGroup" style="transition: transform 1s linear; will-change: transform;">
                            
                            <!-- 2D Scenery Blocks -->
                            ${_currentRoute.sceneryItems ? _currentRoute.sceneryItems.map(item => `
                                <rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" fill="${item.color}" rx="4" class="city-building dark:opacity-10" />
                            `).join('') : ''}

                            <!-- Road Background (White/Dark Grey) -->
                            <path class="dark:stroke-[#2C2C2E]" d="${_currentRoute.pathData}" stroke-width="36" stroke-linecap="round" stroke-linejoin="round" stroke="#FFFFFF" fill="none" />
                            
                            <!-- Inner Road Border for contrast -->
                            <path class="dark:stroke-[#3A3A3C]" d="${_currentRoute.pathData}" stroke-width="38" stroke-linecap="round" stroke-linejoin="round" stroke="#EAEBEd" fill="none" style="z-index: -1;" />
                            
                            <!-- Active Route -->
                            <path id="route-active" d="${_currentRoute.pathData}" stroke="var(--color-primary)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-dasharray="2000" stroke-dashoffset="2000" style="transition: stroke-dashoffset 1s linear; will-change: stroke-dashoffset;" />
                            
                            <!-- Destination Group -->
                            <g id="route-destination" transform="translate(${_currentRoute.endX}, ${_currentRoute.endY})">
                                <circle cx="0" cy="0" r="12" fill="#FFFFFF" filter="url(#markerShadow)" />
                                <circle cx="0" cy="0" r="6" fill="var(--color-primary)" />
                            </g>

                            <!-- Milestone Group -->
                            <g id="route-milestone" style="opacity: 0; transition: opacity 0.5s;">
                                <circle cx="0" cy="0" r="10" fill="#FFFFFF" filter="url(#markerShadow)" />
                                <circle cx="0" cy="0" r="4" fill="#F59E0B" />
                            </g>

                            <!-- Street Labels -->
                            ${_currentRoute.streetLabels ? _currentRoute.streetLabels.map(l => `
                                <text x="${l.x}" y="${l.y}" fill="#9CA3AF" font-size="12" font-weight="600" text-anchor="middle" letter-spacing="0.5" font-family="system-ui, -apple-system, sans-serif" opacity="0.8">${l.name.toUpperCase()}</text>
                            `).join('') : ''}

                            <!-- Navigation Marker -->
                            <g id="route-car" transform="translate(${_currentRoute.startX}, ${_currentRoute.startY}) rotate(0)" style="will-change: transform;">
                                <!-- Circular Base -->
                                <circle cx="0" cy="0" r="16" fill="#FFFFFF" filter="url(#markerShadow)" />
                                <!-- Directional Arrow (Top-down style) -->
                                <path d="M 0 -6 L 6 6 L 0 3 L -6 6 Z" fill="var(--color-primary)" />
                            </g>
                        </g>
                    </svg>
                </div>

                <!-- Top Session Card -->
                <div class="absolute w-full z-50 flex justify-center pointer-events-none" style="top: max(16px, env(safe-area-inset-top));">
                    <div class="pomodoro-glass rounded-[20px] p-2 pr-3 flex items-center justify-between w-[calc(100%-32px)] max-w-[400px] pointer-events-auto">
                        <div class="flex items-center gap-3 pl-2">
                            <div class="w-10 h-10 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary">
                                <span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' 1;">near_me</span>
                            </div>
                            <div class="flex flex-col">
                                <span class="text-[15px] font-[700] text-gray-900 dark:text-white leading-tight max-w-[180px] truncate">${_escapeHtml(taskName)}</span>
                                <span class="text-[12px] font-[500] text-gray-500 dark:text-gray-400 leading-tight mt-0.5">Navigasyon Aktif</span>
                            </div>
                        </div>
                        <button class="w-10 h-10 rounded-full bg-gray-100/60 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer" id="close-timer-btn" title="Kapat">
                            <span class="material-symbols-outlined text-[20px] text-gray-700 dark:text-gray-200">close</span>
                        </button>
                    </div>
                </div>

                <!-- Floating Right Controls -->
                <div class="absolute right-4 z-40 flex flex-col gap-4 pointer-events-none" style="bottom: max(120px, calc(15vh + 32px));">
                    <button class="pomodoro-fab w-11 h-11 rounded-full flex items-center justify-center active:scale-95 transition-transform cursor-pointer pointer-events-auto" id="resetActionBtn" title="Sıfırla">
                        <span class="material-symbols-outlined text-[20px] text-gray-700 dark:text-gray-300">my_location</span>
                    </button>
                    <button class="pomodoro-fab w-11 h-11 rounded-full flex items-center justify-center active:scale-95 transition-transform cursor-pointer pointer-events-auto" id="rerouteBtn" title="Rastgele Rota">
                        <span class="material-symbols-outlined text-[20px] text-gray-700 dark:text-gray-300">alt_route</span>
                    </button>
                </div>

                <!-- Bottom Control Panel -->
                <div class="absolute bottom-0 left-0 w-full z-50 flex justify-center pointer-events-none pb-[calc(16px+env(safe-area-inset-bottom))] pt-6 px-4 bg-gradient-to-t from-black/5 dark:from-black/40 to-transparent">
                    <div class="pomodoro-glass rounded-[28px] p-4 flex items-center justify-between w-full max-w-[400px] pointer-events-auto shadow-xl">
                        
                        <!-- Left: Timer -->
                        <div class="flex flex-col pl-4 justify-center">
                            <span class="text-[42px] font-[800] leading-none text-gray-900 dark:text-white tabular-nums tracking-tight" id="timerText">${formattedTime}</span>
                            <span class="text-[12px] font-[600] text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-1.5" id="eta-text">Tahmini Varış</span>
                        </div>
                        
                        <!-- Right: Actions -->
                        <div class="flex items-center gap-3 pr-2 border-l border-gray-200/60 dark:border-gray-700/60 pl-4 ml-4">
                            <!-- Exit Button -->
                            <button class="w-12 h-12 rounded-full flex items-center justify-center text-red-500 bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 transition-colors cursor-pointer" id="skipActionBtn" title="Bitir/Çıkış">
                                <span class="material-symbols-outlined text-[22px]" style="font-variation-settings: 'FILL' 1;">power_settings_new</span>
                            </button>
                            
                            <!-- Play / Pause Main Action -->
                            <button class="w-14 h-14 rounded-full flex items-center justify-center active:scale-95 transition-transform shadow-md cursor-pointer text-white border-none ${isPlaying ? 'bg-gray-900 dark:bg-white dark:text-black hover:bg-gray-800' : 'bg-primary hover:bg-primary-dark'}" id="mainActionBtn">
                                <span id="actionIcon" class="material-symbols-outlined text-[28px]" style="font-variation-settings: 'FILL' 1;">${isPlaying ? 'pause' : 'play_arrow'}</span>
                                <span id="mainActionText" class="hidden">${isPlaying ? 'Exit' : 'Start'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function _renderIdleTimer() {
        const tasks = OrvynStore.getTasks().filter(t => !t.completed);
        
        return `
            <main class="w-full min-h-[100dvh] pb-32 pt-6 px-4 bg-background flex flex-col gap-4 items-center">
                
                <!-- 1. Top Card (Origin & Destination) -->
                <div class="w-full max-w-[420px] glass-panel dark: rounded-[24px] shadow-[0_4px_24px_rgba(0,0,0,0.04)] p-4 flex flex-col border border-primary/20 dark:border-white/[0.04]">
                    <div class="flex items-center">
                        <button class="text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2C2C2E] w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 mr-1" id="close-timer-btn">
                            <span class="material-symbols-outlined text-[24px]">arrow_back</span>
                        </button>

                        <div class="flex-grow flex relative">
                            <!-- Timeline Line -->
                            <div class="flex flex-col items-center w-8 flex-shrink-0 relative py-2">
                                <div class="w-3 h-3 rounded-full border-2 border-[#1A73E8] bg-transparent mt-1.5"></div>
                                <div class="flex-grow w-[2px] border-l-[2px] border-dotted border-gray-300 dark:border-gray-600 my-1"></div>
                                <div class="w-3 h-3 rounded-full border-2 border-transparent bg-[#EA4335] flex items-center justify-center mb-1.5">
                                    <div class="w-1 h-1 glass-panel rounded-full"></div>
                                </div>
                            </div>

                            <!-- Input Areas -->
                            <div class="flex flex-col flex-grow pr-1">
                                <div class="min-h-[46px] py-1 flex flex-col justify-center border-b border-gray-100 dark:border-[#2C2C2E] pl-1">
                                    <span class="text-[#1A73E8] text-[15px] font-semibold leading-tight">Başlangıç Noktanız</span>
                                    <span class="text-gray-400 text-[13px] font-[400] opacity-70 leading-tight">Mevcut konumunuz</span>
                                </div>
                                <button id="pomo-task-select-btn" class="min-h-[46px] py-1 flex flex-col justify-center text-left transition-colors hover:bg-gray-50 dark:hover:bg-[#2C2C2E] rounded-lg mt-1 px-1 cursor-pointer">
                                    <span class="text-gray-900 dark:text-white text-[15px] font-semibold leading-tight">Hedef Görev</span>
                                    <span id="pomo-selected-task-text" class="text-gray-500 text-[13px] font-[400] opacity-70 leading-tight truncate w-full">${I18n.t('pomodoro.select_task')}</span>
                                </button>
                                <input type="hidden" id="pomo-selected-task-id" value="">
                            </div>
                        </div>

                        <button class="text-gray-500 hover:bg-gray-100 dark:hover:bg-[#2C2C2E] w-10 h-10 rounded-full flex items-center justify-center cursor-pointer flex-shrink-0 ml-1">
                            <span class="material-symbols-outlined text-[24px]">swap_vert</span>
                        </button>
                    </div>
                </div>


                <!-- 3. Map Card -->
                <div class="w-full max-w-[420px] h-[160px] glass-panel dark: rounded-[24px] shadow-[0_4px_24px_rgba(0,0,0,0.04)] overflow-hidden relative border border-black/[0.04] dark:border-white/[0.04] flex-shrink-0">
                    <div class="absolute inset-0 opacity-100 dark:opacity-60" style="
                        background-color: #F9F9F9;
                        background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 400 160%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M -20,20 Q 50,-10 120,40 T 250,80 T 420,30 L 420,180 L -20,180 Z%22 fill=%22%23EBF4EB%22 /%3E%3Cpath d=%22M 150,160 Q 200,100 280,120 T 420,90%22 stroke=%22%23FFFFFF%22 stroke-width=%228%22 fill=%22none%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M -20,80 Q 80,120 180,60%22 stroke=%22%23FFFFFF%22 stroke-width=%228%22 fill=%22none%22 stroke-linecap=%22round%22/%3E%3C/svg%3E'); 
                        background-size: cover; 
                        background-position: center;
                    "></div>
                    
                    <svg class="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 100 40" preserveAspectRatio="none">
                        <path d="M 10,25 Q 30,5 50,20 T 90,15" stroke="#1A73E8" stroke-opacity="0.3" stroke-width="2" fill="none" stroke-linecap="round" />
                        <path d="M 10,25 Q 30,5 50,20 T 90,15" stroke="#1A73E8" stroke-width="1.2" fill="none" stroke-linecap="round" />
                    </svg>

                    <div class="absolute w-4 h-4 glass-panel rounded-full shadow-md border-[3px] border-[#1A73E8] flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2" style="top: 62.5%; left: 10%;"></div>
                    <div class="absolute w-6 h-6 flex items-center justify-center transform -translate-x-1/2 -translate-y-[100%]" style="top: 37.5%; left: 90%;">
                        <span class="material-symbols-outlined text-[#EA4335] text-[32px] drop-shadow-md" style="font-variation-settings: 'FILL' 1;">location_on</span>
                    </div>

                    <button class="absolute bottom-3 right-3 w-8 h-8 glass-panel/80 dark:bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm text-gray-700 dark:text-gray-300">
                        <span class="material-symbols-outlined text-[18px]">open_in_full</span>
                    </button>
                </div>

                <!-- 4. Route Info Card -->
                <div class="w-full max-w-[420px] glass-panel dark: rounded-[24px] shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-5 border border-black/[0.04] dark:border-white/[0.04] flex flex-col">
                    <div class="flex justify-between items-start mb-1">
                        <div class="text-primary text-[42px] font-bolder leading-none" id="route-time-preview">${_customDuration} dk</div>
                        <div class="bg-primary-container dark:bg-primary/20 text-primary text-[12px] font-[500] opacity-65 px-3 py-1.5 rounded-full flex-shrink-0 ml-2">En uygun rota</div>
                    </div>
                    <div class="text-gray-500 dark:text-gray-400 text-[15px] font-[400] opacity-80 mb-5">En hızlı rota, normal trafiğe rağmen</div>

                    <!-- 2x2 Grid for Route Stats to prevent horizontal overflow on mobile -->
                    <div class="grid grid-cols-2 gap-x-3 gap-y-5 mb-6">
                        <div class="flex items-start gap-2">
                            <span class="material-symbols-outlined text-primary text-[20px] mt-0.5">directions</span>
                            <div class="min-w-0">
                                <div class="text-gray-400 text-[12px] font-[500] opacity-65 uppercase tracking-wider truncate">Mesafe</div>
                                <div class="text-gray-900 dark:text-white text-[13px] font-[400] opacity-70 font-bold truncate">38,6 km</div>
                            </div>
                        </div>
                        <div class="flex items-start gap-2">
                            <span class="material-symbols-outlined text-primary text-[20px] mt-0.5">schedule</span>
                            <div class="min-w-0">
                                <div class="text-gray-400 text-[12px] font-[500] opacity-65 uppercase tracking-wider truncate">Tahmini varış</div>
                                <div class="text-gray-900 dark:text-white text-[13px] font-[400] opacity-70 font-bold truncate">18:45</div>
                            </div>
                        </div>
                        <div class="flex items-start gap-2">
                            <span class="material-symbols-outlined text-primary text-[20px] mt-0.5">signal_cellular_alt</span>
                            <div class="min-w-0">
                                <div class="text-gray-400 text-[12px] font-[500] opacity-65 uppercase tracking-wider truncate">Trafik durumu</div>
                                <div class="text-gray-900 dark:text-white text-[13px] font-[400] opacity-70 font-bold truncate">Normal</div>
                            </div>
                        </div>
                        <div class="flex items-start gap-2">
                            <span class="material-symbols-outlined text-primary text-[20px] mt-0.5">timer</span>
                            <div class="min-w-0">
                                <div class="text-gray-400 text-[12px] font-[500] opacity-65 uppercase tracking-wider truncate">Pomodoro</div>
                                <div class="text-gray-900 dark:text-white text-[13px] font-[400] opacity-70 font-bold leading-tight line-clamp-2">2 Pomo + 1 mola</div>
                            </div>
                        </div>
                    </div>

                    <button id="start-focus-btn" class="w-full bg-primary hover:bg-primary-fixed-dim text-white h-[54px] rounded-[16px] font-bold text-[18px] tracking-wide flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-lg">
                        <span class="material-symbols-outlined text-[24px]" style="font-variation-settings: 'FILL' 1;">navigation</span>
                        Başla
                    </button>
                </div>



                <style>
                    .scrollbar-hide::-webkit-scrollbar { display: none; }
                    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
                </style>
            </main>
        `;
    }
    function _bindRunningEvents(state) {
        document.getElementById('close-timer-btn')?.addEventListener('click', () => {
            document.body.classList.remove('full-screen-active');
            if (document.fullscreenElement) document.exitFullscreen();
            
            // Go back to Pomodoro idle screen (setup) by stopping the timer entirely
            OrvynTimer.stop();
            render();
        });

        document.getElementById('fullscreen-timer-btn')?.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(e => console.warn(e));
            } else {
                document.exitFullscreen();
            }
        });

        document.getElementById('settings-timer-btn')?.addEventListener('click', () => {
            document.body.classList.remove('full-screen-active');
            if (document.fullscreenElement) document.exitFullscreen();
            OrvynApp.navigate('settings');
        });

        document.getElementById('mainActionBtn')?.addEventListener('click', () => {
            const currentState = OrvynTimer.getState();
            if (currentState.status === 'running' || currentState.status === 'break') {
                OrvynTimer.pause();
            } else if (currentState.status === 'paused' || currentState.status === 'break_paused') {
                OrvynTimer.resume();
            }
            _updateTimerVisuals();
        });

        document.getElementById('rerouteBtn')?.addEventListener('click', () => {
            const state = OrvynTimer.getState();
            const duration = state.currentItem ? state.currentItem.duration : _customDuration;
            _currentRoute = _generateRandomRoute(duration);
            render();
        });

        document.getElementById('resetActionBtn')?.addEventListener('click', () => {
            OrvynTimer.reset();
            _updateTimerVisuals();
        });

        document.getElementById('skipActionBtn')?.addEventListener('click', () => {
            OrvynTimer.skip();
            // skip will call onComplete/onBreakComplete which updates state, render will catch it
        });
    }

    function _bindIdleEvents() {
        document.getElementById('close-timer-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('home');
        });

        // Duration buttons
        document.querySelectorAll('.duration-picker-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                _customDuration = parseInt(btn.dataset.duration);
                document.querySelectorAll('.duration-picker-btn').forEach(b => {
                    b.className = 'flex-shrink-0 flex items-center gap-1.5 px-4 h-[38px] rounded-full transition-all cursor-pointer duration-picker-btn shadow-sm border glass-panel dark:bg-[#202124] text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800';
                    const i = b.querySelector('.duration-icon');
                    if(i) i.className = 'duration-icon material-symbols-outlined text-[18px] text-gray-600 dark:text-gray-400';
                    const t = b.querySelector('.duration-text');
                    if(t) t.className = 'duration-text text-[17px] font-[600] text-gray-700 dark:text-gray-200';
                });
                btn.className = 'flex-shrink-0 flex items-center gap-1.5 px-4 h-[38px] rounded-full transition-all cursor-pointer duration-picker-btn shadow-sm border bg-[#1A73E8] text-white border-transparent';
                const icon = btn.querySelector('.duration-icon');
                if(icon) icon.className = 'duration-icon material-symbols-outlined text-[18px] text-white';
                const text = btn.querySelector('.duration-text');
                if(text) text.className = 'duration-text text-[17px] font-[600] text-white';
                
                const customInput = document.getElementById('pomo-custom-dur');
                if(customInput) customInput.value = '';
                
                const preview = document.getElementById('route-time-preview');
                if(preview) preview.textContent = _customDuration + ' dk';
            });
        });

        document.getElementById('pomo-custom-dur')?.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            if (val > 0) {
                _customDuration = val;
                document.querySelectorAll('.duration-picker-btn').forEach(b => {
                    b.className = 'flex-shrink-0 flex items-center gap-1.5 px-4 h-[38px] rounded-full transition-all cursor-pointer duration-picker-btn shadow-sm border glass-panel dark:bg-[#202124] text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800';
                    const i = b.querySelector('.duration-icon');
                    if(i) i.className = 'duration-icon material-symbols-outlined text-[18px] text-gray-600 dark:text-gray-400';
                    const t = b.querySelector('.duration-text');
                    if(t) t.className = 'duration-text text-[17px] font-[600] text-gray-700 dark:text-gray-200';
                });
                const preview = document.getElementById('route-time-preview');
                if(preview) preview.textContent = _customDuration + ' dk';
            }
        });



        // Task selector popup
        document.getElementById('pomo-task-select-btn')?.addEventListener('click', () => {
            const tasks = OrvynStore.getTasks().filter(t => !t.completed);
            const content = `
                <div class="flex flex-col gap-4">
                    <button class="glass-panel p-4 rounded-[1.25rem] border border-black/5 flex items-center gap-4 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer text-left w-full task-select-option shadow-sm" data-id="">
                        <div class="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 shadow-sm border border-primary/10">
                            <span class="material-symbols-outlined text-[24px]">timer</span>
                        </div>
                        <div>
                            <div class="font-bold text-[16px] text-on-surface mb-1">${I18n.t('pomodoro.custom_timer')}</div>
                            <div class="text-[13px] font-[400] opacity-70 text-on-surface-variant font-medium">Bağımsız odak oturumu</div>
                        </div>
                    </button>
                    ${tasks.map(t => `
                        <button class="glass-panel p-4 rounded-[1.25rem] border border-black/5 flex items-center gap-4 hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer text-left w-full task-select-option shadow-sm" data-id="${t.id}" data-name="${_escapeHtml(t.name)}" data-duration="${t.duration}">
                            <div class="text-[24px] bg-black/5 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 shadow-inner">${t.emoji || '📝'}</div>
                            <div>
                                <div class="font-bold text-[16px] text-on-surface truncate max-w-[200px] mb-1">${_escapeHtml(t.name)}</div>
                                <div class="text-[13px] font-[400] opacity-70 text-on-surface-variant font-medium flex items-center gap-1.5">
                                    <span class="w-2.5 h-2.5 rounded-full shadow-sm ${t.priority === 'high' ? 'bg-error' : t.priority === 'medium' ? 'bg-secondary' : 'bg-primary'}"></span>
                                    ${t.duration} dk
                                </div>
                            </div>
                        </button>
                    `).join('')}
                </div>
            `;
            Modal.show({ title: 'Görev Seç 🎯', content });

            document.querySelectorAll('.task-select-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    const id = opt.dataset.id;
                    const name = opt.dataset.name;
                    const dur = parseInt(opt.dataset.duration);
                    
                    if (!id) {
                        // User selected "Özel Zamanlayıcı" (Independent Session)
                        Modal.close(); // Close task selector modal
                        setTimeout(() => {
                            const timeContent = `
                                <div class="flex flex-col gap-4 items-center px-2 py-4">
                                    <div class="w-16 h-16 bg-[#1A73E8]/10 rounded-full flex items-center justify-center mb-2">
                                        <span class="material-symbols-outlined text-[32px] text-[#1A73E8]">timer</span>
                                    </div>
                                    <h3 class="text-[20px] font-bold text-center text-gray-800 dark:text-white leading-tight">Ne kadar sürecek?</h3>
                                    <p class="text-[15px] font-[400] opacity-80 text-gray-500 dark:text-gray-400 text-center mb-2">Bağımsız görev için odak süresi belirleyin</p>
                                    
                                    <div class="flex items-center gap-3 glass-panel dark: p-4 rounded-[24px] w-full justify-center border border-gray-100 dark:border-gray-800">
                                        <input type="number" id="custom-focus-time-input" class="w-20 h-14 text-center text-[28px] font-bold rounded-[20px] border-2 border-transparent focus:border-[#1A73E8] outline-none glass-panel dark:bg-[#202124] text-gray-800 dark:text-white shadow-sm transition-all" value="${_customDuration}" min="1" max="300">
                                        <span class="text-[20px] font-bold text-gray-500 dark:text-gray-400">dk</span>
                                    </div>
                                    
                                    <button id="custom-focus-time-save" class="w-full mt-4 bg-[#1A73E8] text-white font-bold h-[52px] text-[16px] rounded-full active:scale-[0.98] transition-transform shadow-[0_4px_16px_rgba(26,115,232,0.3)]">Onayla</button>
                                </div>
                            `;
                            Modal.show({ title: 'Süre Belirle', content: timeContent });
                            
                            setTimeout(() => {
                                const input = document.getElementById('custom-focus-time-input');
                                if(input) {
                                    input.focus();
                                    input.select();
                                }
                                
                                document.getElementById('custom-focus-time-save')?.addEventListener('click', () => {
                                    const val = parseInt(input.value) || 25;
                                    
                                    document.getElementById('pomo-selected-task-id').value = '';
                                    document.getElementById('pomo-selected-task-text').textContent = 'Özel Zamanlayıcı Başlat';
                                    
                                    // Update duration sync block
                                    _customDuration = val;
                                    const preview = document.getElementById('route-time-preview');
                                    if(preview) preview.textContent = _customDuration + ' dk';
                                    
                                    document.querySelectorAll('.duration-picker-btn').forEach(b => {
                                        const btnDur = parseInt(b.dataset.duration);
                                        if(btnDur === _customDuration) {
                                            b.className = 'flex-shrink-0 flex items-center gap-1.5 px-4 h-[38px] rounded-full transition-all cursor-pointer duration-picker-btn shadow-sm border bg-[#1A73E8] text-white border-[#1A73E8]';
                                            const i = b.querySelector('.duration-icon');
                                            if(i) i.className = 'duration-icon material-symbols-outlined text-[18px] text-white';
                                            const t = b.querySelector('.duration-text');
                                            if(t) t.className = 'duration-text text-[17px] font-[600] text-white';
                                        } else {
                                            b.className = 'flex-shrink-0 flex items-center gap-1.5 px-4 h-[38px] rounded-full transition-all cursor-pointer duration-picker-btn shadow-sm border glass-panel dark:bg-[#202124] text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800';
                                            const i = b.querySelector('.duration-icon');
                                            if(i) i.className = 'duration-icon material-symbols-outlined text-[18px] text-gray-600 dark:text-gray-400';
                                            const t = b.querySelector('.duration-text');
                                            if(t) t.className = 'duration-text text-[17px] font-[600] text-gray-700 dark:text-gray-200';
                                        }
                                    });
                                    const customInputEl = document.getElementById('pomo-custom-dur');
                                    if(customInputEl) customInputEl.value = [15,25,45,60].includes(_customDuration) ? '' : _customDuration;

                                    Modal.close();
                                });
                            }, 50);
                        }, 300); // Small delay to let the first modal close smoothly
                        return; // Stop execution here for independent task
                    }

                    // For normal task selections with ID
                    document.getElementById('pomo-selected-task-id').value = id;
                    document.getElementById('pomo-selected-task-text').textContent = name;
                    
                    // Update duration sync
                    if(dur && dur > 0) {
                        _customDuration = dur;
                        const preview = document.getElementById('route-time-preview');
                        if(preview) preview.textContent = _customDuration + ' dk';
                        
                        // Sync pills UI
                        document.querySelectorAll('.duration-picker-btn').forEach(b => {
                            const btnDur = parseInt(b.dataset.duration);
                            if(btnDur === _customDuration) {
                                b.className = 'flex-shrink-0 flex items-center gap-1.5 px-4 h-[38px] rounded-full transition-all cursor-pointer duration-picker-btn shadow-sm border bg-[#1A73E8] text-white border-[#1A73E8]';
                                const i = b.querySelector('.duration-icon');
                                if(i) i.className = 'duration-icon material-symbols-outlined text-[18px] text-white';
                                const t = b.querySelector('.duration-text');
                                if(t) t.className = 'duration-text text-[17px] font-[600] text-white';
                            } else {
                                b.className = 'flex-shrink-0 flex items-center gap-1.5 px-4 h-[38px] rounded-full transition-all cursor-pointer duration-picker-btn shadow-sm border glass-panel dark:bg-[#202124] text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800';
                                const i = b.querySelector('.duration-icon');
                                if(i) i.className = 'duration-icon material-symbols-outlined text-[18px] text-gray-600 dark:text-gray-400';
                                const t = b.querySelector('.duration-text');
                                if(t) t.className = 'duration-text text-[17px] font-[600] text-gray-700 dark:text-gray-200';
                            }
                        });
                        const customInput = document.getElementById('pomo-custom-dur');
                        if(customInput) customInput.value = [15,25,45,60].includes(_customDuration) ? '' : _customDuration;
                    }
                    
                    Modal.close();
                });
            });
        });

        // Start button
        document.getElementById('start-focus-btn')?.addEventListener('click', () => {
            const taskIdInput = document.getElementById('pomo-selected-task-id');
            const taskId = taskIdInput ? taskIdInput.value : '';
            
            let itemToFocus = null;

            if (taskId) {
                const tasks = OrvynStore.getTasks();
                const task = tasks.find(t => t.id === taskId);
                if (task) {
                    itemToFocus = {
                        id: OrvynStore.generateId(),
                        taskId: task.id,
                        name: task.name,
                        duration: _customDuration,
                        type: 'task',
                        status: 'in_progress',
                        emoji: task.emoji || '📝'
                    };
                }
            } else {
                // Custom Pomodoro Session
                itemToFocus = {
                    id: OrvynStore.generateId(),
                    taskId: null,
                    name: 'Custom Session',
                    duration: _customDuration,
                    type: 'task',
                    status: 'in_progress',
                    emoji: '⏱️'
                };
            }

            if (itemToFocus) {
                // Sync with OrvynPlan if one exists for today
                const todayPlan = OrvynStore.getTodayPlan();
                if (todayPlan && todayPlan.items) {
                    // Mark any in-progress item as skipped
                    todayPlan.items.forEach(i => {
                        if (i.status === 'in_progress') i.status = 'skipped';
                    });
                    
                    // Add this temporary item or find and match it
                    if (taskId) {
                        const matchedItem = todayPlan.items.find(i => i.taskId === taskId);
                        if (matchedItem) {
                            matchedItem.status = 'in_progress';
                            itemToFocus = matchedItem;
                        } else {
                            todayPlan.items.push(itemToFocus);
                        }
                    } else {
                        todayPlan.items.push(itemToFocus);
                    }
                    OrvynStore.saveTodayPlan(todayPlan);
                }

                // Start Timer
                OrvynTimer.startFocus(itemToFocus, {
                    onTick: () => _updateTimerVisuals(),
                    onComplete: (completedItem, skipped) => {
                        _handleItemComplete(completedItem, skipped);
                    }
                });

                render();
            }
        });
    }

    function _handleItemComplete(item, skipped = false) {
        // Record session
        const actualMinutes = Math.floor(OrvynTimer.getState().totalSeconds / 60) - Math.floor(OrvynTimer.getState().remainingSeconds / 60);
        
        if (item.taskId) {
            OrvynStore.addSession({
                taskId: item.taskId,
                taskName: item.name,
                duration: skipped ? actualMinutes : item.duration,
                planned: item.duration,
                status: skipped ? 'skipped' : 'completed'
            });

            if (!skipped) {
                const tasks = OrvynStore.getTasks();
                const task = tasks.find(t => t.id === item.taskId);
                if (task) {
                    task.completed = true;
                    OrvynStore.setTasks(tasks);
                }
            }
        }

        // Update active plan
        const plan = OrvynStore.getTodayPlan();
        if (plan && plan.items) {
            const planItem = plan.items.find(i => i.id === item.id);
            if (planItem) {
                planItem.status = skipped ? 'skipped' : 'completed';
                planItem.actualDuration = actualMinutes;
                OrvynStore.saveTodayPlan(plan);
            }
        }

        _summaryData = {
            item: item,
            skipped: skipped,
            actualMinutes: actualMinutes
        };
        
        // Dynamically recalculate route timings based on this completion
        if (window.SmartRouteBuilder && window.SmartRouteBuilder.recalculateActiveRoute) {
            window.SmartRouteBuilder.recalculateActiveRoute();
        }
        
        render();
    }

    function _startUIUpdateLoop() {
        if (_timerInterval) clearInterval(_timerInterval);
        
        if (OrvynTimer.isActive()) {
            setTimeout(() => _updateTimerVisuals(), 50);
        }

        _timerInterval = setInterval(() => {
            if (OrvynTimer.isActive()) {
                _updateTimerVisuals();
            }
        }, 1000);
    }

    function _updateTimerVisuals() {
        const state = OrvynTimer.getState();
        const display = document.getElementById('timerText');
        const icon = document.getElementById('actionIcon');
        const mainBtnText = document.getElementById('mainActionText');
        const speedMins = document.getElementById('speed-mins');
        const statusText = document.getElementById('nav-status-text');

        const activePath = document.getElementById('route-active');
        const basePath = activePath; // We use the active route itself to compute length and points
        const car = document.getElementById('route-car');
        const resetBtn = document.getElementById('resetActionBtn');

        if (display && state.status !== 'idle') {
            display.textContent = state.formattedTime;
        }

        if (resetBtn && state.status !== 'idle') {
            const remaining = state.remainingSeconds || 0;
            const total = state.totalSeconds || 1;
            if (remaining < total) {
                resetBtn.classList.remove('opacity-0', 'pointer-events-none');
                resetBtn.classList.add('opacity-100');
            } else {
                resetBtn.classList.remove('opacity-100');
                resetBtn.classList.add('opacity-0', 'pointer-events-none');
            }
        }

        const isPlaying = state.status === 'running' || state.status === 'break';
        const mainBtn = document.getElementById('mainActionBtn');
        if (mainBtn) {
            if (isPlaying) {
                mainBtn.className = 'px-6 h-12 rounded-full flex items-center justify-center bg-[#EA4335] hover:bg-[#EA4335]/90 active:scale-95 transition-all shadow-md cursor-pointer text-white font-bold text-[16px] tracking-wide border-none';
            } else {
                mainBtn.className = 'px-6 h-12 rounded-full flex items-center justify-center bg-[#34C759] hover:bg-[#34C759]/90 active:scale-95 transition-all shadow-md cursor-pointer text-white font-bold text-[16px] tracking-wide border-none';
            }
        }
        
        if (icon) {
            icon.textContent = isPlaying ? 'pause' : 'play_arrow';
        }
        if (mainBtnText) {
            mainBtnText.textContent = isPlaying ? 'Exit' : 'Start';
        }
        if (statusText) {
            statusText.textContent = state.formattedTime;
        }

        const etaText = document.getElementById('eta-text');
        if (etaText && state.status !== 'idle') {
            const now = new Date();
            now.setSeconds(now.getSeconds() + (state.remainingSeconds || 0));
            etaText.textContent = `2.5 mi · ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        }

        if (activePath && basePath && car && state.status !== 'idle') {
            const remaining = state.remainingSeconds || 0;
            const total = state.totalSeconds || (25 * 60);
            const progressFraction = total > 0 ? (total - remaining) / total : 0; // 0 to 1

            if (speedMins) {
                speedMins.textContent = Math.ceil(remaining / 60);
            }

            let actualLength = 500; // Fallback distance
            try { 
                const len = basePath.getTotalLength();
                if (len > 0) actualLength = len;
            } catch(e) {}
            
            // Adjust the dash array dynamically to match the actual route length
            activePath.style.strokeDasharray = actualLength;
            activePath.style.strokeDashoffset = actualLength - (actualLength * progressFraction);
            
            const outlinePath = document.getElementById('route-active-outline');
            if (outlinePath) {
                outlinePath.style.strokeDasharray = actualLength;
                outlinePath.style.strokeDashoffset = actualLength - (actualLength * progressFraction);
            }
            
            // Move Marker
            const currentLength = actualLength * progressFraction;
            let point = { x: 200, y: 650 };
            try { point = basePath.getPointAtLength(currentLength); } catch(e) {}
            
            // Dynamic Camera Panning (Hardware Accelerated)
            // Move the background pattern infinitely via background-position
            const cityPatternBg = document.getElementById('cityPatternBg');
            const routeGroup = document.getElementById('focusMapGroup');
            const sceneryGroup = document.getElementById('sceneryGroup');
            
            if (routeGroup) {
                const translateX = -(point.x - 200);
                const translateY = -(point.y - 450);
                
                routeGroup.style.transform = `translate3d(${translateX}px, ${translateY}px, 0)`;
                if (sceneryGroup) {
                    sceneryGroup.style.transform = `translate3d(${translateX}px, ${translateY}px, 0)`;
                }
                
                if (cityPatternBg) {
                    cityPatternBg.style.backgroundPosition = `${translateX}px ${translateY}px`;
                }
            }
            
            // Calculate rotation based on tangent
            let angle = -90; // Default facing up
            try {
                const lookAhead = Math.min(currentLength + 2, actualLength);
                const nextPoint = basePath.getPointAtLength(lookAhead);
                angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * 180 / Math.PI;
            } catch(e) {}
            
            // Navigation arrow points UP by default, so we add 90 degrees
            car.style.transform = `translate(${point.x}px, ${point.y}px) rotate(${angle + 90}deg)`;
            
            if (!car.style.transition) {
                setTimeout(() => {
                    if (car) car.style.transition = 'transform 1s linear';
                }, 50);
            }
            
            // Milestone Logic (50% mark)
            const milestone = document.getElementById('route-milestone');
            if (milestone && !milestone.dataset.positioned) {
                try {
                    const mPoint = basePath.getPointAtLength(actualLength * 0.5);
                    milestone.setAttribute('transform', `translate(${mPoint.x}, ${mPoint.y})`);
                    milestone.dataset.positioned = 'true';
                    milestone.style.opacity = '1';
                } catch(e) {}
            }
            
            if (progressFraction >= 0.5 && state.currentItem && _milestoneTriggeredForId !== state.currentItem.id) {
                _milestoneTriggeredForId = state.currentItem.id;
                
                // Show motivational toast
                const messages = [
                    "Yolun yarısını geçtin! Harika gidiyorsun! 🚀",
                    "Mükemmel odak! Hedefe çok az kaldı! 🎯",
                    "Böyle devam et, zirveye yaklaşıyorsun! 🏔️",
                    "Odaklanma şampiyonu! Yarı yolu devirdin! 💪"
                ];
                const msg = messages[Math.floor(Math.random() * messages.length)];
                if (typeof Toast !== 'undefined') Toast.show(msg, 'info');
                
                // Animate milestone marker to look "completed"
                if (milestone) {
                    milestone.innerHTML = `
                        <circle cx="0" cy="0" r="14" fill="var(--color-primary)" filter="drop-shadow(0 0 12px var(--color-primary))" />
                        <text x="0" y="5" font-family="'Material Symbols Outlined'" font-size="14" fill="var(--color-surface-solid)" text-anchor="middle" style="font-variation-settings: 'FILL' 1;">check</text>
                    `;
                }
            }
        }
    }

    function _escapeHtml(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function _renderTripSummary(data) {
        const item = data.item;
        const taskName = item.name || 'Odak Oturumu';
        const title = data.skipped ? 'Rota İptal Edildi' : 'Hedefe Ulaşıldı';
        const titleColor = data.skipped ? 'text-[#EA4335]' : 'text-primary';
        const icon = data.skipped ? 'cancel' : 'check_circle';
        
        const buttonClass = data.skipped 
            ? 'bg-[#EA4335]/10 hover:bg-[#EA4335]/20 text-[#EA4335] border-[#EA4335]/20' 
            : 'bg-primary/10 hover:bg-primary/20 text-primary border-primary/20';
        
        return `
            <!-- Map Background (Static for Summary) with Heavy Blur Overlay -->
            <div class="focus-map-container fixed inset-0 w-full h-[100dvh] overflow-hidden z-0">
                <div id="cityPatternBg" class="absolute inset-0 w-full h-full" style="
                    background-color: #EAECEE;
                    background-image: url('data:image/svg+xml,%3Csvg viewBox=%220 0 400 400%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M 50,50 Q 150,100 100,200 T 50,250 Z%22 fill=%22%23D3EAD1%22 /%3E%3Cpath d=%22M 250,300 Q 350,250 380,350 T 250,380 Z%22 fill=%22%23D3EAD1%22 /%3E%3Cpath d=%22M -50,100 L 150,150 L 250,50%22 stroke=%22%23FFFFFF%22 stroke-width=%2212%22 fill=%22none%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M 150,150 L 100,300 L 250,350 L 300,250 L 150,150%22 stroke=%22%23FFFFFF%22 stroke-width=%2212%22 fill=%22none%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M 100,300 L 50,450%22 stroke=%22%23FFFFFF%22 stroke-width=%2212%22 fill=%22none%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M 250,350 L 450,400%22 stroke=%22%23FFFFFF%22 stroke-width=%2212%22 fill=%22none%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M 250,50 L 400,-50%22 stroke=%22%23FFFFFF%22 stroke-width=%2212%22 fill=%22none%22 stroke-linecap=%22round%22/%3E%3C/svg%3E'); 
                    background-size: 400px 400px; 
                    background-position: center;
                "></div>
                <!-- Deep blur overlay like iOS Liquid Glass background -->
                <div class="absolute inset-0 bg-black/40 backdrop-blur-md z-10"></div>
            </div>

            <!-- Centered Modal Popup (iOS 26 Liquid Glass Style) -->
            <div class="absolute inset-0 z-50 flex items-center justify-center pointer-events-auto p-4 animate-scale-in">
                <div class="premium-modal-glass bg-[#F5F6F8]/90 dark:bg-[#1D1D1F]/90 w-full max-w-[340px] flex flex-col shadow-2xl border border-white/40 dark:border-white/10 rounded-[32px] relative overflow-hidden backdrop-blur-2xl">
                    
                    <div class="p-8 pb-6 flex flex-col items-center text-center relative z-10">
                        <!-- Icon -->
                        <div class="mb-5 text-[56px] ${titleColor}">
                            <span class="material-symbols-outlined drop-shadow-md" style="font-variation-settings: 'FILL' 1; font-size: inherit;">${icon}</span>
                        </div>
                        
                        <h2 class="text-[26px] font-[800] text-[#1D1D1F] dark:text-white leading-tight mb-2">${title}</h2>
                        <span class="text-[15px] text-[#6E6E73] dark:text-[#A1A1A6] font-[500] leading-snug">${_escapeHtml(taskName)}</span>
                        
                        <div class="h-[1px] w-full bg-black/5 dark:bg-white/5 my-6"></div>
                        
                        <!-- Minimal Stats Container (Google Maps Style details) -->
                        <div class="w-full mt-2 bg-white/50 dark:bg-black/30 rounded-[20px] p-4 flex justify-between items-center border border-black/5 dark:border-white/5 mb-6 shadow-sm">
                            <div class="flex flex-col items-center flex-1">
                                <span class="text-[24px] font-[800] text-[#1D1D1F] dark:text-white tabular-nums">${data.actualMinutes}<span class="text-[13px] font-[600] text-[#6E6E73] ml-1">dk</span></span>
                                <span class="text-[11px] font-[700] text-[#6E6E73] uppercase tracking-wider mt-1">Sürüş</span>
                            </div>
                            <div class="w-px h-10 bg-black/10 dark:bg-white/10"></div>
                            <div class="flex flex-col items-center flex-1">
                                <span class="text-[24px] font-[800] text-[#1D1D1F] dark:text-white tabular-nums">${item.duration}<span class="text-[13px] font-[600] text-[#6E6E73] ml-1">dk</span></span>
                                <span class="text-[11px] font-[700] text-[#6E6E73] uppercase tracking-wider mt-1">Hedef</span>
                            </div>
                        </div>
                        
                        <!-- Liquid Glass Action Button -->
                        <button id="close-summary-btn" class="w-full h-14 rounded-full ${buttonClass} active:scale-95 transition-all flex items-center justify-center font-bold text-[17px] tracking-wide cursor-pointer border shadow-sm">
                            Kapat
                        </button>
                    </div>
                </div>
            </div>
            <style>
                @keyframes scale-in {
                    0% { transform: scale(0.9); opacity: 0; }
                    100% { transform: scale(1); opacity: 1; }
                }
                .animate-scale-in {
                    animation: scale-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            </style>
        `;
    }

    function _bindTripSummaryEvents() {
        const close = () => {
            _summaryData = null;
            render();
        };
        const btn = document.getElementById('close-summary-btn');
        if (btn) btn.addEventListener('click', close);
        
        const btnX = document.getElementById('close-summary-btn-x');
        if (btnX) btnX.addEventListener('click', close);
    }

    return { mount, unmount, render };
})();


