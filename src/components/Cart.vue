<template>
  <div class="cart-section">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2>
        <i class="fas fa-shopping-cart me-2 text-success"></i>
        Shopping Cart
      </h2>
      <div v-if="cart.length > 0" class="cart-summary-mini">
        <span class="badge bg-primary me-2">{{ totalItems }} items</span>
        <span class="h5 text-success mb-0">{{ formatPrice(totalPrice) }} EGP</span>
      </div>
    </div>
    
    <!-- Empty Cart -->
    <div v-if="cart.length === 0" class="empty-cart">
      <div class="text-center py-5">
        <i class="fas fa-shopping-cart text-muted mb-3" style="font-size: 4rem;"></i>
        <h4 class="text-muted">Your cart is empty</h4>
        <p class="text-muted">Start shopping to add items to your cart!</p>
        <button class="btn btn-primary btn-lg mt-3">
          <i class="fas fa-store me-2"></i>
          Continue Shopping
        </button>
      </div>
    </div>
    
    <!-- Cart Items -->
    <div v-else class="cart-content">
      <!-- Cart Items List -->
      <div class="cart-items mb-4">
        <div 
          v-for="(item, index) in cart" 
          :key="`${item.id}-${index}`"
          class="cart-item card mb-3"
        >
          <div class="card-body">
            <div class="row align-items-center">
              <!-- Product Image -->
              <div class="col-md-2 col-3">
                <img 
                  :src="item.image" 
                  :alt="item.name" 
                  class="cart-item-image img-fluid rounded"
                />
              </div>
              
              <!-- Product Details -->
              <div class="col-md-4 col-9">
                <h6 class="cart-item-name mb-1">{{ item.name }}</h6>
                <small class="text-muted d-block">{{ item.category }}</small>
                <small class="text-muted">{{ item.description.substring(0, 60) }}...</small>
                
                <!-- Product Features -->
                <div class="mt-2" v-if="item.features">
                  <small 
                    v-for="feature in item.features.slice(0, 2)" 
                    :key="feature" 
                    class="badge bg-light text-dark me-1"
                  >
                    {{ feature }}
                  </small>
                </div>
              </div>
              
              <!-- Quantity Controls -->
              <div class="col-md-2 col-6 text-center">
                <label class="form-label small text-muted">Quantity</label>
                <div class="quantity-controls">
                  <button 
                    @click="updateQuantity(index, item.quantity - 1)"
                    class="btn btn-outline-secondary btn-sm"
                    :disabled="item.quantity <= 1"
                  >
                    <i class="fas fa-minus"></i>
                  </button>
                  <input 
                    :value="item.quantity"
                    @input="updateQuantity(index, parseInt($event.target.value) || 1)"
                    type="number" 
                    min="1" 
                    max="99"
                    class="form-control form-control-sm text-center mx-2 quantity-input"
                  />
                  <button 
                    @click="updateQuantity(index, item.quantity + 1)"
                    class="btn btn-outline-secondary btn-sm"
                  >
                    <i class="fas fa-plus"></i>
                  </button>
                </div>
              </div>
              
              <!-- Unit Price -->
              <div class="col-md-2 col-6 text-center">
                <label class="form-label small text-muted">Unit Price</label>
                <div class="unit-price">
                  <div v-if="discount > 0" class="discount-price">
                    <small class="text-muted text-decoration-line-through d-block">
                      {{ formatPrice(item.price) }} EGP
                    </small>
                    <strong class="text-success">
                      {{ formatPrice(item.price - (item.price * discount / 100)) }} EGP
                    </strong>
                  </div>
                  <strong v-else class="text-primary">
                    {{ formatPrice(item.price) }} EGP
                  </strong>
                </div>
              </div>
              
              <!-- Total Price & Actions -->
              <div class="col-md-2 col-12 text-center">
                <label class="form-label small text-muted">Total</label>
                <div class="item-total mb-2">
                  <strong class="h6 text-success">
                    {{ formatPrice(getItemTotal(item)) }} EGP
                  </strong>
                </div>
                <button 
                  @click="$emit('remove-from-cart', index)"
                  class="btn btn-outline-danger btn-sm"
                  title="Remove item"
                >
                  <i class="fas fa-trash me-1"></i>
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Coupon Section -->
      <div class="coupon-section card mb-4">
        <div class="card-body">
          <h6 class="card-title">
            <i class="fas fa-ticket-alt me-2"></i>
            Apply Coupon
          </h6>
          <div class="row align-items-end">
            <div class="col-md-6">
              <input 
                v-model="couponCode"
                type="text" 
                class="form-control" 
                placeholder="Enter coupon code (e.g., TECH15, SAVE20)"
              />
            </div>
            <div class="col-md-4">
              <button 
                @click="applyCoupon"
                class="btn btn-primary w-100"
                :disabled="!couponCode.trim()"
              >
                Apply Coupon
              </button>
            </div>
            <div class="col-md-2">
              <small class="text-muted">Available codes: TECH15, SAVE20, WELCOME10</small>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Order Summary -->
      <div class="order-summary card bg-light">
        <div class="card-body">
          <h5 class="card-title">
            <i class="fas fa-calculator me-2"></i>
            Order Summary
          </h5>
          
          <div class="summary-row d-flex justify-content-between mb-2">
            <span>Subtotal ({{ totalItems }} items):</span>
            <strong>{{ formatPrice(subtotal) }} EGP</strong>
          </div>
          
          <div v-if="discount > 0" class="summary-row d-flex justify-content-between mb-2 text-success">
            <span>
              <i class="fas fa-percentage me-1"></i>
              Discount ({{ discount }}%):
            </span>
            <strong>-{{ formatPrice(discountAmount) }} EGP</strong>
          </div>
          
          <div class="summary-row d-flex justify-content-between mb-2">
            <span>Shipping:</span>
            <span class="text-success">
              <i class="fas fa-truck me-1"></i>
              Free
            </span>
          </div>
          
          <div class="summary-row d-flex justify-content-between mb-2">
            <span>Tax (14%):</span>
            <strong>{{ formatPrice(taxAmount) }} EGP</strong>
          </div>
          
          <hr>
          
          <div class="total-row d-flex justify-content-between mb-4">
            <h5 class="mb-0">Total:</h5>
            <h4 class="text-success mb-0">
              <strong>{{ formatPrice(finalTotal) }} EGP</strong>
            </h4>
          </div>
          
          <!-- Action Buttons -->
          <div class="d-grid gap-2">
            <button class="btn btn-success btn-lg">
              <i class="fas fa-credit-card me-2"></i>
              Proceed to Checkout
            </button>
            <div class="row">
              <div class="col-6">
                <button class="btn btn-outline-primary w-100">
                  <i class="fas fa-store me-2"></i>
                  Continue Shopping
                </button>
              </div>
              <div class="col-6">
                <button class="btn btn-outline-secondary w-100">
                  <i class="fas fa-save me-2"></i>
                  Save for Later
                </button>
              </div>
            </div>
          </div>
          
          <!-- Payment Methods -->
          <div class="payment-methods mt-3 text-center">
            <small class="text-muted d-block mb-2">Accepted Payment Methods</small>
            <div class="payment-icons">
              <i class="fab fa-cc-visa text-primary me-2" style="font-size: 1.5rem;"></i>
              <i class="fab fa-cc-mastercard text-warning me-2" style="font-size: 1.5rem;"></i>
              <i class="fas fa-money-bill text-success me-2" style="font-size: 1.5rem;"></i>
              <i class="fab fa-paypal text-info" style="font-size: 1.5rem;"></i>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Cart',
  props: {
    cart: {
      type: Array,
      default: () => []
    },
    totalPrice: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    }
  },
  emits: ['remove-from-cart', 'update-quantity', 'apply-coupon'],
  data() {
    return {
      couponCode: ''
    }
  },
  computed: {
    totalItems() {
      return this.cart.reduce((total, item) => total + item.quantity, 0)
    },
    subtotal() {
      return this.cart.reduce((total, item) => {
        return total + (item.price * item.quantity)
      }, 0)
    },
    discountAmount() {
      return (this.subtotal * this.discount) / 100
    },
    taxAmount() {
      const afterDiscount = this.subtotal - this.discountAmount
      return afterDiscount * 0.14 // 14% tax
    },
    finalTotal() {
      const afterDiscount = this.subtotal - this.discountAmount
      return afterDiscount + this.taxAmount
    }
  },
  methods: {
    formatPrice(price) {
      return Math.round(price).toLocaleString()
    },
    getItemTotal(item) {
      let itemPrice = item.price
      if (this.discount > 0) {
        itemPrice = item.price - (item.price * this.discount / 100)
      }
      return itemPrice * item.quantity
    },
    updateQuantity(index, newQuantity) {
      this.$emit('update-quantity', index, newQuantity)
    },
    applyCoupon() {
      if (this.couponCode.trim()) {
        this.$emit('apply-coupon', this.couponCode.trim())
        this.couponCode = ''
      }
    }
  }
}
</script>

<style scoped>
.cart-section {
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.empty-cart {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cart-item {
  transition: all 0.3s ease;
  border-left: 4px solid transparent;
}

.cart-item:hover {
  border-left-color: #007bff;
  transform: translateX(5px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.cart-item-image {
  max-height: 80px;
  width: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.cart-item-name {
  font-weight: 600;
  color: #333;
}

.quantity-controls {
  display: flex;
  align-items: center;
  justify-content: center;
}

.quantity-input {
  width: 60px !important;
  border: 1px solid #dee2e6;
}

.quantity-controls .btn {
  width: 35px;
  height: 35px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.unit-price .discount-price {
  font-size: 0.9rem;
}

.item-total {
  font-size: 1.1rem;
}

.coupon-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.coupon-section .card-body {
  background: rgba(255, 255, 255, 0.95);
  color: #333;
  border-radius: 8px;
  margin: -1px;
}

.order-summary {
  border: 2px solid #28a745;
  box-shadow: 0 4px 20px rgba(40, 167, 69, 0.1);
}

.summary-row {
  padding: 0.25rem 0;
  font-size: 1rem;
}

.total-row {
  font-size: 1.2rem;
  background: rgba(40, 167, 69, 0.1);
  padding: 1rem;
  border-radius: 8px;
  margin: 0 -1rem;
}

.btn-lg {
  padding: 0.75rem 1.5rem;
  font-size: 1.1rem;
  font-weight: 600;
}

.payment-methods {
  border-top: 1px solid #dee2e6;
  padding-top: 1rem;
}

.payment-icons i {
  transition: transform 0.2s ease;
}

.payment-icons i:hover {
  transform: scale(1.1);
}

/* Mobile Responsiveness */
@media (max-width: 768px) {
  .cart-item .row > div {
    margin-bottom: 1rem;
  }
  
  .quantity-controls {
    justify-content: flex-start;
  }
  
  .unit-price,
  .item-total {
    text-align: left !important;
  }
  
  .order-summary .total-row {
    margin: 0;
    padding: 0.75rem;
  }
  
  .coupon-section .row > div {
    margin-bottom: 0.5rem;
  }
}

/* Animations */
.cart-item {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

/* Custom scrollbar for mobile */
@media (max-width: 768px) {
  .cart-items {
    max-height: 60vh;
    overflow-y: auto;
  }
  
  .cart-items::-webkit-scrollbar {
    width: 4px;
  }
  
  .cart-items::-webkit-scrollbar-track {
    background: #f1f1f1;
  }
  
  .cart-items::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 2px;
  }
}
</style>