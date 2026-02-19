// ============================================
// SEAT SELECTION SYSTEM FOR BUSES
// ============================================

const SEAT_CONFIG = {
    rows: 12,
    seatsPerRow: 4,
    layout: ['A', 'B', 'C', 'D'], // Column labels
    reserved: [], // Will be populated from localStorage
};

class SeatSelector {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.selectedSeats = [];
        this.reservedSeats = [];
        this.pricePerSeat = 0;
    }

    init(busId, pricePerSeat, reserved = []) {
        this.busId = busId;
        this.pricePerSeat = pricePerSeat;
        this.reservedSeats = reserved || [];
        this.selectedSeats = [];
        this.render();
        this.attachEventListeners();
    }

    render() {
        if (!this.container) return;

        let html = `
            <div class="seat-selection-container">
                <h3>Select Your Seat</h3>
                <div class="seat-legend">
                    <div class="legend-item">
                        <div class="seat available"></div>
                        <span>Available</span>
                    </div>
                    <div class="legend-item">
                        <div class="seat selected"></div>
                        <span>Selected</span>
                    </div>
                    <div class="legend-item">
                        <div class="seat reserved"></div>
                        <span>Reserved</span>
                    </div>
                </div>

                <div class="bus-diagram">
                    <div class="bus-front">🚌 FRONT</div>
                    <div class="seats-grid">
        `;

        // Generate seats
        for (let row = 1; row <= SEAT_CONFIG.rows; row++) {
            html += `<div class="seat-row" data-row="${row}">`;
            for (let col = 0; col < SEAT_CONFIG.layout.length; col++) {
                const seatId = `${row}${SEAT_CONFIG.layout[col]}`;
                const isReserved = this.reservedSeats.includes(seatId);
                const isSelected = this.selectedSeats.includes(seatId);

                const seatClass = isReserved ? 'reserved' : isSelected ? 'selected' : 'available';
                const disabled = isReserved ? 'disabled' : '';

                html += `
                    <button 
                        class="seat ${seatClass}" 
                        data-seat-id="${seatId}"
                        ${disabled}
                        aria-label="Seat ${seatId}"
                        title="Seat ${seatId}">
                        ${seatId}
                    </button>
                `;
            }
            html += '</div>';
        }

        html += `
                    </div>
                    <div class="bus-back">BACK</div>
                </div>

                <div class="seat-summary">
                    <div class="selected-seats-display">
                        <strong>Selected Seats:</strong>
                        <span id="selectedSeatsText">${this.selectedSeats.length === 0 ? 'None' : this.selectedSeats.join(', ')}</span>
                    </div>
                    <div class="seat-price-summary">
                        <div class="price-row">
                            <span>Seats (${this.selectedSeats.length}x)</span>
                            <span>$${(this.selectedSeats.length * this.pricePerSeat).toFixed(2)}</span>
                        </div>
                        <div class="price-row total">
                            <strong>Total Price:</strong>
                            <strong>$${(this.selectedSeats.length * this.pricePerSeat).toFixed(2)}</strong>
                        </div>
                    </div>
                </div>

                <div class="seat-controls">
                    <button class="btn small ghost" id="clearSeatsBtn">Clear Selection</button>
                    <button class="btn small" id="confirmSeatsBtn" ${this.selectedSeats.length === 0 ? 'disabled' : ''}>
                        Confirm Seats (${this.selectedSeats.length})
                    </button>
                </div>
            </div>
        `;

        this.container.innerHTML = html;
    }

    attachEventListeners() {
        // Seat selection
        const seatButtons = this.container.querySelectorAll('.seat.available');
        seatButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.toggleSeat(e.target));
        });

        // Clear button
        const clearBtn = this.container.querySelector('#clearSeatsBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearSelection());
        }

        // Confirm button
        const confirmBtn = this.container.querySelector('#confirmSeatsBtn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => this.confirmSelection());
        }
    }

    toggleSeat(seatElement) {
        const seatId = seatElement.dataset.seatId;
        const isSelected = this.selectedSeats.includes(seatId);

        // Max 4 seats per booking
        if (!isSelected && this.selectedSeats.length >= 4) {
            showNotification('Maximum 4 seats per booking', 'warning');
            return;
        }

        if (isSelected) {
            this.selectedSeats = this.selectedSeats.filter(s => s !== seatId);
            seatElement.classList.remove('selected');
            seatElement.classList.add('available');
        } else {
            this.selectedSeats.push(seatId);
            seatElement.classList.remove('available');
            seatElement.classList.add('selected');
        }

        this.updateSummary();
        this.render();
        this.attachEventListeners();
    }

    clearSelection() {
        this.selectedSeats = [];
        this.updateSummary();
        this.render();
        this.attachEventListeners();
        showNotification('Seat selection cleared', 'info');
    }

    updateSummary() {
        const seatsText = this.container.querySelector('#selectedSeatsText');
        if (seatsText) {
            seatsText.textContent = this.selectedSeats.length === 0 ? 'None' : this.selectedSeats.join(', ');
        }

        // Update price display
        const priceDisplay = this.container.querySelector('.price-row strong');
        if (priceDisplay) {
            const totalPrice = this.selectedSeats.length * this.pricePerSeat;
            const priceElements = this.container.querySelectorAll('.price-row');
            if (priceElements.length >= 2) {
                priceElements[0].innerHTML = `<span>Seats (${this.selectedSeats.length}x)</span><span>$${totalPrice.toFixed(2)}</span>`;
                const totalElements = priceElements[1].querySelectorAll('strong');
                totalElements[1].textContent = `$${totalPrice.toFixed(2)}`;
            }
        }

        // Update confirm button state
        const confirmBtn = this.container.querySelector('#confirmSeatsBtn');
        if (confirmBtn) {
            confirmBtn.disabled = this.selectedSeats.length === 0;
            confirmBtn.textContent = `Confirm Seats (${this.selectedSeats.length})`;
        }
    }

    confirmSelection() {
        if (this.selectedSeats.length === 0) {
            showNotification('Please select at least one seat', 'warning');
            return;
        }

        // Save selected seats to localStorage
        const bookingData = {
            busId: this.busId,
            seats: this.selectedSeats,
            totalPrice: this.selectedSeats.length * this.pricePerSeat,
            selectedAt: new Date().toISOString()
        };

        localStorage.setItem('kostickets_seat_selection', JSON.stringify(bookingData));
        showNotification(`✓ ${this.selectedSeats.length} seat${this.selectedSeats.length > 1 ? 's' : ''} selected!`, 'success');

        // Trigger custom event for booking flow
        window.dispatchEvent(new CustomEvent('seatSelectionComplete', { detail: bookingData }));
    }

    getSelectedSeats() {
        return this.selectedSeats;
    }

    getTotalPrice() {
        return this.selectedSeats.length * this.pricePerSeat;
    }
}

// Initialize seat selector on page load
function initSeatSelection(busId, pricePerSeat, reservedSeats = []) {
    const container = document.getElementById('seatSelectionContainer');
    if (container) {
        const seatSelector = new SeatSelector('seatSelectionContainer');
        seatSelector.init(busId, pricePerSeat, reservedSeats);
        window.seatSelector = seatSelector; // Global reference for other functions
    }
}
