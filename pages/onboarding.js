/* ============================================
   ORVYN — Onboarding Page
   ============================================ */

const OnboardingPage = (() => {
    'use strict';

    const SLIDES = [
        {
            icon: 'waving_hand',
            title: 'Orvyn\'ya Hoş Geldin',
            text: 'Minimal, huzurlu ve tamamen sana odaklanan planlayıcın.',
            color: '#EA580C' // Green
        },
        {
            icon: 'calendar_month',
            title: 'Gününü Planla',
            text: 'Görevlerini, rutinlerini ve zamanını karmaşadan uzak bir şekilde organize et.',
            color: '#1A73E8' // Blue
        },
        {
            icon: 'neurology',
            title: 'Derin Odaklanma',
            text: 'Pomodoro sayacı ile dikkat dağıtıcıları engelle ve verimliliğini zirveye taşı.',
            color: '#FF9500' // Orange
        },
        {
            icon: 'monitoring',
            title: 'Gelişimini İzle',
            text: 'Günlük istatistiklerini takip et, başarımlar kazanarak motive kal. Hazır mısın?',
            color: '#8E24AA' // Purple
        }
    ];

    let _currentSlideIndex = 0;
    let _carousel = null;
    let _dots = [];
    let _btnNextText = null;

    function renderSlides() {
        return SLIDES.map((slide, index) => `
            <div class="w-full flex-shrink-0 flex flex-col items-center justify-center p-8 snap-center h-full text-center">
                <div class="w-24 h-24 mb-8 flex items-center justify-center rounded-full bg-white shadow-[0_8px_32px_rgba(0,0,0,0.08)] relative">
                    <span class="material-symbols-outlined text-[48px]" style="color: ${slide.color}; font-variation-settings: 'FILL' 1;">${slide.icon}</span>
                </div>
                <h1 class="text-[28px] font-[700] text-[#0D1710] mb-4">${slide.title}</h1>
                <p class="text-[17px] font-[400] opacity-80 text-gray-500 max-w-sm mx-auto leading-relaxed">${slide.text}</p>
            </div>
        `).join('');
    }

    function renderDots() {
        return SLIDES.map((_, index) => `
            <div class="onboarding-dot w-2 h-2 rounded-full transition-all duration-300 ${index === 0 ? 'bg-[#EA580C] w-6' : 'bg-gray-300'}" data-index="${index}"></div>
        `).join('');
    }

    function mount() {
        const content = document.getElementById('page-content');
        if (!content) return;

        // Hide bottom nav explicitly
        const nav = document.getElementById('bottom-nav');
        if (nav) nav.style.display = 'none';

        content.innerHTML = `
            <div class="h-[100dvh] w-full flex flex-col relative overflow-hidden" style="background-color: #F4FBF6;">
                
                <!-- Swipeable Carousel -->
                <div id="onboarding-carousel" class="flex-1 w-full flex overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-20">
                    ${renderSlides()}
                </div>
                
                <!-- Bottom Controls -->
                <div class="absolute bottom-0 left-0 w-full p-6 pb-8 flex flex-col items-center gap-6 z-10" style="background: linear-gradient(to top, var(--color-background) 60%, transparent);">
                    
                    <!-- Progress Dots -->
                    <div class="flex items-center gap-2" id="onboarding-dots">
                        ${renderDots()}
                    </div>
                    
                    <!-- Next/Start Button -->
                    <button id="btn-onboarding-next" class="w-full max-w-sm h-14 rounded-[24px] bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.98] transition-all flex items-center justify-center text-white font-bold text-[17px] shadow-[0_8px_24px_rgba(234,88,12,0.3)] cursor-pointer border-none">
                        <span id="btn-onboarding-text">İleri</span>
                    </button>
                    
                </div>
            </div>
        `;

        _bindEvents();
    }

    function _bindEvents() {
        _carousel = document.getElementById('onboarding-carousel');
        _dots = document.querySelectorAll('.onboarding-dot');
        _btnNextText = document.getElementById('btn-onboarding-text');
        const btnNext = document.getElementById('btn-onboarding-next');

        if (_carousel) {
            _carousel.addEventListener('scroll', _handleScroll);
        }

        if (btnNext) {
            btnNext.addEventListener('click', () => {
                if (_currentSlideIndex < SLIDES.length - 1) {
                    // Go to next slide
                    _carousel.scrollBy({ left: _carousel.clientWidth, behavior: 'smooth' });
                } else {
                    // Finish onboarding
                    _finishOnboarding();
                }
            });
        }
    }

    function _handleScroll() {
        if (!_carousel) return;
        
        const scrollX = _carousel.scrollLeft;
        const width = _carousel.clientWidth;
        
        // Calculate current index
        const index = Math.round(scrollX / width);
        
        if (index !== _currentSlideIndex) {
            _currentSlideIndex = index;
            _updateUI();
        }
    }

    function _updateUI() {
        // Update dots
        _dots.forEach((dot, idx) => {
            if (idx === _currentSlideIndex) {
                dot.classList.replace('bg-gray-300', 'bg-[#EA580C]');
                dot.classList.add('w-6');
            } else {
                dot.classList.replace('bg-[#EA580C]', 'bg-gray-300');
                dot.classList.remove('w-6');
            }
        });

        // Update button text
        if (_currentSlideIndex === SLIDES.length - 1) {
            _btnNextText.textContent = 'Başla!';
        } else {
            _btnNextText.textContent = 'İleri';
        }
    }

    function _finishOnboarding() {
        // Save flag in localStorage
        localStorage.setItem('orvyn_onboarded', 'true');
        
        // Redirect to signup (entry point for unauth)
        OrvynApp.navigate('signup');
    }

    function unmount() {
        const nav = document.getElementById('bottom-nav');
        if (nav) nav.style.display = '';
        
        if (_carousel) {
            _carousel.removeEventListener('scroll', _handleScroll);
            _carousel = null;
        }
        _currentSlideIndex = 0;
    }

    return { mount, unmount };
})();
