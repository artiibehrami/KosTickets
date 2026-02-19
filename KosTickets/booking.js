 const DATA_KEY = 'kostickets_demo_items_v1';
        const USER_SESSION_KEY = 'kostickets_loggedin_v1';
        const WISHLIST_KEY = 'kostickets_wishlist_v1';
        
      
        function getItems() {
            try {
                return JSON.parse(localStorage.getItem(DATA_KEY)) || [];
            } catch(e) {
                return [];
            }
        }

        function checkUserSession() {
            try {
                const session = localStorage.getItem(USER_SESSION_KEY);
                return session ? JSON.parse(session) : null;
            } catch (e) {
                return null;
            }
        }

        // Wishlist management
        function getWishlist() {
            try {
                return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
            } catch(e) {
                return [];
            }
        }

        function saveWishlist(wishlist) {
            localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
        }

        function isFavoriteTicket(ticketId) {
            const wishlist = getWishlist();
            return wishlist.includes(ticketId);
        }

        function toggleFavorite(ticketId) {
            const wishlist = getWishlist();
            const index = wishlist.indexOf(ticketId);
            
            if (index > -1) {
                wishlist.splice(index, 1);
                showNotification('Removed from wishlist', 'info', 2000);
            } else {
                wishlist.push(ticketId);
                showNotification('Added to wishlist ❤️', 'success', 2000);
            }
            
            saveWishlist(wishlist);
            updateWishlistBadge();
            updateFavoriteButtons(ticketId, index === -1);
        }

        function updateWishlistBadge() {
            const wishlist = getWishlist();
            const badge = document.getElementById('wishlistBadge');
            if (badge) {
                if (wishlist.length > 0) {
                    badge.textContent = wishlist.length;
                    badge.style.display = 'flex';
                } else {
                    badge.style.display = 'none';
                }
            }
        }

        function updateFavoriteButtons(ticketId, isNowFavorite) {
            const buttons = document.querySelectorAll(`.ticket-card[data-id="${ticketId}"] .ticket-favorite-btn`);
            buttons.forEach(btn => {
                if (isNowFavorite) {
                    btn.classList.add('active');
                    btn.textContent = '❤️';
                    btn.title = 'Remove from wishlist';
                    btn.setAttribute('aria-pressed', 'true');
                } else {
                    btn.classList.remove('active');
                    btn.textContent = '🤍';
                    btn.title = 'Add to wishlist';
                    btn.setAttribute('aria-pressed', 'false');
                }
            });
        }

        function filterByWishlist() {
            const wishlist = getWishlist();
            if (wishlist.length === 0) {
                showNotification('Your wishlist is empty', 'info');
                return;
            }
            
            const wishlistTickets = tickets.filter(t => wishlist.includes(t.id));
            displayTickets(wishlistTickets);
            updateResultsCount(wishlistTickets.length);
            showNotification(`Showing ${wishlistTickets.length} favorite event${wishlistTickets.length !== 1 ? 's' : ''}`, 'success');
        }

        // Social sharing functionality
        function shareEvent(ticketId, platform) {
            const ticket = tickets.find(t => t.id === ticketId);
            if (!ticket) {
                showNotification('Event not found', 'error');
                return;
            }

            const url = window.location.href.split('?')[0] + `?event=${ticketId}`;
            const text = `Check out this event: ${ticket.title} on ${formatDate(ticket.date)} at ${ticket.location}! Book now on KosTickets.`;

            let shareUrl;
            switch(platform) {
                case 'facebook':
                    shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
                    window.open(shareUrl, '_blank', 'width=600,height=400');
                    break;
                case 'twitter':
                    shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
                    window.open(shareUrl, '_blank', 'width=600,height=400');
                    break;
                case 'whatsapp':
                    shareUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
                    window.open(shareUrl, '_blank');
                    break;
                default:
                    // Fallback to native sharing API
                    if (navigator.share) {
                        navigator.share({
                            title: ticket.title,
                            text: text,
                            url: url
                        });
                    } else {
                        // Copy to clipboard
                        navigator.clipboard.writeText(url);
                        showNotification('Event URL copied to clipboard!', 'success');
                    }
            }
            
            showNotification(`Sharing ${ticket.title}...`, 'info', 2000);
        }

        // Enhanced notification system
        function showNotification(message, type = 'info', duration = 4000) {
            const container = document.getElementById('notificationContainer');
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.setAttribute('role', 'status');
            
            const icons = {
                success: '✅',
                error: '❌',
                warning: '⚠️',
                info: 'ℹ️'
            };

            const iconEl = document.createElement('span');
            iconEl.className = 'notification-icon';
            iconEl.textContent = icons[type] || icons.info;

            const content = document.createElement('div');
            content.className = 'notification-content';

            const title = document.createElement('div');
            title.className = 'notification-title';
            title.textContent = type.charAt(0).toUpperCase() + type.slice(1);

            const msg = document.createElement('div');
            msg.className = 'notification-message';
            msg.textContent = message;

            const closeBtn = document.createElement('button');
            closeBtn.className = 'notification-close';
            closeBtn.setAttribute('aria-label', 'Close notification');
            closeBtn.textContent = '×';
            closeBtn.addEventListener('click', () => {
                if (notification.parentElement) notification.remove();
            });

            content.appendChild(title);
            content.appendChild(msg);

            notification.appendChild(iconEl);
            notification.appendChild(content);
            notification.appendChild(closeBtn);

            container.appendChild(notification);

            setTimeout(() => {
                if (notification.parentElement) {
                    notification.style.animation = 'slideOut 0.3s ease-out';
                    setTimeout(() => notification.remove(), 300);
                }
            }, duration);
        }

        // Get images based on event ID and category
        const EVENT_IMAGES = {
            // Event IDs from seed data
            'evt-001': 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80', // Music concert
            'evt-002': 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80', // Rock festival
            'evt-003': 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80', // Tech conference
            // Transport
            'bus-001': 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=800&q=80',
            'bus-002': 'https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&w=800&q=80',
            'flt-001': 'https://images.unsplash.com/photo-1508610048659-a06f61e3f6b6?auto=format&fit=crop&w=800&q=80'
        };

        // Category-based fallback images
        const CATEGORY_IMAGES = {
            'Music': 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80',
            'Sports': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
            'Theater': 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?auto=format&fit=crop&w=800&q=80',
            'Festivals': 'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=800&q=80',
            'Comedy': 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80',
            'Transport': 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=800&q=80',
            'Technology': 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80'
        };

        function getDefaultImage(item) {
            // First try event ID
            if (EVENT_IMAGES[item.id]) {
                return EVENT_IMAGES[item.id];
            }
            // Then try category from item, or fallback to type
            const category = item.category || getCategoryFromType(item.type);
            if (CATEGORY_IMAGES[category]) {
                return CATEGORY_IMAGES[category];
            }
            // Fallback based on type
            const typeImages = {
                'event': 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80',
                'bus': 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=800&q=80',
                'flight': 'https://images.unsplash.com/photo-1508610048659-a06f61e3f6b6?auto=format&fit=crop&w=800&q=80'
            };
            return typeImages[item.type] || typeImages.event;
        }

        function getCategoryFromType(type) {
            const categories = {
                'event': 'Music',
                'bus': 'Transport', 
                'flight': 'Transport'
            };
            return categories[type] || 'Other';
        }

        // Enhanced ticket data with comprehensive properties
        const tickets = getItems().map(item => ({
            id: item.id,
            category: item.category || getCategoryFromType(item.type),
            title: item.title,
            image: item.image || getDefaultImage(item),
            date: item.date,
            time: item.time || getDefaultTime(item.type),
            location: item.venue || (item.from && item.to ? `${item.from} → ${item.to}` : 'Location TBD'),
            price: item.price,
            available: true,
            type: item.type,
            seats_total: item.seats_total || 50,
            available_seats: item.available_seats || Math.floor(Math.random() * 30) + 10,
            rating: item.rating || (4.0 + Math.random() * 1.0).toFixed(1),
            duration: item.duration || getDefaultDuration(item.type),
            featured: item.featured || false,
            popularity: Math.floor(Math.random() * 100),
            description: item.description || getDefaultDescription(item.type, item.title)
        }));

        function getDefaultDuration(type) {
            const durations = {
                'event': '3 hours',
                'bus': '2h 30m',
                'flight': '1h 45m'
            };
            return durations[type] || '2 hours';
        }

        function getDefaultDescription(type, title) {
            const descriptions = {
                'event': `Join us for an unforgettable ${title.toLowerCase()} experience with amazing performances and great atmosphere.`,
                'bus': `Comfortable and reliable ${title.toLowerCase()} service with modern amenities and professional drivers.`,
                'flight': `Fast and convenient ${title.toLowerCase()} with excellent service and comfortable seating.`
            };
            return descriptions[type] || `Experience the best of ${title.toLowerCase()} with our premium service.`;
        }

        // Get default time based on type
        function getDefaultTime(type) {
            const times = {
                'event': '20:00',
                'bus': '08:00',
                'flight': '14:30'
            };
            return times[type] || '19:00';
        }

        // Enhanced ticket card creation with premium design
        function createTicketCard(ticket) {
            const isLowAvailability = ticket.available_seats < 10;
            const isFeatured = ticket.featured;
            const isFavorite = isFavoriteTicket(ticket.id);
            const placeholderImage = 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80';
            
            return `
                <div class="ticket-card ${isFeatured ? 'featured' : ''}" data-id="${ticket.id}">
                    <div class="ticket-image">
                        <img src="${ticket.image}" 
                             alt="${ticket.title}" 
                             loading="lazy"
                             onerror="this.onerror=null; this.src='${placeholderImage}';">
                        <div class="ticket-image-overlay"></div>
                        <button class="ticket-favorite-btn ${isFavorite ? 'active' : ''}" data-action="favorite" data-ticket-id="${ticket.id}" aria-pressed="${isFavorite ? 'true' : 'false'}" title="${isFavorite ? 'Remove from wishlist' : 'Add to wishlist'}">
                            ${isFavorite ? '❤️' : '🤍'}
                        </button>
                    </div>
                    <div class="ticket-content">
                        <div class="ticket-header">
                            <span class="ticket-category">${ticket.category}</span>
                            <div class="ticket-rating">
                                ⭐ ${ticket.rating}
                            </div>
                        </div>
                        <h3 class="ticket-title">${ticket.title}</h3>
                        <div class="ticket-info">
                            <span>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                    <line x1="16" y1="2" x2="16" y2="6"/>
                                    <line x1="8" y1="2" x2="8" y2="6"/>
                                    <line x1="3" y1="10" x2="21" y2="10"/>
                                </svg>
                                ${formatDate(ticket.date)}
                            </span>
                            <span>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="12" cy="12" r="10"/>
                                    <path d="M12 6v6l4 2"/>
                                </svg>
                                ${ticket.time}
                            </span>
                            <span>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                    <circle cx="12" cy="10" r="3"/>
                                </svg>
                                ${ticket.location}
                            </span>
                        </div>
                        <div class="ticket-meta">
                            <div class="ticket-availability ${isLowAvailability ? 'low' : ''}">
                                ${isLowAvailability ? '⚠️' : '✅'} ${ticket.available_seats} seats left
                            </div>
                            <div class="ticket-duration">
                                ⏱️ ${ticket.duration}
                            </div>
                        </div>
                        <div class="ticket-footer">
                            <div class="ticket-price">
                                €${ticket.price.toFixed(2)}
                                <small>per ticket</small>
                            </div>
                            <div class="ticket-actions">
                                <a href="schedule.html?id=${ticket.id}" class="btn ghost">Details</a>
                                <button class="btn book-now" data-action="book" data-ticket-id="${ticket.id}">Book Now</button>
                            </div>
                        </div>
                        <div class="social-share-buttons">
                            <button class="share-btn facebook" data-action="share" data-share="facebook" data-ticket-id="${ticket.id}" title="Share on Facebook">
                                📘 Facebook
                            </button>
                            <button class="share-btn twitter" data-action="share" data-share="twitter" data-ticket-id="${ticket.id}" title="Share on Twitter">
                                🐦 Twitter
                            </button>
                            <button class="share-btn whatsapp" data-action="share" data-share="whatsapp" data-ticket-id="${ticket.id}" title="Share on WhatsApp">
                                💬 WhatsApp
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
            });
        }

        // Enhanced display with animations and loading states
        function displayTickets(ticketsToShow = tickets, animate = true) {
            const resultsGrid = document.getElementById('resultsGrid');
            const noResults = document.getElementById('noResults');
            const loadingSpinner = document.getElementById('loadingSpinner');
            
            if (loadingSpinner) loadingSpinner.style.display = 'none';
            
            if (ticketsToShow.length === 0) {
                resultsGrid.innerHTML = '';
                if (noResults) noResults.style.display = 'block';
                return;
            }
            
            if (noResults) noResults.style.display = 'none';
            
            if (animate) {
                resultsGrid.style.opacity = '0';
                setTimeout(() => {
                    resultsGrid.innerHTML = '';
                    ticketsToShow.forEach((ticket, index) => {
                        const card = createTicketCard(ticket);
                        resultsGrid.innerHTML += card;
                        
                        // Staggered animation
                        setTimeout(() => {
                            const cardElement = resultsGrid.children[index];
                            if (cardElement) {
                                cardElement.style.transition = 'all 0.3s ease';
                                cardElement.style.opacity = '1';
                                cardElement.style.transform = 'translateY(0)';
                            }
                        }, index * 100);
                    });
                    resultsGrid.style.opacity = '1';
                }, 200);
            } else {
                resultsGrid.innerHTML = ticketsToShow
                    .map(ticket => createTicketCard(ticket))
                    .join('');
            }
        }

        // Advanced search and filtering
        function performAdvancedSearch() {
            const location = document.getElementById('searchLocation').value.toLowerCase();
            const date = document.getElementById('searchDate').value;
            const category = document.getElementById('searchCategory').value;
            const priceRange = document.getElementById('searchPrice').value;
            const sortBy = document.getElementById('sortBy').value;

            showLoading();

            setTimeout(() => {
                let filteredTickets = tickets.filter(ticket => {
                    const matchLocation = !location || 
                        ticket.location.toLowerCase().includes(location) ||
                        ticket.title.toLowerCase().includes(location);
                    const matchDate = !date || ticket.date === date;
                    const matchCategory = !category || ticket.category === category;
                    const matchPrice = !priceRange || checkPriceRange(ticket.price, priceRange);
                    
                    return matchLocation && matchDate && matchCategory && matchPrice;
                });

                // Apply sorting
                filteredTickets = sortTickets(filteredTickets, sortBy);
                
                // Update results count
                updateResultsCount(filteredTickets.length);
                
                displayTickets(filteredTickets);
                hideLoading();
                
                if (filteredTickets.length === 0) {
                    showNotification(translate('booking.noresults.desc'), 'info');
                } else {
                    showNotification(`Found ${filteredTickets.length} event${filteredTickets.length !== 1 ? 's' : ''}`, 'success', 2000);
                }
            }, 800);
        }

        function checkPriceRange(price, range) {
            switch (range) {
                case '0-20': return price <= 20;
                case '20-50': return price > 20 && price <= 50;
                case '50-100': return price > 50 && price <= 100;
                case '100+': return price > 100;
                default: return true;
            }
        }

        function sortTickets(tickets, sortBy) {
            return tickets.sort((a, b) => {
                switch (sortBy) {
                    case 'date':
                        return new Date(a.date) - new Date(b.date);
                    case 'date-desc':
                        return new Date(b.date) - new Date(a.date);
                    case 'price':
                        return a.price - b.price;
                    case 'price-desc':
                        return b.price - a.price;
                    case 'popularity':
                        return b.popularity - a.popularity;
                    case 'rating':
                        return parseFloat(b.rating) - parseFloat(a.rating);
                    default:
                        return 0;
                }
            });
        }

        // simple translator helper accessible from this script
        function translate(key) {
            const lang = document.documentElement.getAttribute('data-lang') || 'en';
            if (window.translations && window.translations[lang]) {
                return window.translations[lang][key] || window.translations.en[key] || key;
            }
            return key;
        }

        function updateResultsCount(count) {
            const resultsCount = document.getElementById('resultsCount');
            if (resultsCount) {
                const suffix = translate('booking.results.count');
                resultsCount.textContent = `${count} ${suffix}`;
            }
        }

        function showLoading() {
            const loadingSpinner = document.getElementById('loadingSpinner');
            const resultsGrid = document.getElementById('resultsGrid');
            if (loadingSpinner) loadingSpinner.style.display = 'block';
            if (resultsGrid) resultsGrid.style.opacity = '0.5';
        }

        function hideLoading() {
            const loadingSpinner = document.getElementById('loadingSpinner');
            const resultsGrid = document.getElementById('resultsGrid');
            if (loadingSpinner) loadingSpinner.style.display = 'none';
            if (resultsGrid) resultsGrid.style.opacity = '1';
        }

        // Enhanced filter functionality
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active state
                document.querySelectorAll('.filter-btn').forEach(b => 
                    b.classList.remove('active'));
                btn.classList.add('active');

                // Filter tickets by category
                const category = btn.dataset.category;
                const filteredTickets = category === 'all'
                    ? tickets
                    : tickets.filter(ticket => ticket.category === category);
                
                displayTickets(filteredTickets);
                updateResultsCount(filteredTickets.length);
            });
        });

        // Quick filter functionality
        function applyQuickFilter(filter) {
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const weekend = new Date(today);
            weekend.setDate(weekend.getDate() + (6 - today.getDay()));
            
            const dateInput = document.getElementById('searchDate');
            
            switch (filter) {
                case 'today':
                    dateInput.value = today.toISOString().split('T')[0];
                    break;
                case 'tomorrow':
                    dateInput.value = tomorrow.toISOString().split('T')[0];
                    break;
                case 'weekend':
                    dateInput.value = weekend.toISOString().split('T')[0];
                    break;
                case 'free':
                    document.getElementById('searchPrice').value = '0-20';
                    break;
                case 'popular':
                    document.getElementById('sortBy').value = 'popularity';
                    break;
            }
            
            performAdvancedSearch();
        }

        function clearSearch() {
            document.getElementById('searchLocation').value = '';
            document.getElementById('searchDate').value = '';
            document.getElementById('searchCategory').value = '';
            document.getElementById('searchPrice').value = '';
            document.getElementById('sortBy').value = 'date';
            
            // Clear active filter chips
            document.querySelectorAll('.filter-chip').forEach(chip => {
                chip.classList.remove('active');
            });
            
            // Reset category filters
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            document.querySelector('.filter-btn[data-category="all"]').classList.add('active');
            
            displayTickets(tickets);
            updateResultsCount(tickets.length);
            showNotification('Search cleared', 'info', 2000);
        }

        // Enhanced booking creation
        function createBooking(ticketId) {
            const ticket = tickets.find(t => t.id === ticketId);
            if (!ticket) {
                showNotification('Ticket not found', 'error');
                return false;
            }

            if (ticket.available_seats <= 0) {
                showNotification('Sorry, this event is sold out', 'error');
                return false;
            }

            const booking = {
                id: 'BK' + Date.now().toString(36).toUpperCase(),
                itemId: ticketId,
                seats: ['GA'],
                total: ticket.price,
                status: 'pending',
                createdAt: new Date().toISOString(),
                ticket: {
                    title: ticket.title,
                    date: ticket.date,
                    time: ticket.time,
                    location: ticket.location,
                    price: ticket.price
                }
            };

            // Save booking to localStorage
            const BOOKING_KEY = 'kostickets_bookings_v1';
            const existingBookings = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]');
            existingBookings.push(booking);
            localStorage.setItem(BOOKING_KEY, JSON.stringify(existingBookings));

            showNotification('Redirecting to seat selection...', 'success');
            
            setTimeout(() => {
                window.location.href = `schedule.html?id=${ticketId}`;
            }, 1000);
            
            return false;
        }

        // Initialize everything
        function initBookingPage() {
            // Check user session
            const userSession = checkUserSession();
            if (userSession) {
                showNotification(`Welcome back, ${userSession.name}!`, 'success', 3000);
            }
            
            // Initialize wishlist
            updateWishlistBadge();
            
            // Wishlist button toggle
            const wishlistToggle = document.getElementById('wishlistToggle');
            if (wishlistToggle) {
                wishlistToggle.addEventListener('click', () => {
                    filterByWishlist();
                });
            }
            
            // Initial display
            displayTickets(tickets);
            updateResultsCount(tickets.length);
            
            // Set minimum date to today
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('searchDate').min = today;
            
            // Enhanced search form handler
            document.getElementById('searchForm').addEventListener('submit', (e) => {
                e.preventDefault();
                performAdvancedSearch();
            });
            
            // Real-time search
            document.getElementById('searchLocation').addEventListener('input', 
                debounce(performAdvancedSearch, 500));
            document.getElementById('searchDate').addEventListener('change', performAdvancedSearch);
            document.getElementById('searchCategory').addEventListener('change', performAdvancedSearch);
            document.getElementById('searchPrice').addEventListener('change', performAdvancedSearch);
            document.getElementById('sortBy').addEventListener('change', performAdvancedSearch);
            
            // Quick filter chips
            document.querySelectorAll('.filter-chip').forEach(chip => {
                chip.addEventListener('click', () => {
                    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                    chip.classList.add('active');
                    applyQuickFilter(chip.dataset.filter);
                });
            });
            
            // View controls
            document.querySelectorAll('.view-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    
                    const resultsGrid = document.getElementById('resultsGrid');
                    if (btn.dataset.view === 'list') {
                        resultsGrid.classList.add('list-view');
                    } else {
                        resultsGrid.classList.remove('list-view');
                    }
                });
            });

            // Event delegation for ticket actions (favorite, book, share)
            const resultsGrid = document.getElementById('resultsGrid');
            if (resultsGrid) {
                resultsGrid.addEventListener('click', (e) => {
                    const btn = e.target.closest('[data-action]');
                    if (!btn) return;

                    const action = btn.getAttribute('data-action');
                    const ticketId = btn.getAttribute('data-ticket-id');

                    if (action === 'favorite' && ticketId) {
                        toggleFavorite(ticketId);
                    }

                    if (action === 'book' && ticketId) {
                        // prevent default behavior if button inside an anchor
                        e.preventDefault();
                        createBooking(ticketId);
                    }

                    if (action === 'share' && ticketId) {
                        const platform = btn.getAttribute('data-share');
                        shareEvent(ticketId, platform);
                    }
                });
            }

            // Header and chat controls (attach listeners to elements added in HTML)
            const clearBtn = document.getElementById('clearSearchBtn');
            if (clearBtn) clearBtn.addEventListener('click', clearSearch);

            const chatToggleBtn = document.getElementById('chatToggle');
            const chatCloseBtn = document.getElementById('chatCloseBtn');
            const chatSendBtn = document.getElementById('chatSendBtn');
            const chatInput = document.getElementById('chatInput');

            if (chatToggleBtn) chatToggleBtn.addEventListener('click', toggleChat);
            if (chatCloseBtn) chatCloseBtn.addEventListener('click', toggleChat);
            if (chatSendBtn) chatSendBtn.addEventListener('click', sendChatMessage);
            if (chatInput) chatInput.addEventListener('keypress', handleChatKeyPress);
        }

        // Debounce utility
        function debounce(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        }

        // Chat widget functionality
        function toggleChat() {
            const chatWindow = document.getElementById('chatWindow');
            const chatToggle = document.getElementById('chatToggle');
            
            if (chatWindow && chatToggle) {
                if (chatWindow.classList.contains('active')) {
                    chatWindow.classList.remove('active');
                    chatToggle.innerHTML = '💬';
                } else {
                    chatWindow.classList.add('active');
                    chatToggle.innerHTML = '✕';
                }
            }
        }

        function handleChatKeyPress(event) {
            if (event.key === 'Enter') {
                sendChatMessage();
            }
        }

        function sendChatMessage() {
            const input = document.getElementById('chatInput');
            const messages = document.getElementById('chatMessages');
            
            if (!input || !messages || !input.value.trim()) return;
            
            const userMessage = input.value.trim();
            
            // Add user message
            messages.innerHTML += `
                <div class="chat-message user">
                    <div class="message-bubble">${userMessage}</div>
                </div>
            `;
            
            input.value = '';
            messages.scrollTop = messages.scrollHeight;
            
            // Simulate bot response
            setTimeout(() => {
                const botResponse = generateBotResponse(userMessage);
                messages.innerHTML += `
                    <div class="chat-message assistant">
                        <div class="message-bubble">${botResponse}</div>
                    </div>
                `;
                messages.scrollTop = messages.scrollHeight;
            }, 1000);
        }

        function generateBotResponse(message) {
            const lowerMsg = message.toLowerCase();
            
            // Greetings
            if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
                return '👋 Hello! How can I help you find the perfect event today?';
            } 
            // Pricing questions
            else if (lowerMsg.includes('price') || lowerMsg.includes('cost') || lowerMsg.includes('cheap') || lowerMsg.includes('expensive')) {
                return '💰 We have events across all price ranges! Use the price filter to find events under €20, €20-50, or premium options. What\'s your budget?';
            } 
            // Location/where questions
            else if (lowerMsg.includes('location') || lowerMsg.includes('where') || lowerMsg.includes('city') || lowerMsg.includes('venue')) {
                return '📍 All event locations are displayed on each card. You can search by city or venue name using the search bar. Popular venues include Pristina, Prizren, and others!';
            } 
            // Date/time questions
            else if (lowerMsg.includes('date') || lowerMsg.includes('when') || lowerMsg.includes('time') || lowerMsg.includes('schedule')) {
                return '📅 You can filter events by date using the search filters. Try "Today", "Tomorrow", "This Week", or "This Weekend" for quick options!';
            } 
            // Booking/ticket questions
            else if (lowerMsg.includes('ticket') || lowerMsg.includes('book') || lowerMsg.includes('booking') || lowerMsg.includes('reserve')) {
                return '🎫 Simply click "Book Now" on any event card to proceed with your booking. Select your seats, add to cart, and checkout!';
            } 
            // Wishlist/favorites
            else if (lowerMsg.includes('wishlist') || lowerMsg.includes('favorite') || lowerMsg.includes('save') || lowerMsg.includes('like')) {
                return '❤️ Click the heart icon on any event to add it to your wishlist. Access your saved events via the wishlist button in the header!';
            } 
            // Seat selection
            else if (lowerMsg.includes('seat') || lowerMsg.includes('select') || lowerMsg.includes('choose')) {
                return '🪑 On the booking page, you can click directly on available seats to select them. Green seats are available, red are taken. Click to toggle!';
            } 
            // Payment/checkout
            else if (lowerMsg.includes('payment') || lowerMsg.includes('pay') || lowerMsg.includes('checkout') || lowerMsg.includes('card') || lowerMsg.includes('credit')) {
                return '💳 We accept all major credit cards (Visa, Mastercard), PayPal, and bank transfers. Payment is secure and encrypted. Your transaction is protected!';
            } 
            // Account/login
            else if (lowerMsg.includes('account') || lowerMsg.includes('login') || lowerMsg.includes('sign') || lowerMsg.includes('password') || lowerMsg.includes('register')) {
                return '🔐 You can create an account to track bookings and save favorites. Click "Login" or "Register" in the top right corner. Forgot password? Click "Reset Password"!';
            } 
            // Cancellation/refund
            else if (lowerMsg.includes('cancel') || lowerMsg.includes('refund') || lowerMsg.includes('return') || lowerMsg.includes('policy')) {
                return '↩️ Our cancellation policy allows free cancellations up to 7 days before the event. For refunds, go to your dashboard and click "Cancel Booking". Non-refundable tickets are marked!';
            } 
            // Bus routes
            else if (lowerMsg.includes('bus') || lowerMsg.includes('route') || lowerMsg.includes('transport')) {
                return '🚌 We offer bus services connecting major cities in Kosovo. You can filter by departure time, duration, and price. Book your seat just like events!';
            } 
            // Flights
            else if (lowerMsg.includes('flight') || lowerMsg.includes('airline') || lowerMsg.includes('plane') || lowerMsg.includes('fly')) {
                return '✈️ Browse available flights from various airlines. Filter by departure/arrival times, price, and airlines. Book your flight tickets securely!';
            } 
            // Complaint/feedback
            else if (lowerMsg.includes('complain') || lowerMsg.includes('issue') || lowerMsg.includes('problem') || lowerMsg.includes('bug') || lowerMsg.includes('feedback')) {
                return '📞 We\'re sorry to hear that! Please visit our Contact page or email support@kostickets.com with details. Our team responds within 24 hours!';
            } 
            // Thank you/appreciation
            else if (lowerMsg.includes('thank') || lowerMsg.includes('thanks') || lowerMsg.includes('appreciate')) {
                return '😊 You\'re welcome! We\'re here to help anytime. Enjoy your events and happy bookings!';
            } 
            // Search help
            else if (lowerMsg.includes('search') || lowerMsg.includes('find') || lowerMsg.includes('filter')) {
                return '🔍 Use the search bar to find events by name or keyword. Use filters for price, date, category (concerts, sports, theater), and more!';
            } 
            // Business hours/support
            else if (lowerMsg.includes('support') || lowerMsg.includes('help') || lowerMsg.includes('available') || lowerMsg.includes('24/7')) {
                return '🆘 We\'re available 24/7 to help! You can chat anytime or contact us at support@kostickets.com. What can I assist with?';
            } 
            // Default response
            else {
                return '🤔 Great question! I can help with bookings, prices, dates, locations, payments, refunds, bus/flight info, and more. What would you like to know?';
            }
        }

        // Initialize demo data with real Kosovo information
        function initializeDemoData() {
            const existingData = localStorage.getItem(DATA_KEY);
            
            // Only initialize if no data exists
            if (!existingData) {
                try {
                    if (typeof KOSOVO_DATA !== 'undefined') {
                        // Convert Kosovo data to ticket format
                        const demoEvents = KOSOVO_DATA.events.map((event, index) => ({
                            id: `event-${event.id}`,
                            type: 'event',
                            category: event.category,
                            title: event.name,
                            description: event.description,
                            date: event.date,
                            time: event.time,
                            venue: event.location,
                            price: event.price,
                            seats_total: 1000,
                            available_seats: event.available,
                            featured: index < 2,
                            rating: (4.2 + Math.random() * 0.8).toFixed(1),
                            image: `https://images.unsplash.com/photo-${1493225457124 + index}?auto=format&fit=crop&w=800&q=80&v=${index}`
                        }));

                        const demoBuses = KOSOVO_DATA.busRoutes.map((route, index) => ({
                            id: `bus-${route.id}`,
                            type: 'bus',
                            category: 'Bus',
                            title: `${route.company}: ${route.from} → ${route.to}`,
                            description: `${route.company} bus service with modern amenities and professional drivers.`,
                            date: new Date().toISOString().split('T')[0],
                            time: route.departure,
                            from: route.from,
                            to: route.to,
                            venue: `${route.from} - ${route.to}`,
                            price: route.price,
                            seats_total: route.seats,
                            available_seats: route.available,
                            featured: false,
                            rating: (4.5 + Math.random() * 0.5).toFixed(1),
                            image: `https://images.unsplash.com/photo-${1489824904148 + index}?auto=format&fit=crop&w=800&q=80&v=${index}`
                        }));

                        const demoFlights = KOSOVO_DATA.flights.map((flight, index) => ({
                            id: `flight-${flight.id}`,
                            type: 'flight',
                            category: 'Flight',
                            title: `${flight.airline}: ${flight.from} → ${flight.to}`,
                            description: `${flight.airline} - Fast and convenient flight with excellent service.`,
                            date: new Date().toISOString().split('T')[0],
                            time: flight.departure,
                            from: flight.from,
                            to: flight.to,
                            venue: `${flight.from} → ${flight.to}`,
                            price: flight.price,
                            seats_total: flight.seats,
                            available_seats: flight.available,
                            featured: false,
                            rating: (4.6 + Math.random() * 0.4).toFixed(1),
                            image: `https://images.unsplash.com/photo-${1507003258118 + index}?auto=format&fit=crop&w=800&q=80&v=${index}`
                        }));

                        const allData = [...demoEvents, ...demoBuses, ...demoFlights];
                        localStorage.setItem(DATA_KEY, JSON.stringify(allData));
                        console.log('✅ KosTickets demo data initialized with real Kosovo information');
                    }
                } catch (e) {
                    console.warn('Could not initialize demo data:', e);
                }
            }
        }

        // Note: dark mode is handled globally by `dark-mode.js`.

        // Initialize when DOM is loaded
        document.addEventListener('DOMContentLoaded', () => {
            initializeDemoData();
            initBookingPage();
        });
        
   
