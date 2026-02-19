# ⚙️ Configuration & Customization Guide

## 🔧 Easy Customizations

### 1. Checkout Timeout Duration
**File:** `checkout.js` (Line ~17)
```javascript
const CHECKOUT_TIMEOUT = 600; // Change to seconds
// 600 = 10 minutes
// 300 = 5 minutes
// 1800 = 30 minutes
```

---

### 2. Currency Rates
**File:** `checkout.js` (Line ~24)
```javascript
const CURRENCY_RATES = {
  'USD': { symbol: '$', rate: 1, name: 'US Dollar' },
  'EUR': { symbol: '€', rate: 0.92, name: 'Euro' },        // Update rate here
  'GBP': { symbol: '£', rate: 0.79, name: 'British Pound' }, // Update rate here
  'CHF': { symbol: 'CHF', rate: 0.88, name: 'Swiss Franc' }  // Update rate here
};
```

**How to update rates:**
1. Get current forex rates from xe.com or oanda.com
2. Calculate: new_rate = foreign_currency / USD_base
3. Replace the `rate` value
4. All prices update automatically!

---

### 3. Tax Rate
**File:** `checkout.js` (Line ~20)
```javascript
const TAX_RATE = 0.15; // 15% tax
// Change to 0.10 for 10%
// Change to 0.20 for 20%
```

---

### 4. Processing Fee
**File:** `checkout.js` (Line ~21)
```javascript
const PROCESSING_FEE = 2.5; // $2.50 per order
// Change to 0 to remove fee
// Change to 5.00 for $5.00 fee
```

---

### 5. Service Fee
**File:** `checkout.js` (Line ~321)
```javascript
const serviceFee = subtotal * 0.1; // 10% of subtotal
// Change 0.1 to 0.05 for 5%
// Change 0.1 to 0.15 for 15%
```

---

### 6. Verification Code (Testing)
**File:** `checkout.js` (Line ~163)

Currently shows test code in modal for development.

**For production:**
```javascript
// Change this line:
<p style="text-align: center; margin-top: 16px; font-size: 12px; color: #6b7280;">
  Test code: <strong>${verificationCode}</strong>
</p>

// To this:
<!-- Remove the test code display -->
```

---

### 7. Session Expiration Message
**File:** `checkout.js` (Line ~419)
```javascript
showNotification("Your checkout session has expired. Your order has been cancelled.", "error");
// Customize message here
```

---

### 8. Support Bubble Text
**File:** `checkout.js` (Line ~845)
```javascript
// Customize in showSupportModal() function
// Change "Need Help?" title
// Change "Common Questions" links
// Change email/phone contact info
```

---

### 9. Security Badge Text
**File:** `checkout.js` (Line ~828)
```javascript
// Change this text:
doc.text(`Payment Method: Credit Card ****${booking.payment.last4}`, left, y);

// In the secure badge:
Verified by KosTickets SecurePay™
// Change to your brand name
```

---

### 10. Timer Position
**File:** `checkout.html` (around line 200)
```html
<div class="timer" id="checkoutTimer">
  <!-- Move this div if you want timer elsewhere -->
</div>
```

---

## 🎨 Styling Customizations

### Change Primary Color
**File:** `checkout.css` (Line 1)
```css
:root {
  --accent: #0b76ef;  /* Blue - change this */
  --accent-2: #0961c3; /* Darker blue - change this */
```

**Affected:** Card detection, buttons, badges, all highlights

### Change Accent Light
```css
--accent-light: rgba(11, 118, 239, 0.1); /* Adjust the RGB values */
```

### Change Success Color
```css
--success: #16a34a; /* Green */
--success-light: #dcfce7; /* Light green */
```

### Change Warning Color
```css
--warning: #f59e0b; /* Orange */
--warning-light: #fef3c7; /* Light orange */
```

---

## 📱 Feature Flags (Enable/Disable Features)

Add these at the top of `checkout.js`:

```javascript
// Feature flags
const FEATURES = {
  VERIFICATION_CODE: true,
  AUTO_SAVE: true,
  AUTO_FILL: true,
  CURRENCY_SWITCHER: true,
  SUPPORT_BUBBLE: true,
  SMART_SUGGESTIONS: true,
  MULTI_TICKET: true,
  WALLET_BUTTONS: true,
  SECURITY_BADGE: true
};
```

Then use in code:
```javascript
if (FEATURES.VERIFICATION_CODE) {
  // Show verification modal
}
```

---

## 🔐 Production Security

### Before Going Live

1. **Remove test code from verification modal:**
   - Delete the line showing test code in `showVerificationModal()`

2. **Integrate real SMS service:**
   ```javascript
   // Add: await sendSMS(userPhone, verificationCode);
   ```

3. **Integrate real payment gateway:**
   ```javascript
   // Add: const paymentResult = await Stripe.processPayment(...)
   ```

4. **Add HTTPS requirement:**
   ```javascript
   if (!window.location.protocol.includes('https')) {
     showNotification('This page requires HTTPS', 'error');
   }
   ```

5. **Add rate limiting for verification:**
   ```javascript
   // Prevent brute force
   const MAX_ATTEMPTS = 3;
   const verificationAttempts = sessionStorage.getItem('verificationAttempts') || 0;
   ```

6. **Mask sensitive data:**
   - Only show last 4 digits of card (already done ✅)
   - Never log full card numbers

---

## 📊 Analytics Integration

### Track Feature Usage
```javascript
// After implementing features, add analytics:
function trackEvent(eventName, data) {
  if (window.gtag) {
    gtag('event', eventName, data);
  }
}

// Usage:
trackEvent('checkout_verification_code', { 
  verified: true, 
  attempts: 1 
});
```

---

## 🌍 Multi-Language Support

### Add Translation Layer
```javascript
const TRANSLATIONS = {
  'en': {
    'verification_title': 'Verification Code',
    'verification_label': 'Enter verification code',
    'security_badge': 'Verified by KosTickets SecurePay™'
  },
  'sq': {
    'verification_title': 'Kodi i Verifikimit',
    'verification_label': 'Futni kodin e verifikimit',
    'security_badge': 'E verifikuar nga KosTickets SecurePay™'
  }
};

const currentLang = localStorage.getItem('language') || 'en';
```

---

## 📈 Performance Optimization

### Lazy Load Features
```javascript
// Load support bubble only when needed
function initSupportBubbleOnDemand() {
  if (document.getElementById('supportBubble')) return;
  
  // Only load after page interactive
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => addSupportBubble());
  } else {
    setTimeout(() => addSupportBubble(), 1000);
  }
}
```

### Defer Non-Critical Styles
```html
<!-- In checkout.html -->
<link rel="stylesheet" href="checkout.css">
<!-- Load dark mode after page load -->
<link rel="stylesheet" href="dark-mode.css" media="print" onload="this.media='all'">
```

---

## 🧪 Testing Environment Variables

Create a `config.js`:
```javascript
const CONFIG = {
  environment: 'development', // or 'production'
  apiUrl: 'http://localhost:3000',
  showTestCode: true, // Show verification code in modal
  autoApprovePayment: false, // Auto-process payments (dev only)
  mockCurrency: 'USD',
  timerDuration: 600,
};

if (CONFIG.environment === 'production') {
  CONFIG.showTestCode = false;
  CONFIG.apiUrl = 'https://api.kostickets.ks';
}
```

---

## 📝 Logging & Debugging

### Add Debug Logs
```javascript
function debugLog(feature, message, data) {
  if (localStorage.getItem('DEBUG_MODE')) {
    console.log(`[${feature}] ${message}`, data);
  }
}

// Usage:
debugLog('AUTOSAVE', 'Saving checkout state', state);
debugLog('VERIFICATION', 'Code generated', verificationCode);
```

### Enable Debug Mode
```javascript
// In browser console:
localStorage.setItem('DEBUG_MODE', 'true');
location.reload();
```

---

## 🔗 API Integration Points

When ready to integrate with backend:

### 1. Send Verification Code
```javascript
// Replace in showVerificationModal():
const response = await fetch('/api/send-verification', {
  method: 'POST',
  body: JSON.stringify({ phone: userPhone }),
  headers: { 'Content-Type': 'application/json' }
});
```

### 2. Verify Code
```javascript
// Replace in verifyCode():
const response = await fetch('/api/verify-code', {
  method: 'POST',
  body: JSON.stringify({ code: inputCode, sessionId }),
  headers: { 'Content-Type': 'application/json' }
});
const { valid } = await response.json();
```

### 3. Process Payment
```javascript
// Replace in processPayment():
const response = await fetch('/api/process-payment', {
  method: 'POST',
  body: JSON.stringify({ 
    bookingId: booking.id,
    amount: orderTotal,
    cardToken: stripeToken
  }),
  headers: { 'Content-Type': 'application/json' }
});
```

---

## 📋 Checklist for Customization

- [ ] Update currency rates
- [ ] Set correct tax rate
- [ ] Configure processing fee
- [ ] Customize support contact info
- [ ] Update brand colors if needed
- [ ] Change timeout duration
- [ ] Remove test code for production
- [ ] Integrate real SMS service
- [ ] Integrate payment gateway
- [ ] Set up analytics
- [ ] Test in staging environment
- [ ] Monitor production metrics

---

## 🆘 Troubleshooting

### Verification Code Not Working
- Check `verifyCode()` function
- Ensure modal isn't hidden by other elements
- Check browser console for errors

### Auto-Save Not Working
- Check localStorage is enabled
- Check CHECKOUT_STATE_KEY naming
- Look for `saveCheckoutState()` in event listeners

### Currency Conversion Wrong
- Check CURRENCY_RATES in constants
- Verify rate values are correct
- Ensure `formatPrice()` uses correct rate

### PDF Not Generating
- Check jsPDF is loaded in HTML
- Check image URLs are CORS-enabled
- Check canvas size isn't too large

---

## 📞 Support

For issues with specific features, check:
1. Browser console for errors
2. checkout.js comments for implementation details
3. TESTING_GUIDE.md for feature testing

---

**Happy customizing!** 🎉
