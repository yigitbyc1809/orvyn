/* ============================================
   ORVYN — Shared Global Header Component
   ============================================ */

const OrvynHeader = (() => {
    'use strict';

    let _container = null;
    let _pageTitle = '';
    
    function init() {
        // Create container if not exists
        let headerEl = document.getElementById('global-header');
        if (!headerEl) {
            headerEl = document.createElement('div');
            headerEl.id = 'global-header';
            headerEl.className = 'sticky top-0 z-40 w-full transition-all duration-300 px-glass-padding';
            
            // Insert after splash, before page-content
            const pageContent = document.getElementById('page-content');
            if (pageContent && pageContent.parentNode) {
                pageContent.parentNode.insertBefore(headerEl, pageContent);
            }
        }
        _container = headerEl;
        
        // Listen to level up and profile updates to re-render
        document.addEventListener('orvyn:levelup', () => render(_pageTitle));
    }

    function render(title = '') {
        if (!_container) init();
        _pageTitle = title;
        
        const profile = OrvynStore.getProfile();
        const username = profile.username || 'Kullanıcı';
        const avatar = profile.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150';
        
        // Determine greeting or just use title if provided
        const currentHour = new Date().getHours();
        let greeting = "İyi geceler";
        let greetingIcon = "🌙";
        if (currentHour >= 5 && currentHour < 12) {
            greeting = "Günaydın";
            greetingIcon = "☀️";
        } else if (currentHour >= 12 && currentHour < 18) {
            greeting = "İyi günler";
            greetingIcon = "🌤️";
        } else if (currentHour >= 18 && currentHour < 22) {
            greeting = "İyi akşamlar";
            greetingIcon = "🌆";
        }

        const displayText = title ? title : `${greeting}, ${username} ${greetingIcon}`;

        _container.innerHTML = `
            <header class="glass-panel p-4 -mx-glass-padding mb-6 rounded-b-[32px] rounded-t-none border-t-0 shadow-sm flex items-center justify-between backdrop-blur-xl bg-surface/80" style="padding-top: max(24px, env(safe-area-inset-top));">
                <div class="flex items-center gap-4 cursor-pointer hover:opacity-80 transition-opacity active:scale-95 duration-200" id="header-profile-btn">
                    <button class="w-12 h-12 rounded-full overflow-hidden border-2 border-white/50 shadow-sm shrink-0">
                        <img class="w-full h-full object-cover" src="${avatar}" alt="Avatar"/>
                    </button>
                    <div class="flex flex-col justify-center">
                        <h1 class="text-[20px] font-bold text-on-surface leading-tight truncate max-w-[200px]" id="header-title">${displayText}</h1>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <button class="w-10 h-10 rounded-full glass-button flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors relative active:scale-95 shadow-sm" id="header-notification-btn">
                        <span class="material-symbols-outlined text-[24px]">notifications</span>
                        <span class="absolute top-1 right-1 w-2.5 h-2.5 bg-error rounded-full border-2 border-white/80"></span>
                    </button>
                </div>
            </header>
        `;

        _bindEvents();
    }

    function _bindEvents() {
        document.getElementById('header-profile-btn')?.addEventListener('click', () => {
            if (typeof OrvynApp !== 'undefined') {
                OrvynApp.navigate('settings');
            }
        });
        
        document.getElementById('header-notification-btn')?.addEventListener('click', () => {
            if (typeof Toast !== 'undefined') {
                Toast.show('Henüz yeni bildiriminiz yok.', 'info');
            }
        });
    }

    function hide() {
        if (_container) _container.style.display = 'none';
    }

    function show() {
        if (_container) _container.style.display = 'block';
    }

    return { init, render, hide, show };
})();
