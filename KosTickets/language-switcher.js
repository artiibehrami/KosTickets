// Language Switcher for KosTickets - Albanian/English Translator
(function() {
    'use strict';

    // Get translations from translations.js (assumes it's loaded first)
    function getTranslation(key, lang = 'en') {
        if (!window.translations || !window.translations[lang]) {
            return key; // Fallback to key if translations not loaded
        }
        return window.translations[lang][key] || window.translations.en[key] || key;
    }

    // Translate an element by data-translate attribute
    function translateElement(element, lang) {
        const translateKey = element.getAttribute('data-translate');
        if (translateKey) {
            const translation = getTranslation(translateKey, lang);
            if (translation) {
                element.textContent = translation;
            }
        }
        
        // Also translate placeholder and title attributes
        const placeholderKey = element.getAttribute('data-translate-placeholder');
        if (placeholderKey) {
            element.placeholder = getTranslation(placeholderKey, lang);
        }
        
        const titleKey = element.getAttribute('data-translate-title');
        if (titleKey) {
            element.title = getTranslation(titleKey, lang);
        }
    }

    // Translate all elements on the page
    function translatePage(lang) {
        document.documentElement.setAttribute('lang', lang);
        document.documentElement.setAttribute('data-lang', lang);
        
        // Translate all elements with data-translate attribute
        const elementsToTranslate = document.querySelectorAll('[data-translate]');
        elementsToTranslate.forEach(element => {
            translateElement(element, lang);
        });
        
        // Update language selector button
        const langToggle = document.getElementById('languageToggle');
        if (langToggle) {
            const langIcon = langToggle.querySelector('.lang-icon');
            if (langIcon) {
                langIcon.textContent = lang === 'sq' ? '🇬🇧 EN' : '🇦🇱 SQ';
            }
            langToggle.title = lang === 'sq' ? 'Switch to English' : 'Kaloni në Shqip';
        }
    }

    // Initialize language switcher
    function initLanguageSwitcher() {
        // Create language toggle button
        let langToggle = document.getElementById('languageToggle');
        
        if (!langToggle) {
            // Find the nav menu or header to insert button
            const navMenu = document.querySelector('.nav-menu, .main-nav');
            const header = document.querySelector('.site-header .header-inner, .site-header .container');
            
            if (navMenu || header) {
                langToggle = document.createElement('button');
                langToggle.id = 'languageToggle';
                langToggle.className = 'language-toggle';
                langToggle.title = 'Switch to Albanian / Kaloni në Shqip';
                langToggle.setAttribute('aria-label', 'Toggle language');
                langToggle.innerHTML = '<span class="lang-icon">🇦🇱 SQ</span>';
                
                // Insert before login button or at the end of nav
                const loginBtn = navMenu?.querySelector('.btn, a[href*="login"]');
                const themeBtn = navMenu?.querySelector('.theme-toggle');
                
                if (themeBtn && navMenu) {
                    // Insert after theme toggle
                    themeBtn.parentNode.insertBefore(langToggle, themeBtn.nextSibling);
                } else if (loginBtn && navMenu) {
                    navMenu.insertBefore(langToggle, loginBtn);
                } else if (header) {
                    const nav = header.querySelector('nav');
                    if (nav) {
                        nav.appendChild(langToggle);
                    } else {
                        header.appendChild(langToggle);
                    }
                }
            }
        }

        if (!langToggle) return;

        // Get saved language or default to English
        const savedLang = localStorage.getItem('kostickets_language') || 'en';
        translatePage(savedLang);

        // Toggle functionality
        langToggle.addEventListener('click', () => {
            const currentLang = document.documentElement.getAttribute('data-lang') || 'en';
            const newLang = currentLang === 'en' ? 'sq' : 'en';
            
            translatePage(newLang);
            localStorage.setItem('kostickets_language', newLang);
            
            // Animate icon change
            const langIcon = langToggle.querySelector('.lang-icon');
            if (langIcon) {
                langIcon.style.transform = 'rotate(360deg) scale(1.2)';
                setTimeout(() => {
                    langIcon.style.transform = '';
                }, 300);
            }
        });
    }

    // Wait for translations to load, then initialize
    function checkAndInit() {
        // Check multiple ways translations might be available
        if (window.translations || (typeof translations !== 'undefined')) {
            if (!window.translations && typeof translations !== 'undefined') {
                window.translations = translations;
            }
            initLanguageSwitcher();
        } else {
            // Retry after a short delay (translations.js might still be loading)
            setTimeout(checkAndInit, 50);
        }
    }

    // Make translations available globally
    if (typeof translations !== 'undefined' && !window.translations) {
        window.translations = translations;
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkAndInit);
    } else {
        // DOM already loaded, try to initialize
        setTimeout(checkAndInit, 100);
    }

    // Also try on window load as backup
    window.addEventListener('load', function() {
        if (typeof translations !== 'undefined' && !window.translations) {
            window.translations = translations;
        }
        // Re-initialize to catch any missed elements
        if (document.getElementById('languageToggle')) {
            checkAndInit();
        }
    });
})();

