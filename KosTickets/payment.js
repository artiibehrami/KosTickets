// ============================================
// PAYMENT INTEGRATION SYSTEM
// ============================================

const PAYMENT_CONFIG = {
    acceptedCards: ['visa', 'mastercard', 'amex'],
    processingFee: 0.03, // 3% fee
    minAmount: 5,
    maxAmount: 5000,
};

class PaymentProcessor {
    constructor() {
        this.currentTransaction = null;
        this.paymentHistory = this.loadPaymentHistory();
    }

    loadPaymentHistory() {
        try {
            return JSON.parse(localStorage.getItem('kostickets_payment_history')) || [];
        } catch (e) {
            return [];
        }
    }

    savePaymentHistory() {
        localStorage.setItem('kostickets_payment_history', JSON.stringify(this.paymentHistory));
    }

    validateCardNumber(cardNumber) {
        // Luhn algorithm for card validation
        const digits = cardNumber.replace(/\D/g, '');
        if (digits.length < 13 || digits.length > 19) return false;

        let sum = 0;
        let isEven = false;

        for (let i = digits.length - 1; i >= 0; i--) {
            let digit = parseInt(digits[i], 10);

            if (isEven) {
                digit *= 2;
                if (digit > 9) digit -= 9;
            }

            sum += digit;
            isEven = !isEven;
        }

        return sum % 10 === 0;
    }

    detectCardType(cardNumber) {
        const patterns = {
            visa: /^4[0-9]{12}(?:[0-9]{3})?$/,
            mastercard: /^5[1-5][0-9]{14}$/,
            amex: /^3[47][0-9]{13}$/,
        };

        for (const [type, pattern] of Object.entries(patterns)) {
            if (pattern.test(cardNumber.replace(/\s/g, ''))) {
                return type;
            }
        }
        return null;
    }

    validateExpiryDate(month, year) {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;

        const expYear = parseInt(year, 10);
        const expMonth = parseInt(month, 10);

        if (expYear < currentYear) return false;
        if (expYear === currentYear && expMonth < currentMonth) return false;

        return expMonth >= 1 && expMonth <= 12;
    }

    validateCVV(cvv) {
        return /^[0-9]{3,4}$/.test(cvv);
    }

    validatePaymentData(paymentData) {
        const errors = [];

        // Card number validation
        if (!paymentData.cardNumber || !this.validateCardNumber(paymentData.cardNumber)) {
            errors.push('Invalid card number');
        }

        // Cardholder name validation
        if (!paymentData.cardholderName || paymentData.cardholderName.trim().length < 3) {
            errors.push('Invalid cardholder name');
        }

        // Expiry validation
        if (!this.validateExpiryDate(paymentData.expiryMonth, paymentData.expiryYear)) {
            errors.push('Card expired or invalid expiry date');
        }

        // CVV validation
        if (!this.validateCVV(paymentData.cvv)) {
            errors.push('Invalid CVV');
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(paymentData.email)) {
            errors.push('Invalid email address');
        }

        return {
            valid: errors.length === 0,
            errors: errors,
        };
    }

    async processPayment(paymentData, amount) {
        // Validate amount
        if (amount < PAYMENT_CONFIG.minAmount || amount > PAYMENT_CONFIG.maxAmount) {
            return {
                success: false,
                message: `Amount must be between $${PAYMENT_CONFIG.minAmount} and $${PAYMENT_CONFIG.maxAmount}`,
            };
        }

        // Validate payment data
        const validation = this.validatePaymentData(paymentData);
        if (!validation.valid) {
            return {
                success: false,
                message: validation.errors[0],
            };
        }

        // Calculate fees
        const processingFee = amount * PAYMENT_CONFIG.processingFee;
        const totalAmount = amount + processingFee;

        // Simulate payment processing (3 second delay)
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simulate success/failure (90% success rate for demo)
                const success = Math.random() > 0.1;

                if (success) {
                    const transaction = {
                        id: this.generateTransactionId(),
                        amount: amount,
                        processingFee: processingFee,
                        totalAmount: totalAmount,
                        cardType: this.detectCardType(paymentData.cardNumber),
                        cardLast4: paymentData.cardNumber.slice(-4),
                        cardholder: paymentData.cardholderName,
                        email: paymentData.email,
                        status: 'completed',
                        timestamp: new Date().toISOString(),
                    };

                    this.paymentHistory.push(transaction);
                    this.savePaymentHistory();
                    this.currentTransaction = transaction;

                    resolve({
                        success: true,
                        message: 'Payment processed successfully!',
                        transaction: transaction,
                    });
                } else {
                    resolve({
                        success: false,
                        message: 'Payment declined. Please check your card details and try again.',
                    });
                }
            }, 3000);
        });
    }

    generateTransactionId() {
        return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    getPaymentHistory() {
        return this.paymentHistory;
    }

    maskCardNumber(cardNumber) {
        const last4 = cardNumber.slice(-4);
        return `**** **** **** ${last4}`;
    }
}

// Global payment processor instance
const paymentProcessor = new PaymentProcessor();

// Render payment form
function renderPaymentForm(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const seatSelection = JSON.parse(localStorage.getItem('kostickets_seat_selection')) || {};
    const amount = seatSelection.totalPrice || 0;

    const html = `
        <div class="payment-container">
            <div class="payment-header">
                <h2>Payment Details</h2>
                <p class="payment-subtitle">Secure payment powered by stripe</p>
            </div>

            <div class="payment-summary">
                <div class="summary-item">
                    <span>Ticket Price:</span>
                    <span>$${amount.toFixed(2)}</span>
                </div>
                <div class="summary-item">
                    <span>Processing Fee (3%):</span>
                    <span>$${(amount * 0.03).toFixed(2)}</span>
                </div>
                <div class="summary-item total">
                    <strong>Total Amount:</strong>
                    <strong>$${(amount + amount * 0.03).toFixed(2)}</strong>
                </div>
            </div>

            <form id="paymentForm" class="payment-form">
                <div class="form-section">
                    <h3>Card Information</h3>
                    
                    <div class="form-group">
                        <label for="cardholderName">Cardholder Name *</label>
                        <input 
                            type="text" 
                            id="cardholderName" 
                            name="cardholderName"
                            placeholder="John Doe"
                            required
                            aria-label="Cardholder name">
                    </div>

                    <div class="form-group">
                        <label for="cardNumber">Card Number *</label>
                        <div class="card-input-wrapper">
                            <input 
                                type="text" 
                                id="cardNumber" 
                                name="cardNumber"
                                placeholder="4532 1234 5678 9010"
                                maxlength="19"
                                required
                                aria-label="Card number">
                            <span class="card-type-icon" id="cardTypeIcon">💳</span>
                        </div>
                        <small class="form-help">16-19 digits</small>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label for="expiryMonth">Expiry Month *</label>
                            <input 
                                type="number" 
                                id="expiryMonth" 
                                name="expiryMonth"
                                placeholder="MM"
                                min="1"
                                max="12"
                                required
                                aria-label="Expiry month">
                        </div>
                        <div class="form-group">
                            <label for="expiryYear">Expiry Year *</label>
                            <input 
                                type="number" 
                                id="expiryYear" 
                                name="expiryYear"
                                placeholder="YYYY"
                                min="2025"
                                required
                                aria-label="Expiry year">
                        </div>
                        <div class="form-group">
                            <label for="cvv">CVV *</label>
                            <input 
                                type="password" 
                                id="cvv" 
                                name="cvv"
                                placeholder="123"
                                maxlength="4"
                                required
                                aria-label="Card CVV">
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <h3>Billing Address</h3>
                    
                    <div class="form-group">
                        <label for="email">Email Address *</label>
                        <input 
                            type="email" 
                            id="email" 
                            name="email"
                            placeholder="john@example.com"
                            required
                            aria-label="Email address">
                    </div>

                    <div class="form-group">
                        <label for="address">Street Address *</label>
                        <input 
                            type="text" 
                            id="address" 
                            name="address"
                            placeholder="123 Main Street"
                            required
                            aria-label="Street address">
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label for="city">City *</label>
                            <input 
                                type="text" 
                                id="city" 
                                name="city"
                                placeholder="Prishtinë"
                                required
                                aria-label="City">
                        </div>
                        <div class="form-group">
                            <label for="zipcode">Zip Code *</label>
                            <input 
                                type="text" 
                                id="zipcode" 
                                name="zipcode"
                                placeholder="10000"
                                required
                                aria-label="Zip code">
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <label class="checkbox-label">
                        <input type="checkbox" id="agreeTerms" name="agreeTerms" required>
                        <span>I agree to the Terms of Service and Privacy Policy</span>
                    </label>
                </div>

                <div class="payment-actions">
                    <button type="button" class="btn ghost" id="cancelPaymentBtn">Cancel</button>
                    <button type="submit" class="btn" id="submitPaymentBtn">
                        <span id="submitBtnText">Pay $${(amount + amount * 0.03).toFixed(2)}</span>
                        <span id="submitBtnLoader" style="display: none;">Processing...</span>
                    </button>
                </div>

                <p class="payment-security">
                    🔒 Your payment information is secure and encrypted
                </p>
            </form>
        </div>
    `;

    container.innerHTML = html;
    attachPaymentFormListeners(amount);
}

function attachPaymentFormListeners(totalAmount) {
    const form = document.getElementById('paymentForm');
    if (!form) return;

    // Format card number
    const cardInput = form.querySelector('#cardNumber');
    if (cardInput) {
        cardInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '');
            let formatted = '';
            for (let i = 0; i < value.length; i += 4) {
                formatted += value.substr(i, 4) + ' ';
            }
            e.target.value = formatted.trim();

            // Update card type icon
            const cardType = paymentProcessor.detectCardType(value);
            const icons = { visa: '💳', mastercard: '🏦', amex: '💎' };
            const icon = document.getElementById('cardTypeIcon');
            if (icon) {
                icon.textContent = icons[cardType] || '💳';
            }
        });
    }

    // Format expiry
    const monthInput = form.querySelector('#expiryMonth');
    if (monthInput) {
        monthInput.addEventListener('input', (e) => {
            if (e.target.value.length > 2) {
                e.target.value = e.target.value.slice(0, 2);
            }
        });
    }

    // Format CVV
    const cvvInput = form.querySelector('#cvv');
    if (cvvInput) {
        cvvInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
        });
    }

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = form.querySelector('#submitPaymentBtn');
        const submitText = form.querySelector('#submitBtnText');
        const submitLoader = form.querySelector('#submitBtnLoader');

        submitBtn.disabled = true;
        submitText.style.display = 'none';
        submitLoader.style.display = 'inline';

        const paymentData = {
            cardNumber: form.cardNumber.value.replace(/\s/g, ''),
            cardholderName: form.cardholderName.value,
            expiryMonth: form.expiryMonth.value,
            expiryYear: form.expiryYear.value,
            cvv: form.cvv.value,
            email: form.email.value,
            address: form.address.value,
            city: form.city.value,
            zipcode: form.zipcode.value,
        };

        const result = await paymentProcessor.processPayment(paymentData, totalAmount);

        if (result.success) {
            showNotification('✓ Payment successful! Redirecting...', 'success');
            localStorage.setItem('kostickets_payment_result', JSON.stringify({
                success: true,
                transaction: result.transaction,
            }));
            setTimeout(() => {
                window.location.href = 'checkout.html';
            }, 2000);
        } else {
            showNotification(`✗ ${result.message}`, 'error');
            submitBtn.disabled = false;
            submitText.style.display = 'inline';
            submitLoader.style.display = 'none';
        }
    });

    // Cancel button
    const cancelBtn = form.querySelector('#cancelPaymentBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            if (confirm('Cancel payment and return to booking?')) {
                window.history.back();
            }
        });
    }
}
