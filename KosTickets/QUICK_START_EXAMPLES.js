// ============================================
// QUICK START EXAMPLES
// Copy and paste these to test features
// ============================================

// ============================================
// 1. SEAT SELECTION - Quick Test
// ============================================

// Add this HTML somewhere on booking page:
// <div id="seatSelectionContainer"></div>

// Then run:
function testSeatSelection() {
    // Initialize with sample data
    initSeatSelection('bus-001', 10.50, ['1A', '2B', '5C']);
    
    // Listen for completion
    window.addEventListener('seatSelectionComplete', (e) => {
        console.log('Seats selected:', e.detail.seats);
        console.log('Total price:', e.detail.totalPrice);
        showNotification(`✓ ${e.detail.seats.length} seats selected for $${e.detail.totalPrice}`, 'success');
    });
}

// ============================================
// 2. PAYMENT PROCESSING - Quick Test
// ============================================

// Add this HTML:
// <div id="paymentContainer"></div>

// Then run:
function testPayment() {
    // Store fake seat selection first
    localStorage.setItem('kostickets_seat_selection', JSON.stringify({
        totalPrice: 99.99
    }));
    
    // Render payment form
    renderPaymentForm('paymentContainer');
    
    // Listen for successful payment
    window.addEventListener('paymentComplete', (e) => {
        console.log('Payment successful!', e.detail);
    });
}

// ============================================
// 3. BOOKING CANCELLATION - Quick Test
// ============================================

function testBookingCancellation() {
    // Create a test booking
    const booking = bookingManager.createBooking({
        passengerName: 'Test User',
        from: 'Prishtinë',
        to: 'Prizren',
        type: 'bus',
        departureTime: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(), // 72 hours from now
        totalPrice: 15.00,
        seats: ['1A', '1B'],
        userId: 'user-001'
    });
    
    console.log('Created booking:', booking);
    
    // Show cancellation modal
    renderCancellationModal(booking.id, (result) => {
        console.log('Cancellation result:', result);
        alert(`Refund approved: $${result.refundInfo.refundAmount}`);
    });
}

// ============================================
// 4. NOTIFICATIONS - Quick Test
// ============================================

function testNotifications() {
    // Simple notifications
    showNotification('Success! Booking confirmed.', 'success', 3000);
    setTimeout(() => showNotification('Warning! Only 2 seats left.', 'warning', 3000), 1000);
    setTimeout(() => showNotification('Error! Payment failed.', 'error', 3000), 2000);
    
    // Template notifications
    notificationManager.showTemplate('bookingConfirmed', {
        type: 'bus',
        from: 'Prishtinë',
        to: 'Prizren',
        pnr: 'PRT123'
    });
    
    // Send email
    setTimeout(() => {
        emailService.sendEmail(
            'test@example.com',
            'Test Email',
            'test_template',
            { bookingId: 'BK-001' }
        ).then(result => {
            showNotification('✓ Email sent: ' + result.messageId, 'success');
        });
    }, 3000);
    
    // Send SMS
    setTimeout(() => {
        smsService.sendSMS(
            '+38349123456',
            '🚌 Your bus departs in 2 hours from Prishtinë'
        ).then(result => {
            if (result.success) {
                showNotification('✓ SMS sent: ' + result.messageId, 'success');
            }
        });
    }, 4000);
    
    // Show notification center
    setTimeout(() => {
        alert('Check notification history:');
        console.log('Notifications:', notificationManager.getHistory());
        console.log('Emails:', emailService.getEmailLog());
        console.log('SMS:', smsService.getSMSLog());
    }, 5000);
}

// ============================================
// 5. REVIEWS - Quick Test
// ============================================

// Add this HTML:
// <div id="reviewsContainer"></div>

function testReviews() {
    // Display reviews section
    renderReviewsSection(
        'reviewsContainer',
        'route-001',
        'route',
        'Prishtinë → Prizren'
    );
    
    // Add some test reviews
    reviewManager.addReview({
        itemId: 'route-001',
        itemType: 'route',
        rating: 5,
        title: '⭐ Excellent service!',
        comment: 'The bus was clean, comfortable, and arrived on time. Highly recommended!',
        reviewerName: 'Arben K.',
        verifiedPurchase: true
    });
    
    reviewManager.addReview({
        itemId: 'route-001',
        itemType: 'route',
        rating: 4,
        title: 'Good journey',
        comment: 'Very comfortable seats and friendly staff. Only minor delay.',
        reviewerName: 'Drita G.',
        verifiedPurchase: true
    });
    
    reviewManager.addReview({
        itemId: 'route-001',
        itemType: 'route',
        rating: 3,
        title: 'Average experience',
        comment: 'Okay bus, but a bit crowded during rush hours.',
        reviewerName: 'Anonymous',
        verifiedPurchase: true
    });
    
    // Get stats
    const stats = reviewManager.getRatingStats('route-001', 'route');
    console.log('Review Stats:', stats);
    
    // Refresh UI
    renderReviewsSection('reviewsContainer', 'route-001', 'route', 'Prishtinë → Prizren');
}

// ============================================
// 6. COMPLETE BOOKING FLOW - Full Test
// ============================================

async function testCompleteBookingFlow() {
    console.log('=== COMPLETE BOOKING FLOW TEST ===\n');
    
    // 1. Create booking
    console.log('1️⃣ Creating booking...');
    const booking = bookingManager.createBooking({
        passengerName: 'John Doe',
        from: 'Prishtinë',
        to: 'Prizren',
        type: 'bus',
        departureTime: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        totalPrice: 15.00,
        seats: ['1A', '1B'],
        userId: 'user-001'
    });
    console.log('✓ Booking created:', booking.id);
    console.log('  PNR:', booking.pnr);
    
    // 2. Show notification
    console.log('\n2️⃣ Showing notification...');
    showNotification(`✓ Booking confirmed! PNR: ${booking.pnr}`, 'success');
    
    // 3. Send confirmation email
    console.log('\n3️⃣ Sending confirmation email...');
    const emailResult = await emailService.sendBookingConfirmation(
        'john@example.com',
        booking
    );
    console.log('✓ Email sent:', emailResult.messageId);
    
    // 4. Send SMS reminder
    console.log('\n4️⃣ Sending SMS reminder...');
    const smsResult = await smsService.sendBookingConfirmation(
        '+38349123456',
        {
            pnr: booking.pnr,
            from: booking.from,
            to: booking.to,
            departureTime: booking.departureTime,
            totalPrice: booking.totalPrice
        }
    );
    console.log('✓ SMS sent:', smsResult.messageId);
    
    // 5. Calculate refund if cancelled
    console.log('\n5️⃣ Calculating refund...');
    const refundInfo = bookingManager.calculateRefund(
        booking,
        booking.departureTime
    );
    console.log('✓ Refund info:');
    console.log('  Can cancel:', refundInfo.canCancel);
    console.log('  Refund %:', (refundInfo.refundPercentage * 100) + '%');
    console.log('  Refund amount: $' + refundInfo.refundAmount.toFixed(2));
    
    // 6. Get booking stats
    console.log('\n6️⃣ Booking statistics:');
    const stats = bookingManager.getBookingStats();
    console.log('✓', stats.total, 'total bookings');
    console.log('✓', stats.confirmed, 'confirmed');
    console.log('✓', stats.cancelled, 'cancelled');
    
    console.log('\n=== TEST COMPLETE ===');
    
    // Show everything in notification center
    setTimeout(() => {
        alert('Check the notification center for full test results!');
        renderNotificationCenter('testCenterContainer');
    }, 2000);
}

// ============================================
// 7. ALL FEATURES DASHBOARD
// ============================================

function createFeaturesDashboard() {
    const html = `
        <div style="max-width: 1200px; margin: 0 auto; padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
            <h1>🎉 Advanced Features Dashboard</h1>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 20px;">
                
                <div style="background: #e0f2fe; padding: 20px; border-radius: 12px; border-left: 4px solid #0b76ef;">
                    <h3>🚌 Seat Selection</h3>
                    <p>Interactive bus seat map with real-time pricing</p>
                    <button onclick="testSeatSelection()" style="padding: 10px 16px; background: #0b76ef; color: white; border: none; border-radius: 6px; cursor: pointer;">Test Feature</button>
                </div>
                
                <div style="background: #fef3c7; padding: 20px; border-radius: 12px; border-left: 4px solid #f59e0b;">
                    <h3>💳 Payment Integration</h3>
                    <p>Stripe/PayPal mockup with full validation</p>
                    <button onclick="testPayment()" style="padding: 10px 16px; background: #f59e0b; color: white; border: none; border-radius: 6px; cursor: pointer;">Test Feature</button>
                </div>
                
                <div style="background: #dcfce7; padding: 20px; border-radius: 12px; border-left: 4px solid #16a34a;">
                    <h3>📋 Cancellation System</h3>
                    <p>Smart refund calculation and cancellation flow</p>
                    <button onclick="testBookingCancellation()" style="padding: 10px 16px; background: #16a34a; color: white; border: none; border-radius: 6px; cursor: pointer;">Test Feature</button>
                </div>
                
                <div style="background: #e0e7ff; padding: 20px; border-radius: 12px; border-left: 4px solid #6366f1;">
                    <h3>🔔 Notifications</h3>
                    <p>In-app, Email, and SMS notifications</p>
                    <button onclick="testNotifications()" style="padding: 10px 16px; background: #6366f1; color: white; border: none; border-radius: 6px; cursor: pointer;">Test Feature</button>
                </div>
                
                <div style="background: #fce7f3; padding: 20px; border-radius: 12px; border-left: 4px solid #ec4899;">
                    <h3>⭐ Reviews & Ratings</h3>
                    <p>User reviews with 5-star ratings and voting</p>
                    <button onclick="testReviews()" style="padding: 10px 16px; background: #ec4899; color: white; border: none; border-radius: 6px; cursor: pointer;">Test Feature</button>
                </div>
                
                <div style="background: #f0fdf4; padding: 20px; border-radius: 12px; border-left: 4px solid #22c55e;">
                    <h3>🚀 Full Booking Flow</h3>
                    <p>Complete end-to-end booking process</p>
                    <button onclick="testCompleteBookingFlow()" style="padding: 10px 16px; background: #22c55e; color: white; border: none; border-radius: 6px; cursor: pointer;">Test Feature</button>
                </div>
                
            </div>
            
            <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin-top: 20px; border: 2px dashed #cbd5e1;">
                <h3>📊 Check Local Storage</h3>
                <button onclick="console.log('Bookings:', JSON.parse(localStorage.getItem('kostickets_bookings'))); console.log('Reviews:', JSON.parse(localStorage.getItem('kostickets_reviews')));" style="padding: 10px 16px; background: #0f172a; color: white; border: none; border-radius: 6px; cursor: pointer; margin-right: 10px;">View Data</button>
                <button onclick="localStorage.clear(); alert('All localStorage data cleared');" style="padding: 10px 16px; background: #dc2626; color: white; border: none; border-radius: 6px; cursor: pointer;">Clear All Data</button>
            </div>
        </div>
    `;
    
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.insertBefore(container.firstElementChild, document.body.firstChild);
}

// ============================================
// RUN THIS TO START TESTING
// ============================================

// Paste in browser console:
// createFeaturesDashboard();
