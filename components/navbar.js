/* ============================================
   ORVYN — Bottom Navigation Bar Component
   (Futory-Style: Material Symbols, 4 icons)
   Matches plan/plans.html BottomNavBar exactly
   ============================================ */

const NavBar = (() => {
    'use strict';

    const NAV_ITEMS = [
        { id: 'home',       label: () => I18n.t('nav.home'),      icon: 'home_max' },
        { id: 'focus',      label: () => I18n.t('nav.focus'),    icon: 'route' },
        { id: 'pomodoro',   label: () => I18n.t('nav.pomodoro'),    icon: 'eco' },
        { id: 'statistics', label: () => I18n.t('nav.statistics'),    icon: 'insights' },
        { id: 'settings',   label: () => I18n.t('nav.settings'),          icon: 'person' }
    ];

    let _activeId = 'home';
    let _hasRegisteredResize = false;
    let _hasRegisteredClick = false;

    function render() {
        const nav = document.getElementById('bottom-nav');
        if (!nav) return;

        // Clean up any old inline style from previous version if it exists
        nav.removeAttribute('style');

        // Render structure if not already rendered
        if (!nav.querySelector('.nav-btn')) {
            nav.innerHTML = `
                <div id="nav-highlight"></div>
                ${NAV_ITEMS.map(item => `
                    <button class="nav-btn" data-nav="${item.id}" id="nav-${item.id}" aria-label="${item.label()}">
                        <span class="material-symbols-outlined nav-icon">${item.icon}</span>
                        <span class="nav-label">${item.label()}</span>
                    </button>
                `).join('')}
            `;

            // Bind click events using event delegation (guarantees listeners are never lost)
            if (!_hasRegisteredClick) {
                nav.addEventListener('click', (e) => {
                    const btn = e.target.closest('.nav-btn');
                    if (btn) {
                        const navId = btn.dataset.nav;
                        if (navId && navId !== _activeId) {
                            window.location.hash = navId;
                        }
                    }
                });
                _hasRegisteredClick = true;
            }

            // Register robust layout tracking
            if (!_hasRegisteredResize) {
                // Keep window resize fallback
                window.addEventListener('resize', updateHighlight);
                
                // Use ResizeObserver to detect layout changes (like font loading pushing elements)
                const ro = new ResizeObserver(() => {
                    updateHighlight();
                });
                ro.observe(nav);
                
                // Also wait for font loads specifically to ensure Material Symbols don't shift layout later
                if (document.fonts) {
                    document.fonts.ready.then(() => {
                        updateHighlight();
                    });
                }
                
                _hasRegisteredResize = true;
            }
        }

        // Update active class on buttons
        nav.querySelectorAll('.nav-btn').forEach(btn => {
            if (btn.dataset.nav === _activeId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update highlight position with safety fallbacks for slow layout renders
        setTimeout(updateHighlight, 0);
        setTimeout(updateHighlight, 50);
        setTimeout(updateHighlight, 200);
    }

    function updateHighlight() {
        const nav = document.getElementById('bottom-nav');
        const highlight = document.getElementById('nav-highlight');
        if (!nav || !highlight) return;

        const activeBtn = nav.querySelector(`.nav-btn[data-nav="${_activeId}"]`);
        if (!activeBtn) return;

        const navRect = nav.getBoundingClientRect();
        const btnRect = activeBtn.getBoundingClientRect();
        
        const leftOffset = btnRect.left - navRect.left;
        const btnWidth = btnRect.width;
        
        // Highlight dimensions (dynamic rounded rectangle)
        const padding = 0; // Full width of the button for maximum breathing room
        const targetWidth = btnWidth - padding;
        const targetX = leftOffset + padding / 2;

        highlight.style.width = `${targetWidth}px`;
        highlight.style.transform = `translateX(${targetX}px)`;
    }

    function setActive(id) {
        _activeId = id;
        render();
    }

    return { render, setActive };
})();
