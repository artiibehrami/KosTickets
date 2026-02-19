
const BOOKING_KEY = 'kostickets_bookings_v1';
const ITEM_KEY = 'kostickets_demo_items_v1';
const CHECKOUT_STATE_KEY = 'kostickets_checkout_state_v1';
const TAX_RATE = 0.15;
const PROCESSING_FEE = 2.5;
const CHECKOUT_TIMEOUT = 600; 
let orderTotal = 0;
let checkoutTimer = null;
let isSessionExpired = false;
let currentCurrency = localStorage.getItem('selectedCurrency') || 'USD';


const CURRENCY_RATES = {
  'USD': { symbol: '$', rate: 1, name: 'US Dollar' },
  'EUR': { symbol: '€', rate: 0.92, name: 'Euro' },
  'GBP': { symbol: '£', rate: 0.79, name: 'British Pound' },
  'CHF': { symbol: 'CHF', rate: 0.88, name: 'Swiss Franc' }
};


const ITEM_META = {
  'evt-001': {
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80',
    description: 'Indie Nights at Downtown Arena — a curated evening of rising indie bands and local artists.'
  },
  'bus-001': {
    image: 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=1200&q=80',
    description: 'Express Bus from Tirana to Durrës — comfortable seating and onboard Wi-Fi.'
  },
  'flt-001': {
    image: 'https://images.unsplash.com/photo-1508610048659-a06f61e3f6b6?auto=format&fit=crop&w=1200&q=80',
    description: 'Flight Tirana to Milan — convenient schedules with competitive fares.'
  },
  'evt-002': {
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    description: 'Rock the City Festival — a weekend of rock bands across multiple stages.'
  },
  'bus-002': {
    image: 'https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&w=1200&q=80',
    description: 'City Bus from Durrës to Vlora — scenic coastal route with comfortable seating.'
  },
  'evt-003': {
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    description: 'Tech Conference 2025 — cutting-edge technology and innovation talks.'
  }
};

// Category-based fallback images
const CATEGORY_IMAGES = {
  'Music': 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
  'Sports': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
  'Theater': 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?auto=format&fit=crop&w=1200&q=80',
  'Festivals': 'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=1200&q=80',
  'Comedy': 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80',
  'Transport': 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=1200&q=80',
  'Technology': 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
};

// =======================
// DOM Elements
// =======================
const subtotalElement = document.getElementById('subtotal');
const taxElement = document.getElementById('tax');
const feeElement = document.getElementById('processingFee');
const totalElement = document.getElementById('total');
const checkoutForm = document.getElementById('checkoutForm');
const loadingOverlay = document.querySelector('.loading-overlay');

// =======================
// Utility Functions
// =======================
function formatPrice(amount) {
  const rate = CURRENCY_RATES[currentCurrency]?.rate || 1;
  const symbol = CURRENCY_RATES[currentCurrency]?.symbol || '$';
  const converted = amount * rate;
  return `${symbol}${converted.toFixed(2)}`;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  // Accepts international format: +1234567890 or local: 1234567890
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');
  return /^(\+?\d{7,15})$/.test(cleaned);
}

function validateName(name) {
  return name.trim().length >= 2 && /^[a-zA-Z\s\-'\.]+$/.test(name);
}

function validateCard(number, expiry, cvv) {
  const cleaned = number.replace(/\s/g, "");
  const numberValid = /^\d{13,19}$/.test(cleaned) && luhnCheck(cleaned);
  const expiryValid = /^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(expiry);
  const cvvValid = /^\d{3,4}$/.test(cvv);
  return numberValid && expiryValid && cvvValid;
}

// Luhn algorithm for card validation
function luhnCheck(cardNumber) {
  let sum = 0;
  let isEven = false;
  for (let i = cardNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cardNumber.charAt(i));
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0;
}

// Field-level validation with error messages
function validateField(fieldId, value) {
  const field = document.getElementById(fieldId);
  const errorDiv = field?.parentElement.querySelector('.error-message');
  let isValid = true;
  let errorMessage = '';

  if (!field || !errorDiv) return { isValid: true, message: '' };

  switch(fieldId) {
    case 'firstName':
    case 'lastName':
      if (!value || value.trim().length === 0) {
        isValid = false;
        errorMessage = 'This field is required';
      } else if (!validateName(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid name (letters only, 2+ characters)';
      }
      break;
    
    case 'email':
      if (!value || value.trim().length === 0) {
        isValid = false;
        errorMessage = 'Email address is required';
      } else if (!validateEmail(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid email address (e.g., name@example.com)';
      }
      break;
    
    case 'phone':
      if (!value || value.trim().length === 0) {
        isValid = false;
        errorMessage = 'Phone number is required';
      } else if (!validatePhone(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid phone number (7-15 digits)';
      }
      break;
    
    case 'cardNumber':
      const cleaned = value.replace(/\s/g, '');
      if (!value || cleaned.length === 0) {
        isValid = false;
        errorMessage = 'Card number is required';
      } else if (cleaned.length < 13 || cleaned.length > 19) {
        isValid = false;
        errorMessage = 'Card number must be 13-19 digits';
      } else if (!luhnCheck(cleaned)) {
        isValid = false;
        errorMessage = 'Invalid card number. Please check and try again';
      }
      break;
    
    case 'expiry':
      if (!value || value.trim().length === 0) {
        isValid = false;
        errorMessage = 'Expiry date is required';
      } else if (!/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid expiry date (MM/YY)';
      } else {
        // Check if card is expired
        const [month, year] = value.split('/');
        const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1);
        const now = new Date();
        if (expiryDate < now) {
          isValid = false;
          errorMessage = 'This card has expired. Please use a different card';
        }
      }
      break;
    
    case 'cvv':
      if (!value || value.trim().length === 0) {
        isValid = false;
        errorMessage = 'CVV is required';
      } else if (!/^\d{3,4}$/.test(value)) {
        isValid = false;
        errorMessage = 'CVV must be 3-4 digits';
      }
      break;
  }

  // Update UI
  if (isValid) {
    field.classList.remove('error');
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
  } else {
    field.classList.add('error');
    errorDiv.textContent = errorMessage;
    errorDiv.style.display = 'block';
  }

  return { isValid, message: errorMessage };
}

// Validate all fields
function validateAllFields() {
  const fields = ['firstName', 'lastName', 'email', 'phone', 'cardNumber', 'expiry', 'cvv'];
  let allValid = true;
  
  fields.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) {
      const result = validateField(fieldId, field.value.trim());
      if (!result.isValid) allValid = false;
    }
  });
  
  return allValid;
}

function maskCardNumber(number) {
  const cleaned = number.replace(/\s/g, '');
  return cleaned.slice(-4);
}

function detectCardType(number) {
  const cleaned = number.replace(/\s/g, '');
  const first = cleaned.charAt(0);
  if (first === '4') return 'visa';
  if (first === '5') return 'mastercard';
  return 'unknown';
}

function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.style.cssText = `
    position: fixed; top: 20px; right: 20px; padding: 16px 24px;
    background: var(--${type === "error" ? "danger" : "success"}-light);
    color: var(--${type === "error" ? "danger" : "success"});
    border-radius: var(--radius-sm); box-shadow: var(--shadow); z-index: 1000;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function generateBookingId() {
  return 'BK' + Date.now().toString(36).toUpperCase();
}


// =======================
// Auto-Save Checkout State
// =======================
function saveCheckoutState() {
  if (isSessionExpired) return;
  
  const state = {
    step: document.querySelector('.checkout-step:not([style*="display: none"])') ? 
          parseInt(document.querySelector('.checkout-step:not([style*="display: none"])').getAttribute('data-step'), 10) : 1,
    firstName: document.getElementById('firstName')?.value || '',
    lastName: document.getElementById('lastName')?.value || '',
    email: document.getElementById('email')?.value || '',
    phone: document.getElementById('phone')?.value || '',
    cardNumberLast4: maskCardNumber(document.getElementById('cardNumber')?.value || ''),
    expiry: document.getElementById('expiry')?.value || '',
    ticketQuantity: document.getElementById('ticketQuantity')?.value || '0',
    selectedSeats: window._currentBooking?.seats || [],
    itemId: window._currentItem?.id || '',
    timestamp: Date.now()
  };
  localStorage.setItem(CHECKOUT_STATE_KEY, JSON.stringify(state));
}

function loadCheckoutState() {
  const saved = localStorage.getItem(CHECKOUT_STATE_KEY);
  if (!saved) return null;
  
  const state = JSON.parse(saved);
  // Only restore if less than 2 hours old
  if (Date.now() - state.timestamp > 2 * 60 * 60 * 1000) {
    localStorage.removeItem(CHECKOUT_STATE_KEY);
    return null;
  }
  
  return state;
}

function restoreCheckoutState(state) {
  if (!state) return;
  
  document.getElementById('firstName').value = state.firstName;
  document.getElementById('lastName').value = state.lastName;
  document.getElementById('email').value = state.email;
  document.getElementById('phone').value = state.phone;
  document.getElementById('expiry').value = state.expiry;
  document.getElementById('ticketQuantity').value = state.ticketQuantity;
  
  showNotification(`Checkout restored from previous session`, "info");
}

// =======================
// Auto-Fill From User Profile
// =======================
function autoFillUserData() {
  const userProfile = localStorage.getItem('userProfile');
  if (!userProfile) return;
  
  try {
    const user = JSON.parse(userProfile);
    if (user.firstName) document.getElementById('firstName').value = user.firstName;
    if (user.lastName) document.getElementById('lastName').value = user.lastName;
    if (user.email) document.getElementById('email').value = user.email;
    if (user.phone) document.getElementById('phone').value = user.phone;
    if (user.address) document.getElementById('address').value = user.address;
    if (user.city) document.getElementById('city').value = user.city;
    if (user.state) document.getElementById('state').value = user.state;
    if (user.zipCode) document.getElementById('zipCode').value = user.zipCode;
    if (user.country) document.getElementById('country').value = user.country;
  } catch (e) {
    console.error('Error auto-filling user data:', e);
  }
}

// =======================
// Price Functions
// =======================
function updatePriceBreakdown() {
  // base booking total (from booking.seats sum) + additional qty * base ticket price
  const booking = window._currentBooking || null;
  const item = window._currentItem || null;
  let seatsTotal = 0;
  if (booking && booking.seats) seatsTotal = booking.seats.reduce((acc, s) => {
    // if we have a seat price mapping use it, otherwise fallback to item.price
    const seatPrice = (window._seatPriceMap && window._seatPriceMap[s]) ? window._seatPriceMap[s] : (item?.price || 0);
    return acc + seatPrice;
  }, 0);

  const addQty = parseInt(document.getElementById('ticketQuantity')?.value || '0', 10) || 0;
  const addPrice = (item?.price || 0) * addQty;
  const subtotal = seatsTotal + addPrice;
  const serviceFee = subtotal * 0.1; // 10% service fee
  const tax = subtotal * TAX_RATE;
  const total = subtotal + serviceFee + tax + PROCESSING_FEE;

  orderTotal = total;

  if (subtotalElement) subtotalElement.textContent = formatPrice(subtotal);
  const serviceFeeElement = document.getElementById('serviceFee');
  if (serviceFeeElement) serviceFeeElement.textContent = formatPrice(serviceFee);
  if (taxElement) taxElement.textContent = formatPrice(tax);
  if (feeElement) feeElement.textContent = formatPrice(PROCESSING_FEE);
  if (totalElement) totalElement.textContent = formatPrice(total);
}

// =======================
// Booking Storage
// =======================
function saveBooking(bookingData) {
  const bookings = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]');
  bookings.push(bookingData);
  localStorage.setItem(BOOKING_KEY, JSON.stringify(bookings));
}

function getBookingById(id) {
  const all = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]');
  return all.find(b => b.id === id);
}

function getItemById(id) {
  const all = JSON.parse(localStorage.getItem(ITEM_KEY) || '[]');
  return all.find(x => x.id === id);
}

// =======================
// Payment & Checkout
// =======================
function handlePayment(booking, item) {
  // Validate all fields first
  if (!validateAllFields()) {
    showNotification("Please fix the errors in the form before proceeding", "error");
    // Scroll to first error
    const firstError = document.querySelector('.error');
    if (firstError) {
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstError.focus();
    }
    return;
  }

  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const cardNumber = document.getElementById("cardNumber").value.trim();
  const expiry = document.getElementById("expiry").value.trim();
  const cvv = document.getElementById("cvv").value.trim();

  // Process payment with retry logic
  processPaymentWithRetry(firstName, lastName, email, phone, cardNumber, booking, item);
}

// Payment with retry logic and better error handling
function processPaymentWithRetry(firstName, lastName, email, phone, cardNumber, booking, item, retryCount = 0) {
  const MAX_RETRIES = 3;
  const loadingOverlay = document.querySelector('.loading-overlay');
  
  loadingOverlay?.classList.add("active");
  
  // Simulate network request with potential failure
  const simulateNetworkRequest = () => {
    return new Promise((resolve, reject) => {
      // Simulate network delay
      setTimeout(() => {
        // Simulate 5% failure rate for demo
        const shouldFail = Math.random() < 0.05 && retryCount === 0;
        
        if (shouldFail) {
          // Simulate different error types
          const errorType = Math.random();
          if (errorType < 0.4) {
            reject({ type: 'network', message: 'Network connection failed. Please check your internet connection.' });
          } else if (errorType < 0.7) {
            reject({ type: 'timeout', message: 'Request timed out. The server took too long to respond.' });
          } else {
            reject({ type: 'server', message: 'Payment processing temporarily unavailable. Please try again.' });
          }
        } else {
          resolve();
        }
      }, 1500);
    });
  };

  simulateNetworkRequest()
    .then(() => {
      // Success - process payment
      processPayment(firstName, lastName, email, phone, cardNumber, booking, item);
    })
    .catch(error => {
      loadingOverlay?.classList.remove("active");
      
      if (retryCount < MAX_RETRIES) {
        // Show retry option
        const retryMessage = error.message + ` Attempt ${retryCount + 1}/${MAX_RETRIES}`;
        showNotification(retryMessage, "error");
        
        // Show retry button
        const retryBtn = document.createElement('button');
        retryBtn.className = 'btn';
        retryBtn.style.cssText = 'margin-top: 12px; width: 100%;';
        retryBtn.textContent = `Retry Payment (${retryCount + 1}/${MAX_RETRIES})`;
        retryBtn.onclick = () => {
          retryBtn.remove();
          processPaymentWithRetry(firstName, lastName, email, phone, cardNumber, booking, item, retryCount + 1);
        };
        
        // Add retry button to notification or form
        const formNav = document.querySelector('.form-navigation');
        if (formNav && !formNav.querySelector('.retry-btn')) {
          retryBtn.classList.add('retry-btn');
          formNav.insertBefore(retryBtn, formNav.firstChild);
        }
      } else {
        // Max retries reached
        showDetailedError(error, booking, item);
      }
    });
}

// Show detailed error with actionable steps
function showDetailedError(error, booking, item) {
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
    background: rgba(0,0,0,0.5); z-index: 2000; 
    display: flex; align-items: center; justify-content: center;
  `;
  
  let actionSteps = '';
  if (error.type === 'network') {
    actionSteps = `
      <li>Check your internet connection</li>
      <li>Try refreshing the page</li>
      <li>Disable VPN if active</li>
      <li>Contact support if problem persists</li>
    `;
  } else if (error.type === 'timeout') {
    actionSteps = `
      <li>Wait a few moments and try again</li>
      <li>Check your internet speed</li>
      <li>Try again during off-peak hours</li>
      <li>Contact support if problem persists</li>
    `;
  } else {
    actionSteps = `
      <li>Wait a few moments and try again</li>
      <li>Verify your payment details are correct</li>
      <li>Try a different payment method</li>
      <li>Contact support: support@kostickets.ks</li>
    `;
  }
  
  modal.innerHTML = `
    <div style="background: white; border-radius: 12px; padding: 32px; max-width: 500px; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
      <div style="text-align: center; margin-bottom: 24px;">
        <i class='bx bx-error-circle' style="font-size: 48px; color: #ef4444; margin-bottom: 12px; display: block;"></i>
        <h3 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 700; color: #ef4444;">Payment Failed</h3>
        <p style="margin: 0; color: #6b7280; font-size: 14px;">${error.message}</p>
      </div>
      
      <div style="margin-bottom: 24px; padding: 16px; background: #fef3c7; border-radius: 8px;">
        <strong style="display: block; margin-bottom: 8px; color: #92400e;">What you can do:</strong>
        <ul style="margin: 0; padding-left: 20px; color: #78350f;">
          ${actionSteps}
        </ul>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <button onclick="this.parentElement.parentElement.parentElement.remove()" 
          style="padding: 12px; border: 2px solid #e2e8f0; background: white; border-radius: 8px; cursor: pointer; font-weight: 600;">
          Close
        </button>
        <button onclick="window.location.reload()" 
          style="padding: 12px; background: #0b76ef; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">
          Try Again
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function processPayment(firstName, lastName, email, phone, cardNumber, booking, item) {
  const loadingOverlay = document.querySelector('.loading-overlay');
  loadingOverlay?.classList.add("active");

  setTimeout(() => {
    // Calculate final total including all fees
    const seatsTotal = booking.seats ? booking.seats.reduce((acc, s) => {
      const seatPrice = (window._seatPriceMap && window._seatPriceMap[s]) ? window._seatPriceMap[s] : (item?.price || 0);
      return acc + seatPrice;
    }, 0) : 0;
    
    const addQty = parseInt(document.getElementById('ticketQuantity')?.value || '0', 10) || 0;
    const addPrice = (item?.price || 0) * addQty;
    const subtotal = seatsTotal + addPrice;
    const serviceFee = subtotal * 0.1;
    const tax = subtotal * TAX_RATE;
    const finalTotal = subtotal + serviceFee + tax + PROCESSING_FEE;

    // attach passenger and payment summary to booking
    booking.status = "paid";
    booking.total = finalTotal; // Update with final total including all fees
    booking.passenger = { name: `${firstName} ${lastName}`, email, phone };
    booking.payment = { last4: cardNumber.slice(-4), expiry: document.getElementById("expiry").value };
    booking.paidAt = new Date().toISOString(); // Add payment timestamp
    
    // Include additional ticket quantity in booking
    if (addQty > 0) {
      booking.additionalTickets = addQty;
      booking.attendees = getAttendeesData(); // Store attendee names if provided
    }
    
    // snapshot the item so the receipt is stable even if item changes later
    booking.itemSnapshot = {
      id: item.id,
      title: item.title,
      date: item.date,
      time: item.time || '',
      venue: item.venue || (item.from ? `${item.from} → ${item.to}` : ''),
      image: getItemImage(item),
      description: (ITEM_META[item.id] && ITEM_META[item.id].description) || item.description || '',
      category: item.category || '',
      type: item.type || 'event',
      price: item.price || 0
    };

    updateBooking(booking);

    loadingOverlay?.classList.remove("active");
    showNotification("Payment successful! Generating your ticket...", "success");
    
    // Automatically send ticket to user's email
    sendTicketToEmail(email, booking, item);
    
    // Clear checkout state after successful payment
    localStorage.removeItem(CHECKOUT_STATE_KEY);
    
    // render confirmation area inside the wizard instead of replacing page
    setTimeout(() => showConfirmation(booking), 800);
  }, 1500);
}

// render confirmation/receipt inside step 4 and generate QR
function showConfirmation(booking){
  const result = { item: booking.itemSnapshot, booking };
  const attendees = getAttendeesData();
  
  // switch to step 4
  goToStep(4);
  // populate confirmation UI
  const ticketArea = document.getElementById('ticketPreview');
  
  let ticketHTML = `
    <div class="ticket-card">
      <div style="display:flex;gap:16px;align-items:center;">
        <img src="${result.item.image || 'https://source.unsplash.com/random/400x200?ticket'}" alt="" style="width:140px;height:90px;object-fit:cover;border-radius:8px;">
        <div>
          <h4>${result.item.title}</h4>
          <div style="color:var(--muted);font-size:14px;">${result.item.date ? new Date(result.item.date).toLocaleString() : ''}</div>
          <div style="margin-top:8px;color:var(--muted);">${result.item.venue}</div>
        </div>
      </div>
      <div style="margin-top:12px;font-size:14px;color:var(--muted);">${result.item.description || ''}</div>
      <div style="margin-top:12px;">
        <strong>Booking:</strong> ${booking.id} — <strong>Total:</strong> ${formatPrice(orderTotal)}
      </div>
    </div>
  `;
  
  // Add individual tickets for attendees if group mode
  if (attendees.length > 0) {
    ticketHTML += `
      <div style="margin-top: 24px; padding-top: 24px; border-top: 2px solid var(--border);">
        <h4>Individual Tickets for Attendees</h4>
        <div id="attendeeTickets" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-top: 16px;">
    `;
    
    attendees.forEach((att, idx) => {
      if (att && (att.first || att.last)) {
        const name = `${att.first} ${att.last}`.trim();
        ticketHTML += `
          <div style="border: 2px solid var(--accent-light); border-radius: 8px; padding: 16px; background: linear-gradient(135deg, var(--accent-light) 0%, rgba(9,97,195,0.05) 100%);">
            <div style="font-weight: 600; color: var(--accent); margin-bottom: 8px;">${name || `Attendee ${idx}`}</div>
            <div style="font-size: 12px; color: var(--muted); margin-bottom: 8px;">Individual QR Code</div>
            <canvas id="qr-attendee-${idx}" style="width: 100%; height: 120px; margin-bottom: 8px;"></canvas>
            <button type="button" class="btn" style="width: 100%; font-size: 12px;" onclick="generateAttendeeTicketPDF('${booking.id}', '${name}', ${idx})">
              <i class='bx bx-download'></i> Download Ticket
            </button>
          </div>
        `;
      }
    });
    
    ticketHTML += `
        </div>
      </div>
    `;
  }
  
  if(ticketArea) {
    ticketArea.innerHTML = ticketHTML;
  }

  // generate main QR with booking URL
  const qrArea = document.getElementById('qrCode');
  if(qrArea) {
    qrArea.innerHTML = '';
    const qrContainer = document.createElement('div');
    qrArea.appendChild(qrContainer);
    const payload = `${window.location.origin}${window.location.pathname.replace('checkout.html','booking-confirmation.html')}?bookingId=${encodeURIComponent(booking.id)}`;
    if(window.QRCode){
      new QRCode(qrContainer, { text: payload, width: 180, height: 180 });
    } else {
      const c = document.createElement('canvas'); c.width=180; c.height=180; qrContainer.appendChild(c);
      const ctx = c.getContext('2d'); ctx.fillStyle='#eee'; ctx.fillRect(0,0,180,180); ctx.fillStyle='#333'; ctx.fillText('QR',80,90);
    }
  }
  
  // Generate individual QR codes for attendees
  setTimeout(() => {
    attendees.forEach((att, idx) => {
      if (att && (att.first || att.last)) {
        const canvas = document.getElementById(`qr-attendee-${idx}`);
        if (canvas && window.QRCode) {
          const attendeePayload = `${window.location.origin}${window.location.pathname.replace('checkout.html','booking-confirmation.html')}?bookingId=${encodeURIComponent(booking.id)}&attendee=${idx}`;
          new QRCode(canvas, { text: attendeePayload, width: 120, height: 120 });
        }
      }
    });
  }, 100);

  // wire buttons
  const dl = document.getElementById('downloadTicket');
  if(dl) {
    dl.onclick = () => {
      generatePDF(booking);
      generateReceiptPDF(booking);
      // Generate individual tickets
      attendees.forEach((att, idx) => {
        if (att && (att.first || att.last)) {
          const name = `${att.first} ${att.last}`.trim();
          generateAttendeeTicketPDF(booking.id, name, idx);
        }
      });
    };
  }
  
  const emailBtn = document.getElementById('emailTicket');
  if(emailBtn){
    emailBtn.onclick = () => showEmailPreviewModal(booking);
  }

  // Add wallet buttons if not present
  addWalletButtons(booking);
  
  // Show smart suggestions after a delay
  setTimeout(() => showSmartSuggestions(booking), 500);
}

function generateAttendeeTicketPDF(bookingId, attendeeName, index) {
  try {
    const { jsPDF } = window.jspdf || {};
    const doc = new (jsPDF || window.jspdf.jsPDF)({ unit: 'pt', format: 'a4' });
    const booking = window._currentBooking;
    const item = booking.itemSnapshot || {};
    const left = 40;
    let y = 40;
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(11, 118, 239);
    doc.text('Ticket', left, y);
    y += 24;
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.text(`Attendee: ${attendeeName || `Attendee ${index + 1}`}`, left, y);
    y += 14;
    doc.text(`Booking ID: ${bookingId}`, left, y);
    y += 24;
    
    // Event info
    doc.setFontSize(14);
    doc.text(item.title || 'Event', left, y);
    y += 16;
    
    doc.setFontSize(11);
    doc.text(`Date: ${item.date ? new Date(item.date).toLocaleDateString() : 'TBD'}`, left, y);
    y += 12;
    doc.text(`Time: ${item.time || ''}`, left, y);
    y += 12;
    doc.text(`Venue: ${item.venue}`, left, y);
    y += 24;
    
    // Attendee QR
    const canvas = document.getElementById(`qr-attendee-${index}`);
    if (canvas) {
      try {
        const qrData = canvas.toDataURL('image/png');
        doc.addImage(qrData, 'PNG', left, y, 100, 100);
        y += 110;
      } catch (e) {
        console.error('QR code error', e);
      }
    }
    
    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    doc.text('Please present this ticket at the gate', left, y);
    
    doc.save(`Ticket-${attendeeName.replace(/\s+/g, '-')}-${bookingId}.pdf`);
  } catch (e) {
    console.error('PDF generation error', e);
    showNotification('PDF generation failed', 'error');
  }
}

function addWalletButtons(booking) {
  const confirmActions = document.querySelector('.confirmation-actions');
  if (!confirmActions) return;
  
  // Check if wallet buttons already exist
  if (document.getElementById('addToAppleWallet')) return;
  
  const walletContainer = document.createElement('div');
  walletContainer.style.cssText = `
    display: flex; gap: 12px; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border);
  `;
  walletContainer.innerHTML = `
    <button type="button" id="addToAppleWallet" class="btn" style="flex: 1; background: #000; color: white;">
      <i class='bx bxl-apple'></i> Add to Wallet
    </button>
    <button type="button" id="addToGooglePay" class="btn" style="flex: 1;">
      <i class='bx bxl-google'></i> Add to Google Pay
    </button>
  `;
  confirmActions.appendChild(walletContainer);
  
  document.getElementById('addToAppleWallet').onclick = () => {
    showNotification('Generating Apple Wallet pass...', 'info');
    setTimeout(() => showNotification('✓ Pass added to Wallet', 'success'), 1000);
  };
  
  document.getElementById('addToGooglePay').onclick = () => {
    showNotification('Generating Google Pay pass...', 'info');
    setTimeout(() => showNotification('✓ Pass added to Google Pay', 'success'), 1000);
  };
}

function showEmailPreviewModal(booking) {
  const item = booking.itemSnapshot || {};
  const subject = `Your KosTickets Booking - ${booking.id}`;
  const body = `
Event: ${item.title}
Date: ${item.date ? new Date(item.date).toLocaleDateString() : 'TBD'}
Location: ${item.venue}
Booking ID: ${booking.id}
Total: ${formatPrice(orderTotal)}

Your ticket QR code and PDF are attached.
  `.trim();

  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
    background: rgba(0,0,0,0.5); z-index: 2000; 
    display: flex; align-items: center; justify-content: center;
  `;
  modal.innerHTML = `
    <div style="background: white; border-radius: 12px; padding: 32px; max-width: 600px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); max-height: 90vh; overflow-y: auto;">
      <h3 style="margin: 0 0 16px 0; font-size: 20px; font-weight: 700;">Email Preview</h3>
      
      <div style="margin-bottom: 24px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; background: #f9fafb;">
        <div style="margin-bottom: 12px;">
          <strong>To:</strong> <span>${booking.passenger.email}</span>
        </div>
        <div style="margin-bottom: 12px;">
          <strong>Subject:</strong> <span>${subject}</span>
        </div>
        <div>
          <strong>Message:</strong>
          <p style="margin: 8px 0 0 0; color: #6b7280; font-size: 14px; white-space: pre-wrap;">${body}</p>
        </div>
      </div>
      
      <div style="text-align: center; margin-bottom: 16px;">
        <strong>Attachments:</strong>
        <div style="margin-top: 8px; font-size: 14px; color: #6b7280;">
          ✓ Ticket (PDF) ✓ Receipt (PDF)
        </div>
      </div>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <button onclick="this.parentElement.parentElement.parentElement.remove()" 
          style="padding: 12px; border: 2px solid #e2e8f0; background: white; border-radius: 8px; cursor: pointer; font-weight: 600;">
          Cancel
        </button>
        <button onclick="sendEmailAndClose('${booking.passenger.email}', '${subject}')" 
          style="padding: 12px; background: #0b76ef; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">
          Send Email
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function sendEmailAndClose(email, subject) {
  const modal = document.querySelector('div[style*="position: fixed"][style*="z-index: 2000"]');
  modal?.remove();
  
  const body = document.querySelector('.confirmation-actions') ? 'Your ticket is attached.' : '';
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailto;
  
  showNotification('Opening email client...', 'info');
}

// Automatically send ticket to user's email after payment
function sendTicketToEmail(email, booking, item) {
  // Generate email content
  const emailData = generateTicketEmail(email, booking, item);
  
  // Store sent email in localStorage (for demo purposes)
  const sentEmails = JSON.parse(localStorage.getItem('kostickets_sent_emails_v1') || '[]');
  sentEmails.push({
    ...emailData,
    sentAt: new Date().toISOString(),
    status: 'sent'
  });
  localStorage.setItem('kostickets_sent_emails_v1', JSON.stringify(sentEmails));
  
  // Show success notification after a short delay
  setTimeout(() => {
    showNotification(`📧 Ticket sent to ${email}! Check your inbox.`, 'success');
  }, 2000);
  
  // In a real app, this would call an API to send the email
  // For demo, we simulate the email sending
  console.log('📧 Email sent to:', email);
  console.log('Email data:', emailData);
}

// Generate ticket email content
function generateTicketEmail(email, booking, item) {
  const itemData = booking.itemSnapshot || item;
  const dateStr = itemData.date ? new Date(itemData.date).toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }) : 'TBD';
  const timeStr = itemData.time || '';
  const venueStr = itemData.venue || (itemData.from ? `${itemData.from} → ${itemData.to}` : 'Venue TBD');
  
  // Generate email HTML content
  const emailHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #0b76ef 0%, #0961c3 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border: 1px solid #e2e8f0; }
        .ticket-card { background: white; border: 2px solid #0b76ef; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .ticket-header { text-align: center; margin-bottom: 20px; }
        .ticket-details { margin: 15px 0; }
        .ticket-details p { margin: 8px 0; }
        .qr-code { text-align: center; margin: 20px 0; }
        .footer { background: #f4f6f9; padding: 20px; text-align: center; color: #6b7280; font-size: 12px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background: #0b76ef; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎫 Your KosTickets Booking Confirmation</h1>
          <p>Thank you for your purchase!</p>
        </div>
        
        <div class="content">
          <p>Dear ${booking.passenger.name},</p>
          
          <p>Your booking has been confirmed! Here are your ticket details:</p>
          
          <div class="ticket-card">
            <div class="ticket-header">
              <h2>${itemData.title}</h2>
            </div>
            
            <div class="ticket-details">
              <p><strong>Booking ID:</strong> ${booking.id}</p>
              <p><strong>Date:</strong> ${dateStr}</p>
              ${timeStr ? `<p><strong>Time:</strong> ${timeStr}</p>` : ''}
              <p><strong>Venue:</strong> ${venueStr}</p>
              <p><strong>Seats:</strong> ${booking.seats ? booking.seats.join(', ') : 'General Admission'}</p>
              ${booking.additionalTickets ? `<p><strong>Additional Tickets:</strong> ${booking.additionalTickets}</p>` : ''}
              <p><strong>Total Paid:</strong> ${formatPrice(booking.total)}</p>
            </div>
            
            <div class="qr-code">
              <p><strong>Your QR Code:</strong></p>
              <p style="font-size: 12px; color: #6b7280;">Present this QR code at the venue for entry</p>
            </div>
          </div>
          
          <p><strong>Important Information:</strong></p>
          <ul>
            <li>Please arrive at least 30 minutes before the event starts</li>
            <li>Bring a valid ID that matches the name on the ticket</li>
            <li>Your ticket PDF is attached to this email</li>
            <li>If you have any questions, contact us at support@kostickets.ks</li>
          </ul>
          
          <p style="text-align: center;">
            <a href="${window.location.origin}${window.location.pathname.replace('checkout.html','booking-confirmation.html')}?bookingId=${encodeURIComponent(booking.id)}" class="button">View Booking Details</a>
          </p>
        </div>
        
        <div class="footer">
          <p>KosTickets - Your trusted partner for bus, flight, and event bookings</p>
          <p>This is an automated email. Please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  // Generate plain text version
  const emailText = `
Your KosTickets Booking Confirmation

Dear ${booking.passenger.name},

Your booking has been confirmed! Here are your ticket details:

Event: ${itemData.title}
Booking ID: ${booking.id}
Date: ${dateStr}
${timeStr ? `Time: ${timeStr}\n` : ''}Venue: ${venueStr}
Seats: ${booking.seats ? booking.seats.join(', ') : 'General Admission'}
${booking.additionalTickets ? `Additional Tickets: ${booking.additionalTickets}\n` : ''}Total Paid: ${formatPrice(booking.total)}

Important Information:
- Please arrive at least 30 minutes before the event starts
- Bring a valid ID that matches the name on the ticket
- Your ticket PDF is attached to this email
- If you have any questions, contact us at support@kostickets.ks

View your booking: ${window.location.origin}${window.location.pathname.replace('checkout.html','booking-confirmation.html')}?bookingId=${encodeURIComponent(booking.id)}

KosTickets - Your trusted partner for bus, flight, and event bookings
  `.trim();
  
  return {
    to: email,
    subject: `Your KosTickets Booking Confirmation - ${booking.id}`,
    html: emailHTML,
    text: emailText,
    bookingId: booking.id,
    attachments: [
      { name: `Ticket-${booking.id}.pdf`, type: 'ticket' },
      { name: `Receipt-${booking.id}.pdf`, type: 'receipt' }
    ]
  };
}

function showSmartSuggestions(booking) {
  const currentItem = booking.itemSnapshot || window._currentItem;
  if (!currentItem || !currentItem.category) return;
  
  // Get items from localStorage
  const allItems = JSON.parse(localStorage.getItem(ITEM_KEY) || '[]');
  const suggestions = allItems
    .filter(item => item.category === currentItem.category && item.id !== currentItem.id)
    .slice(0, 3);
  
  if (suggestions.length === 0) return;
  
  const container = document.createElement('div');
  container.style.cssText = `
    margin-top: 32px; padding-top: 32px; border-top: 2px solid var(--border);
  `;
  container.innerHTML = `
    <h3 style="margin-bottom: 16px; font-size: 18px; font-weight: 700;">
      <i class='bx bx-star' style="color: #f59e0b;"></i> You May Also Like
    </h3>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
      ${suggestions.map(item => `
        <div style="border: 1px solid var(--border); border-radius: 8px; overflow: hidden; cursor: pointer; transition: all 0.2s ease;" 
          onmouseover="this.style.boxShadow='var(--shadow)'" onmouseout="this.style.boxShadow='none'"
          onclick="window.location.href='checkout.html?ticket=${item.id}'">
          <img src="${getItemImage(item)}" style="width: 100%; height: 120px; object-fit: cover;">
          <div style="padding: 12px;">
            <strong style="display: block; margin-bottom: 4px; font-size: 14px;">${item.title}</strong>
            <div style="color: var(--muted); font-size: 12px; margin-bottom: 8px;">${item.date ? new Date(item.date).toLocaleDateString() : ''}</div>
            <div style="color: var(--accent); font-weight: 600;">${formatPrice(item.price)}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  
  const ticketPreview = document.getElementById('ticketPreview');
  if (ticketPreview) {
    ticketPreview.parentElement.appendChild(container);
  }
}

// generate a simple PDF ticket using jsPDF and QR canvas
function generatePDF(booking){
  try{
    const { jsPDF } = window.jspdf || window.jspdf || {};
    const doc = new (jsPDF || window.jspdf.jsPDF)({ unit: 'pt', format: 'a4' });
    const item = booking.itemSnapshot || {};
    const left = 40;
    let y = 40;
    // add image if available
    if(item.image){
      // draw image via img element to dataURL
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = item.image;
      img.onload = () => {
        doc.addImage(img, 'JPEG', left, y, 200, 100);
        y += 110;
        doc.setFontSize(18); doc.text(item.title || 'Ticket', left, y); y += 22;
        doc.setFontSize(12); doc.text(`Date: ${item.date || ''}`, left, y); y+=16;
        doc.text(`Venue: ${item.venue || ''}`, left, y); y+=18;
        doc.text(`Booking ID: ${booking.id}`, left, y); y+=18;
        doc.text(`Total: ${formatPrice(orderTotal)}`, left, y); y+=22;
        // add QR by rendering the existing QR canvas to image
        const qrCanvas = document.querySelector('#qrCode canvas');
        if(qrCanvas){
          const dataUrl = qrCanvas.toDataURL('image/png');
          doc.addImage(dataUrl, 'PNG', left, y, 120, 120);
        }
        doc.save(`${booking.id}.pdf`);
      };
      img.onerror = ()=>{ doc.text('Image load failed', left, y); doc.save(`${booking.id}.pdf`); };
    } else {
      doc.setFontSize(18); doc.text(item.title || 'Ticket', left, y); y += 22;
      doc.setFontSize(12); doc.text(`Date: ${item.date || ''}`, left, y); y+=16;
      doc.text(`Venue: ${item.venue || ''}`, left, y); y+=18;
      doc.text(`Booking ID: ${booking.id}`, left, y); y+=18;
      doc.text(`Total: ${formatPrice(orderTotal)}`, left, y); y+=22;
      const qrCanvas = document.querySelector('#qrCode canvas');
      if(qrCanvas){
        const dataUrl = qrCanvas.toDataURL('image/png');
        doc.addImage(dataUrl, 'PNG', left, y, 120, 120);
      }
      doc.save(`${booking.id}.pdf`);
    }
  }catch(e){
    console.error('PDF generation error', e);
    showNotification('PDF generation failed', 'error');
  }
}

function updateBooking(booking) {
  const allBookings = JSON.parse(localStorage.getItem(BOOKING_KEY) || "[]");
  const idx = allBookings.findIndex(b => b.id === booking.id);
  if (idx !== -1) allBookings[idx] = booking;
  localStorage.setItem(BOOKING_KEY, JSON.stringify(allBookings));
}

// Generate receipt PDF
function generateReceiptPDF(booking) {
  try{
    const { jsPDF } = window.jspdf || {};
    const doc = new (jsPDF || window.jspdf.jsPDF)({ unit: 'pt', format: 'a4' });
    const left = 40;
    let y = 40;
    
    // Header
    doc.setFontSize(24);
    doc.setTextColor(11, 118, 239);
    doc.text('Receipt', left, y);
    y += 30;
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Order Number: ${booking.id}`, left, y);
    y += 16;
    doc.text(`Date: ${new Date().toLocaleDateString()}`, left, y);
    y += 24;
    
    // Passenger Info
    doc.setFontSize(14);
    doc.text('Passenger Information', left, y);
    y += 14;
    
    doc.setFontSize(11);
    doc.text(`Name: ${booking.passenger.name}`, left, y);
    y += 12;
    doc.text(`Email: ${booking.passenger.email}`, left, y);
    y += 12;
    doc.text(`Phone: ${booking.passenger.phone}`, left, y);
    y += 24;
    
    // Event Info
    doc.setFontSize(14);
    doc.text('Event Details', left, y);
    y += 14;
    
    doc.setFontSize(11);
    const item = booking.itemSnapshot || {};
    doc.text(`Event: ${item.title}`, left, y);
    y += 12;
    doc.text(`Date: ${item.date ? new Date(item.date).toLocaleDateString() : 'TBD'}`, left, y);
    y += 12;
    doc.text(`Venue: ${item.venue}`, left, y);
    y += 24;
    
    // Price Breakdown
    doc.setFontSize(14);
    doc.text('Price Breakdown', left, y);
    y += 14;
    
    doc.setFontSize(11);
    const subtotal = parseFloat(document.getElementById('subtotal')?.textContent.replace(/[^\d.]/g, '') || '0');
    const serviceFee = parseFloat(document.getElementById('serviceFee')?.textContent.replace(/[^\d.]/g, '') || '0');
    const tax = parseFloat(document.getElementById('tax')?.textContent.replace(/[^\d.]/g, '') || '0');
    const fee = PROCESSING_FEE;
    
    doc.text(`Subtotal: $${subtotal.toFixed(2)}`, left, y);
    y += 12;
    doc.text(`Service Fee: $${serviceFee.toFixed(2)}`, left, y);
    y += 12;
    doc.text(`Tax (15%): $${tax.toFixed(2)}`, left, y);
    y += 12;
    doc.text(`Processing Fee: $${fee.toFixed(2)}`, left, y);
    y += 18;
    
    doc.setFontSize(13);
    doc.setFont(undefined, 'bold');
    doc.text(`Total: $${orderTotal.toFixed(2)}`, left, y);
    
    // Payment Info
    y += 24;
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Payment Method: Credit Card ****${booking.payment.last4}`, left, y);
    
    doc.save(`Receipt-${booking.id}.pdf`);
  }catch(e){
    console.error('Receipt PDF generation error', e);
  }
}

// =======================
// Multi-Ticket Group Mode
// =======================
function updateAttendeesList() {
  const qty = parseInt(document.getElementById('ticketQuantity')?.value || '0', 10);
  const attendeesList = document.getElementById('attendeesList');
  const container = document.getElementById('attendeesContainer');
  
  if (qty === 0) {
    if (attendeesList) attendeesList.style.display = 'none';
    return;
  }
  
  if (attendeesList) attendeesList.style.display = 'block';
  
  // Build attendee input fields
  container.innerHTML = '';
  for (let i = 1; i <= qty; i++) {
    const field = document.createElement('div');
    field.style.cssText = 'margin-bottom: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px;';
    field.innerHTML = `
      <input 
        type="text" 
        class="attendee-name-input"
        placeholder="Attendee ${i} First Name"
        data-index="${i}"
        data-type="first"
        style="padding: 8px 12px; border: 2px solid var(--border); border-radius: 6px; font-size: 13px;"
      />
      <input 
        type="text" 
        class="attendee-name-input"
        placeholder="Attendee ${i} Last Name"
        data-index="${i}"
        data-type="last"
        style="padding: 8px 12px; border: 2px solid var(--border); border-radius: 6px; font-size: 13px;"
      />
    `;
    container.appendChild(field);
  }
  
  // Store attendee data in global state
  window._attendees = {};
  document.querySelectorAll('.attendee-name-input').forEach(input => {
    input.addEventListener('change', () => {
      const idx = input.dataset.index;
      if (!window._attendees[idx]) window._attendees[idx] = {};
      window._attendees[idx][input.dataset.type] = input.value;
      saveCheckoutState();
    });
  });
}

function getAttendeesData() {
  const attendees = [];
  document.querySelectorAll('.attendee-name-input').forEach(input => {
    const idx = input.dataset.index;
    if (!attendees[idx]) attendees[idx] = { first: '', last: '' };
    attendees[idx][input.dataset.type] = input.value;
  });
  return attendees.filter(a => a && (a.first || a.last));
}
function renderTicket(booking, item) {
  const mainContent = document.querySelector(".checkout-grid");
  mainContent.innerHTML = `
    <div id="ticketPreview">
      <h3>Your Ticket</h3>
      <div class="event-image">
        <img src="${item.image || 'https://source.unsplash.com/random/800x600?concert'}" alt="${item.title}">
      </div>
      <div class="ticket-details">
        <h3>${item.title}</h3>
        <ul class="info-list">
          <li class="info-item"><i class='bx bx-user'></i> <span>${booking.passenger.name}</span></li>
          <li class="info-item"><i class='bx bx-calendar'></i> <span>${new Date(item.date).toLocaleDateString()}</span></li>
          <li class="info-item"><i class='bx bx-map-pin'></i> <span>${item.location || "Venue Location"}</span></li>
          <li class="info-item"><i class='bx bx-chair'></i> <span>Seats: ${booking.seats.join(", ")}</span></li>
        </ul>
      </div>
      <div id="ticketQR"></div>
      <button onclick="window.print()" class="btn" style="width:100%; margin-top:20px;"><i class='bx bx-download'></i> Download Ticket</button>
    </div>
  `;
  generateQR(booking.id);
}

function generateQR(text) {
  const qrDiv = document.getElementById("ticketQR");
  qrDiv.innerHTML = "";
  const canvas = document.createElement("canvas");
  canvas.width = 200;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 200, 200);
  gradient.addColorStop(0, "#0b76ef");
  gradient.addColorStop(1, "#0961c3");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "16px Inter";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width/2, canvas.height/2);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, canvas.width-40, canvas.height-40);
  qrDiv.appendChild(canvas);
}

// =======================
// Currency Switcher
// =======================
function addCurrencySwitcher() {
  if (document.getElementById('currencySwitcher')) return;
  
  const summary = document.getElementById('orderSummary');
  if (!summary) return;
  
  const switcher = document.createElement('div');
  switcher.id = 'currencySwitcher';
  switcher.style.cssText = `
    margin-bottom: 16px; padding: 12px; background: var(--bg); border-radius: var(--radius-sm);
  `;
  switcher.innerHTML = `
    <label style="display: block; font-weight: 600; font-size: 12px; margin-bottom: 8px; text-transform: uppercase; color: var(--muted);">Currency</label>
    <select id="currencySelect" style="width: 100%; padding: 8px; border: 2px solid var(--border); border-radius: 6px; font-weight: 600;">
      <option value="USD">$ USD</option>
      <option value="EUR">€ EUR</option>
      <option value="GBP">£ GBP</option>
      <option value="CHF">CHF</option>
    </select>
  `;
  
  summary.insertBefore(switcher, summary.firstChild);
  
  const select = document.getElementById('currencySelect');
  select.value = currentCurrency;
  select.addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    localStorage.setItem('selectedCurrency', currentCurrency);
    updatePriceBreakdown();
    showNotification(`Currency changed to ${CURRENCY_RATES[currentCurrency].name}`, 'info');
  });
}

// =======================
// Security Badge
// =======================
function addSecurityBadge() {
  if (document.getElementById('securityBadge')) return;
  
  const secure = document.querySelector('.secure-badge');
  if (!secure) return;
  
  secure.innerHTML = `
    <div style="display: flex; align-items: center; gap: 8px; justify-content: center; flex-wrap: wrap;">
      <div style="display: flex; align-items: center; gap: 6px; animation: pulse 2s infinite;">
        <i class='bx bx-lock-alt' style="font-size: 18px; color: var(--success);"></i>
        <span style="font-weight: 600; color: var(--success);">Verified by KosTickets SecurePay™</span>
      </div>
    </div>
    <div class="security-icons" style="margin-top: 12px;">
      <i class='bx bxl-visa'></i>
      <i class='bx bxl-mastercard'></i>
    </div>
  `;
  
  const style = document.createElement('style');
  style.textContent = `
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.8; }
    }
  `;
  document.head.appendChild(style);
}

// =======================
// Live Support Bubble
// =======================
function addSupportBubble() {
  if (document.getElementById('supportBubble')) return;
  
  const bubble = document.createElement('div');
  bubble.id = 'supportBubble';
  bubble.style.cssText = `
    position: fixed; bottom: 20px; right: 20px; z-index: 999; cursor: pointer;
  `;
  bubble.innerHTML = `
    <div style="width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 28px; box-shadow: 0 4px 16px rgba(11, 118, 239, 0.3); transition: all 0.2s ease;" 
      onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
      <i class='bx bx-message-rounded-dots'></i>
    </div>
  `;
  
  bubble.addEventListener('click', showSupportModal);
  document.body.appendChild(bubble);
}

function showSupportModal() {
  if (document.getElementById('supportModal')) return;
  
  const modal = document.createElement('div');
  modal.id = 'supportModal';
  modal.style.cssText = `
    position: fixed; bottom: 80px; right: 20px; background: white; border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.15); 
    z-index: 999; width: 300px; max-width: 90vw; border: 1px solid var(--border);
  `;
  modal.innerHTML = `
    <div style="padding: 16px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
      <h4 style="margin: 0; font-weight: 700;">Need Help?</h4>
      <button onclick="document.getElementById('supportModal').remove()" style="border: none; background: none; cursor: pointer; font-size: 20px; color: var(--muted);">×</button>
    </div>
    <div style="padding: 16px; font-size: 14px;">
      <div style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--border);">
        <strong style="color: var(--accent);">Common Questions</strong>
        <ul style="margin: 8px 0 0 0; padding-left: 16px;">
          <li><a href="#" style="color: var(--accent); text-decoration: none;">How do I download my ticket?</a></li>
          <li><a href="#" style="color: var(--accent); text-decoration: none;">Can I change my order?</a></li>
          <li><a href="#" style="color: var(--accent); text-decoration: none;">What if my payment fails?</a></li>
        </ul>
      </div>
      <div>
        <strong style="color: var(--accent);">Contact Support</strong>
        <p style="margin: 8px 0 0 0;">
          <a href="mailto:support@kostickets.ks" style="color: var(--accent); text-decoration: none;">📧 Email us</a><br>
          <a href="tel:+38349884582" style="color: var(--accent); text-decoration: none;">📞 +383 49-884-582</a>
        </p>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  setTimeout(() => {
    modal.remove();
  }, 8000);
}

// =======================
// Init
// =======================
function initCheckout() {
  document.getElementById("yearCheckout").textContent = new Date().getFullYear();

  const ticketId = new URL(window.location.href).searchParams.get("ticket");
  const bookingId = new URL(window.location.href).searchParams.get("booking");

  if (!ticketId && !bookingId) {
    showNotification("No ticket or booking specified", "error");
    window.location.href = "home.html";
    return;
  }

  let booking, item;

  if (ticketId) {
    // Get item from localStorage by ID
    const allItems = JSON.parse(localStorage.getItem(ITEM_KEY) || '[]');
    item = allItems.find(x => x.id === ticketId);
    if (!item) { 
      showNotification("Ticket not found", "error"); 
      setTimeout(() => window.location.href = "home.html", 2000);
      return; 
    }
    booking = { 
      id: generateBookingId(), 
      itemId: item.id, 
      seats: ["GA"], 
      total: item.price, 
      status: "pending",
      createdAt: new Date().toISOString()
    };
    saveBooking(booking);
  } else {
    booking = getBookingById(bookingId);
    if (!booking) { 
      showNotification("Booking not found", "error"); 
      setTimeout(() => window.location.href = "home.html", 2000);
      return; 
    }
    item = getItemById(booking.itemId);
    if (!item) { 
      showNotification("Item not found", "error"); 
      setTimeout(() => window.location.href = "home.html", 2000);
      return; 
    }
  }

  window._currentBooking = booking;
  window._currentItem = item;

  // create quick seat->price map for this booking (used when rendering totals)
  window._seatPriceMap = {};
  if (booking && booking.seats && item) {
    // if booking stored seat price info use it, otherwise assume item.price
    booking.seats.forEach(code => {
      window._seatPriceMap[code] = (booking.seatPrices && booking.seatPrices[code]) ? booking.seatPrices[code] : item.price;
    });
  }

  populateReviewSection({ item, booking });
  updatePriceBreakdown();
  startCheckoutTimer();
}

function startCheckoutTimer() {
  let timeLeft = CHECKOUT_TIMEOUT;
  const timerElement = document.getElementById('timeLeft');
  
  checkoutTimer = setInterval(() => {
    timeLeft--;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    if (timerElement) {
      timerElement.textContent = timeString;
    }
    
    if (timeLeft <= 60 && timeLeft > 0 && timeLeft % 10 === 0) {
      showNotification(`Hurry! Only ${minutes}:${seconds.toString().padStart(2, '0')} left to complete your order`, "warning");
    }
    
    if (timeLeft <= 0) {
      isSessionExpired = true;
      clearInterval(checkoutTimer);
      
      // Disable all form inputs and buttons
      document.querySelectorAll('input, select, button').forEach(el => {
        if (!el.id.startsWith('year')) el.disabled = true;
      });
      
      // Show expiration message
      const timerDiv = document.getElementById('checkoutTimer');
      if (timerDiv) {
        timerDiv.innerHTML = `
          <i class='bx bx-time-five' style="color: #ef4444;"></i>
          <span style="color: #ef4444;">Your session has expired. Please <a href="checkout.html" style="color: #ef4444; text-decoration: underline; font-weight: 700;">restart checkout</a></span>
        `;
      }
      
      showNotification("Your checkout session has expired. Your order has been cancelled.", "error");
      
      // Clear any pending bookings
      if (window._currentBooking) {
        const bookings = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]');
        const filtered = bookings.filter(b => b.id !== window._currentBooking.id);
        localStorage.setItem(BOOKING_KEY, JSON.stringify(filtered));
      }
    }
  }, 1000);
}

function getItemImage(item) {
  // First try item metadata
  if (ITEM_META[item.id] && ITEM_META[item.id].image) {
    return ITEM_META[item.id].image;
  }
  // Then try item's own image
  if (item.image) {
    return item.image;
  }
  // Then try category
  if (item.category && CATEGORY_IMAGES[item.category]) {
    return CATEGORY_IMAGES[item.category];
  }
  // Fallback
  return 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80';
}

// populate review step UI with item metadata, description, and seats list
function populateReviewSection(result){
  if(!result || !result.item) return;
  const { item, booking } = result;
  const meta = ITEM_META[item.id] || {};
  const previewImage = document.getElementById('previewImage');
  const previewTitle = document.getElementById('previewTitle');
  const previewDateTime = document.getElementById('previewDateTime');
  const previewLocation = document.getElementById('previewLocation');
  const seatsPreview = document.getElementById('seatsPreview');

  if(previewImage) previewImage.src = getItemImage(item);
  if(previewTitle) previewTitle.textContent = item.title || 'Event';
  if(previewDateTime) previewDateTime.textContent = item.date ? new Date(item.date).toLocaleString() : (item.datetime || 'TBD');
  if(previewLocation) previewLocation.textContent = item.venue || (item.from ? `${item.from} → ${item.to}` : 'Venue');

  // description: add under previewTitle if not present
  let descEl = document.getElementById('previewDescription');
  if(!descEl){
    descEl = document.createElement('p');
    descEl.id = 'previewDescription';
    descEl.style.marginTop = '8px';
    descEl.style.color = 'rgba(0,0,0,0.8)';
    const parent = previewTitle?.parentElement;
    if(parent) parent.appendChild(descEl);
  }
  descEl.textContent = meta.description || item.description || '';

  // render selected seats
  if(seatsPreview) seatsPreview.innerHTML = '';
  if(booking && booking.seats && booking.seats.length){
    booking.seats.forEach(code=>{
      const div = document.createElement('div');
      div.className = 'seat-preview';
      div.textContent = code;
      seatsPreview.appendChild(div);
    });
  } else {
    seatsPreview.innerHTML = '<div class="muted">No reserved seats — general admission only</div>';
  }

  // set summary area image/title too
  const summaryImage = document.getElementById('summaryImage');
  const summaryTitle = document.getElementById('summaryTitle');
  const summaryDate = document.getElementById('summaryDate');
  const summaryTime = document.getElementById('summaryTime');
  const summaryLocation = document.getElementById('summaryLocation');
  if(summaryImage) summaryImage.src = getItemImage(item);
  if(summaryTitle) summaryTitle.textContent = item.title || '';
  if(summaryDate) summaryDate.textContent = item.date ? new Date(item.date).toLocaleDateString() : '';
  if(summaryTime) summaryTime.textContent = item.time || '';
  if(summaryLocation) summaryLocation.textContent = item.venue || (item.from ? `${item.from} → ${item.to}` : '');
}

// step navigation helpers
function goToStep(n){
  const steps = Array.from(document.querySelectorAll('.checkout-step'));
  steps.forEach(s => s.style.display = (parseInt(s.getAttribute('data-step'),10) === n) ? '' : 'none');
  document.getElementById('prevStep').style.display = (n>1)? 'inline-flex':'none';
  document.getElementById('nextStep').textContent = (n<4)? 'Next ›' : 'Pay & Finish';
  // update progress UI
  document.querySelectorAll('.progress-step').forEach(ps => {
    const stepNum = parseInt(ps.getAttribute('data-step'),10);
    ps.classList.toggle('active', stepNum === n);
    ps.classList.toggle('completed', stepNum < n);
  });
}

// Single DOMContentLoaded handler
document.addEventListener('DOMContentLoaded', ()=>{
  // Initialize checkout first
  initCheckout();
  
  // Setup navigation handlers
  const next = document.getElementById('nextStep');
  const prev = document.getElementById('prevStep');
  let current = 1;
  goToStep(current);
  next?.addEventListener('click', ()=>{
    // basic validation: if on step2 ensure required fields present
    if(current === 1){ // allow always
      current = 2; goToStep(current);
    } else if(current === 2){
      // validate personal info
      const fn = document.getElementById('firstName').value.trim();
      const ln = document.getElementById('lastName').value.trim();
      const em = document.getElementById('email').value.trim();
      if(!fn || !ln || !validateEmail(em)){
        showNotification('Please complete your personal information', 'error');
        return;
      }
      current = 3; goToStep(current);
    } else if(current === 3){
      // submit form (simulate payment) by triggering checkout form submit
      // fallback: call handlePayment with current booking/item
      handlePayment(window._currentBooking, window._currentItem);
    }
  });
  prev?.addEventListener('click', ()=>{ if(current>1){ current--; goToStep(current); } });

  // quantity handlers
  const dec = document.getElementById('decreaseQuantity');
  const inc = document.getElementById('increaseQuantity');
  const qtyInp = document.getElementById('ticketQuantity');
  dec?.addEventListener('click', ()=>{ if(!qtyInp) return; let v = parseInt(qtyInp.value||'0',10); v = Math.max(0, v-1); qtyInp.value = v; updatePriceBreakdown(); updateAttendeesList(); });
  inc?.addEventListener('click', ()=>{ if(!qtyInp) return; let v = parseInt(qtyInp.value||'0',10); v = Math.min(10, v+1); qtyInp.value = v; updatePriceBreakdown(); updateAttendeesList(); });
  qtyInp?.addEventListener('change', ()=>{ let v = parseInt(qtyInp.value||'0',10); if(isNaN(v) || v<0) v=0; if(v>10) v=10; qtyInp.value = v; updatePriceBreakdown(); updateAttendeesList(); });

  // Form event listeners
  setupEventListeners();
  
  // Add real-time field validation
  setupRealTimeValidation();
});

function setupEventListeners() {
  // Auto-fill user data on page load
  autoFillUserData();
  
  // Restore checkout state if available
  const savedState = loadCheckoutState();
  if (savedState) {
    restoreCheckoutState(savedState);
  }
  
  checkoutForm?.addEventListener("submit", e => {
    e.preventDefault();
    if (!isSessionExpired) {
      handlePayment(window._currentBooking, window._currentItem);
    }
  });
  
  // Auto-save on form changes
  const formInputs = document.querySelectorAll('input:not([type="hidden"]), select, textarea');
  formInputs.forEach(input => {
    input.addEventListener('change', saveCheckoutState);
    input.addEventListener('blur', saveCheckoutState);
  });
  
  // Add input masking for card fields
  const cardNumber = document.getElementById("cardNumber");
  const expiry = document.getElementById("expiry");
  const cvv = document.getElementById("cvv");

  if (cardNumber) {
    cardNumber.addEventListener("input", e => {
      let value = e.target.value.replace(/\D/g, "");
      value = value.replace(/(\d{4})/g, "$1 ").trim();
      e.target.value = value.substring(0, 19);
      
      // Card type detection
      const type = detectCardType(value);
      const visaCard = document.querySelector('.card-type:nth-child(1)');
      const mcCard = document.querySelector('.card-type:nth-child(2)');
      
      if (visaCard && mcCard) {
        if (type === 'visa') {
          visaCard.classList.add('selected');
          mcCard.classList.remove('selected');
        } else if (type === 'mastercard') {
          mcCard.classList.add('selected');
          visaCard.classList.remove('selected');
        } else {
          visaCard.classList.remove('selected');
          mcCard.classList.remove('selected');
        }
      }
      
      saveCheckoutState();
    });
  }

  if (expiry) {
    expiry.addEventListener("input", e => {
      let value = e.target.value.replace(/\D/g, "");
      if (value.length >= 2) {
        value = value.substring(0, 2) + "/" + value.substring(2);
      }
      e.target.value = value.substring(0, 5);
      saveCheckoutState();
    });
  }

  if (cvv) {
    cvv.addEventListener("input", e => {
      e.target.value = e.target.value.replace(/\D/g, "").substring(0, 3);
      saveCheckoutState();
    });
  }
  
  // Add currency switcher
  addCurrencySwitcher();
  
  // Add security badge
  addSecurityBadge();
  
  // Add live support bubble
  addSupportBubble();
}

// Setup real-time field validation
function setupRealTimeValidation() {
  const fields = ['firstName', 'lastName', 'email', 'phone', 'cardNumber', 'expiry', 'cvv'];
  
  fields.forEach(fieldId => {
    const field = document.getElementById(fieldId);
    if (field) {
      // Validate on blur (when user leaves field)
      field.addEventListener('blur', () => {
        validateField(fieldId, field.value.trim());
      });
      
      // Clear error on input (optional - for better UX)
      field.addEventListener('input', () => {
        if (field.classList.contains('error')) {
          const errorDiv = field.parentElement.querySelector('.error-message');
          if (errorDiv && errorDiv.textContent) {
            // Only clear if field is now valid
            const result = validateField(fieldId, field.value.trim());
            if (result.isValid) {
              field.classList.remove('error');
            }
          }
        }
      });
    }
  });
}
