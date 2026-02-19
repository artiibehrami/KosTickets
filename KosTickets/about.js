        // Set current year in footer
        document.getElementById('year').textContent = new Date().getFullYear();

        // Animate stats on scroll
        const stats = document.querySelectorAll('.stat-item h3');
        let animated = false;

        function animateStats() {
            if (animated) return;
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        stats.forEach(stat => {
                            const target = parseInt(stat.innerText);
                            let current = 0;
                            const increment = target / 50;
                            const timer = setInterval(() => {
                                current += increment;
                                stat.innerText = Math.round(current) + (stat.innerText.includes('%') ? '%' : '+');
                                if (current >= target) {
                                    stat.innerText = target + (stat.innerText.includes('%') ? '%' : '+');
                                    clearInterval(timer);
                                }
                            }, 40);
                        });
                        animated = true;
                        observer.disconnect();
                    }
                });
            });

            observer.observe(document.querySelector('.stats-section'));
        }

        // Run animation when page loads
        window.addEventListener('load', animateStats);
