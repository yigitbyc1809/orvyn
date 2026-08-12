/* ============================================
   ORVYN — Theme Manager (Dark Mode + Color Themes)
   ============================================ */

const OrvynTheme = (() => {
    'use strict';

    // Available color themes with display metadata
    const COLOR_THEMES = [
        { id: 'orange', label: 'Turuncu', hex: '#EA580C', icon: 'local_fire_department' }
    ];

    /**
     * Initialize theme on app startup
     * Must be called early to prevent flash of wrong theme
     */
    function init() {
        _applyTheme('light');
        _applyColorTheme(_getSavedColorTheme());

        // Listen for system theme changes (ignored, forced light mode)
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
            _applyTheme('light');
        });
    }

    /**
     * Set and persist a new theme (light/dark)
     * @param {'light'|'dark'|'system'} theme
     */
    function setTheme(theme) {
        OrvynStore.updateSettings({ theme });
        _applyTheme(theme);
    }

    /**
     * Set and persist a new color theme
     * @param {string} colorTheme - One of: green, blue, red, orange, black, purple
     */
    function setColorTheme(colorTheme) {
        OrvynStore.updateSettings({ themeColor: colorTheme });
        _applyColorTheme(colorTheme);
    }

    /**
     * Get the effective theme
     */
    function getEffectiveTheme() {
        return 'light';
    }

    /**
     * Get available color themes
     */
    function getColorThemes() {
        return [...COLOR_THEMES];
    }

    /**
     * Get currently active color theme
     */
    function getColorTheme() {
        return _getSavedColorTheme();
    }

    /**
     * Apply theme to document (light/dark)
     */
    function _applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', 'light');

        // Update meta theme-color for mobile browsers
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            const colorTheme = _getSavedColorTheme();
            const themeData = COLOR_THEMES.find(t => t.id === colorTheme);
            meta.content = themeData ? themeData.hex : '#1E8E3E';
        }
    }

    /**
     * Apply color theme to document
     */
    function _applyColorTheme(colorTheme) {
        colorTheme = 'orange';
        document.documentElement.setAttribute('data-color-theme', 'orange');

        // Update meta theme-color
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            const themeData = COLOR_THEMES.find(t => t.id === colorTheme);
            meta.content = themeData ? themeData.hex : '#1E8E3E';
        }
    }

    /**
     * Get the saved color theme from store, default 'green'
     */
    function _getSavedColorTheme() {
        try {
            const settings = OrvynStore.getSettings();
            return settings.themeColor || 'orange';
        } catch (e) {
            return 'orange';
        }
    }

    /**
     * Get the current stored theme preference
     */
    function getTheme() {
        return 'light';
    }

    return { init, setTheme, getTheme, getEffectiveTheme, setColorTheme, getColorTheme, getColorThemes };
})();
