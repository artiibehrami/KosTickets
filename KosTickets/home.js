// home.js - Enhanced mock data + UI interactions with advanced features
// NOTE: this file is standalone and stores dataset in localStorage so other pages can use it.

const DATA_KEY = 'kostickets_demo_items_v1';
const USER_SESSION_KEY = 'kostickets_loggedin_v1';

// Helper function to get future dates dynamically
function getFutureDate(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split('T')[0];
}

// Enhanced sample dataset with more realistic data
const seedItems = [
  {
    id: "evt-001",
    type: "event",
    title: "Indie Nights — Downtown Arena",
    date: getFutureDate(5),
    venue: "Downtown Arena",
    image: "",
    price: 25,
    seats_total: 120,
    available_seats: 85,
    duration: "3 hours",
    category: "Music",
    rating: 4.8,
    featured: true
  },
  {
    id: "bus-001",
    type: "bus",
    title: "Express Bus — Tirana → Durrës",
    date: getFutureDate(2),
    from: "Tirana",
    to: "Durrës",
    image: "",
    price: 8,
    seats_total: 40,
    available_seats: 32,
    duration: "2h 30m",
    category: "Transport",
    rating: 4.6,
    featured: true
  },
  {
    id: "flt-001",
    type: "flight",
    title: "Flight — Tirana → Milan",
    date: getFutureDate(10),
    from: "Tirana",
    to: "Milan",
    image: "",
    price: 65,
    seats_total: 150,
    available_seats: 45,
    duration: "1h 45m",
    category: "Transport",
    rating: 4.7,
    featured: true
  },
  {
    id: "evt-002",
    type: "event",
    title: "Rock the City Festival",
    date: getFutureDate(3),
    venue: "City Park",
    image: "",
    price: 35,
    seats_total: 300,
    available_seats: 120,
    duration: "6 hours",
    category: "Music",
    rating: 4.9,
    featured: true
  },
  {
    id: "bus-002",
    type: "bus",
    title: "City Bus — Durrës → Vlora",
    date: getFutureDate(1),
    from: "Durrës",
    to: "Vlora",
    image: "",
    price: 12,
    seats_total: 35,
    available_seats: 28,
    duration: "3h 15m",
    category: "Transport",
    rating: 4.4,
    featured: false
  },
  {
    id: "evt-003",
    type: "event",
    title: "Tech Conference 2025",
    date: getFutureDate(7),
    venue: "Convention Center",
    image: "",
    price: 50,
    seats_total: 200,
    available_seats: 45,
    duration: "8 hours",
    category: "Technology",
    rating: 4.5,
    featured: false
  },
  {
    id: "bus-003",
    type: "bus",
    title: "Sunset Express — Tirana → Budva",
    date: getFutureDate(4),
    from: "Tirana",
    to: "Budva",
    image: "",
    price: 18,
    seats_total: 52,
    available_seats: 14,
    duration: "5h 10m",
    category: "Transport",
    rating: 4.9,
    featured: true
  },
  {
    id: "flt-002",
    type: "flight",
    title: "Weekend Hop — Prishtina → Berlin",
    date: getFutureDate(7),
    from: "Prishtina",
    to: "Berlin",
    image: "",
    price: 79,
    seats_total: 160,
    available_seats: 34,
    duration: "2h 20m",
    category: "Transport",
    rating: 4.8,
    featured: true
  },
  {
    id: "evt-004",
    type: "event",
    title: "Emerald Tech Festival 2025",
    date: getFutureDate(12),
    venue: "Emerald Arena",
    image: "",
    price: 45,
    seats_total: 500,
    available_seats: 150,
    duration: "2 days",
    category: "Technology",
    rating: 4.9,
    featured: true
  },
  {
    id: "bus-004",
    type: "bus",
    title: "Coastal Express — Pejë → Prizren",
    date: getFutureDate(6),
    from: "Pejë",
    to: "Prizren",
    city: "Pejë",
    image: "",
    price: 6,
    seats_total: 45,
    available_seats: 38,
    duration: "1h 45m",
    category: "Transport",
    rating: 4.7,
    featured: false
  },
  {
    id: "flt-003",
    type: "flight",
    title: "Quick Trip — Prishtina → Vienna",
    date: getFutureDate(9),
    from: "Prishtina",
    to: "Vienna",
    city: "Prishtina",
    image: "",
    price: 89,
    seats_total: 180,
    available_seats: 67,
    duration: "1h 30m",
    category: "Transport",
    rating: 4.6,
    featured: false
  },
  {
    id: "evt-005",
    type: "event",
    title: "Jazz Night Live",
    date: getFutureDate(11),
    venue: "Jazz Club",
    city: "Prishtinë",
    image: "",
    price: 20,
    seats_total: 80,
    available_seats: 25,
    duration: "4 hours",
    category: "Music",
    rating: 4.8,
    featured: false
  }
];

// Enhanced notification system
function showNotification(message, type = 'info', duration = 4000) {
  const container = document.getElementById('notificationContainer');
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  
  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };
  
  notification.innerHTML = `
    <span class="notification-icon">${icons[type] || icons.info}</span>
    <div class="notification-content">
      <div class="notification-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
      <div class="notification-message">${message}</div>
    </div>
    <button class="notification-close" onclick="this.parentElement.remove()">×</button>
  `;
  
  container.appendChild(notification);
  
  // Auto remove after duration
  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = 'slideInRight 0.3s ease-out reverse';
      setTimeout(() => notification.remove(), 300);
    }
  }, duration);
}

// User session detection
function checkUserSession() {
  try {
    const session = localStorage.getItem(USER_SESSION_KEY);
    return session ? JSON.parse(session) : null;
  } catch (e) {
    return null;
  }
}

// Enhanced data management
function ensureSeed() {
  try {
    // Always refresh seed data with current dates
    const existingRaw = localStorage.getItem(DATA_KEY);
    if (!existingRaw) {
      localStorage.setItem(DATA_KEY, JSON.stringify(seedItems));
      return;
    }
    const existing = JSON.parse(existingRaw);
    if (!Array.isArray(existing)) {
      localStorage.setItem(DATA_KEY, JSON.stringify(seedItems));
      return;
    }
    
    // Update dates for existing items and add new ones
    const ids = new Set(existing.map(item => item.id));
    let updated = false;
    
    // Update dates for existing items
    existing.forEach(item => {
      const seedItem = seedItems.find(si => si.id === item.id);
      if (seedItem && seedItem.date !== item.date) {
        item.date = seedItem.date;
        updated = true;
      }
    });
    
    // Add new items
    seedItems.forEach(item => {
      if (!ids.has(item.id)) {
        existing.push(item);
        updated = true;
      }
    });
    
    if (updated) {
      localStorage.setItem(DATA_KEY, JSON.stringify(existing));
    } else {
      // Force update dates even if no new items
      const needsUpdate = existing.some(item => {
        const seedItem = seedItems.find(si => si.id === item.id);
        return seedItem && seedItem.date !== item.date;
      });
      if (needsUpdate) {
        existing.forEach(item => {
          const seedItem = seedItems.find(si => si.id === item.id);
          if (seedItem) item.date = seedItem.date;
        });
        localStorage.setItem(DATA_KEY, JSON.stringify(existing));
      }
    }
  } catch (error) {
    localStorage.setItem(DATA_KEY, JSON.stringify(seedItems));
  }
}

function getItems() {
  try {
    return JSON.parse(localStorage.getItem(DATA_KEY)) || [];
  } catch (e) {
    return seedItems.slice();
  }
}

// Enhanced card rendering with animations
function renderItems(list, animate = true) {
  const grid = document.getElementById('resultsGrid');
  const noResults = document.getElementById('noResults');
  const loadingSpinner = document.getElementById('loadingSpinner');
  
  // Hide loading spinner
  if (loadingSpinner) loadingSpinner.style.display = 'none';
  
  if (list.length === 0) {
    grid.innerHTML = '';
    if (noResults) noResults.style.display = 'block';
    return;
  }
  
  if (noResults) noResults.style.display = 'none';
  
  // Clear grid with animation
  if (animate) {
    grid.style.opacity = '0';
    setTimeout(() => {
      grid.innerHTML = '';
      list.forEach((item, index) => {
        const card = createCard(item);
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        grid.appendChild(card);
        // ensure any images created inside cards use eager/lazy loading appropriately
        // default to lazy for non-LCP images
        card.querySelectorAll('img').forEach(img => {
          if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
        });
        
        // Staggered animation
        setTimeout(() => {
          card.style.transition = 'all 0.3s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, index * 100);
      });
      grid.style.opacity = '1';
    }, 200);
  } else {
    grid.innerHTML = '';
    list.forEach(item => {
      const card = createCard(item);
        grid.appendChild(card);
        card.querySelectorAll('img').forEach(img => {
          if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
        });
    });
  }
}

// Enhanced card creation
function createCard(item) {
  const card = document.createElement('article');
  card.className = 'card fade-in';
  card.setAttribute('role', 'listitem');
  card.setAttribute('data-id', item.id);
  
  // Enhanced media section
  const media = document.createElement('div');
  media.className = 'media';
  const typeIcon = item.type === 'bus' ? '🚌' : (item.type === 'flight' ? '✈️' : '🎵');
  media.innerHTML = `
    <div style="text-align: center;">
      <div style="font-size: 32px; margin-bottom: 8px;">${typeIcon}</div>
      <div style="font-weight: 700; color: var(--muted);">${item.type.toUpperCase()}</div>
    </div>
  `;
  
  // Enhanced card body
  const body = document.createElement('div');
  body.className = 'card-body';
  
  const h3 = document.createElement('h3');
  h3.textContent = item.title;
  
  const meta = document.createElement('div');
  meta.className = 'meta';
  let metaText = `${item.type.toUpperCase()} • ${formatDate(item.date)}`;
  if (item.from && item.to) metaText += ` • ${item.from} → ${item.to}`;
  if (item.venue) metaText += ` • ${item.venue}`;
  if (item.duration) metaText += ` • ${item.duration}`;
  meta.textContent = metaText;
  
  // Rating and availability
  const details = document.createElement('div');
  details.className = 'card-details';
  details.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin: 8px 0;">
      <span style="color: var(--success); font-weight: 600;">⭐ ${item.rating || '4.5'}</span>
      <span style="color: var(--muted); font-size: 12px;">${item.available_seats || item.seats_total} seats left</span>
    </div>
  `;
  
  const price = document.createElement('div');
  price.className = 'price';
  price.innerHTML = `From <strong>${item.price}€</strong>`;
  
  // Real-time availability will be added by addRealTimeAvailability() function
  // But add container for it
  const realTimeContainer = document.createElement('div');
  realTimeContainer.className = 'real-time-container';
  
  const actions = document.createElement('div');
  actions.className = 'card-actions';
  
  const detailsBtn = document.createElement('a');
  detailsBtn.href = `schedule.html?id=${encodeURIComponent(item.id)}`;
  detailsBtn.className = 'btn';
  detailsBtn.textContent = 'View Details';
  
  const bookBtn = document.createElement('a');
  bookBtn.href = `booking.html`;
  bookBtn.className = 'btn ghost';
  bookBtn.textContent = 'Quick Book';
  bookBtn.onclick = (e) => {
    e.preventDefault();
    showNotification('Redirecting to booking page...', 'info', 2000);
    setTimeout(() => {
      window.location.href = `booking.html?item=${item.id}`;
    }, 1000);
  };
  
  actions.appendChild(detailsBtn);
  actions.appendChild(bookBtn);
  
  body.appendChild(h3);
  body.appendChild(meta);
  body.appendChild(details);
  body.appendChild(price);
  body.appendChild(realTimeContainer);
  body.appendChild(actions);
  
  card.appendChild(media);
  card.appendChild(body);
  
  return card;
}

// Utility functions
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
}

function showLoading() {
  const loadingSpinner = document.getElementById('loadingSpinner');
  const grid = document.getElementById('resultsGrid');
  if (loadingSpinner) loadingSpinner.style.display = 'block';
  if (grid) grid.style.opacity = '0.5';
}

function hideLoading() {
  const loadingSpinner = document.getElementById('loadingSpinner');
  const grid = document.getElementById('resultsGrid');
  if (loadingSpinner) loadingSpinner.style.display = 'none';
  if (grid) grid.style.opacity = '1';
}

// Enhanced search functionality
function performSearch() {
  const typeElement = document.getElementById('type');
  const fromElement = document.getElementById('from');
  const toElement = document.getElementById('to');
  const dateElement = document.getElementById('date');
  const sortSelect = document.getElementById('sortBy');

  if (!typeElement || !fromElement || !toElement || !dateElement) {
    return;
  }

  const type = typeElement.value || 'all';
  const from = fromElement.value.trim().toLowerCase();
  const to = toElement.value.trim().toLowerCase();
  const date = dateElement.value;
  const sortBy = sortSelect?.value || 'recommended';
  const quickFilter = getActiveQuickFilter();
  
  showLoading();
  
  setTimeout(() => {
    let allItems = getItems();
    
    // If no items, ensure seed data is loaded
    if (allItems.length === 0) {
      ensureSeed();
      allItems = getItems();
    }
    
    let result = allItems.filter(item => {
      // Filter by type
      if (type !== 'all' && item.type !== type) return false;
      
      // Filter by from/venue (optional)
      if (from) {
        const matchesFrom =
          (item.from && item.from.toLowerCase().includes(from)) ||
          (item.venue && item.venue.toLowerCase().includes(from)) ||
          (item.title && item.title.toLowerCase().includes(from)) ||
          (item.city && item.city.toLowerCase().includes(from));
        if (!matchesFrom) return false;
      }
      
      // Filter by to (optional)
      if (to) {
        const matchesTo =
          (item.to && item.to.toLowerCase().includes(to)) ||
          (item.title && item.title.toLowerCase().includes(to)) ||
          (item.city && item.city.toLowerCase().includes(to));
        if (!matchesTo) return false;
      }
      
      // Filter by date - more flexible matching
      if (date) {
        // If date matches exactly, include it
        if (item.date === date) return true;
        
        // Also check if date is within a reasonable range (show items within 30 days)
        const itemDate = new Date(item.date);
        const searchDate = new Date(date);
        const daysDiff = Math.abs((itemDate - searchDate) / (1000 * 60 * 60 * 24));
        
      // If no exact match and user has entered a date, be more lenient
      // Show items within 14 days of the search date for better results
      if (daysDiff <= 14) return true;
        
        return false;
      }
      
      // If no date specified, show all items
      return true;
    });

    if (quickFilter) {
      if (quickFilter.value === 'cheap') {
        result = result.filter(item => Number(item.price) <= 20);
      } else if (quickFilter.value === 'popular') {
        result = result.filter(item => (item.rating || 0) >= 4.7 || item.featured);
      }
    }

    result = sortResults(result, sortBy);
    updateResultsMeta(result);
    renderItems(result);
    hideLoading();
    
    if (result.length === 0) {
      showNotification('No results found. Try adjusting your search criteria or clearing filters.', 'info');
    } else {
      showNotification(`Found ${result.length} result${result.length !== 1 ? 's' : ''}`, 'success', 2000);
    }
  }, 300);
}

function sortResults(results, sortBy) {
  return results.sort((a, b) => {
    switch (sortBy) {
      case 'price':
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'date':
      case 'date-asc':
        return new Date(a.date) - new Date(b.date);
      case 'date-desc':
        return new Date(b.date) - new Date(a.date);
      case 'popularity':
        return (b.rating || 0) - (a.rating || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      default:
        if (a.featured !== b.featured) {
          return a.featured ? -1 : 1;
        }
        return a.price - b.price;
    }
  });
}

// Quick filter functionality
function applyQuickFilter(filter, label = '') {
  const dateInput = document.getElementById('date');
  if (!filter) {
    if (dateInput && dateInput.dataset.quickApplied) {
      dateInput.value = '';
      delete dateInput.dataset.quickApplied;
    }
    performSearch();
    if (label) {
      showNotification(`${label} filter removed`, 'info', 1500);
    }
    return;
  }

  const today = new Date();
  let targetDate = null;

  if (filter === 'today') {
    targetDate = today;
  } else if (filter === 'tomorrow') {
    targetDate = new Date(today);
    targetDate.setDate(today.getDate() + 1);
  } else if (filter === 'weekend') {
    const weekend = new Date(today);
    const daysUntilSaturday = (6 - today.getDay() + 7) % 7;
    weekend.setDate(today.getDate() + daysUntilSaturday);
    targetDate = weekend;
  }

  if (targetDate && dateInput) {
    dateInput.value = targetDate.toISOString().split('T')[0];
    dateInput.dataset.quickApplied = 'true';
  }

  performSearch();

  if (label) {
    showNotification(`${label} filter applied`, 'success', 1800);
  }
}

function clearSearch() {
  const typeElement = document.getElementById('type');
  const fromElement = document.getElementById('from');
  const toElement = document.getElementById('to');
  const dateElement = document.getElementById('date');
  const sortSelect = document.getElementById('sortBy');

  if (typeElement) typeElement.value = 'all';
  if (fromElement) fromElement.value = '';
  if (toElement) toElement.value = '';
  if (dateElement) {
    dateElement.value = '';
    delete dateElement.dataset.quickApplied;
  }
  if (sortSelect) sortSelect.value = 'recommended';

  resetQuickFilters();

  const featuredItems = getItems().filter(item => item.featured);
  renderItems(featuredItems, false);
  updateResultsMeta(featuredItems);
  showNotification('Search cleared', 'info', 2000);
}

// Initialize everything
function initHomePage() {
  ensureSeed();
  
  // Check user session and personalize content
  const userSession = checkUserSession();
  if (userSession) {
    showNotification(`Welcome back, ${userSession.name}!`, 'success', 3000);
  }
  
  // Initial render with featured items or all items
  let allItems = getItems();
  if (allItems.length === 0) {
    ensureSeed();
    allItems = getItems();
  }
  
  const featuredItems = allItems.filter(item => item.featured);
  // If no featured items, show all items (limit to 6 for initial display)
  const itemsToShow = featuredItems.length > 0 ? featuredItems : allItems.slice(0, 6);
  renderItems(itemsToShow);
  updateResultsMeta(itemsToShow);
  
  // Set current year
  document.getElementById('year').textContent = new Date().getFullYear();
  
  // Ensure date input has a minimum (today) and sensible default
  const dateInput = document.getElementById('date');
  if (dateInput) {
    try {
      const today = new Date().toISOString().split('T')[0];
      // set min to today if not already set
      if (!dateInput.min) dateInput.min = today;
      // Don't set default value - let user search without date to see all items
      // Only set min to prevent past dates
    } catch (e) {
      // noop
    }
  }
  
  // Enhanced search functionality
  const searchBtn = document.getElementById('searchBtn');
  if (searchBtn) {
    searchBtn.addEventListener('click', performSearch);
  }

  const searchForm = document.getElementById('searchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      performSearch();
    });
  }
  
  // Real-time search on input
  ['from', 'to'].forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener('input', debounce(performSearch, 500));
    }
  });

  const dateField = document.getElementById('date');
  if (dateField) {
    dateField.addEventListener('input', () => {
      delete dateField.dataset.quickApplied;
    });
  }
  
  // Quick filter chips
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const label = chip.dataset.label || chip.textContent.trim();
      const alreadyActive = chip.classList.contains('active');
      resetQuickFilters();
      if (alreadyActive) {
        applyQuickFilter(null, label);
        return;
      }
      chip.classList.add('active');
      applyQuickFilter(chip.dataset.filter, label);
    });
  });
  
  // Sort functionality
  const sortSelect = document.getElementById('sortBy');
  if (sortSelect) {
    sortSelect.addEventListener('change', performSearch);
  }

  const clearFiltersBtn = document.getElementById('clearFilters');
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', clearSearch);
  }

  const clearSearchBtn = document.getElementById('clearSearchBtn');
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', clearSearch);
  }
  
  // Keyboard accessibility
  ['from', 'to', 'date'].forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          performSearch();
        }
      });
    }
  });
  
  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      if (this.dataset.trendTrigger !== undefined) {
        return;
      }
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  initActiveFilterRemoval();
  initViewOptions();
  attachTrendShortcuts();
  initStoreBadges();
  
  // Re-add real-time availability after search
  setTimeout(() => {
    addRealTimeAvailability();
  }, 500);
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

// Animated counter function
function animateCounter(element, target, suffix = '', duration = 2000) {
  const start = 0;
  const increment = target / (duration / 16);
  let current = start;
  
  const updateCounter = () => {
    current += increment;
    if (current < target) {
      element.textContent = Math.floor(current) + suffix;
      requestAnimationFrame(updateCounter);
    } else {
      element.textContent = target + suffix;
    }
  };
  
  updateCounter();
}

// Intersection Observer for counter animation
function initCounterAnimations() {
  const stats = document.querySelectorAll('.stat[data-count]');
  const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.animated) {
        const statNumber = entry.target.querySelector('.stat-number');
        const count = parseInt(entry.target.dataset.count);
        const suffix = entry.target.dataset.suffix || '';
        entry.target.dataset.animated = 'true';
        animateCounter(statNumber, count, suffix);
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  stats.forEach(stat => observer.observe(stat));
}

// Testimonial Slider
function initTestimonialSlider() {
  const slider = document.getElementById('testimonialSlider');
  const track = slider?.querySelector('.testimonial-slider-track');
  const prevBtn = document.getElementById('testimonialPrev');
  const nextBtn = document.getElementById('testimonialNext');
  const dotsContainer = document.getElementById('testimonialDots');
  
  if (!track || !prevBtn || !nextBtn) return;
  
  const cards = track.querySelectorAll('.testimonial-card');
  let currentIndex = 0;
  const itemsPerView = window.innerWidth > 900 ? 3 : window.innerWidth > 560 ? 2 : 1;
  const totalSlides = Math.ceil(cards.length / itemsPerView);
  
  // Create dots
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('button');
      dot.className = `slider-dot ${i === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }
  
  function updateSlider() {
    const offset = -currentIndex * (100 / itemsPerView);
    track.style.transform = `translateX(${offset}%)`;
    
    if (dotsContainer) {
      dotsContainer.querySelectorAll('.slider-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });
    }
  }
  
  function goToSlide(index) {
    currentIndex = Math.max(0, Math.min(index, totalSlides - 1));
    updateSlider();
  }
  
  function nextSlide() {
    currentIndex = (currentIndex + 1) % totalSlides;
    updateSlider();
  }
  
  function prevSlide() {
    currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
    updateSlider();
  }
  
  nextBtn.addEventListener('click', nextSlide);
  prevBtn.addEventListener('click', prevSlide);
  
  // Auto-play slider
  let autoPlayInterval = setInterval(nextSlide, 5000);
  slider.addEventListener('mouseenter', () => clearInterval(autoPlayInterval));
  slider.addEventListener('mouseleave', () => {
    autoPlayInterval = setInterval(nextSlide, 5000);
  });
}

// Support Chat
function initSupportChat() {
  const chatBtn = document.getElementById('supportChatBtn');
  const chatPopup = document.getElementById('chatPopup');
  const chatClose = chatPopup?.querySelector('.chat-close');
  const chatInput = document.getElementById('chatInput');
  const chatSend = chatPopup?.querySelector('.chat-send');
  const messagesContainer = chatPopup?.querySelector('.chat-messages');
  
  if (!chatBtn || !chatPopup) return;
  
  const responses = [
    "Thanks for reaching out! Our team will respond shortly. In the meantime, check our FAQ section.",
    "For booking assistance, you can search routes in the search bar above or contact us at support@kostickets.ks",
    "We're here 24/7! For urgent matters, call +383 49-884-582",
    "Need help with a specific booking? Please provide your booking ID and we'll assist you right away!"
  ];
  
  // Check if user previously dismissed chat
  const chatDismissed = localStorage.getItem('chat_dismissed') === 'true';
  if (chatDismissed && chatPopup) {
    chatPopup.style.display = 'none';
    chatPopup.setAttribute('hidden', '');
  }
  
  function toggleChat() {
    const isHidden = chatPopup.hasAttribute('hidden');
    if (isHidden) {
      chatPopup.removeAttribute('hidden');
      chatPopup.style.display = 'flex';
      chatInput?.focus();
    } else {
      chatPopup.setAttribute('hidden', '');
    }
  }
  
  function dismissChat() {
    chatPopup.setAttribute('hidden', '');
    chatPopup.style.display = 'none';
    localStorage.setItem('chat_dismissed', 'true');
    // Show a subtle notification
    showNotification('Chat closed. Click the chat button anytime to reopen.', 'info', 3000);
  }
  
  function sendMessage() {
    const message = chatInput?.value.trim();
    if (!message || !messagesContainer) return;
    
    // Add user message
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-message user';
    userMsg.innerHTML = `<p>${message}</p>`;
    messagesContainer.appendChild(userMsg);
    chatInput.value = '';
    
    // Auto-scroll
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Bot response after delay
    setTimeout(() => {
      const botMsg = document.createElement('div');
      botMsg.className = 'chat-message bot';
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      botMsg.innerHTML = `<p>${randomResponse}</p>`;
      messagesContainer.appendChild(botMsg);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 1000);
  }
  
  chatBtn.addEventListener('click', () => {
    // Reset dismiss state when reopening
    localStorage.removeItem('chat_dismissed');
    toggleChat();
  });
  chatClose?.addEventListener('click', dismissChat);
  chatSend?.addEventListener('click', sendMessage);
  chatInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
}

// Real-time availability indicators
function addRealTimeAvailability() {
  const cards = document.querySelectorAll('.card[data-id]');
  cards.forEach(card => {
    const itemId = card.dataset.id;
    const seatsLeft = Math.floor(Math.random() * 50) + 5;
    const viewingNow = Math.floor(Math.random() * 15) + 1;
    const bookedToday = Math.floor(Math.random() * 30) + 5;
    
    // Get or create real-time container
    let realTimeContainer = card.querySelector('.real-time-container');
    if (!realTimeContainer) {
      const cardBody = card.querySelector('.card-body');
      realTimeContainer = document.createElement('div');
      realTimeContainer.className = 'real-time-container';
      cardBody?.appendChild(realTimeContainer);
    }
    
    let status = 'high';
    if (seatsLeft < 10) status = 'low';
    else if (seatsLeft < 20) status = 'medium';
    
    realTimeContainer.innerHTML = `
      <div class="real-time-indicator ${status}">
        <span>⚠️</span>
        <span>Only ${seatsLeft} seats left</span>
      </div>
      <div class="viewing-count">
        👁️ ${viewingNow} viewing now • ${bookedToday} booked today
      </div>
    `;
    
    // Update every 30 seconds
    setInterval(() => {
      const newSeats = Math.max(1, seatsLeft - Math.floor(Math.random() * 3));
      const indicator = realTimeContainer.querySelector('.real-time-indicator span:last-child');
      if (indicator) {
        indicator.textContent = `Only ${newSeats} seats left`;
      }
    }, 30000);
  });
}

// Enhanced newsletter with discount code
function initEnhancedNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const emailInput = form.querySelector('input[type="email"]');
    if (!emailInput) return;
    const email = emailInput.value.trim();
    if (!email || !email.includes('@')) {
      showNotification('Enter a valid email to subscribe.', 'warning', 2500);
      emailInput.focus();
      return;
    }
    
    // Generate discount code
    const discountCode = 'WELCOME10';
    showNotification(`🎉 Subscribed! Use code "${discountCode}" for 10% OFF on your first ticket!`, 'success', 5000);
    
    // Store in localStorage
    try {
      const subscribers = JSON.parse(localStorage.getItem('newsletter_subscribers') || '[]');
      if (!subscribers.includes(email)) {
        subscribers.push(email);
        localStorage.setItem('newsletter_subscribers', JSON.stringify(subscribers));
        localStorage.setItem(`discount_${email}`, discountCode);
      }
    } catch (e) {
      // Ignore storage errors
    }
    
    emailInput.value = '';
  });
}

// Map route interactions
function initMapInteractions() {
  const routeLines = document.querySelectorAll('.route-line');
  routeLines.forEach(route => {
    route.addEventListener('click', () => {
      const from = route.dataset.from;
      const to = route.dataset.to;
      if (from && to) {
        const fromInput = document.getElementById('from');
        const toInput = document.getElementById('to');
        if (fromInput) fromInput.value = from;
        if (toInput) toInput.value = to;
        performSearch();
        highlightSearchSection();
        showNotification(`Searching routes from ${from} to ${to}...`, 'info', 2000);
      }
    });
  });
}

// Initialize AOS scroll animations
function initAOSAnimations() {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      easing: 'ease-in-out',
      once: true,
      offset: 100
    });
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  initHomePage();
  initCounterAnimations();
  initTestimonialSlider();
  initSupportChat();
  initEnhancedNewsletter();
  initMapInteractions();
  
  // Wait a bit for cards to render, then add real-time indicators
  setTimeout(() => {
    addRealTimeAvailability();
  }, 1000);
  
  // Initialize AOS after a short delay
  setTimeout(() => {
    initAOSAnimations();
  }, 500);
});

function titleCase(value = '') {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getActiveQuickFilter() {
  const chip = document.querySelector('.filter-chip.active');
  if (!chip) return null;
  return {
    value: chip.dataset.filter,
    label: chip.dataset.label || chip.textContent.trim()
  };
}

function getCurrentFilters() {
  const filters = [];
  const typeElement = document.getElementById('type');
  const fromElement = document.getElementById('from');
  const toElement = document.getElementById('to');
  const dateElement = document.getElementById('date');

  if (typeElement && typeElement.value !== 'all') {
    filters.push({ key: 'type', value: typeElement.value, label: `Type: ${titleCase(typeElement.value)}` });
  }
  if (fromElement && fromElement.value.trim()) {
    const value = fromElement.value.trim();
    filters.push({ key: 'from', value, label: `From: ${value}` });
  }
  if (toElement && toElement.value.trim()) {
    const value = toElement.value.trim();
    filters.push({ key: 'to', value, label: `To: ${value}` });
  }
  if (dateElement && dateElement.value) {
    filters.push({ key: 'date', value: dateElement.value, label: `Date: ${formatDate(dateElement.value)}` });
  }
  const quickFilter = getActiveQuickFilter();
  if (quickFilter) {
    filters.push({ key: 'quick', value: quickFilter.value, label: `Quick: ${quickFilter.label}` });
  }
  return filters;
}

function renderActiveFilters(filters) {
  const wrapper = document.getElementById('activeFilters');
  const chipsContainer = wrapper?.querySelector('.active-chips');
  if (!wrapper || !chipsContainer) return;

  chipsContainer.innerHTML = '';

  if (!filters.length) {
    wrapper.hidden = true;
    return;
  }

  wrapper.hidden = false;

  filters.forEach(filter => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'active-chip';
    chip.dataset.key = filter.key;
    chip.dataset.value = filter.value || '';
    chip.innerHTML = `<span class="chip-label">${filter.label}</span><span class="chip-remove" aria-hidden="true">&times;</span>`;
    chipsContainer.appendChild(chip);
  });
}

function updateResultsMeta(list) {
  const countElement = document.getElementById('resultsCount');
  if (countElement) {
    countElement.textContent = list.length;
  }

  const summaryElement = document.getElementById('resultsSummary');
  const filters = getCurrentFilters();

  if (summaryElement) {
    if (filters.length) {
      summaryElement.textContent = `Filtered by ${filters.map(f => f.label).join(', ')}`;
    } else {
      summaryElement.textContent = 'Showing all available routes across buses, flights, and events.';
    }
  }

  renderActiveFilters(filters);
}

function resetQuickFilters() {
  document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.remove('active'));
}

function removeFilter(key, value) {
  const typeElement = document.getElementById('type');
  const fromElement = document.getElementById('from');
  const toElement = document.getElementById('to');
  const dateElement = document.getElementById('date');

  switch (key) {
    case 'type':
      if (typeElement) typeElement.value = 'all';
      break;
    case 'from':
      if (fromElement) fromElement.value = '';
      break;
    case 'to':
      if (toElement) toElement.value = '';
      break;
    case 'date':
      if (dateElement) {
        dateElement.value = '';
        delete dateElement.dataset.quickApplied;
      }
      break;
    case 'quick':
      resetQuickFilters();
      if (dateElement && dateElement.dataset.quickApplied) {
        dateElement.value = '';
        delete dateElement.dataset.quickApplied;
      }
      break;
    default:
      break;
  }

  performSearch();
}

function initActiveFilterRemoval() {
  const chipsContainer = document.querySelector('.active-chips');
  if (!chipsContainer) return;
  chipsContainer.addEventListener('click', (event) => {
    const chip = event.target.closest('.active-chip');
    if (!chip) return;
    removeFilter(chip.dataset.key, chip.dataset.value);
  });
}

function highlightSearchSection() {
  const section = document.getElementById('search');
  if (!section) return;
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  section.classList.add('pulse-highlight');
  setTimeout(() => section.classList.remove('pulse-highlight'), 1200);
}

function prefillSearchFromTrend(trend = {}) {
  const typeElement = document.getElementById('type');
  const fromElement = document.getElementById('from');
  const toElement = document.getElementById('to');
  const dateElement = document.getElementById('date');

  if (typeElement && trend.type) {
    typeElement.value = trend.type;
  }
  if (fromElement) {
    fromElement.value = trend.from || '';
  }
  if (toElement) {
    toElement.value = trend.to || '';
  }
  if (dateElement) {
    dateElement.value = trend.date || '';
    delete dateElement.dataset.quickApplied;
  }

  resetQuickFilters();
  performSearch();
  highlightSearchSection();

  if (trend.toast) {
    showNotification(trend.toast, 'success', 2200);
  } else {
    showNotification('Loaded curated search.', 'success', 2000);
  }
}

function attachTrendShortcuts() {
  document.querySelectorAll('.trend-card').forEach(card => {
    const trigger = card.querySelector('[data-trend-trigger]');
    if (!trigger) return;
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      prefillSearchFromTrend({
        type: card.dataset.trendType,
        from: card.dataset.trendFrom,
        to: card.dataset.trendTo,
        date: card.dataset.trendDate,
        toast: card.dataset.trendToast
      });
    });
  });
}


function initStoreBadges() {
  document.querySelectorAll('.store-badge').forEach(badge => {
    badge.addEventListener('click', () => {
      const platform = badge.querySelector('strong')?.textContent || 'Store';
      showNotification(`${platform} build is rolling out soon.`, 'info', 2200);
    });
  });
}

function initViewOptions() {
  const buttons = document.querySelectorAll('.view-btn');
  const grid = document.getElementById('resultsGrid');
  if (!buttons.length || !grid) return;
  buttons.forEach(button => {
    button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
    button.addEventListener('click', () => {
      buttons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
      });
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');
      grid.dataset.view = button.dataset.view || 'grid';
    });
  });
}
