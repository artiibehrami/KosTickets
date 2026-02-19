// ============================================
// BOOKING CANCELLATION SYSTEM
// ============================================

const CANCELLATION_CONFIG = {
    refundPolicy: {
        moreThan48Hours: 0.95, // 95% refund
        between24And48Hours: 0.80, // 80% refund
        lessThan24Hours: 0.50, // 50% refund
        cannotCancel: false, // Within 2 hours of departure
    },
    cancellationReasons: [
        'Change of plans',
        'Found alternative',
        'Schedule conflict',
        'Not feeling well',
        'Financial reasons',
        'Other (please specify)',
    ],
};

class BookingManager {
    constructor() {
        this.bookings = this.loadBookings();
    }

    loadBookings() {
        try {
            return JSON.parse(localStorage.getItem('kostickets_bookings')) || [];
        } catch (e) {
            return [];
        }
    }

    saveBookings() {
        localStorage.setItem('kostickets_bookings', JSON.stringify(this.bookings));
    }

    createBooking(bookingData) {
        const booking = {
            id: this.generateBookingId(),
            ...bookingData,
            status: 'confirmed',
            createdAt: new Date().toISOString(),
            pnr: this.generatePNR(),
        };

        this.bookings.push(booking);
        this.saveBookings();
        return booking;
    }

    generateBookingId() {
        return `BK-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    }

    generatePNR() {
        // PNR (Passenger Name Record) format: 6 alphanumeric characters
        return Math.random().toString(36).substr(2, 6).toUpperCase();
    }

    getBooking(bookingId) {
        return this.bookings.find(b => b.id === bookingId);
    }

    getUserBookings(userId) {
        return this.bookings.filter(b => b.userId === userId);
    }

    calculateRefund(booking, departureTime) {
        const now = new Date();
        const departure = new Date(departureTime);
        const hoursUntilDeparture = (departure - now) / (1000 * 60 * 60);

        let refundPercentage = 0;

        if (hoursUntilDeparture > 48) {
            refundPercentage = CANCELLATION_CONFIG.refundPolicy.moreThan48Hours;
        } else if (hoursUntilDeparture > 24) {
            refundPercentage = CANCELLATION_CONFIG.refundPolicy.between24And48Hours;
        } else if (hoursUntilDeparture > 2) {
            refundPercentage = CANCELLATION_CONFIG.refundPolicy.lessThan24Hours;
        } else {
            return {
                canCancel: false,
                message: 'Cancellations are not allowed within 2 hours of departure',
            };
        }

        return {
            canCancel: true,
            refundPercentage: refundPercentage,
            refundAmount: booking.totalPrice * refundPercentage,
            originalAmount: booking.totalPrice,
            cancellationFee: booking.totalPrice * (1 - refundPercentage),
            hoursUntilDeparture: Math.ceil(hoursUntilDeparture),
        };
    }

    cancelBooking(bookingId, reason, comments = '') {
        const booking = this.getBooking(bookingId);
        if (!booking) {
            return { success: false, message: 'Booking not found' };
        }

        if (booking.status === 'cancelled') {
            return { success: false, message: 'Booking is already cancelled' };
        }

        const refundInfo = this.calculateRefund(booking, booking.departureTime);
        if (!refundInfo.canCancel) {
            return { success: false, message: refundInfo.message };
        }

        // Update booking status
        const bookingIndex = this.bookings.findIndex(b => b.id === bookingId);
        if (bookingIndex !== -1) {
            this.bookings[bookingIndex].status = 'cancelled';
            this.bookings[bookingIndex].cancellationData = {
                cancelledAt: new Date().toISOString(),
                reason: reason,
                comments: comments,
                refundAmount: refundInfo.refundAmount,
                refundPercentage: refundInfo.refundPercentage,
                refundStatus: 'pending',
            };

            this.saveBookings();

            return {
                success: true,
                booking: this.bookings[bookingIndex],
                refundInfo: refundInfo,
            };
        }

        return { success: false, message: 'Failed to cancel booking' };
    }

    getAllBookings() {
        return this.bookings;
    }

    getBookingStats() {
        return {
            total: this.bookings.length,
            confirmed: this.bookings.filter(b => b.status === 'confirmed').length,
            cancelled: this.bookings.filter(b => b.status === 'cancelled').length,
            completed: this.bookings.filter(b => b.status === 'completed').length,
        };
    }
}

// Global booking manager instance
const bookingManager = new BookingManager();

// Render cancellation modal
function renderCancellationModal(bookingId, onCancel) {
    const booking = bookingManager.getBooking(bookingId);
    if (!booking) {
        showNotification('Booking not found', 'error');
        return;
    }

    const refundInfo = bookingManager.calculateRefund(booking, booking.departureTime);

    const html = `
        <div class="modal-overlay" id="cancellationModal">
            <div class="modal-content cancellation-modal">
                <div class="modal-header">
                    <h2>Cancel Booking</h2>
                    <button class="modal-close" id="cancelModalCloseBtn">×</button>
                </div>

                <div class="modal-body">
                    <div class="cancellation-warning">
                        <span class="warning-icon">⚠️</span>
                        <span>This action cannot be undone</span>
                    </div>

                    <div class="booking-summary">
                        <h3>Booking Details</h3>
                        <div class="summary-row">
                            <span>Booking ID:</span>
                            <strong>${booking.id}</strong>
                        </div>
                        <div class="summary-row">
                            <span>Passenger:</span>
                            <strong>${booking.passengerName || 'N/A'}</strong>
                        </div>
                        <div class="summary-row">
                            <span>Route:</span>
                            <strong>${booking.from || 'N/A'} → ${booking.to || 'N/A'}</strong>
                        </div>
                        <div class="summary-row">
                            <span>Departure:</span>
                            <strong>${new Date(booking.departureTime).toLocaleString()}</strong>
                        </div>
                    </div>

                    ${refundInfo.canCancel ? `
                        <div class="refund-info">
                            <h3>Refund Information</h3>
                            <div class="refund-banner ${refundInfo.refundPercentage > 0.9 ? 'success' : refundInfo.refundPercentage > 0.7 ? 'warning' : 'danger'}">
                                <div class="refund-amount">
                                    <strong>Refund Amount:</strong>
                                    <span class="amount">$${refundInfo.refundAmount.toFixed(2)}</span>
                                </div>
                                <div class="refund-details">
                                    <small>Original Price: $${refundInfo.originalAmount.toFixed(2)}</small>
                                    <small>Cancellation Fee: $${refundInfo.cancellationFee.toFixed(2)}</small>
                                    <small>Refund %: ${(refundInfo.refundPercentage * 100).toFixed(0)}%</small>
                                </div>
                            </div>
                            <p class="refund-note">
                                💡 You are eligible for a ${(refundInfo.refundPercentage * 100).toFixed(0)}% refund because you have ${refundInfo.hoursUntilDeparture} hours until departure.
                            </p>
                        </div>
                    ` : `
                        <div class="refund-info error">
                            <p class="error-message">❌ ${refundInfo.message}</p>
                        </div>
                    `}

                    ${refundInfo.canCancel ? `
                        <form id="cancellationForm">
                            <div class="form-group">
                                <label for="cancellationReason">Reason for Cancellation *</label>
                                <select id="cancellationReason" name="cancellationReason" required>
                                    <option value="">Select a reason...</option>
                                    ${CANCELLATION_CONFIG.cancellationReasons.map(reason => 
                                        `<option value="${reason}">${reason}</option>`
                                    ).join('')}
                                </select>
                            </div>

                            <div class="form-group">
                                <label for="cancellationComments">Additional Comments</label>
                                <textarea 
                                    id="cancellationComments" 
                                    name="cancellationComments"
                                    placeholder="Tell us why you're cancelling (optional)"
                                    rows="4"></textarea>
                            </div>

                            <div class="checkbox-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="confirmCancellation" name="confirmCancellation" required>
                                    <span>I understand I will receive a refund of <strong>$${refundInfo.refundAmount.toFixed(2)}</strong></span>
                                </label>
                            </div>

                            <div class="modal-actions">
                                <button type="button" class="btn ghost" id="keepBookingBtn">Keep Booking</button>
                                <button type="submit" class="btn danger" id="confirmCancelBtn">Confirm Cancellation</button>
                            </div>
                        </form>
                    ` : `
                        <div class="modal-actions">
                            <button type="button" class="btn" id="keepBookingBtn2">Close</button>
                        </div>
                    `}
                </div>
            </div>
        </div>
    `;

    // Insert modal into DOM
    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = html;
    document.body.appendChild(modalContainer.firstElementChild);

    // Attach event listeners
    const modal = document.getElementById('cancellationModal');
    const closeBtn = document.getElementById('cancelModalCloseBtn');
    const keepBtn = document.getElementById('keepBookingBtn') || document.getElementById('keepBookingBtn2');
    const form = document.getElementById('cancellationForm');

    if (closeBtn) closeBtn.addEventListener('click', () => modal.remove());
    if (keepBtn) keepBtn.addEventListener('click', () => modal.remove());

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const reason = form.cancellationReason.value;
            const comments = form.cancellationComments.value;

            const result = bookingManager.cancelBooking(bookingId, reason, comments);

            if (result.success) {
                showNotification(`✓ Booking cancelled. Refund: $${result.refundInfo.refundAmount.toFixed(2)}`, 'success');
                modal.remove();
                if (onCancel) onCancel(result);
            } else {
                showNotification(`✗ ${result.message}`, 'error');
            }
        });
    }

    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

// Add cancel button to booking cards
function addCancelBookingButton(bookingId, containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn small ghost';
    cancelBtn.textContent = 'Cancel Booking';
    cancelBtn.addEventListener('click', () => {
        renderCancellationModal(bookingId, (result) => {
            // Refresh booking display
            location.reload();
        });
    });

    container.appendChild(cancelBtn);
}
