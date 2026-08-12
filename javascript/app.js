/* ============================================
   ORVYN — App Router & Initialization
   ============================================ */

const OrvynApp = (() => {
    'use strict';

    const PAGES = {
        home: { module: HomePage, title: 'Ana Sayfa — Orvyn' },
        focus: { module: FocusPage, title: 'Odak — Orvyn' },
        pomodoro: { module: PomodoroPage, title: 'Zamanlayıcı — Orvyn' },
        calendar: { module: CalendarPage, title: 'Takvim — Orvyn' },
        statistics: { module: StatisticsPage, title: 'Yapılacaklar — Orvyn' },
        progress: { module: ProgressPage, title: 'İstatistikler — Orvyn' },
        settings: { module: SettingsPage, title: 'Ayarlar — Orvyn' },
        achievements: { module: AchievementsPage, title: 'Başarımlar — Orvyn' },
        login: { module: LoginPage, title: 'Giriş Yap — Orvyn' },
        signup: { module: SignupPage, title: 'Kayıt Ol — Orvyn' },
        onboarding: { module: OnboardingPage, title: 'Hoş Geldiniz — Orvyn' }
    };

    let _currentPage = null;
    let _currentPageId = null;

    /**
     * Initialize the application
     */
    function init() {

        // Initialize theme first to prevent flash
        OrvynTheme.init();

        // Render bottom navigation
        NavBar.render();

        // Handle hash-based routing
        window.addEventListener('hashchange', _onHashChange);

        // Listen for Firebase Auth changes
        window.addEventListener('firebase:authChanged', (e) => {
            const user = e.detail.user;
            if (user) {
                // If on signup or login page, redirect to home
                if (_currentPageId === 'signup' || _currentPageId === 'login') {
                    navigate('home');
                }
            } else {
                // --- DEV MODE BYPASS ---
                // Sadece yerel geliştirmede (localhost) aktif olur. Şimdilik devre dışı bırakıldı.
                /*
                const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
                if (isLocal && window.FirebaseApp && typeof window.FirebaseApp.loginAsGuest === 'function') {
                    console.log('DEV MODE: Yerel sunucu algılandı, otomatik olarak misafir girişi yapılıyor...');
                    window.FirebaseApp.loginAsGuest().catch(err => console.error('Auto login failed:', err));
                    return;
                }
                */
                // --- DEV MODE BYPASS SONU ---

                // If not logged in and not on signup page, redirect to signup or onboarding
                if (!localStorage.getItem('orvyn_onboarded')) {
                    if (_currentPageId !== 'onboarding') navigate('onboarding');
                } else if (_currentPageId !== 'signup' && _currentPageId !== 'onboarding') {
                    navigate('signup');
                }
            }
        });

        // Navigate to initial page
        let hash = window.location.hash.slice(1) || 'home';
        
        if (!localStorage.getItem('orvyn_onboarded')) {
            hash = 'onboarding';
        }
        
        navigate(hash);

        // Auto-save end-of-day at midnight
        _scheduleMidnightSave();

        // Setup dynamic header scroll
        const pageContent = document.getElementById('page-content');
        if (pageContent) {
            // Animasyonu ve küçülmeyi kaldırdık. Üst bar sabit kalacak.
        }

        // Global Keyboard Shortcuts
        window.addEventListener('keydown', (e) => {
            // Ignore if user is typing in an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            if (e.code === 'Space') {
                if (_currentPageId === 'focus') {
                    e.preventDefault();
                    const playBtn = document.getElementById('btn-play');
                    if (playBtn) playBtn.click();
                }
            } else if (e.code === 'KeyN' || e.key === 'n') {
                e.preventDefault();
                if (_currentPageId !== 'home') {
                    navigate('home');
                    setTimeout(() => {
                        const addBtn = document.getElementById('add-task-btn');
                        if (addBtn) addBtn.click();
                    }, 100);
                } else {
                    const addBtn = document.getElementById('add-task-btn');
                    if (addBtn) addBtn.click();
                }
            } else if (e.code === 'Escape') {
                if (typeof Modal !== 'undefined' && Modal.close) {
                    Modal.close();
                }
            }
        });

        console.log('✅ Orvyn initialized');
    }

    /**
     * Navigate to a page
     */
    function navigate(pageId) {
        const profile = OrvynStore.getProfile();
        // Temporarily disable onboarding redirect
        /*
        if (!profile.hasOnboarded && pageId !== 'onboarding' && pageId !== 'signup' && pageId !== 'login') {
            if (PAGES['onboarding']) {
                pageId = 'onboarding';
                window.location.hash = 'onboarding';
            }
        }
        */

        if (!PAGES[pageId]) {
            pageId = 'home';
        }

        const content = document.getElementById('page-content');
        
        // If it's the first load, don't do exit animation
        if (!_currentPageId) {
            _performNavigation(pageId, content);
            return;
        }
        
        // If navigating to same page, ignore
        if (_currentPageId === pageId) return;

        _performNavigation(pageId, content);
    }

    function _performNavigation(pageId, content) {
        // Unmount current page
        if (_currentPage && typeof _currentPage.unmount === 'function') {
            _currentPage.unmount();
        }

        _currentPageId = pageId;
        _currentPage = PAGES[pageId].module;

        // Update URL hash
        if (window.location.hash !== `#${pageId}`) {
            history.pushState(null, '', `#${pageId}`);
        }

        // Update document title
        document.title = PAGES[pageId].title;

        // Update navbar
        NavBar.setActive(pageId);

        // Mount new page
        if (typeof _currentPage.mount === 'function') {
            _currentPage.mount();
        }
    }

    /**
     * Handle hash change events
     */
    function _onHashChange() {
        const hash = window.location.hash.slice(1) || 'home';
        if (hash !== _currentPageId) {
            navigate(hash);
        }
    }

    /**
     * Get current page ID
     */
    function getCurrentPage() {
        return _currentPageId;
    }

    /**
     * Schedule end-of-day save at midnight
     */
    function _scheduleMidnightSave() {
        const now = new Date();
        const midnight = new Date(now);
        midnight.setHours(24, 0, 0, 0);
        const msToMidnight = midnight - now;

        setTimeout(() => {
            // Save current day's data
            OrvynStats.saveEndOfDay();
            console.log('📅 End-of-day data saved');

            // Re-schedule for next midnight
            _scheduleMidnightSave();
        }, msToMidnight);
    }

    /**
     * Send Native Web Notification
     */
    function notifyNative(title, options = {}) {
        const settings = OrvynStore.getSettings();
        if (!settings.notifications) return; // User disabled notifications

        if ('Notification' in window && Notification.permission === 'granted') {
            try {
                // If service worker is active, use it for mobile-friendly notifications
                if (navigator.serviceWorker && navigator.serviceWorker.controller) {
                    navigator.serviceWorker.ready.then(registration => {
                        registration.showNotification(title, {
                            icon: 'icon.png',
                            vibrate: [200, 100, 200],
                            ...options
                        });
                    });
                } else {
                    // Fallback to standard web notification
                    new Notification(title, {
                        icon: 'icon.png',
                        ...options
                    });
                    
                    // Vibrate using navigator if supported
                    if ('vibrate' in navigator) {
                        navigator.vibrate([200, 100, 200]);
                    }
                }
            } catch (e) {
                console.log('Native notification failed', e);
            }
        }
    }

    return { init, navigate, getCurrentPage, notifyNative };
})();

// ---- Boot ----
document.addEventListener('DOMContentLoaded', () => {
    OrvynApp.init();
});
