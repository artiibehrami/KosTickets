// ============================================
// USER REVIEWS & RATINGS SYSTEM
// ============================================

const REVIEWS_CONFIG = {
  minRating: 1,
  maxRating: 5,
  categories: ["cleanliness", "comfort", "service", "value", "punctuality"],
};

class ReviewManager {
  constructor() {
    this.reviews = this.loadReviews();
  }

  loadReviews() {
    try {
      return JSON.parse(localStorage.getItem("kostickets_reviews")) || [];
    } catch (e) {
      return [];
    }
  }

  saveReviews() {
    localStorage.setItem("kostickets_reviews", JSON.stringify(this.reviews));
  }

  addReview(reviewData) {
    const review = {
      id: `REV-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      ...reviewData,
      rating: Math.max(1, Math.min(5, reviewData.rating)),
      createdAt: new Date().toISOString(),
      helpful: 0,
      notHelpful: 0,
    };

    this.reviews.push(review);
    this.saveReviews();
    return review;
  }

  getReviewsForItem(itemId, itemType = "route") {
    return this.reviews.filter(
      (r) => r.itemId === itemId && r.itemType === itemType
    );
  }

  getRatingStats(itemId, itemType = "route") {
    const reviews = this.getReviewsForItem(itemId, itemType);
    if (reviews.length === 0) return null;

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = (totalRating / reviews.length).toFixed(1);

    const ratingDistribution = {
      5: reviews.filter((r) => r.rating === 5).length,
      4: reviews.filter((r) => r.rating === 4).length,
      3: reviews.filter((r) => r.rating === 3).length,
      2: reviews.filter((r) => r.rating === 2).length,
      1: reviews.filter((r) => r.rating === 1).length,
    };

    return {
      averageRating: parseFloat(averageRating),
      totalReviews: reviews.length,
      ratingDistribution,
    };
  }

  markReviewHelpful(reviewId) {
    const review = this.reviews.find((r) => r.id === reviewId);
    if (review) {
      review.helpful += 1;
      this.saveReviews();
    }
  }

  markReviewNotHelpful(reviewId) {
    const review = this.reviews.find((r) => r.id === reviewId);
    if (review) {
      review.notHelpful += 1;
      this.saveReviews();
    }
  }

  deleteReview(reviewId) {
    const index = this.reviews.findIndex((r) => r.id === reviewId);
    if (index > -1) {
      this.reviews.splice(index, 1);
      this.saveReviews();
      return true;
    }
    return false;
  }

  getAllReviews() {
    return this.reviews;
  }

  sortReviews(reviews, sortBy = "recent") {
    const sorted = [...reviews];

    switch (sortBy) {
      case "recent":
        return sorted.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
      case "rating-high":
        return sorted.sort((a, b) => b.rating - a.rating);
      case "rating-low":
        return sorted.sort((a, b) => a.rating - b.rating);
      case "helpful":
        return sorted.sort(
          (a, b) => b.helpful - b.notHelpful - (a.helpful - a.notHelpful)
        );
      default:
        return sorted;
    }
  }
}

// Global review manager instance
const reviewManager = new ReviewManager();

// Review rating component
function renderRatingStars(rating, interactive = false, onRate = null) {
  let html = '<div class="rating-stars';
  if (interactive) html += " interactive";
  html += '">';

  for (let i = 1; i <= 5; i++) {
    const filled = i <= rating;
    const starClass = filled ? "filled" : "";
    const dataRating = interactive ? `data-rating="${i}"` : "";

    html += `
            <button 
                class="star ${starClass}" 
                ${dataRating}
                aria-label="Rate ${i} out of 5"
                title="${i} out of 5 stars">
                ★
            </button>
        `;
  }

  html += "</div>";

  const element = document.createElement("div");
  element.innerHTML = html;
  const container = element.querySelector(".rating-stars");

  if (interactive && onRate) {
    const stars = container.querySelectorAll(".star");
    stars.forEach((star) => {
      star.addEventListener("click", (e) => {
        const rating = parseInt(e.target.dataset.rating, 10);
        onRate(rating);
      });

      star.addEventListener("mouseover", (e) => {
        const rating = parseInt(e.target.dataset.rating, 10);
        stars.forEach((s, idx) => {
          if (idx + 1 <= rating) {
            s.classList.add("hovered");
          } else {
            s.classList.remove("hovered");
          }
        });
      });
    });

    container.addEventListener("mouseout", () => {
      stars.forEach((s) => s.classList.remove("hovered"));
    });
  }

  return container;
}

// Review form modal
function renderReviewModal(
  itemId,
  itemType = "route",
  itemName = "",
  onSubmit = null
) {
  const existingReviews = reviewManager.getReviewsForItem(itemId, itemType);

  const html = `
        <div class="modal-overlay" id="reviewModal">
            <div class="modal-content review-modal">
                <div class="modal-header">
                    <h2>Write a Review</h2>
                    <button class="modal-close" id="closeReviewModal">×</button>
                </div>

                <div class="modal-body">
                    <div class="review-item-info">
                        <strong>${
                          itemType.charAt(0).toUpperCase() + itemType.slice(1)
                        }:</strong>
                        <span>${itemName || "Unknown"}</span>
                    </div>

                    <form id="reviewForm">
                        <div class="form-group">
                            <label>Your Rating *</label>
                            <div id="ratingSelector"></div>
                            <input type="hidden" id="ratingInput" name="rating" value="5">
                        </div>

                        <div class="form-group">
                            <label for="reviewTitle">Review Title *</label>
                            <input 
                                type="text" 
                                id="reviewTitle" 
                                name="title"
                                placeholder="E.g., Great service and comfortable seats"
                                maxlength="100"
                                required>
                        </div>

                        <div class="form-group">
                            <label for="reviewComment">Your Review *</label>
                            <textarea 
                                id="reviewComment" 
                                name="comment"
                                placeholder="Share your experience..."
                                rows="5"
                                maxlength="500"
                                required></textarea>
                            <small id="charCount">0/500</small>
                        </div>

                        <div class="form-group">
                            <label for="reviewerName">Your Name *</label>
                            <input 
                                type="text" 
                                id="reviewerName" 
                                name="reviewerName"
                                placeholder="John Doe"
                                required>
                        </div>

                        <div class="checkbox-group">
                            <label class="checkbox-label">
                                <input type="checkbox" name="verifiedPurchase" checked disabled>
                                <span>✓ Verified Purchase</span>
                            </label>
                            <label class="checkbox-label">
                                <input type="checkbox" name="displayAnonymously">
                                <span>Display anonymously</span>
                            </label>
                        </div>

                        <div class="modal-actions">
                            <button type="button" class="btn ghost" id="cancelReviewBtn">Cancel</button>
                            <button type="submit" class="btn">Submit Review</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

  const container = document.createElement("div");
  container.innerHTML = html;
  const modal = container.firstElementChild;
  document.body.appendChild(modal);

  // Render rating stars
  const ratingSelector = modal.querySelector("#ratingSelector");
  const ratingInput = modal.querySelector("#ratingInput");
  const ratingStars = renderRatingStars(5, true, (rating) => {
    ratingInput.value = rating;
    ratingStars.querySelectorAll(".star").forEach((star, idx) => {
      if (idx + 1 <= rating) {
        star.classList.add("filled");
      } else {
        star.classList.remove("filled");
      }
    });
  });
  ratingSelector.appendChild(ratingStars);

  // Character counter
  const textarea = modal.querySelector("#reviewComment");
  textarea.addEventListener("input", (e) => {
    modal.querySelector(
      "#charCount"
    ).textContent = `${e.target.value.length}/500`;
  });

  // Form submission
  const form = modal.querySelector("#reviewForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const review = reviewManager.addReview({
      itemId: itemId,
      itemType: itemType,
      rating: parseInt(ratingInput.value, 10),
      title: form.title.value,
      comment: form.comment.value,
      reviewerName: form.displayAnonymously.checked
        ? "Anonymous"
        : form.reviewerName.value,
      verifiedPurchase: true,
    });

    showNotification("✓ Thank you for your review!", "success");
    modal.remove();

    if (onSubmit) onSubmit(review);
  });

  // Close handlers
  modal
    .querySelector("#closeReviewModal")
    .addEventListener("click", () => modal.remove());
  modal
    .querySelector("#cancelReviewBtn")
    .addEventListener("click", () => modal.remove());

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.remove();
  });
}

// Display reviews on page
function renderReviewsSection(
  containerId,
  itemId,
  itemType = "route",
  itemName = ""
) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const reviews = reviewManager.getReviewsForItem(itemId, itemType);
  const stats = reviewManager.getRatingStats(itemId, itemType);
  const sortedReviews = reviewManager.sortReviews(reviews, "recent");

  let html = `
        <div class="reviews-section">
            <div class="reviews-header">
                <h3>Customer Reviews</h3>
                <button class="btn small" id="writeReviewBtn">Write a Review</button>
            </div>
    `;

  if (stats) {
    const percentages = {
      5: Math.round((stats.ratingDistribution[5] / stats.totalReviews) * 100),
      4: Math.round((stats.ratingDistribution[4] / stats.totalReviews) * 100),
      3: Math.round((stats.ratingDistribution[3] / stats.totalReviews) * 100),
      2: Math.round((stats.ratingDistribution[2] / stats.totalReviews) * 100),
      1: Math.round((stats.ratingDistribution[1] / stats.totalReviews) * 100),
    };

    html += `
            <div class="reviews-summary">
                <div class="rating-overview">
                    <div class="average-rating">
                        <span class="big-rating">${stats.averageRating}</span>
                        <div class="rating-stars-display">
                            ${"★".repeat(
                              Math.round(stats.averageRating)
                            )}${"☆".repeat(5 - Math.round(stats.averageRating))}
                        </div>
                        <small>${stats.totalReviews} review${
      stats.totalReviews !== 1 ? "s" : ""
    }</small>
                    </div>

                    <div class="rating-bars">
        `;

    for (let i = 5; i >= 1; i--) {
      html += `
                <div class="rating-bar-row">
                    <span class="stars">${"★".repeat(i)}${"☆".repeat(
        5 - i
      )}</span>
                    <div class="bar">
                        <div class="bar-fill" style="width: ${
                          percentages[i]
                        }%"></div>
                    </div>
                    <span class="count">${stats.ratingDistribution[i]}</span>
                </div>
            `;
    }

    html += `
                    </div>
                </div>
            </div>
        `;
  } else {
    html += `
            <div class="no-reviews">
                <p>No reviews yet. Be the first to review!</p>
            </div>
        `;
  }

  if (sortedReviews.length > 0) {
    html += `
            <div class="reviews-list">
                <div class="sort-reviews">
                    <label for="sortReviews">Sort by:</label>
                    <select id="sortReviews">
                        <option value="recent">Most Recent</option>
                        <option value="rating-high">Highest Rating</option>
                        <option value="rating-low">Lowest Rating</option>
                        <option value="helpful">Most Helpful</option>
                    </select>
                </div>
        `;

    sortedReviews.forEach((review) => {
      const date = new Date(review.createdAt).toLocaleDateString();
      const helpfulScore = review.helpful - review.notHelpful;

      html += `
                <div class="review-item" data-review-id="${review.id}">
                    <div class="review-header">
                        <div class="reviewer-info">
                            <strong>${review.reviewerName}</strong>
                            <span class="verified-badge">✓ Verified Purchase</span>
                        </div>
                        <span class="review-date">${date}</span>
                    </div>

                    <div class="review-rating">
                        <span class="stars">${"★".repeat(
                          review.rating
                        )}${"☆".repeat(5 - review.rating)}</span>
                        <strong>${review.title}</strong>
                    </div>

                    <p class="review-comment">${review.comment}</p>

                    <div class="review-footer">
                        <div class="helpful-buttons">
                            <button class="helpful-btn" data-review-id="${
                              review.id
                            }" data-action="helpful">
                                👍 Helpful (${review.helpful})
                            </button>
                            <button class="helpful-btn" data-review-id="${
                              review.id
                            }" data-action="not-helpful">
                                👎 Not Helpful (${review.notHelpful})
                            </button>
                        </div>
                    </div>
                </div>
            `;
    });

    html += "</div>";
  }

  html += "</div>";

  container.innerHTML = html;

  // Write review button
  const writeBtn = container.querySelector("#writeReviewBtn");
  if (writeBtn) {
    writeBtn.addEventListener("click", () => {
      renderReviewModal(itemId, itemType, itemName, (newReview) => {
        renderReviewsSection(containerId, itemId, itemType, itemName);
      });
    });
  }

  // Helpful buttons
  const helpfulBtns = container.querySelectorAll(".helpful-btn");
  helpfulBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const reviewId = btn.dataset.reviewId;
      const action = btn.dataset.action;

      if (action === "helpful") {
        reviewManager.markReviewHelpful(reviewId);
      } else {
        reviewManager.markReviewNotHelpful(reviewId);
      }

      renderReviewsSection(containerId, itemId, itemType, itemName);
      showNotification("Thank you for your feedback!", "info", 2000);
    });
  });

  // Sort reviews
  const sortSelect = container.querySelector("#sortReviews");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      const sorted = reviewManager.sortReviews(reviews, e.target.value);
      // Re-render with sorted reviews
      const reviewsList = container.querySelector(".reviews-list");
      if (reviewsList) {
        reviewsList.innerHTML = `
                    <div class="sort-reviews">
                        <label for="sortReviews">Sort by:</label>
                        <select id="sortReviews">
                            <option value="recent" ${
                              e.target.value === "recent" ? "selected" : ""
                            }>Most Recent</option>
                            <option value="rating-high" ${
                              e.target.value === "rating-high" ? "selected" : ""
                            }>Highest Rating</option>
                            <option value="rating-low" ${
                              e.target.value === "rating-low" ? "selected" : ""
                            }>Lowest Rating</option>
                            <option value="helpful" ${
                              e.target.value === "helpful" ? "selected" : ""
                            }>Most Helpful</option>
                        </select>
                    </div>
                    ${sorted
                      .map(
                        (review) => `
                        <div class="review-item" data-review-id="${review.id}">
                            <div class="review-header">
                                <div class="reviewer-info">
                                    <strong>${review.reviewerName}</strong>
                                    <span class="verified-badge">✓ Verified Purchase</span>
                                </div>
                                <span class="review-date">${new Date(
                                  review.createdAt
                                ).toLocaleDateString()}</span>
                            </div>
                            <div class="review-rating">
                                <span class="stars">${"★".repeat(
                                  review.rating
                                )}${"☆".repeat(5 - review.rating)}</span>
                                <strong>${review.title}</strong>
                            </div>
                            <p class="review-comment">${review.comment}</p>
                            <div class="review-footer">
                                <div class="helpful-buttons">
                                    <button class="helpful-btn" data-review-id="${
                                      review.id
                                    }" data-action="helpful">
                                        👍 Helpful (${review.helpful})
                                    </button>
                                    <button class="helpful-btn" data-review-id="${
                                      review.id
                                    }" data-action="not-helpful">
                                        👎 Not Helpful (${review.notHelpful})
                                    </button>
                                </div>
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                `;

        // Reattach listeners
        const newHelpfulBtns = reviewsList.querySelectorAll(".helpful-btn");
        newHelpfulBtns.forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            const reviewId = btn.dataset.reviewId;
            const action = btn.dataset.action;
            if (action === "helpful") reviewManager.markReviewHelpful(reviewId);
            else reviewManager.markReviewNotHelpful(reviewId);
            renderReviewsSection(containerId, itemId, itemType, itemName);
          });
        });

        const newSortSelect = reviewsList.querySelector("#sortReviews");
        newSortSelect.addEventListener("change", (e) => {
          arguments[0].currentTarget = newSortSelect;
          const evt = new Event("change");
          newSortSelect.dispatchEvent(evt);
        });
      }
    });
  }
}
