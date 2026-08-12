/* ============================================
   ORVYN — Todo Page (Futory Todo Tailwind Style)
   (Mapped to the Statistics Tab / Route)
   ============================================ */

const StatisticsPage = (() => {
    'use strict';

    let _tasks = [];
    let _activeFilter = 'all'; // 'all', 'priority', 'personal', 'work'
    let _completedExpanded = false;
    
    // Helper to escape HTML characters
    function _escapeHtml(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function mount() {
        _tasks = OrvynStore.getTasks();
        if (_tasks.length === 0) {
            _tasks = [
                { id: OrvynStore.generateId(), name: 'Review Q3 Financials', duration: 55, emoji: '📊', priority: 'high', category: 'work', date: 'Today, 2:00 PM', completed: false },
                { id: OrvynStore.generateId(), name: 'Finalize Design System', duration: 45, emoji: '🎨', priority: 'medium', category: 'work', date: 'Tomorrow', completed: false },
                { id: OrvynStore.generateId(), name: 'Weekly Sync', duration: 30, emoji: '👥', priority: 'low', category: 'personal', date: 'Completed', completed: true }
            ];
            OrvynStore.setTasks(_tasks);
        }
        render();
        OrvynHeader.show();
        OrvynHeader.render('Yapılacaklar');
    }

    function unmount() {
        const validTasks = _tasks.filter(t => t.name && t.name.trim());
        OrvynStore.setTasks(validTasks);
        
        // Remove FAB
        const existingFab = document.getElementById('fab-add');
        if (existingFab) existingFab.remove();
    }

    function render() {
        const content = document.getElementById('page-content');
        if (!content) return;

        // Filter tasks
        let filteredTasks = _tasks;
        if (_activeFilter === 'priority') {
            filteredTasks = _tasks.filter(t => t.priority === 'high');
        } else if (_activeFilter === 'personal') {
            filteredTasks = _tasks.filter(t => t.category === 'personal');
        } else if (_activeFilter === 'work') {
            filteredTasks = _tasks.filter(t => t.category === 'work');
        }

        const activeTasks = filteredTasks.filter(t => !t.completed);
        const completedTasks = filteredTasks.filter(t => t.completed);

        // Hero card: first active task
        const nextTask = activeTasks.length > 0 ? activeTasks[0] : null;
        const restTasks = activeTasks.slice(1);
        const dailyTotal = filteredTasks.length;
        const dailyDone = completedTasks.length;
        const dailyProgress = dailyTotal > 0 ? Math.round((dailyDone / dailyTotal) * 100) : 0;

        content.innerHTML = `
            <!-- Subtle Route Background Decoration -->
            <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.035]" aria-hidden="true">
                <svg width="100%" height="100%" viewBox="0 0 400 900" fill="none">
                    <path d="M60,80 C120,180 320,120 360,280 S180,460 240,620 S80,760 180,880" stroke="var(--color-primary)" stroke-width="2.5" stroke-dasharray="8,12" stroke-linecap="round"/>
                    <path d="M340,40 C280,160 80,200 40,380 S220,500 160,660" stroke="var(--color-primary)" stroke-width="1.5" stroke-dasharray="4,14" stroke-linecap="round"/>
                    <circle cx="60" cy="80" r="4" fill="var(--color-primary)"/>
                    <circle cx="360" cy="280" r="3" fill="var(--color-primary)"/>
                    <circle cx="240" cy="620" r="3" fill="var(--color-primary)"/>
                </svg>
            </div>

            <!-- Premium Glassmorphic Search Bar -->
            <section class="mb-5 px-1 pt-2 relative z-10">
                <div class="relative w-full h-[56px] rounded-[28px] flex items-center px-5 gap-3
                    glass-panel/70 dark:/70 backdrop-blur-2xl
                    shadow-[0_2px_20px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.7)]
                    border border-white/60 dark:border-white/10
                    transition-shadow duration-300 focus-within:shadow-md">
                    <span class="material-symbols-outlined text-primary/70 text-[22px]">search</span>
                    <input type="text" id="search-input" class="w-full h-full bg-transparent border-none text-gray-900 dark:text-gray-100 text-[15px] font-medium focus:outline-none focus:ring-0 placeholder:text-gray-400 dark:placeholder:text-gray-500" placeholder="Görevlerde ara...">
                    <button class="w-9 h-9 rounded-full bg-primary/8 flex items-center justify-center shrink-0 active:scale-90 transition-transform">
                        <span class="material-symbols-outlined text-[18px] text-primary/60">mic</span>
                    </button>
                </div>
            </section>

            <!-- Capsule Category Filters -->
            <section class="mb-5 overflow-x-auto hide-scrollbar px-1 relative z-10">
                <div class="flex space-x-2.5 min-w-max pb-2">
                    <button class="filter-chip rounded-full px-4 py-2 text-[13px] font-[400] opacity-70 transition-all flex items-center gap-2 border backdrop-blur-xl
                        ${_activeFilter === 'all' 
                        ? '/12 text-primary-fixed-dim dark:text-primary-fixed border-primary/25 shadow-sm' 
                        : 'glass-panel/60 dark:/60 text-gray-600 dark:text-gray-300 border-white/50 dark:border-white/10 shadow-sm hover:glass-panel/80'}" data-filter="all">
                        <span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">grid_view</span>
                        Tüm Görevler
                    </button>
                    
                    <button class="filter-chip rounded-full px-4 py-2 text-[13px] font-[400] opacity-70 transition-all flex items-center gap-2 border backdrop-blur-xl
                        ${_activeFilter === 'priority' 
                        ? '/10 text-[#C5221F] dark:text-[#F28B82] border-[#EA4335]/25 shadow-[0_2px_8px_rgba(234,67,53,0.12)]' 
                        : 'glass-panel/60 dark:/60 text-gray-600 dark:text-gray-300 border-white/50 dark:border-white/10 shadow-sm hover:glass-panel/80'}" data-filter="priority">
                        🔥 Önemli
                    </button>
                    
                    <button class="filter-chip rounded-full px-4 py-2 text-[13px] font-[400] opacity-70 transition-all flex items-center gap-2 border backdrop-blur-xl
                        ${_activeFilter === 'personal' 
                        ? '/10 text-[#1967D2] dark:text-[#8AB4F8] border-[#1A73E8]/25 shadow-[0_2px_8px_rgba(26,115,232,0.12)]' 
                        : 'glass-panel/60 dark:/60 text-gray-600 dark:text-gray-300 border-white/50 dark:border-white/10 shadow-sm hover:glass-panel/80'}" data-filter="personal">
                        👤 Kişisel
                    </button>
                    
                    <button class="filter-chip rounded-full px-4 py-2 text-[13px] font-[400] opacity-70 transition-all flex items-center gap-2 border backdrop-blur-xl
                        ${_activeFilter === 'work' 
                        ? '/12 text-[#EA8600] dark:text-[#FDE293] border-[#FBBC04]/25 shadow-[0_2px_8px_rgba(251,188,4,0.12)]' 
                        : 'glass-panel/60 dark:/60 text-gray-600 dark:text-gray-300 border-white/50 dark:border-white/10 shadow-sm hover:glass-panel/80'}" data-filter="work">
                        💼 İş
                    </button>
                </div>
            </section>

            <!-- Task List -->
            <section class="grid grid-cols-2 gap-4 pb-24 relative z-10" id="todo-list">
                ${nextTask ? `
                <!-- Sonraki Durak Hero Card -->
                <div class="col-span-2 task-card relative overflow-hidden rounded-[24px] p-5 cursor-pointer
                    glass-panel/65 dark:/65 backdrop-blur-2xl
                    shadow-[0_8px_32px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.6)]
                    border border-white/50 dark:border-white/10
                    active:scale-[0.98] transition-transform duration-200"
                    data-task-id="${nextTask.id}" draggable="false"
                    style="transition: transform 0.25s cubic-bezier(0.2,0,0,1);">
                    
                    <!-- Decorative Route SVG -->
                    <div class="absolute top-4 right-4 w-[120px] h-[80px] opacity-[0.12] pointer-events-none" aria-hidden="true">
                        <svg width="120" height="80" viewBox="0 0 120 80" fill="none">
                            <path d="M10,60 Q40,10 70,40 T110,20" stroke="var(--color-primary)" stroke-width="2.5" stroke-linecap="round"/>
                            <circle cx="10" cy="60" r="4" fill="var(--color-primary)"/>
                            <circle cx="70" cy="40" r="3" fill="var(--color-primary)"/>
                            <circle cx="110" cy="20" r="5" fill="var(--color-primary)"/>
                        </svg>
                    </div>
                    
                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-3">
                        <span class="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                        <span class="text-[12px] font-[500] opacity-65 font-extrabold text-primary uppercase tracking-[0.15em]">Sonraki Durak</span>
                    </div>
                    
                    <div class="flex items-start gap-3 mb-4 relative z-10">
                        <div class="w-12 h-12 rounded-[16px] bg-primary/8 flex items-center justify-center shadow-sm border border-primary/10 shrink-0">
                            <span class="text-[24px]">${nextTask.emoji || '📋'}</span>
                        </div>
                        <div class="flex-1 min-w-0">
                            <h2 class="text-[20px] font-bold text-gray-900 dark:text-white leading-tight mb-1 line-clamp-2">${_escapeHtml(nextTask.name)}</h2>
                            <div class="flex items-center gap-1 text-[12px] font-[500] opacity-65 text-gray-400">
                                <span class="material-symbols-outlined text-[15px] font-[400] opacity-80">schedule</span>
                                ${nextTask.duration || 25} dk odaklanma
                            </div>
                        </div>
                    </div>
                    
                    <div class="flex items-center justify-between mb-4 relative z-10">
                        <div class="flex-1 mr-4">
                            <div class="flex items-center justify-between mb-1.5">
                                <span class="text-[12px] font-[500] opacity-65 text-gray-400 uppercase tracking-wider">Bugünkü rota</span>
                                <span class="text-[12px] font-[500] opacity-65 text-gray-500">${dailyDone} / ${dailyTotal} tamamlandı</span>
                            </div>
                            <div class="w-full h-[6px] bg-black/5 dark:glass-panel/10 rounded-full overflow-hidden">
                                <div class="h-full bg-gradient-to-r from-primary to-primary-light rounded-full transition-all duration-700 ease-out" style="width: ${dailyProgress}%"></div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="flex items-center justify-between relative z-10">
                        <div class="w-7 h-7 rounded-full border-2 border-gray-200 dark:border-gray-600 bg-white/50 flex-shrink-0 flex items-center justify-center cursor-pointer hover:scale-110 active:scale-90 transition-all todo-checkbox shadow-sm" data-task-id="${nextTask.id}"></div>
                        <div class="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary shadow-md cursor-pointer active:scale-95 transition-transform"
                             onclick="event.stopPropagation(); OrvynApp.navigate('pomodoro');">
                            <span class="material-symbols-outlined text-white text-[20px]" style="font-variation-settings: 'FILL' 1;">play_arrow</span>
                            <span class="text-[17px] font-[600] text-white tracking-wide">Başlat</span>
                        </div>
                    </div>
                </div>
                ` : ''}

                ${restTasks.map(t => _renderTodoCard(t)).join('')}
                
                <!-- Add Task Row -->
                <div class="col-span-2">
                    <button class="w-full flex items-center justify-center gap-2 py-3.5 rounded-[20px]
                        glass-panel/40 dark:/40 backdrop-blur-xl
                        border border-dashed border-gray-200 dark:border-gray-700
                        text-gray-400 text-[15px] font-[400] opacity-80
                        hover:glass-panel/60 hover:border-primary/30 hover:text-primary
                        active:scale-[0.98] transition-all cursor-pointer"
                        onclick="document.getElementById('fab-add')?.click()">
                        <span class="material-symbols-outlined text-[20px]">add</span>
                        Yeni Görev Ekle
                    </button>
                </div>
                
                ${completedTasks.length > 0 ? `
                <!-- Completed Tasks Collapsible -->
                <div class="col-span-2 rounded-[24px] overflow-hidden
                    glass-panel/50 dark:/50 backdrop-blur-2xl
                    shadow-[0_4px_20px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.5)]
                    border border-white/50 dark:border-white/10">
                    <div class="flex items-center justify-between p-4 cursor-pointer select-none hover:bg-white/30 transition-colors"
                         onclick="StatisticsPage.toggleCompletedDropdown(this)">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <span class="material-symbols-outlined text-primary text-[18px]">check_circle</span>
                            </div>
                            <span class="text-[15px] font-semibold text-gray-700 dark:text-gray-200">Tamamlanan Görevler</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="text-[17px] font-[600] text-gray-400">${completedTasks.length}</span>
                            <span class="material-symbols-outlined text-gray-400 text-[20px] c-chev transition-transform duration-300" style="transform: ${_completedExpanded ? 'rotate(180deg)' : ''}">expand_more</span>
                        </div>
                    </div>
                    <div id="completed-inner" class="grid grid-cols-2 gap-3 px-3 pb-3" style="display: ${_completedExpanded ? 'grid' : 'none'};">
                        ${completedTasks.map(t => _renderTodoCard(t)).join('')}
                    </div>
                </div>
                ` : ''}
            </section>
        `;

        _renderFAB();
        _bindEvents();
    }

    function _renderTodoCard(task) {
        const isCompleted = task.completed;
        const priority = task.priority || 'normal';
        
        // Priority-based stripe color
        let stripeColor = '#9CA3AF';
        let priorityIcon = 'adjust';
        if (priority === 'very_high') { stripeColor = '#EF4444'; priorityIcon = 'warning'; }
        else if (priority === 'high') { stripeColor = '#F97316'; priorityIcon = 'local_fire_department'; }
        else if (priority === 'medium') { stripeColor = '#EAB308'; priorityIcon = 'star'; }
        else if (priority === 'low') { stripeColor = '#22C55E'; priorityIcon = 'schedule'; }

        let dateText = '';
        if (!task.date) { dateText = 'Tarih yok'; }
        else if (task.date === 'Today') { dateText = 'Bugün'; }
        else if (task.date === 'Tomorrow') { dateText = 'Yarın'; }
        else { dateText = task.date; }

        return `
            <div class="task-card relative overflow-hidden rounded-[20px] flex flex-col justify-between p-4 pl-[18px] cursor-pointer
                ${isCompleted ? 'opacity-50' : ''}
                glass-panel/60 dark:/60 backdrop-blur-2xl
                shadow-[0_4px_20px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.5)]
                border border-white/50 dark:border-white/10
                active:scale-[0.97] transition-transform"
                style="aspect-ratio: 1/1; transition: transform 0.25s cubic-bezier(0.2,0,0,1), box-shadow 0.25s;"
                data-task-id="${task.id}" draggable="${!isCompleted}">
                
                <!-- Category Color Stripe -->
                <div class="absolute left-0 top-4 bottom-4 w-[3px] rounded-full" style="background: ${stripeColor};"></div>
                
                <!-- Top: Time + More -->
                <div class="flex justify-between items-center mb-1 relative z-10">
                    <div class="flex items-center gap-1.5">
                        <div class="w-[6px] h-[6px] rounded-full" style="background: ${stripeColor};"></div>
                        <span class="text-[12px] font-[500] opacity-65 text-gray-400">${task.startTime || dateText}</span>
                    </div>
                    <span class="material-symbols-outlined text-[16px] text-gray-300 hover:text-gray-500 transition-colors">more_horiz</span>
                </div>
                
                <!-- Emoji Icon -->
                <div class="w-9 h-9 rounded-[12px] flex items-center justify-center mb-1.5 border border-white/30"
                     style="background: ${stripeColor}12;">
                    <span class="text-[18px]">${task.emoji || '📋'}</span>
                </div>
                
                <!-- Task Name + Duration -->
                <div class="flex-1 min-w-0 flex flex-col justify-center relative z-10 mb-1.5">
                    <h3 class="font-bold text-[15px] font-[400] opacity-80 leading-snug break-words ${isCompleted ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'} line-clamp-2">${_escapeHtml(task.name)}</h3>
                    <div class="flex items-center gap-1 mt-0.5">
                        <span class="material-symbols-outlined text-[12px] font-[500] opacity-65 text-gray-300">schedule</span>
                        <span class="text-[12px] font-[500] opacity-65 text-gray-400">${task.duration || 25} dk</span>
                    </div>
                </div>
                
                <!-- Bottom: Checkbox + Progress + Start -->
                <div class="flex items-center justify-between relative z-10 pt-1.5 border-t border-black/[0.04]">
                    <div class="flex items-center gap-1.5">
                        <div class="w-[22px] h-[22px] rounded-full border-[1.5px] ${isCompleted ? 'bg-primary border-primary' : 'border-gray-300 dark:border-gray-600 bg-white/30'} flex-shrink-0 flex items-center justify-center cursor-pointer hover:scale-110 active:scale-90 transition-all todo-checkbox" data-task-id="${task.id}">
                            ${isCompleted ? '<span class="material-symbols-outlined text-white text-[13px] font-[400] opacity-70">check</span>' : ''}
                        </div>
                        <span class="text-[12px] font-[500] opacity-65" style="color: ${stripeColor};">${isCompleted ? '100%' : '0%'}</span>
                    </div>
                    ${!isCompleted ? `
                    <div class="flex items-center gap-1 px-2.5 py-1 rounded-full glass-panel/70 dark:glass-panel/10 border border-white/40 shadow-sm cursor-pointer active:scale-95 transition-transform"
                         onclick="event.stopPropagation(); OrvynApp.navigate('pomodoro');">
                        <span class="material-symbols-outlined text-[12px] font-[500] opacity-65" style="color: ${stripeColor}; font-variation-settings: 'FILL' 1;">play_arrow</span>
                        <span class="text-[12px] font-[500] opacity-65" style="color: ${stripeColor};">Başlat</span>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    function _renderFAB() {
        let existingFab = document.getElementById('fab-add');
        if (existingFab) existingFab.remove();

        const fab = document.createElement('button');
        fab.id = 'fab-add';
        fab.className = 'fixed bottom-28 right-6 w-14 h-14 rounded-full bg-primary flex items-center justify-center text-white shadow-[0_6px_20px_rgba(88,86,214,0.3)] z-30 hover:scale-105 transition-transform font-bold cursor-pointer border-none outline-none';
        fab.setAttribute('aria-label', 'Görev Ekle');
        fab.innerHTML = `
            <span class="material-symbols-outlined text-[28px]">add</span>
        `;
        document.getElementById('app').appendChild(fab);
    }

    function _toggleTaskCompletion(task) {
        if (!task) return;
        task.completed = !task.completed;
        
        if (task.completed) {
            task.date = 'Completed';
            
            // Sync with Plan
            const plan = OrvynStore.getTodayPlan();
            if (plan && plan.items) {
                const planItem = plan.items.find(i => i.type === 'task' && i.taskId === task.id);
                if (planItem && planItem.status !== 'completed' && planItem.status !== 'skipped') {
                    planItem.status = 'completed';
                    OrvynStore.updatePlanItem(OrvynStore.getToday(), planItem.id, { status: 'completed' });
                }
            }
            
            // Add session for stats
            OrvynStore.addSession({
                taskId: task.id,
                taskName: task.name,
                duration: task.duration || 45,
                planned: task.duration || 45,
                status: 'completed'
            });
            
            // Award XP
            const gainedXP = task.duration || 45;
            OrvynStore.addXP(gainedXP, 'Görev tamamlandı');
            if (typeof Toast !== 'undefined') Toast.show(`Harika! +${gainedXP} XP kazandın!`, 'success');
            
        } else {
            task.date = 'Today';
            // Revert in Plan
            const plan = OrvynStore.getTodayPlan();
            if (plan && plan.items) {
                const planItem = plan.items.find(i => i.type === 'task' && i.taskId === task.id);
                if (planItem && planItem.status === 'completed') {
                    planItem.status = 'not_started';
                    OrvynStore.updatePlanItem(OrvynStore.getToday(), planItem.id, { status: 'not_started' });
                }
            }
        }
        
        OrvynStore.setTasks(_tasks);
        if (window.SmartRouteBuilder && window.SmartRouteBuilder.recalculateActiveRoute) {
            window.SmartRouteBuilder.recalculateActiveRoute();
        }
        render();
    }

    function _bindEvents() {
        document.getElementById('profile-avatar-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('settings');
        });

        document.getElementById('menu-btn')?.addEventListener('click', () => {
            OrvynApp.navigate('calendar');
        });

        document.getElementById('fab-add')?.addEventListener('click', _showAddTaskModal);

        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                _activeFilter = chip.dataset.filter;
                render();
            });
        });

        document.querySelectorAll('.todo-checkbox').forEach(cb => {
            cb.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = cb.dataset.taskId;
                const task = _tasks.find(t => t.id === taskId);
                if (task) {
                    _toggleTaskCompletion(task);
                }
            });
        });

        document.getElementById('search-input')?.addEventListener('input', (e) => {
            const q = e.target.value.toLowerCase().trim();
            document.querySelectorAll('.task-card').forEach(card => {
                const title = card.querySelector('h3')?.textContent?.toLowerCase() || '';
                card.style.display = title.includes(q) ? '' : 'none';
            });
        });

        document.querySelectorAll('.task-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const taskId = card.dataset.taskId;
                const task = _tasks.find(t => t.id === taskId);
                
                // If they click on more_horiz, open edit modal
                if (e.target.closest('.material-symbols-outlined') && e.target.textContent === 'more_horiz') {
                    if (task) _showEditTaskModal(task);
                    return;
                }

                // Ignore clicks on 'Başlat' button
                if (e.target.closest('[onclick*="navigate"]')) return;
                
                // The checkbox listener already handles it
                if (e.target.closest('.todo-checkbox')) return;

                // Otherwise, clicking the card opens details
                if (task) {
                    _showEditTaskModal(task);
                }
            });
        });

        // Drag and Drop Logic (Apple Reminders Style)
        let draggedItem = null;
        let dragEnterCount = 0;
        const todoList = document.getElementById('todo-list');

        if (todoList) {
            todoList.addEventListener('dragstart', (e) => {
                const card = e.target.closest('.task-card');
                if (!card || card.classList.contains('opacity-60')) {
                    e.preventDefault();
                    return;
                }
                draggedItem = card;
                e.dataTransfer.effectAllowed = 'move';
                const img = new Image();
                img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
                e.dataTransfer.setDragImage(img, 0, 0);

                setTimeout(() => {
                    card.classList.add('opacity-40', 'scale-95');
                }, 0);
            });

            todoList.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                const card = e.target.closest('.task-card');
                if (card && card !== draggedItem && !card.classList.contains('opacity-60')) {
                    const rect = card.getBoundingClientRect();
                    const offset = e.clientY - rect.top;
                    
                    document.querySelectorAll('.task-card').forEach(c => {
                        c.style.transform = 'translateY(0)';
                    });
                    
                    if (offset > rect.height / 2) {
                        card.after(draggedItem);
                    } else {
                        card.before(draggedItem);
                    }
                }
            });

            todoList.addEventListener('dragenter', (e) => { e.preventDefault(); dragEnterCount++; });
            todoList.addEventListener('dragleave', (e) => {
                dragEnterCount--;
                if (dragEnterCount === 0) {
                    document.querySelectorAll('.task-card').forEach(c => {
                        c.classList.remove('drag-over-top', 'drag-over-bottom');
                    });
                }
            });

            todoList.addEventListener('dragend', (e) => {
                if (draggedItem) {
                    draggedItem.classList.remove('opacity-40', 'scale-95');
                    
                    // Save new order
                    const activeCards = Array.from(todoList.querySelectorAll('.task-card:not(.opacity-60)'));
                    const newOrderIds = activeCards.map(c => c.dataset.taskId);
                    
                    const newTasksArray = [];
                    newOrderIds.forEach(id => {
                        const t = _tasks.find(task => task.id === id);
                        if (t) newTasksArray.push(t);
                    });
                    _tasks.filter(t => t.completed).forEach(t => newTasksArray.push(t));
                    
                    _tasks = newTasksArray;
                    OrvynStore.setTasks(_tasks);
                    draggedItem = null;
                    dragEnterCount = 0;
                }
            });
        }
    }

    function _showAddTaskModal() {
        const categories = OrvynStore.getCategories();
        const templates = OrvynStore.getTaskTemplates();
        
        const content = `
            <div class="flex flex-col w-full pb-6">
                
                <!-- Quick Add Templates (Dropdown) -->
                ${templates.length > 0 ? `
                <div class="relative w-full mb-5 z-[100]" id="modal-template-dropdown-container">
                    <button class="w-full bg-white dark:bg-gray-800 border border-black/10 dark:border-white/10 text-on-surface font-[700] text-[15px] py-3.5 px-4 rounded-[20px] shadow-sm flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] transition-all" id="modal-template-dropdown-btn">
                        <div class="flex items-center gap-2" id="modal-template-dropdown-text">
                            <span class="material-symbols-outlined text-primary text-[20px]" style="font-variation-settings: 'FILL' 1;">bookmarks</span>
                            <span>Hızlı şablon seç...</span>
                        </div>
                        <span class="material-symbols-outlined text-on-surface-variant transition-transform duration-300" id="modal-template-chevron">expand_more</span>
                    </button>
                    
                    <!-- Dropdown Menu -->
                    <div class="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-black/10 dark:border-white/10 rounded-[20px] shadow-2xl p-2 flex-col gap-1 hidden z-[100] max-h-[220px] overflow-y-auto" id="modal-template-dropdown-menu">
                        ${templates.map(t => `
                            <button class="modal-template-item w-full flex items-center gap-3 px-4 py-3 rounded-[14px] hover:bg-black/5 dark:hover:bg-white/5 active:bg-black/10 text-left text-on-surface text-[14px] font-[600] transition-colors" data-tid="${t.id}">
                                <span class="text-[20px]">${t.emoji || '📝'}</span>
                                <span>${_escapeHtml(t.name.replace(/^[\u2000-\u3300\ud83c-\ud83e\udc00-\udfff\u2600-\u26ff]+\s*/, ''))}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
                ` : ''}

                <!-- New Task Form -->
                <div class="bg-black/5 dark:bg-white/5 rounded-[28px] p-5 flex flex-col gap-5 border border-black/5 dark:border-white/10 shadow-inner">
                    <div class="flex flex-col gap-2">
                        <label class="text-[11px] font-[700] text-on-surface-variant uppercase tracking-widest pl-1">Yeni Görev Adı</label>
                        <input type="text" id="modal-task-name" class="w-full bg-surface-solid border border-black/10 dark:border-white/10 shadow-sm rounded-[20px] text-[15px] font-[600] text-on-surface p-3.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-on-surface-variant/50" placeholder="Ne yapacaksın?">
                    </div>
                    
                    <div class="flex flex-col gap-2">
                        <label class="text-[11px] font-[700] text-on-surface-variant uppercase tracking-widest pl-1">Süre (Dakika)</label>
                        <div class="flex flex-wrap gap-2">
                            <div class="flex-1 grid grid-cols-4 gap-2" id="modal-dur-grid">
                                ${[15, 25, 30, 45].map(d => `
                                    <button class="duration-option border border-black/10 dark:border-white/10 shadow-sm rounded-[16px] py-2 text-[15px] font-[700] transition-all hover:bg-black/5 active:scale-95 ${d === 25 ? 'bg-primary text-white border-primary shadow-md' : 'bg-surface-solid text-on-surface-variant'}" data-dur="${d}">${d}</button>
                                `).join('')}
                            </div>
                            <input type="number" id="modal-custom-dur" class="w-16 bg-surface-solid border border-black/10 dark:border-white/10 shadow-sm rounded-[16px] text-[15px] font-[700] text-on-surface text-center p-2 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-on-surface-variant/50" placeholder="Özel" min="1" max="300">
                        </div>
                    </div>
                    
                    <div class="flex flex-col gap-2 w-full overflow-hidden">
                        <label class="text-[11px] font-[700] text-on-surface-variant uppercase tracking-widest pl-1">Öncelik</label>
                        <div class="flex gap-2 overflow-x-auto hide-scrollbar pb-2 -mx-2 px-2 snap-x">
                            <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-red-500/20 px-3.5 py-2.5 rounded-[16px] text-red-500 font-[700] text-[13px] bg-surface-solid shadow-sm" data-priority="very_high" id="pri-very_high">🔴 Çok Yüksek</button>
                            <button class="filter-pill active snap-start shrink-0 flex items-center justify-center border border-orange-500 px-3.5 py-2.5 rounded-[16px] text-orange-500 font-[700] text-[13px] bg-orange-500/10 shadow-sm" data-priority="high" id="pri-high">🟠 Yüksek</button>
                            <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-yellow-500/20 px-3.5 py-2.5 rounded-[16px] text-yellow-600 font-[700] text-[13px] bg-surface-solid shadow-sm" data-priority="medium" id="pri-medium">🟡 Orta</button>
                            <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-primary/20 px-3.5 py-2.5 rounded-[16px] text-primary font-[700] text-[13px] bg-surface-solid shadow-sm" data-priority="low" id="pri-low">🟢 Düşük</button>
                        </div>
                    </div>
                    
                    <div class="flex flex-col gap-2 w-full overflow-hidden">
                        <div class="flex justify-between items-center pl-1 pr-1">
                            <label class="text-[11px] font-[700] text-on-surface-variant uppercase tracking-widest">Kategori</label>
                        </div>
                        <div class="flex gap-2 overflow-x-auto hide-scrollbar pb-2 -mx-2 px-2 snap-x" id="modal-cat-container">
                            ${categories.map((c, i) => `
                                <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-black/10 dark:border-white/10 px-3.5 py-2 rounded-[16px] font-[700] text-[13px] shadow-sm ${i === 0 ? 'active bg-primary text-white border-primary' : 'bg-surface-solid text-on-surface-variant'}" data-cat="${c.id}" id="cat-${c.id}">${c.name}</button>
                            `).join('')}
                        </div>
                    </div>

                </div>
                
                <div class="flex flex-col gap-3 w-full mt-6 px-1">
                    <button class="w-full bg-primary text-white font-[800] text-[16px] py-4 rounded-[20px] shadow-[0_8px_20px_rgba(var(--color-primary-rgb),0.3)] hover:opacity-90 active:scale-[0.98] transition-all" id="modal-save-task">Görevi Oluştur</button>
                    <button class="w-full bg-surface-solid border border-black/10 dark:border-white/10 text-on-surface font-[700] text-[15px] py-3.5 rounded-[20px] shadow-sm hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] transition-all flex items-center justify-center gap-2" id="modal-save-new-template-btn">
                        <span class="material-symbols-outlined text-[20px]">bookmark_add</span> Şablon Olarak Kaydet
                    </button>
                </div>
            </div>
        `;
        
        Modal.show({ title: 'Yeni Görev', content });
        _bindCategoryEvents('modal');

        let selectedDur = 45;
        let selectedPriority = 'high';
        let selectedCat = categories.length > 0 ? categories[0].id : 'work';

        // Template Dropdown Logic
        const dropdownBtn = document.getElementById('modal-template-dropdown-btn');
        const dropdownMenu = document.getElementById('modal-template-dropdown-menu');
        const chevron = document.getElementById('modal-template-chevron');
        
        if (dropdownBtn && dropdownMenu) {
            dropdownBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isHidden = dropdownMenu.classList.contains('hidden');
                if (isHidden) {
                    dropdownMenu.classList.remove('hidden');
                    dropdownMenu.classList.add('flex');
                    chevron.style.transform = 'rotate(180deg)';
                } else {
                    dropdownMenu.classList.add('hidden');
                    dropdownMenu.classList.remove('flex');
                    chevron.style.transform = 'rotate(0deg)';
                }
            });
            
            // Close dropdown when clicking outside
            document.addEventListener('click', (e) => {
                if (!e.target.closest('#modal-template-dropdown-container')) {
                    dropdownMenu.classList.add('hidden');
                    dropdownMenu.classList.remove('flex');
                    if (chevron) chevron.style.transform = 'rotate(0deg)';
                }
            });
        }

        // Template Selection Logic (Fills the form)
        document.getElementById('modal-template-dropdown-menu')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.modal-template-item');
            if (btn) {
                const tid = btn.dataset.tid;
                const template = templates.find(t => t.id === tid);
                
                // Close menu
                if (dropdownMenu) {
                    dropdownMenu.classList.add('hidden');
                    dropdownMenu.classList.remove('flex');
                }
                if (chevron) chevron.style.transform = 'rotate(0deg)';

                if (template) {
                    // Update button text
                    const btnText = document.getElementById('modal-template-dropdown-text');
                    if (btnText) {
                        btnText.innerHTML = `
                            <span class="text-[20px]">${template.emoji || '📝'}</span>
                            <span>${_escapeHtml(template.name.replace(/^[\u2000-\u3300\ud83c-\ud83e\udc00-\udfff\u2600-\u26ff]+\s*/, ''))}</span>
                        `;
                    }

                    document.getElementById('modal-task-name').value = template.name;
                    selectedDur = template.duration || 25;
                    selectedPriority = template.priority || 'medium';
                    selectedCat = template.category || 'work';
                    
                    // Update UI for duration
                    document.querySelectorAll('#modal-dur-grid .duration-option').forEach(b => {
                        if (parseInt(b.dataset.dur) === selectedDur) {
                            b.classList.remove('bg-surface-solid', 'text-on-surface-variant');
                            b.classList.add('bg-primary', 'text-white', 'border-primary', 'shadow-md');
                        } else {
                            b.classList.remove('bg-primary', 'text-white', 'border-primary', 'shadow-md');
                            b.classList.add('bg-surface-solid', 'text-on-surface-variant');
                        }
                    });
                    
                    // Update UI for priority
                    ['very_high', 'high', 'medium', 'low', 'normal'].forEach(pp => {
                        const el = document.getElementById(`pri-${pp}`);
                        if (!el) return;
                        if (pp === selectedPriority) {
                            el.classList.add('active');
                            el.classList.remove('bg-surface-solid');
                            if(pp==='very_high') el.classList.add('bg-red-500/10');
                            else if(pp==='high') el.classList.add('bg-orange-500/10');
                            else if(pp==='medium') el.classList.add('bg-yellow-500/10');
                            else if(pp==='low') el.classList.add('bg-primary/10');
                        } else {
                            el.classList.remove('active', 'bg-red-500/10', 'bg-orange-500/10', 'bg-yellow-500/10', 'bg-primary/10');
                            el.classList.add('bg-surface-solid');
                        }
                    });
                    
                    // Update UI for category
                    document.querySelectorAll('#modal-cat-container .filter-pill').forEach(b => {
                        if (b.dataset.cat === selectedCat) {
                            b.classList.remove('bg-surface-solid', 'text-on-surface-variant');
                            b.classList.add('active', 'bg-primary', 'text-white');
                        } else {
                            b.classList.remove('active', 'bg-primary', 'text-white');
                            b.classList.add('bg-surface-solid', 'text-on-surface-variant');
                        }
                    });
                }
            }
        });

        document.getElementById('modal-dur-grid')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.duration-option');
            if (btn) {
                selectedDur = parseInt(btn.dataset.dur);
                document.querySelectorAll('#modal-dur-grid .duration-option').forEach(b => {
                    b.classList.remove('bg-primary', 'text-white', 'border-primary', 'shadow-md');
                    b.classList.add('bg-surface-solid', 'text-on-surface-variant');
                });
                btn.classList.remove('bg-surface-solid', 'text-on-surface-variant');
                btn.classList.add('bg-primary', 'text-white', 'border-primary', 'shadow-md');
                const customInput = document.getElementById('modal-custom-dur');
                if(customInput) customInput.value = '';
            }
        });

        document.getElementById('modal-custom-dur')?.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            if (val > 0) {
                selectedDur = val;
                document.querySelectorAll('#modal-dur-grid .duration-option').forEach(b => {
                    b.classList.remove('bg-primary', 'text-white', 'border-primary', 'shadow-md');
                    b.classList.add('bg-surface-solid', 'text-on-surface-variant');
                });
            }
        });

        ['very_high', 'high', 'medium', 'low', 'normal'].forEach(p => {
            document.getElementById(`pri-${p}`)?.addEventListener('click', () => {
                selectedPriority = p;
                ['very_high', 'high', 'medium', 'low', 'normal'].forEach(pp => {
                    const el = document.getElementById(`pri-${pp}`);
                    if (!el) return;
                    if (pp === p) {
                        el.classList.add('active');
                        el.classList.remove('bg-surface-solid');
                        // Depending on priority, apply a tint bg
                        if(pp==='very_high') el.classList.add('bg-red-500/10');
                        else if(pp==='high') el.classList.add('bg-orange-500/10');
                        else if(pp==='medium') el.classList.add('bg-yellow-500/10');
                        else if(pp==='low') el.classList.add('bg-primary/10');
                    } else {
                        el.classList.remove('active', 'bg-red-500/10', 'bg-orange-500/10', 'bg-yellow-500/10', 'bg-primary/10');
                        el.classList.add('bg-surface-solid');
                    }
                });
            });
        });

        document.getElementById('modal-cat-container')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.filter-pill');
            if (btn) {
                selectedCat = btn.dataset.cat;
                document.querySelectorAll('#modal-cat-container .filter-pill').forEach(b => {
                    b.classList.remove('active', 'bg-primary', 'text-white');
                    b.classList.add('bg-surface-solid', 'text-on-surface-variant');
                });
                btn.classList.remove('bg-surface-solid', 'text-on-surface-variant');
                btn.classList.add('active', 'bg-primary', 'text-white');
            }
        });

        document.getElementById('modal-save-new-template-btn')?.addEventListener('click', () => {
            const name = document.getElementById('modal-task-name')?.value?.trim();
            if (!name) {
                Toast.show('Lütfen şablon için bir görev adı girin.', 'warning');
                return;
            }
            OrvynStore.addTaskTemplate({
                name,
                duration: selectedDur,
                category: selectedCat,
                priority: selectedPriority,
                emoji: OrvynPlanner.assignEmoji(name)
            });
            Toast.show('Şablon başarıyla oluşturuldu! 🔖', 'success');
            
            // Re-render templates list in dropdown if it exists
            const templatesMenu = document.getElementById('modal-template-dropdown-menu');
            if (templatesMenu) {
                const newTemplates = OrvynStore.getTaskTemplates();
                templatesMenu.innerHTML = newTemplates.map(t => `
                    <button class="modal-template-item w-full flex items-center gap-3 px-4 py-3 rounded-[14px] hover:bg-black/5 dark:hover:bg-white/5 active:bg-black/10 text-left text-on-surface text-[14px] font-[600] transition-colors" data-tid="${t.id}">
                        <span class="text-[20px]">${t.emoji || '📝'}</span>
                        <span>${_escapeHtml(t.name.replace(/^[\u2000-\u3300\ud83c-\ud83e\udc00-\udfff\u2600-\u26ff]+\s*/, ''))}</span>
                    </button>
                `).join('');
            }
        });

        document.getElementById('modal-save-task')?.addEventListener('click', () => {
            const name = document.getElementById('modal-task-name')?.value?.trim();
            if (!name) {
                Toast.show('Lütfen bir görev adı girin', 'warning');
                return;
            }
            
            _tasks.push({
                id: OrvynStore.generateId(),
                name,
                duration: selectedDur,
                emoji: OrvynPlanner.assignEmoji(name),
                priority: selectedPriority,
                category: selectedCat,
                date: 'Today',
                completed: false
            });
            OrvynStore.setTasks(_tasks);
            Modal.close();
            render();
            Toast.show('Görev eklendi! ✅', 'success');
        });
    }

    function _bindCategoryEvents(prefix) {
        document.getElementById('add-new-cat-btn')?.addEventListener('click', () => {
            const container = document.getElementById('new-cat-input-container');
            container.style.display = container.style.display === 'none' ? 'flex' : 'none';
        });

        document.getElementById('save-new-cat-btn')?.addEventListener('click', () => {
            const input = document.getElementById('new-cat-name');
            const name = input.value.trim();
            if (name) {
                const id = 'cat_' + Date.now();
                OrvynStore.addCategory({ id, name });
                input.value = '';
                document.getElementById('new-cat-input-container').style.display = 'none';
                
                // Re-render categories in current modal
                const cats = OrvynStore.getCategories();
                const catContainer = document.getElementById(`${prefix}-cat-container`);
                if (catContainer) {
                    catContainer.innerHTML = cats.map(c => `
                        <button class="filter-pill" data-cat="${c.id}" id="cat-${c.id}">${c.name}</button>
                    `).join('');
                }
                Toast.show('Yeni kategori oluşturuldu!', 'success');
            }
        });
    }

    function _showEditTaskModal(task) {
        const categories = OrvynStore.getCategories();
        const content = `
            <div class="flex flex-col gap-6 w-full pb-4">
                <!-- Task Name -->
                <div class="flex flex-col gap-2">
                    <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider pl-1">Görev Adı</label>
                    <input type="text" id="edit-task-name" class="w-full bg-black/5 border border-white/50 shadow-sm rounded-[24px] text-[16px] text-on-surface p-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-on-surface-variant/50" value="${_escapeHtml(task.name)}">
                </div>
                
                <!-- Duration -->
                <div class="flex flex-col gap-2">
                    <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider pl-1">Süre (Dakika)</label>
                    <div class="flex flex-wrap gap-2">
                        <div class="flex-1 grid grid-cols-4 gap-2" id="edit-dur-grid">
                            ${[15, 25, 30, 45].map(d => `
                                <button class="duration-option bg-surface-solid border border-black/5 shadow-sm rounded-[24px] py-3 text-[17px] font-[600] text-on-surface-variant transition-all hover:bg-black/5 active:scale-95 ${d === task.duration ? 'bg-primary text-white border-primary shadow-md' : ''}" data-dur="${d}">${d}</button>
                            `).join('')}
                        </div>
                        <input type="number" id="edit-custom-dur" class="w-20 glass-panel border border-black/5 shadow-sm rounded-[24px] text-[17px] font-[600] text-on-surface text-center p-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-on-surface-variant/50" placeholder="Özel" min="1" max="300" value="${[15, 25, 30, 45].includes(task.duration) ? '' : task.duration}">
                    </div>
                </div>
                
                <!-- Description -->
                <div class="flex flex-col gap-2">
                    <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider pl-1">Açıklama</label>
                    <textarea id="edit-task-desc" class="w-full bg-black/5 border border-white/50 shadow-sm rounded-[24px] text-[15px] font-[400] opacity-80 text-on-surface p-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-on-surface-variant/50 min-h-[80px] resize-y" placeholder="İsteğe bağlı açıklama ekle...">${_escapeHtml(task.description || '')}</textarea>
                </div>
                
                <!-- Date Selection -->
                <div class="flex flex-col gap-2 w-full">
                    <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider pl-1">Hedef Tarih</label>
                    <div class="relative group">
                        <input type="date" id="edit-task-date" class="w-full glass-panel border border-white/50 shadow-[0_4px_12px_rgba(0,0,0,0.05)] rounded-[24px] text-[16px] text-on-surface font-bold p-4 pl-12 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all cursor-pointer appearance-none glass-panel/40 dark:bg-black/20 backdrop-blur-md" value="${task.rawDate || ''}">
                        <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-primary pointer-events-none group-hover:scale-110 transition-transform">calendar_month</span>
                    </div>
                    <style>
                        #edit-task-date::-webkit-calendar-picker-indicator {
                            background: transparent;
                            bottom: 0;
                            color: transparent;
                            cursor: pointer;
                            height: auto;
                            left: 0;
                            position: absolute;
                            right: 0;
                            top: 0;
                            width: auto;
                        }
                    </style>
                </div>
                
                <!-- Priority -->
                <div class="flex flex-col gap-2 w-full overflow-hidden">
                    <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider pl-1">Öncelik</label>
                    <div class="flex gap-2 overflow-x-auto hide-scrollbar pb-2 -mx-4 px-4 snap-x">
                        <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-red-500/20 px-4 py-3 rounded-full text-red-500 font-bold glass-panel shadow-sm ${task.priority === 'very_high' ? 'active bg-red-500/10 border-red-500/50' : ''}" data-priority="very_high" id="edit-pri-very_high">🔴 Çok Yüksek</button>
                        <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-orange-500/20 px-4 py-3 rounded-full text-orange-500 font-bold glass-panel shadow-sm ${task.priority === 'high' ? 'active bg-orange-500/10 border-orange-500/50' : ''}" data-priority="high" id="edit-pri-high">🟠 Yüksek</button>
                        <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-yellow-500/20 px-4 py-3 rounded-full text-yellow-600 font-bold glass-panel shadow-sm ${task.priority === 'medium' ? 'active bg-yellow-500/10 border-yellow-500/50' : ''}" data-priority="medium" id="edit-pri-medium">🟡 Orta</button>
                        <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-primary/20 px-4 py-3 rounded-full text-primary font-bold glass-panel shadow-sm ${task.priority === 'low' ? 'active bg-primary/10 border-primary/50' : ''}" data-priority="low" id="edit-pri-low">🟢 Düşük</button>
                        <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-gray-400/20 px-4 py-3 rounded-full text-gray-500 font-bold glass-panel shadow-sm ${task.priority === 'normal' || !task.priority ? 'active glass-panel0/10 border-gray-500/50' : ''}" data-priority="normal" id="edit-pri-normal">⚪ Normal</button>
                    </div>
                </div>
                
                <!-- Category -->
                <div class="flex flex-col gap-2 w-full overflow-hidden">
                    <div class="flex justify-between items-center pl-1 pr-1">
                        <label class="text-[12px] font-[500] opacity-65 text-on-surface-variant uppercase tracking-wider">Kategori</label>
                        <button id="add-new-cat-btn" class="text-primary font-bold text-[12px] font-[500] opacity-65 hover:opacity-80 active:scale-95 transition-all flex items-center gap-1">+ Yeni Kategori</button>
                    </div>
                    <div class="flex gap-2 overflow-x-auto hide-scrollbar pb-2 -mx-4 px-4 snap-x" id="edit-cat-container">
                        ${categories.map((c) => `
                            <button class="filter-pill snap-start shrink-0 flex items-center justify-center border border-black/5 px-4 py-3 rounded-full font-bold shadow-sm ${c.id === task.category ? 'active bg-primary text-white border-primary' : 'glass-panel text-on-surface-variant'}" data-cat="${c.id}" id="cat-${c.id}">${c.name}</button>
                        `).join('')}
                    </div>
                    <div id="new-cat-input-container" style="display: none;" class="flex gap-2 mt-2 animate-fade-in-up">
                        <input type="text" id="new-cat-name" class="flex-1 bg-black/5 border border-white/50 shadow-sm rounded-[24px] text-[15px] font-[400] opacity-80 text-on-surface p-3 focus:outline-none focus:ring-2 focus:ring-primary/50" placeholder="Emoji + Ad (örn: 🎨 Tasarım)">
                        <button id="save-new-cat-btn" class="bg-primary text-white font-bold rounded-[24px] px-5 shadow-md active:scale-95 transition-transform">Ekle</button>
                    </div>
                </div>
                
                <!-- Actions -->
                <div class="flex flex-col gap-3 w-full mt-4">
                    <div class="flex gap-3">
                        <button class="flex-1 bg-gradient-to-r from-primary to-secondary text-white font-bold text-[17px] py-4 rounded-[24px] shadow-[0_8px_20px_rgba(88,86,214,0.3)] hover:opacity-90 active:scale-[0.98] transition-all" id="edit-save-btn">Kaydet</button>
                        <button class="flex-1 bg-error/10 text-error font-bold text-[17px] py-4 rounded-[24px] border border-error/20 hover:bg-error/20 active:scale-[0.98] transition-all" id="edit-delete-btn">Sil</button>
                    </div>
                    <button class="w-full glass-panel text-on-surface font-bold text-[15px] font-[400] opacity-80py-3 rounded-[20px] border border-black/5 hover:bg-black/5 active:scale-[0.98] transition-all flex items-center justify-center gap-2" id="edit-save-template-btn">
                        <span class="material-symbols-outlined text-[18px]">bookmark_add</span> Şablon Olarak Kaydet
                    </button>
                </div>
            </div>
        `;

        Modal.show({ title: 'Görevi Düzenle', content });
        _bindCategoryEvents('edit');

        let editDur = task.duration;
        let editPriority = task.priority || 'medium';
        let editCat = task.category;

        document.getElementById('edit-dur-grid')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.duration-option');
            if (btn) {
                editDur = parseInt(btn.dataset.dur);
                document.querySelectorAll('#edit-dur-grid .duration-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                const customInput = document.getElementById('edit-custom-dur');
                if(customInput) customInput.value = '';
            }
        });

        document.getElementById('edit-custom-dur')?.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            if (val > 0) {
                editDur = val;
                document.querySelectorAll('#edit-dur-grid .duration-option').forEach(b => b.classList.remove('selected'));
            }
        });

        ['very_high', 'high', 'medium', 'low', 'normal'].forEach(p => {
            document.getElementById(`edit-pri-${p}`)?.addEventListener('click', () => {
                editPriority = p;
                ['very_high', 'high', 'medium', 'low', 'normal'].forEach(pp => {
                    document.getElementById(`edit-pri-${pp}`)?.classList.toggle('active', pp === p);
                });
            });
        });

        document.getElementById('edit-cat-container')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.filter-pill');
            if (btn) {
                editCat = btn.dataset.cat;
                document.querySelectorAll('#edit-cat-container .filter-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            }
        });

        document.getElementById('edit-save-template-btn')?.addEventListener('click', () => {
            const name = document.getElementById('edit-task-name')?.value?.trim();
            if (!name) {
                Toast.show('Şablon adı için görev adını doldurun.', 'warning');
                return;
            }
            OrvynStore.addTaskTemplate({
                name,
                duration: editDur,
                category: editCat,
                priority: editPriority,
                emoji: OrvynPlanner.assignEmoji(name)
            });
            Toast.show('Şablon kaydedildi! 🔖', 'success');
        });

        document.getElementById('edit-save-btn')?.addEventListener('click', () => {
            const name = document.getElementById('edit-task-name')?.value?.trim();
            const desc = document.getElementById('edit-task-desc')?.value?.trim() || '';
            const dateStr = document.getElementById('edit-task-date')?.value || '';
            
            if (name) {
                task.name = name;
                task.description = desc;
                task.duration = editDur;
                task.priority = editPriority;
                task.category = editCat;
                task.emoji = OrvynPlanner.assignEmoji(name);
                task.startTime = null;
                task.rawDate = dateStr;
                
                if (dateStr) {
                    const d = new Date(dateStr);
                    const today = new Date();
                    if (d.toDateString() === today.toDateString()) {
                        task.date = 'Today';
                    } else {
                        task.date = dateStr;
                    }
                } else {
                    task.date = 'Today';
                }

                OrvynStore.updateTask(task.id, task);
                Modal.close();
                render();
                Toast.show('Görev güncellendi', 'success');
            } else {
                Toast.show('Görev adı boş olamaz', 'warning');
            }
        });

        document.getElementById('edit-delete-btn')?.addEventListener('click', () => {
            _tasks = _tasks.filter(t => t.id !== task.id);
            OrvynStore.setTasks(_tasks);
            Modal.close();
            render();
            Toast.show('Görev silindi', 'info');
        });
    }
    function toggleCompletedDropdown(el) {
        _completedExpanded = !_completedExpanded;
        const inner = document.getElementById('completed-inner');
        if (inner) inner.style.display = _completedExpanded ? 'grid' : 'none';
        const chev = el.querySelector('.c-chev');
        if (chev) chev.style.transform = _completedExpanded ? 'rotate(180deg)' : '';
    }

    return { mount, unmount, render, toggleCompletedDropdown };
})();
