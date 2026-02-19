// =======================
// Notifications & Reminders System
// =======================
const NOTIFICATIONS_KEY = 'kostickets_notifications_v1';
const REMINDERS_KEY = 'kostickets_reminders_v1';
const PRICE_ALERTS_KEY = 'kostickets_price_alerts_v1';

// Initialize notifications system
function initNotificationsSystem() {
  checkEventReminders();
  checkPriceAlerts();
  checkNewEvents();
  checkBookingStatusUpdates();
  
  // Run checks every hour
  setInterval(() => {
    checkEventReminders();
    checkPriceAlerts();
    checkNewEvents();
    checkBookingStatusUpdates();
  }, 60 * 60 * 1000);
}

// =======================
// Email Reminders Before Events
// =======================
function checkEventReminders() {
  const bookings = JSON.parse(localStorage.getItem('kostickets_bookings_v1') || '[]');
  const items = JSON.parse(localStorage.getItem('kostickets_demo_items_v1') || '[]');
  const reminders = JSON.parse(localStorage.getItem(REMINDERS_KEY) || '[]');
  
  const now = new Date();
  const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  
  bookings.filter(b => b.status === 'paid').forEach(booking => {
    const item = items.find(i => i.id === booking.itemId) || booking.itemSnapshot;
    if (!item || !item.date) return;
    
    const eventDate = new Date(item.date);
    const reminderId = `reminder-${booking.id}`;
    
    // Check if reminder already sent
    if (reminders.find(r => r.id === reminderId)) return;
    
    // 24-hour reminder
    if (eventDate >= now && eventDate <= oneDayFromNow) {
      sendEventReminder(booking, item, '24h');
      reminders.push({
        id: reminderId,
        bookingId: booking.id,
        type: '24h',
        sentAt: now.toISOString()
      });
    }
    
    // 2-hour reminder
    if (eventDate >= now && eventDate <= twoHoursFromNow) {
      sendEventReminder(booking, item, '2h');
      reminders.push({
        id: `reminder-2h-${booking.id}`,
        bookingId: booking.id,
        type: '2h',
        sentAt: now.toISOString()
      });
    }
  });
  
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

function sendEventReminder(booking, item, timeBefore) {
  const timeText = timeBefore === '24h' ? '24 hours' : '2 hours';
  const notification = {
    id: `reminder-${Date.now()}`,
    type: 'event_reminder',
    title: `⏰ Event Reminder: ${item.title}`,
    message: `Your event is in ${timeText}! Don't forget: ${item.title} on ${new Date(item.date).toLocaleDateString()}`,
    bookingId: booking.id,
    timestamp: new Date().toISOString(),
    read: false
  };
  
  addNotification(notification);
  showNotification(`📧 Reminder sent: ${item.title} in ${timeText}`, 'info');
}

// =======================
// Price Drop Alerts
// =======================
function checkPriceAlerts() {
  const alerts = JSON.parse(localStorage.getItem(PRICE_ALERTS_KEY) || '[]');
  const items = JSON.parse(localStorage.getItem('kostickets_demo_items_v1') || '[]');
  
  alerts.forEach(alert => {
    const item = items.find(i => i.id === alert.itemId);
    if (!item) return;
    
    // Check if price dropped
    if (item.price < alert.targetPrice && !alert.notified) {
      const priceDrop = alert.targetPrice - item.price;
      const percentDrop = ((priceDrop / alert.targetPrice) * 100).toFixed(0);
      
      const notification = {
        id: `price-alert-${Date.now()}`,
        type: 'price_drop',
        title: `💰 Price Drop Alert!`,
        message: `${item.title} price dropped by ${percentDrop}%! Now ${formatPrice(item.price)} (was ${formatPrice(alert.targetPrice)})`,
        itemId: item.id,
        timestamp: new Date().toISOString(),
        read: false
      };
      
      addNotification(notification);
      alert.notified = true;
      alert.notifiedAt = new Date().toISOString();
      
      showNotification(`💰 Price dropped for ${item.title}!`, 'success');
    }
  });
  
  localStorage.setItem(PRICE_ALERTS_KEY, JSON.stringify(alerts));
}

function createPriceAlert(itemId, targetPrice) {
  const alerts = JSON.parse(localStorage.getItem(PRICE_ALERTS_KEY) || '[]');
  
  // Check if alert already exists
  if (alerts.find(a => a.itemId === itemId)) {
    showNotification('Price alert already set for this item', 'info');
    return;
  }
  
  alerts.push({
    id: `alert-${Date.now()}`,
    itemId,
    targetPrice,
    createdAt: new Date().toISOString(),
    notified: false
  });
  
  localStorage.setItem(PRICE_ALERTS_KEY, JSON.stringify(alerts));
  showNotification('Price alert created! We\'ll notify you when the price drops.', 'success');
}

// =======================
// New Event Notifications
// =======================
function checkNewEvents() {
  const lastCheck = localStorage.getItem('last_new_events_check') || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const items = JSON.parse(localStorage.getItem('kostickets_demo_items_v1') || '[]');
  
  // Find events created after last check
  const newEvents = items.filter(item => {
    // For demo, simulate new events by checking if they're featured or recent
    return item.featured && new Date(item.date) > new Date();
  });
  
  if (newEvents.length > 0) {
    newEvents.forEach(item => {
      const notification = {
        id: `new-event-${Date.now()}-${item.id}`,
        type: 'new_event',
        title: `🎉 New Event: ${item.title}`,
        message: `Check out our new event: ${item.title} on ${new Date(item.date).toLocaleDateString()}`,
        itemId: item.id,
        timestamp: new Date().toISOString(),
        read: false
      };
      
      addNotification(notification);
    });
    
    showNotification(`🎉 ${newEvents.length} new event${newEvents.length > 1 ? 's' : ''} available!`, 'success');
  }
  
  localStorage.setItem('last_new_events_check', new Date().toISOString());
}

// =======================
// Booking Status Updates
// =======================
function checkBookingStatusUpdates() {
  const bookings = JSON.parse(localStorage.getItem('kostickets_bookings_v1') || '[]');
  const items = JSON.parse(localStorage.getItem('kostickets_demo_items_v1') || '[]');
  
  bookings.forEach(booking => {
    // Check for status changes (in a real app, this would come from server)
    if (booking.status === 'pending' && booking.createdAt) {
      const createdDate = new Date(booking.createdAt);
      const hoursSinceCreation = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60);
      
      // If booking is pending for more than 1 hour, send reminder
      if (hoursSinceCreation > 1 && !booking.reminderSent) {
        const item = items.find(i => i.id === booking.itemId) || booking.itemSnapshot;
        if (item) {
          const notification = {
            id: `booking-reminder-${booking.id}`,
            type: 'booking_status',
            title: `⏳ Complete Your Booking`,
            message: `Your booking for ${item.title} is still pending. Complete your payment to secure your tickets.`,
            bookingId: booking.id,
            timestamp: new Date().toISOString(),
            read: false
          };
          
          addNotification(notification);
          booking.reminderSent = true;
          showNotification('⏳ Reminder: Complete your pending booking', 'warning');
        }
      }
    }
  });
  
  // Save updated bookings
  localStorage.setItem('kostickets_bookings_v1', JSON.stringify(bookings));
}

// =======================
// Notification Management
// =======================
function addNotification(notification) {
  const notifications = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
  notifications.unshift(notification); // Add to beginning
  // Keep only last 50 notifications
  if (notifications.length > 50) {
    notifications.splice(50);
  }
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
}

function getNotifications() {
  return JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
}

function getUnreadCount() {
  const notifications = getNotifications();
  return notifications.filter(n => !n.read).length;
}

function markAsRead(notificationId) {
  const notifications = getNotifications();
  const notification = notifications.find(n => n.id === notificationId);
  if (notification) {
    notification.read = true;
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  }
}

function markAllAsRead() {
  const notifications = getNotifications();
  notifications.forEach(n => n.read = true);
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
}

function deleteNotification(notificationId) {
  const notifications = getNotifications();
  const filtered = notifications.filter(n => n.id !== notificationId);
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(filtered));
}

// Helper function for price formatting
function formatPrice(amount) {
  const currency = localStorage.getItem('selectedCurrency') || 'USD';
  const rates = {
    'USD': { symbol: '$', rate: 1 },
    'EUR': { symbol: '€', rate: 0.92 },
    'GBP': { symbol: '£', rate: 0.79 },
    'CHF': { symbol: 'CHF', rate: 0.88 }
  };
  const rate = rates[currency]?.rate || 1;
  const symbol = rates[currency]?.symbol || '$';
  return `${symbol}${(amount * rate).toFixed(2)}`;
}

// Initialize on page load
if (typeof window !== 'undefined') {
  // Only initialize if not already initialized
  if (!window._notificationsInitialized) {
    window._notificationsInitialized = true;
    // Initialize after a short delay to ensure localStorage is ready
    setTimeout(() => {
      initNotificationsSystem();
    }, 1000);
  }
}
