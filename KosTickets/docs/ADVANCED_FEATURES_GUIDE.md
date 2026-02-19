# Advanced Features Implementation Guide

## Overview
This document provides a comprehensive guide to the 5 advanced features now integrated into KosTickets:

1. **Seat Selection UI** - Visual bus seat map with interactive selection
2. **Payment Integration** - Complete payment processing system (Stripe/PayPal mockup)
3. **Booking Cancellation** - Refund policy and cancellation management
4. **Notifications System** - In-app, email, and SMS notifications
5. **User Reviews & Ratings** - Customer review system with star ratings

---

## 1. Seat Selection UI (`seat-selection.js`)

### Overview
Interactive seat selection component for bus bookings with visual seat map, real-time price calculation, and booking management.

### Features
- Visual 12-row × 4-column bus layout
- Seat status: Available (blue), Selected (dark blue), Reserved (gray)
- Max 4 seats per booking
- Real-time price calculation
- Keyboard and mouse interaction

### Usage

#### Basic Initialization
```javascript
// Call this function to initialize seat selection
initSeatSelection(busId, pricePerSeat, reservedSeats);

// Parameters:
// - busId: string (unique bus identifier)
// - pricePerSeat: number (price per seat, e.g., 10)
// - reservedSeats: array (e.g., ['1A', '2B'] - optional)
```

#### Example in Booking Flow
```javascript
// When user selects a bus route
const busData = getSelectedBusData();
initSeatSelection(busData.id, busData.price, busData.reservedSeats);

// Listen for seat selection completion
window.addEventListener('seatSelectionComplete', (event) => {
    const { seats, totalPrice } = event.detail;
    console.log('Selected seats:', seats);
    console.log('Total price: $' + totalPrice);
    // Proceed to payment
});
```

#### Data Structure
```javascript
// Seat selection data saved to localStorage
{
    busId: "route-123",
    seats: ["1A", "1B", "2C"],
    totalPrice: 30.00,
    selectedAt: "2025-11-29T10:30:00Z"
}
```

### API Methods
```javascript
const seatSelector = window.seatSelector; // Global reference

seatSelector.getSelectedSeats()      // Returns array of selected seats
seatSelector.getTotalPrice()         // Returns total price (number)
seatSelector.clearSelection()        // Clear all selections
seatSelector.confirmSelection()      // Confirm and save to localStorage
```

### CSS Classes
- `.seat-selection-container` - Main container
- `.seat.available` - Available seats
- `.seat.selected` - Selected seats
- `.seat.reserved` - Reserved/booked seats
- `.seat-summary` - Price summary section

---

## 2. Payment Integration (`payment.js`)

### Overview
Complete payment processing system with card validation, fee calculation, and transaction history.

### Features
- Card type detection (Visa, Mastercard, Amex)
- Luhn algorithm validation
- Expiry date validation
- Real-time card formatting
- Processing fee calculation (3%)
- Transaction history tracking
- Success/failure simulation (90% success rate)

### Usage

#### Initialize Payment Form
```javascript
// Add this to your checkout page
renderPaymentForm('paymentFormContainer');
```

#### HTML Example
```html
<div id="paymentFormContainer"></div>
<script>
    renderPaymentForm('paymentFormContainer');
</script>
```

#### Payment Data Structure
```javascript
{
    cardNumber: "4532123456789010",
    cardholderName: "John Doe",
    expiryMonth: "12",
    expiryYear: "2025",
    cvv: "123",
    email: "john@example.com",
    address: "123 Main Street",
    city: "Prishtinë",
    zipcode: "10000"
}
```

#### Process Payment Manually
```javascript
const paymentData = {
    cardNumber: "4532123456789010",
    cardholderName: "John Doe",
    expiryMonth: "12",
    expiryYear: "2025",
    cvv: "123",
    email: "john@example.com",
};

const amount = 99.99; // Total amount to charge

const result = await paymentProcessor.processPayment(paymentData, amount);

if (result.success) {
    console.log('Transaction ID:', result.transaction.id);
    console.log('Amount charged:', result.transaction.totalAmount);
} else {
    console.log('Error:', result.message);
}
```

#### Transaction Data Structure
```javascript
{
    id: "TXN-1732873200000-abc123def",
    amount: 99.99,
    processingFee: 2.99,
    totalAmount: 102.98,
    cardType: "visa",
    cardLast4: "9010",
    cardholder: "John Doe",
    email: "john@example.com",
    status: "completed",
    timestamp: "2025-11-29T10:30:00Z"
}
```

### API Methods
```javascript
// Global instance
const processor = paymentProcessor;

// Validation
processor.validateCardNumber(cardNumber)        // Boolean
processor.validateExpiryDate(month, year)       // Boolean
processor.validateCVV(cvv)                      // Boolean
processor.validatePaymentData(paymentData)      // { valid, errors }

// Processing
await processor.processPayment(paymentData, amount)  // Promise<result>

// History
processor.getPaymentHistory()                   // Array of transactions
processor.maskCardNumber(cardNumber)            // Returns masked format
```

### Test Card Numbers
- **Visa**: 4532 1234 5678 9010
- **Mastercard**: 5555 4444 3333 1111
- **Amex**: 3782 822463 10005

---

## 3. Booking Cancellation (`booking-cancellation.js`)

### Overview
Complete booking cancellation system with smart refund calculation based on time until departure.

### Features
- Automated refund calculation
- Time-based refund tiers:
  - >48 hours: 95% refund
  - 24-48 hours: 80% refund
  - <24 hours: 50% refund
  - <2 hours: Cannot cancel
- Cancellation reason tracking
- Refund status management
- Cancellation history

### Usage

#### Create a Booking
```javascript
const booking = bookingManager.createBooking({
    passengerName: "John Doe",
    from: "Prishtinë",
    to: "Prizren",
    type: "bus",
    departureTime: "2025-12-05T10:30:00Z",
    totalPrice: 15.00,
    seats: ["1A", "1B"],
    userId: "user123"
});

console.log('Booking ID:', booking.id);
console.log('PNR:', booking.pnr);
```

#### Show Cancellation Modal
```javascript
// Show cancellation dialog for a booking
renderCancellationModal(bookingId, (result) => {
    console.log('Booking cancelled');
    console.log('Refund amount:', result.refundInfo.refundAmount);
    location.reload(); // Refresh after cancellation
});
```

#### Cancel Booking Programmatically
```javascript
const result = bookingManager.cancelBooking(
    bookingId,
    'Change of plans',  // Reason
    'Found another option' // Comments (optional)
);

if (result.success) {
    console.log('Refund amount:', result.refundInfo.refundAmount);
    console.log('Refund percentage:', result.refundInfo.refundPercentage * 100 + '%');
} else {
    console.log('Error:', result.message);
}
```

#### Booking Data Structure
```javascript
{
    id: "BK-1732873200000-ABC12",
    pnr: "ABC123",
    passengerName: "John Doe",
    from: "Prishtinë",
    to: "Prizren",
    type: "bus",
    departureTime: "2025-12-05T10:30:00Z",
    totalPrice: 15.00,
    seats: ["1A", "1B"],
    status: "confirmed",
    createdAt: "2025-11-29T10:30:00Z"
}
```

#### Cancellation Data Structure
```javascript
{
    cancelledAt: "2025-11-29T11:30:00Z",
    reason: "Change of plans",
    comments: "Found another option",
    refundAmount: 14.25,
    refundPercentage: 0.95,
    refundStatus: "pending"
}
```

### API Methods
```javascript
const manager = bookingManager;

manager.createBooking(bookingData)              // Creates & returns booking
manager.getBooking(bookingId)                   // Get booking by ID
manager.getUserBookings(userId)                 // Get user's bookings
manager.calculateRefund(booking, departureTime) // Calculate refund
manager.cancelBooking(bookingId, reason, comments) // Cancel booking
manager.getAllBookings()                        // Get all bookings
manager.getBookingStats()                       // { total, confirmed, cancelled, completed }
```

---

## 4. Notifications System (`notifications.js`)

### Overview
Advanced multi-channel notification system with in-app alerts, email templates, and SMS messages.

### Features
- Toast notifications (success, error, warning, info)
- Notification history and center UI
- Email notification service with templates
- SMS notification service (Kosovo format +383)
- Auto-dismiss with progress bar
- Max 5 concurrent notifications
- Notification templates for common events

### Usage

#### Show Simple Notification
```javascript
// Show notification
showNotification('Booking confirmed!', 'success', 4000);

// Types: 'success', 'error', 'warning', 'info'
// Duration in milliseconds (or null for manual dismiss)
```

#### Show Template Notification
```javascript
notificationManager.showTemplate('bookingConfirmed', {
    type: 'bus',
    from: 'Prishtinë',
    to: 'Prizren',
    pnr: 'ABC123'
});

// Available templates:
// - bookingConfirmed
// - paymentSuccess
// - bookingCancelled
// - seatSelected
// - reminderDeparture
// - reviewSubmitted
```

#### Send Email
```javascript
const result = await emailService.sendBookingConfirmation(
    'john@example.com',
    bookingData
);

console.log('Email sent:', result.messageId);
```

#### Send SMS
```javascript
const result = await smsService.sendDepartureReminder(
    '+38349123456', // Kosovo phone number
    {
        from: 'Prishtinë',
        to: 'Prizren',
        departureTime: '2025-12-05T10:30:00Z',
        pnr: 'ABC123'
    }
);

if (result.success) {
    console.log('SMS sent:', result.messageId);
}
```

#### Render Notification Center
```javascript
// Add to your dashboard/settings page
renderNotificationCenter('notificationCenterContainer');
```

```html
<div id="notificationCenterContainer"></div>
<script>
    renderNotificationCenter('notificationCenterContainer');
</script>
```

### Notification Data Structures

#### In-App Notification
```javascript
{
    id: "notif-1732873200000-abc123",
    message: "Booking confirmed!",
    type: "success",
    timestamp: "2025-11-29T10:30:00Z"
}
```

#### Email Record
```javascript
{
    id: "EMAIL-1732873200000",
    to: "john@example.com",
    subject: "Booking Confirmed - BK-123",
    template: "booking_confirmation",
    status: "sent",
    sentAt: "2025-11-29T10:30:00Z",
    data: { /* email data */ }
}
```

#### SMS Record
```javascript
{
    id: "SMS-1732873200000",
    to: "+38349123456",
    message: "🚌 REMINDER: Your bus departs...",
    status: "sent",
    sentAt: "2025-11-29T10:30:00Z"
}
```

### API Methods
```javascript
// Notification Manager
notificationManager.show(message, type, duration, options)
notificationManager.showTemplate(templateName, data)
notificationManager.dismiss(notificationId)
notificationManager.getHistory()
notificationManager.clearHistory()

// Email Service
await emailService.sendEmail(email, subject, template, data)
await emailService.sendBookingConfirmation(email, booking)
await emailService.sendPaymentReceipt(email, transaction)
await emailService.sendCancellationConfirmation(email, cancellation)
await emailService.sendDepartureReminder(email, booking)
emailService.getEmailLog()
emailService.clearEmailLog()

// SMS Service
await smsService.sendSMS(phoneNumber, message)
await smsService.sendDepartureReminder(phoneNumber, bookingData)
await smsService.sendBookingConfirmation(phoneNumber, bookingData)
smsService.getSMSLog()
smsService.clearSMSLog()
```

---

## 5. User Reviews & Ratings (`reviews.js`)

### Overview
Complete user review system with star ratings, helpful votes, and review sorting.

### Features
- 5-star rating system
- Review title and detailed comments
- Verified purchase badges
- Anonymous review option
- Helpful/Not Helpful votes
- Review sorting (recent, rating, helpful)
- Rating statistics and distribution charts
- Review management

### Usage

#### Display Reviews Section
```javascript
// Add to your route/event detail page
renderReviewsSection(
    'reviewsContainer',    // Container ID
    'route-123',           // Item ID
    'route',               // Item type (route, event)
    'Prishtinë → Prizren'  // Item name
);
```

```html
<div id="reviewsContainer"></div>
<script>
    renderReviewsSection('reviewsContainer', 'route-123', 'route', 'Prishtinë → Prizren');
</script>
```

#### Show Review Form Modal
```javascript
renderReviewModal(
    'route-123',           // Item ID
    'route',               // Item type
    'Prishtinë → Prizren', // Item name
    (review) => {
        // Callback when review is submitted
        console.log('New review:', review);
        // Refresh review section
        renderReviewsSection('reviewsContainer', 'route-123', 'route', 'Prishtinë → Prizren');
    }
);
```

#### Add Review Programmatically
```javascript
const review = reviewManager.addReview({
    itemId: 'route-123',
    itemType: 'route',
    rating: 4,
    title: 'Great service and comfortable seats',
    comment: 'The bus was clean and on time. Driver was professional.',
    reviewerName: 'John Doe',
    verifiedPurchase: true
});

console.log('Review ID:', review.id);
console.log('Review added at:', review.createdAt);
```

#### Get Rating Statistics
```javascript
const stats = reviewManager.getRatingStats('route-123', 'route');

console.log('Average rating:', stats.averageRating); // e.g., 4.2
console.log('Total reviews:', stats.totalReviews);   // e.g., 45
console.log('5-star reviews:', stats.ratingDistribution[5]); // e.g., 30
console.log('1-star reviews:', stats.ratingDistribution[1]); // e.g., 2
```

#### Review Data Structure
```javascript
{
    id: "REV-1732873200000-abc123",
    itemId: "route-123",
    itemType: "route",
    rating: 4,
    title: "Great service and comfortable seats",
    comment: "The bus was clean and on time...",
    reviewerName: "John Doe",
    verifiedPurchase: true,
    helpful: 12,
    notHelpful: 1,
    createdAt: "2025-11-29T10:30:00Z"
}
```

### API Methods
```javascript
const manager = reviewManager;

manager.addReview(reviewData)                           // Add new review
manager.getReviewsForItem(itemId, itemType)           // Get reviews for item
manager.getRatingStats(itemId, itemType)              // Get rating statistics
manager.markReviewHelpful(reviewId)                   // Increment helpful count
manager.markReviewNotHelpful(reviewId)                // Increment not helpful count
manager.deleteReview(reviewId)                        // Delete a review
manager.getAllReviews()                               // Get all reviews
manager.sortReviews(reviews, sortBy)                  // Sort reviews (recent, rating-high, rating-low, helpful)

// Utility
renderRatingStars(rating, interactive, onRate)        // Render star rating UI
```

### Sorting Options
```javascript
// All available sort options:
'recent'      // Most recent reviews first
'rating-high' // Highest rating first
'rating-low'  // Lowest rating first
'helpful'     // Most helpful votes first
```

---

## Integration Examples

### Complete Booking Flow
```javascript
// 1. User selects a bus route
const busRoute = selectedBusData;

// 2. Initialize seat selection
initSeatSelection(busRoute.id, busRoute.price);

// 3. Listen for seat selection
window.addEventListener('seatSelectionComplete', async (event) => {
    const seatData = event.detail;
    
    // 4. Proceed to payment
    renderPaymentForm('paymentContainer');
    
    // 5. Handle successful payment
    window.addEventListener('paymentComplete', async (event) => {
        const transaction = event.detail;
        
        // 6. Create booking
        const booking = bookingManager.createBooking({
            passengerName: userSession.name,
            from: busRoute.from,
            to: busRoute.to,
            type: 'bus',
            departureTime: busRoute.departureTime,
            totalPrice: seatData.totalPrice,
            seats: seatData.seats,
            userId: userSession.id
        });
        
        // 7. Send confirmation email
        await emailService.sendBookingConfirmation(userSession.email, booking);
        
        // 8. Send SMS reminder
        await smsService.sendBookingConfirmation(userSession.phone, {
            pnr: booking.pnr,
            from: booking.from,
            to: booking.to,
            departureTime: booking.departureTime,
            totalPrice: booking.totalPrice
        });
        
        // 9. Show notification
        showNotification(`✓ Booking confirmed! PNR: ${booking.pnr}`, 'success');
        
        // 10. Redirect to confirmation
        window.location.href = `booking-confirmation.html?id=${booking.id}`;
    });
});
```

---

## Local Storage Keys

All features use localStorage for persistence:

```javascript
'kostickets_seat_selection'      // Selected seat data
'kostickets_payment_history'     // Payment transactions
'kostickets_bookings'            // All bookings
'kostickets_notification_history'// Notification history
'kostickets_email_log'           // Email sending log
'kostickets_sms_log'             // SMS sending log
'kostickets_reviews'             // User reviews
```

---

## CSS Classes Reference

### Seat Selection
- `.seat-selection-container`
- `.seat-legend`, `.legend-item`
- `.seats-grid`, `.seat-row`, `.seat`
- `.seat.available`, `.seat.selected`, `.seat.reserved`
- `.seat-summary`, `.seat-controls`

### Payment
- `.payment-container`, `.payment-header`
- `.payment-form`, `.form-section`, `.form-group`
- `.form-row`, `.card-input-wrapper`
- `.payment-actions`, `.payment-security`

### Notifications
- `.notification-container`
- `.notification`, `.notification-success`, `.notification-error`, etc.
- `.notification-content`, `.notification-message`
- `.notification-center`, `.notification-tabs`

### Reviews
- `.reviews-section`, `.reviews-header`
- `.reviews-summary`, `.rating-overview`
- `.reviews-list`, `.review-item`
- `.rating-stars`, `.review-rating`, `.helpful-buttons`

---

## Error Handling

All features include comprehensive error handling:

```javascript
try {
    const result = await paymentProcessor.processPayment(data, amount);
    if (!result.success) {
        showNotification(result.message, 'error');
    }
} catch (error) {
    console.error('Payment error:', error);
    showNotification('Payment processing failed', 'error');
}
```

---

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Android)

---

## Performance Tips

1. **Lazy load reviews**: Only load reviews when section is visible
2. **Debounce form inputs**: Especially for card formatting
3. **Cache rating stats**: Re-calculate only when reviews change
4. **Limit notification history**: Auto-prune after 50 items
5. **Compress payment data**: Send minimal required fields

---

## Testing

### Test Payment Cards
- Visa: 4532 1234 5678 9010
- Mastercard: 5555 4444 3333 1111
- Amex: 3782 822463 10005

### Test Phone Numbers
- Kosovo format: +383 49 123 456

### Test Emails
- Use any valid email format for email notifications

---

## Support & Updates

For issues or feature requests, check the notification center and browser console for detailed error messages.

All features are fully documented with JSDoc comments in their respective files.
