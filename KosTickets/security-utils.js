// Security Utilities - XSS Protection, Input Sanitization, Validation

/**
 * Sanitize HTML to prevent XSS attacks
 */
function sanitizeHTML(str) {
  if (typeof str !== 'string') return '';
  
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Sanitize user input (remove potentially dangerous characters)
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/[<>]/g, '') // Remove < and >
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers like onclick=
    .trim();
}

/**
 * Validate email format
 */
function validateEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validate phone number (basic validation)
 */
function validatePhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  // Remove spaces, dashes, parentheses
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');
  // Check if it's digits and reasonable length
  return /^\d{8,15}$/.test(cleaned);
}

/**
 * Validate credit card number (Luhn algorithm)
 */
function validateCardNumber(cardNumber) {
  if (!cardNumber || typeof cardNumber !== 'string') return false;
  
  const cleaned = cardNumber.replace(/\s/g, '');
  if (!/^\d{13,19}$/.test(cleaned)) return false;
  
  // Luhn algorithm
  let sum = 0;
  let isEven = false;
  
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i]);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
}

/**
 * Validate CVV
 */
function validateCVV(cvv) {
  if (!cvv || typeof cvv !== 'string') return false;
  return /^\d{3,4}$/.test(cvv.trim());
}

/**
 * Validate expiry date (MM/YY format)
 */
function validateExpiry(expiry) {
  if (!expiry || typeof expiry !== 'string') return false;
  
  const match = expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  
  const month = parseInt(match[1]);
  const year = parseInt('20' + match[2]);
  
  if (month < 1 || month > 12) return false;
  
  const now = new Date();
  const expiryDate = new Date(year, month - 1);
  
  return expiryDate >= now;
}

/**
 * Validate name (letters, spaces, hyphens, apostrophes)
 */
function validateName(name) {
  if (!name || typeof name !== 'string') return false;
  return /^[a-zA-Z\s\-']{2,50}$/.test(name.trim());
}

/**
 * Validate date string
 */
function validateDate(dateString) {
  if (!dateString) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}

/**
 * Validate future date
 */
function validateFutureDate(dateString) {
  if (!validateDate(dateString)) return false;
  const date = new Date(dateString);
  const now = new Date();
  return date >= now;
}

/**
 * Escape special characters for use in regex
 */
function escapeRegex(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validate and sanitize form data
 */
function validateFormData(formData, schema) {
  const errors = {};
  const sanitized = {};
  
  for (const [field, rules] of Object.entries(schema)) {
    const value = formData[field];
    
    // Check required
    if (rules.required && (!value || value.trim() === '')) {
      errors[field] = `${field} is required`;
      continue;
    }
    
    // Skip validation if field is empty and not required
    if (!value || value.trim() === '') {
      sanitized[field] = '';
      continue;
    }
    
    // Sanitize input
    let sanitizedValue = sanitizeInput(value);
    
    // Apply validators
    if (rules.validator && !rules.validator(sanitizedValue)) {
      errors[field] = rules.message || `${field} is invalid`;
      continue;
    }
    
    // Apply min/max length
    if (rules.minLength && sanitizedValue.length < rules.minLength) {
      errors[field] = `${field} must be at least ${rules.minLength} characters`;
      continue;
    }
    
    if (rules.maxLength && sanitizedValue.length > rules.maxLength) {
      errors[field] = `${field} must be at most ${rules.maxLength} characters`;
      continue;
    }
    
    sanitized[field] = sanitizedValue;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: sanitized
  };
}

/**
 * Show form validation errors
 */
function showFormErrors(errors, formElement) {
  // Clear previous errors
  formElement.querySelectorAll('.field-error').forEach(el => {
    el.textContent = '';
    el.style.display = 'none';
  });
  
  // Show new errors
  for (const [field, message] of Object.entries(errors)) {
    const errorElement = formElement.querySelector(`#${field}-error`) || 
                        formElement.querySelector(`.${field}-error`);
    
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.style.display = 'block';
      errorElement.setAttribute('role', 'alert');
      errorElement.setAttribute('aria-live', 'polite');
    }
  }
}

/**
 * Clear form validation errors
 */
function clearFormErrors(formElement) {
  formElement.querySelectorAll('.field-error').forEach(el => {
    el.textContent = '';
    el.style.display = 'none';
  });
}

// Export functions for use in other files
if (typeof window !== 'undefined') {
  window.SecurityUtils = {
    sanitizeHTML,
    sanitizeInput,
    validateEmail,
    validatePhone,
    validateCardNumber,
    validateCVV,
    validateExpiry,
    validateName,
    validateDate,
    validateFutureDate,
    escapeRegex,
    validateFormData,
    showFormErrors,
    clearFormErrors
  };
}
















