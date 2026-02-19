// User Dashboard JavaScript - Enhanced Version
const BOOKING_KEY = 'kostickets_bookings_v1';
const ITEM_KEY = 'kostickets_demo_items_v1';
const USER_SESSION_KEY = 'kostickets_loggedin_v1';
const USER_PROFILE_KEY = 'kostickets_user_profile_v1';
const SAVED_TICKETS_KEY = 'kostickets_saved_tickets_v1';
const REWARD_POINTS_KEY = 'kostickets_reward_points_v1';

// Kosovo event images mapping
const EVENT_IMAGES = {
  'kos-001': 'https://images.unsplash.com/photo-1523059623039-a8bbd18e2be6?auto=format&fit=crop&w=400&q=80',
  'kos-002': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=400&q=80',
  'kos-003': 'https://images.unsplash.com/photo-1544620302-46e42729547f?auto=format&fit=crop&w=400&q=80',
  'kos-004': 'https://images.unsplash.com/photo-1514525253164-ff462475708b?auto=format&fit=crop&w=400&q=80',
  'kos-005': 'https://images.unsplash.com/photo-1522204523234-8729aa607dc7?auto=format&fit=crop&w=400&q=80',
  'kos-006': 'https://images.unsplash.com/photo-1526735161941-c3313045385b?auto=format&fit=crop&w=400&q=80'
};

const CATEGORY_IMAGES = {
  'Concert': 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=400&q=80',
  'Sports': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=400&q=80',
  'Theatre': 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?auto=format&fit=crop&w=400&q=80',
  'Festival': 'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=400&q=80',
  'Transport': 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=400&q=80'
};

function getItemImage(item) {
  if (!item) return 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80';
  if (EVENT_IMAGES[item.id]) return EVENT_IMAGES[item.id];
  if (item.image && item.image.trim() !== '') return item.image;
  if (item.category && CATEGORY_IMAGES[item.category]) return CATEGORY_IMAGES[item.category];
  return 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80';
}

function formatPrice(amount) {
  return `€${amount.toFixed(2)}`;
}

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    weekday: 'short', 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
}

function showNotification(message, type = 'info', duration = 4000) {
  const container = document.getElementById('notificationContainer');
  if (!container) {
    // Create container if it doesn't exist
    const newContainer = document.createElement('div');
    newContainer.id = 'notificationContainer';
    newContainer.className = 'notification-container';
    document.body.appendChild(newContainer);
    return showNotification(message, type, duration);
  }
  
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.setAttribute('role', 'alert');
  notification.setAttribute('aria-live', 'polite');
  
  container.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, duration);
}

// Check if user is logged in
function checkAuth() {
  const session = localStorage.getItem(USER_SESSION_KEY);
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }
  return JSON.parse(session);
}

// Default avatar to use when no user picture is set
const DEFAULT_AVATAR_URL = 'https://i.redd.it/instagram-default-user-profile-pic-flip-flops-v0-g983oflfeg4d1.jpg?width=262&format=pjpg&auto=webp&s=c6ec2305199c633fc6d460238d0409f41812fe75';

// Load user profile picture
function loadUserProfilePicture() {
  const profile = JSON.parse(localStorage.getItem(USER_PROFILE_KEY) || '{}');
  const profileImage = document.getElementById('profileImage');
  const avatarInitial = document.getElementById('avatarInitial');
  const userAvatarLarge = document.getElementById('userAvatarLarge');
  const removeBtn = document.getElementById('removeProfileImageBtn');
  
  if (profile.profilePicture) {
    profileImage.src = profile.profilePicture;
    profileImage.style.display = 'block';
    avatarInitial.style.display = 'none';
    if (removeBtn) removeBtn.style.display = 'inline-block';
    
    // Update large avatar too
    if (userAvatarLarge) {
      userAvatarLarge.innerHTML = `<img src="${profile.profilePicture}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
    }
  } else {
    // show default avatar image instead of initials
    if (profileImage) {
      profileImage.src = DEFAULT_AVATAR_URL;
      profileImage.style.display = 'block';
    }
    if (avatarInitial) avatarInitial.style.display = 'none';
    if (removeBtn) removeBtn.style.display = 'none';

    if (userAvatarLarge) {
      userAvatarLarge.innerHTML = `<img src="${DEFAULT_AVATAR_URL}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
    }
  }
}

// Initialize remove picture functionality
function initRemoveProfilePicture() {
  const removeBtn = document.getElementById('removeProfileImageBtn');
  if (!removeBtn) return;

  removeBtn.addEventListener('click', () => {
    const profile = JSON.parse(localStorage.getItem(USER_PROFILE_KEY) || '{}');
    delete profile.profilePicture;
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
    loadUserProfilePicture();
    showNotification('Profile picture removed', 'info');
  });
}

// Handle profile picture upload
function initProfilePictureUpload() {
  const input = document.getElementById('profileImageInput');
  if (!input) return;
  
  input.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      showNotification('Please select an image file', 'error');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      showNotification('Image size must be less than 5MB', 'error');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const imageData = event.target.result;
      
      // Save to profile
      const profile = JSON.parse(localStorage.getItem(USER_PROFILE_KEY) || '{}');
      profile.profilePicture = imageData;
      localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
      
      // Update UI
      loadUserProfilePicture();
      showNotification('Profile picture updated successfully!', 'success');
    };
    reader.readAsDataURL(file);
  });
}

// Load user data
function loadUserData() {
  const user = checkAuth();
  if (!user) return;

  const userName = user.name || 'User';
  const userEmail = user.email || 'user@example.com';
  const initial = userName.charAt(0).toUpperCase();

  document.getElementById('userName').textContent = userName;
  document.getElementById('userEmail').textContent = userEmail;
  document.getElementById('userAvatar').querySelector('#avatarInitial').textContent = initial;
  document.getElementById('userNameHeader').textContent = userName;
  if (document.getElementById('userAvatarLarge')) {
    document.getElementById('userAvatarLarge').textContent = initial;
  }
  
  loadUserProfilePicture();
  initRemoveProfilePicture();
  loadRewardPoints();
}

// Load reward points
function loadRewardPoints() {
  const user = checkAuth();
  if (!user) return;
  
  const points = JSON.parse(localStorage.getItem(REWARD_POINTS_KEY) || '{}');
  const userPoints = points[user.email] || 0;
  
  document.getElementById('rewardPoints').textContent = userPoints;
}

// Add reward points
function addRewardPoints(amount) {
  const user = checkAuth();
  if (!user) return;
  
  const points = JSON.parse(localStorage.getItem(REWARD_POINTS_KEY) || '{}');
  points[user.email] = (points[user.email] || 0) + amount;
  localStorage.setItem(REWARD_POINTS_KEY, JSON.stringify(points));
  
  loadRewardPoints();
}

// Cancel ticket
function cancelTicket(bookingId) {
  if (!confirm('Are you sure you want to cancel this ticket? This action cannot be undone.')) {
    return;
  }
  
  const bookings = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]');
  const booking = bookings.find(b => b.id === bookingId);
  
  if (!booking) {
    showNotification('Booking not found', 'error');
    return;
  }
  
  // Check if ticket can be cancelled (at least 24 hours before event)
  const items = JSON.parse(localStorage.getItem(ITEM_KEY) || '[]');
  const item = items.find(i => i.id === booking.itemId);
  
  if (item && item.date) {
    const eventDate = new Date(item.date);
    const now = new Date();
    const hoursUntilEvent = (eventDate - now) / (1000 * 60 * 60);
    
    if (hoursUntilEvent < 24) {
      showNotification('Tickets can only be cancelled at least 24 hours before the event', 'error');
      return;
    }
  }
  
  // Update booking status
  booking.status = 'cancelled';
  booking.cancelledAt = new Date().toISOString();
  
  const index = bookings.findIndex(b => b.id === bookingId);
  bookings[index] = booking;
  localStorage.setItem(BOOKING_KEY, JSON.stringify(bookings));
  
  showNotification('Ticket cancelled successfully. Refund will be processed within 5-7 business days.', 'success');
  loadBookings();
}

// Save ticket for later
function saveTicket(itemId) {
  const savedTickets = JSON.parse(localStorage.getItem(SAVED_TICKETS_KEY) || '[]');
  
  if (savedTickets.includes(itemId)) {
    showNotification('Ticket already saved', 'info');
    return;
  }
  
  savedTickets.push(itemId);
  localStorage.setItem(SAVED_TICKETS_KEY, JSON.stringify(savedTickets));
  showNotification('Ticket saved for later!', 'success');
  loadBookings();
}

// Load bookings and calculate stats
function loadBookings() {
  const bookings = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]');
  const items = JSON.parse(localStorage.getItem(ITEM_KEY) || '[]');
  const savedTickets = JSON.parse(localStorage.getItem(SAVED_TICKETS_KEY) || '[]');
  
  // Filter only paid bookings
  const paidBookings = bookings.filter(b => b.status === 'paid');
  
  // Calculate stats
  const totalSpent = paidBookings.reduce((sum, b) => {
    const item = items.find(i => i.id === b.itemId) || b.itemSnapshot || {};
    return sum + (b.total || item.price || 0);
  }, 0);

  const now = new Date();
  const upcoming = paidBookings.filter(b => {
    const item = items.find(i => i.id === b.itemId) || b.itemSnapshot || {};
    const eventDate = item.date ? new Date(item.date) : null;
    return eventDate && eventDate >= now;
  });

  const past = paidBookings.filter(b => {
    const item = items.find(i => i.id === b.itemId) || b.itemSnapshot || {};
    const eventDate = item.date ? new Date(item.date) : null;
    return eventDate && eventDate < now;
  });

  // Update stats
  document.getElementById('ticketCount').textContent = paidBookings.length;
  document.getElementById('eventCount').textContent = paidBookings.length;
  document.getElementById('totalSpent').textContent = formatPrice(totalSpent);
  document.getElementById('activeTickets').textContent = upcoming.length;
  document.getElementById('pastEvents').textContent = past.length;
  document.getElementById('savedTickets').textContent = savedTickets.length;

  // Render events
  renderEvents(upcoming, past, savedTickets);
  
  // Render tickets
  renderTickets(paidBookings, items);
}

// Render events
function renderEvents(upcoming, past, savedTickets) {
  const container = document.getElementById('eventsContent');
  const activeTab = document.querySelector('.tab-btn.active')?.getAttribute('data-tab') || 'upcoming';
  const items = JSON.parse(localStorage.getItem(ITEM_KEY) || '[]');
  
  let events = [];
  if (activeTab === 'upcoming') {
    events = upcoming;
  } else if (activeTab === 'past') {
    events = past;
  } else if (activeTab === 'saved') {
    events = savedTickets.map(id => {
      const item = items.find(i => i.id === id);
      return item ? { itemId: id, itemSnapshot: item } : null;
    }).filter(Boolean);
  }

  if (events.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${activeTab === 'upcoming' ? '📅' : activeTab === 'saved' ? '⭐' : '✅'}</div>
        <h3>No ${activeTab === 'upcoming' ? 'upcoming' : activeTab === 'saved' ? 'saved' : 'past'} events</h3>
        <p>${activeTab === 'upcoming' ? 'You don\'t have any upcoming events yet' : activeTab === 'saved' ? 'You haven\'t saved any tickets yet' : 'You haven\'t attended any events yet'}</p>
        ${activeTab === 'upcoming' || activeTab === 'saved' ? `<button class="btn btn-primary" onclick="window.location.href='home.html'">Browse Events</button>` : ''}
      </div>
    `;
    return;
  }

  container.innerHTML = events.map(booking => {
    const item = items.find(i => i.id === booking.itemId) || booking.itemSnapshot || {};
    const eventDate = item.date ? new Date(item.date) : null;
    const day = eventDate ? eventDate.getDate() : '';
    const month = eventDate ? eventDate.toLocaleDateString('en-US', { month: 'short' }) : '';
    const location = item.type === 'bus' 
      ? `${item.from || ''} → ${item.to || ''}` 
      : `${item.venue || ''}${item.city ? ', ' + item.city : ''}`;
    const isUpcoming = eventDate && eventDate >= new Date();
    
    return `
      <div class="event-card">
        <div class="event-date">
          <div class="event-day">${day}</div>
          <div class="event-month">${month}</div>
        </div>
        <div class="event-details">
          <h3>${item.title || 'Event'}</h3>
          <div class="event-meta">
            <span class="event-meta-item">📍 ${location}</span>
            <span class="event-meta-item">🕐 ${item.time || ''}</span>
            <span class="event-meta-item">💰 ${formatPrice(item.price || booking.total || 0)}</span>
          </div>
          <div style="display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap;">
            <span class="ticket-status ${isUpcoming ? 'status-active' : 'status-past'}">
              ${isUpcoming ? 'Active' : 'Completed'}
            </span>
            ${activeTab === 'upcoming' && booking.id ? `
              <button class="btn btn-secondary" style="padding: 4px 12px; font-size: 12px;" onclick="cancelTicket('${booking.id}')">
                Cancel Ticket
              </button>
            ` : ''}
            ${activeTab === 'saved' ? `
              <button class="btn btn-primary" style="padding: 4px 12px; font-size: 12px;" onclick="window.location.href='schedule.html?id=${item.id}'">
                Book Now
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Render tickets
function renderTickets(bookings, items) {
  const container = document.getElementById('ticketsList');
  
  if (bookings.length === 0) {
    container.innerHTML = `
      <li class="empty-state">
        <div class="empty-state-icon">🎫</div>
        <h3>No tickets yet</h3>
        <p>Your booked tickets will appear here</p>
        <button class="btn btn-primary" onclick="window.location.href='home.html'">Book Now</button>
      </li>
    `;
    return;
  }

  // Sort by date (newest first)
  bookings.sort((a, b) => {
    const dateA = new Date(a.createdAt || 0);
    const dateB = new Date(b.createdAt || 0);
    return dateB - dateA;
  });

  container.innerHTML = bookings.map(booking => {
    const item = items.find(i => i.id === booking.itemId) || booking.itemSnapshot || {};
    const eventDate = item.date ? new Date(item.date) : null;
    const isActive = eventDate && eventDate >= new Date();
    const dateStr = formatDate(item.date);
    const canCancel = isActive && eventDate && ((eventDate - new Date()) / (1000 * 60 * 60)) >= 24;
    
    return `
      <li class="ticket-item">
        <div class="ticket-info">
          <h3>${item.title || 'Event'}</h3>
          <p>${dateStr}${item.time ? ` at ${item.time}` : ''}</p>
          <p>${item.type === 'bus' ? `${item.from || ''} → ${item.to || ''}` : `${item.venue || ''}${item.city ? ', ' + item.city : ''}`}</p>
          <p style="margin-top: 8px; font-weight: 600; color: var(--accent);">${formatPrice(booking.total || item.price || 0)}</p>
          ${canCancel ? `
            <button class="btn btn-danger" style="padding: 6px 12px; font-size: 12px; margin-top: 8px;" onclick="cancelTicket('${booking.id}')">
              Cancel Ticket
            </button>
          ` : ''}
        </div>
        <span class="ticket-status ${isActive ? 'status-active' : 'status-past'}">
          ${isActive ? 'Active' : 'Completed'}
        </span>
      </li>
    `;
  }).join('');
}

// Tab switching
function showTab(tab) {
  const buttons = document.querySelectorAll('.tab-btn');
  buttons.forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-tab') === tab) {
      btn.classList.add('active');
    }
  });
  
  const bookings = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]').filter(b => b.status === 'paid');
  const items = JSON.parse(localStorage.getItem(ITEM_KEY) || '[]');
  const savedTickets = JSON.parse(localStorage.getItem(SAVED_TICKETS_KEY) || '[]');
  const now = new Date();
  
  const upcoming = bookings.filter(b => {
    const item = items.find(i => i.id === b.itemId) || b.itemSnapshot || {};
    const eventDate = item.date ? new Date(item.date) : null;
    return eventDate && eventDate >= now;
  });
  
  const past = bookings.filter(b => {
    const item = items.find(i => i.id === b.itemId) || b.itemSnapshot || {};
    const eventDate = item.date ? new Date(item.date) : null;
    return eventDate && eventDate < now;
  });
  
  renderEvents(upcoming, past, savedTickets);
}

// Profile actions
function editProfile() {
  showNotification('Edit profile feature coming soon!', 'info');
}

function viewNotifications() {
  showNotification('Notifications feature coming soon!', 'info');
}

// Logout function
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem(USER_SESSION_KEY);
    showNotification('Logged out successfully', 'success');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
  }
}

// Make functions globally available
window.cancelTicket = cancelTicket;
window.saveTicket = saveTicket;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
  loadUserData();
  loadBookings();
  initProfilePictureUpload();
  
  // Add reward points for existing bookings (one-time)
  const user = checkAuth();
  if (user) {
    const bookings = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]');
    const paidBookings = bookings.filter(b => b.status === 'paid' && b.passenger && b.passenger.email === user.email);
    const points = JSON.parse(localStorage.getItem(REWARD_POINTS_KEY) || '{}');
    
    if (!points[user.email] && paidBookings.length > 0) {
      // Award 10 points per booking
      addRewardPoints(paidBookings.length * 10);
    }
  }
});
