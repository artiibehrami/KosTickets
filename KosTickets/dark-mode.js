// Shared Dark Mode Toggle Script for All Pages
(function() {
    'use strict';

    function initDarkMode() {
        // Create theme toggle button if it doesn't exist
        let themeToggle = document.getElementById('themeToggle');
        
        if (!themeToggle) {
            // Find the nav menu or header to insert button
            const navMenu = document.querySelector('.nav-menu, .main-nav');
            const header = document.querySelector('.site-header .header-inner, .site-header .container');
            
            if (navMenu || header) {
                themeToggle = document.createElement('button');
                themeToggle.id = 'themeToggle';
                themeToggle.className = 'theme-toggle';
                themeToggle.title = 'Toggle Dark Mode';
                themeToggle.setAttribute('aria-label', 'Toggle theme');
                themeToggle.innerHTML = '<span class="theme-icon">🌙</span>';
                
                // Insert before login button or at the end of nav
                const loginBtn = navMenu?.querySelector('.btn, a[href*="login"]');
                if (loginBtn && navMenu) {
                    navMenu.insertBefore(themeToggle, loginBtn);
                } else if (header) {
                    // Insert after nav or at the end
                    const nav = header.querySelector('nav');
                    if (nav) {
                        nav.appendChild(themeToggle);
                    } else {
                        header.appendChild(themeToggle);
                    }
                }
            }
        }

        if (!themeToggle) return;

        const themeIcon = themeToggle.querySelector('.theme-icon');
        const html = document.documentElement;
        
     
        const savedTheme = localStorage.getItem('kostickets_theme') || 'light';
        html.setAttribute('data-theme', savedTheme);
      
        if (savedTheme === 'dark' && themeIcon) {
            themeIcon.textContent = '☀️';
        }
      
        themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('kostickets_theme', newTheme);
            
            if (themeIcon) {
                themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
                themeIcon.style.transform = 'rotate(360deg) scale(1.2)';
                
                setTimeout(() => {
                    themeIcon.style.transform = '';
                }, 300);
            }
        });

        // Listen for system preference changes
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
        if (!localStorage.getItem('kostickets_theme')) {
            prefersDark.addEventListener('change', (e) => {
                if (!localStorage.getItem('kostickets_theme')) {
                    html.setAttribute('data-theme', e.matches ? 'dark' : 'light');
                    if (themeIcon) {
                        themeIcon.textContent = e.matches ? '☀️' : '🌙';
                    }
                }
            });
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDarkMode);
    } else {
        initDarkMode();
    }
})();

