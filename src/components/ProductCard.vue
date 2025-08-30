<template>
  <div class="product-card" :class="{ 'list-view': listView }">
    <div class="card h-100" :class="stockClass">
      <!-- Product Badge -->
      <div class="product-badges">
        <span v-if="discount > 0" class="badge bg-danger position-absolute top-0 start-0 m-2">
          -{{ discount }}%
        </span>
        <span v-if="product.inStock === 'limited'" class="badge bg-warning position-absolute top-0 end-0 m-2">
          Limited
        </span>
      </div>
      
      <!-- Wishlist Button -->
      <button 
        class="btn btn-outline-danger btn-sm wishlist-btn position-absolute"
        @click="toggleWishlist"
        :class="{ 'btn-danger': isInWishlist }"
      >
        <i class="fas fa-heart"></i>
      </button>
      
      <div class="image-container">
        <img 
          :src="product.image" 
          :alt="product.name" 
          class="card-img-top product-image"
          loading="lazy"
        />
        <div class="image-overlay">
          <button 
            @click="$emit('add-to-cart', product)"
            :disabled="!canAddToCart"
            class="btn btn-primary btn-sm quick-add"
          >
            <i class="fas fa-cart-plus me-1"></i>
            Quick Add
          </button>
        </div>
      </div>
      
      <div class="card-body d-flex flex-column">
        <!-- Product Category -->
        <small class="text-muted mb-1">{{ product.category }}</small>
        
        <!-- Product Name -->
        <h5 class="card-title">{{ product.name }}</h5>
        
        <!-- Rating -->
        <div class="rating mb-2" v-if="product.rating">
          <span v-for="star in 5" :key="star" class="star" :class="{ active: star <= product.rating }">
            <i class="fas fa-star"></i>
          </span>
          <small class="text-muted ms-2">({{ product.reviews }} reviews)</small>
        </div>
        
        <!-- Description -->
        <p class="card-text flex-grow-1">{{ product.description }}</p>
        
        <!-- Features -->
        <div v-if="product.features" class="features mb-3">
          <small v-for="feature in product.features.slice(0, 2)" :key="feature" class="badge bg-light text-dark me-1 mb-1">
            {{ feature }}
          </small>
        </div>
        
        <!-- Price Section -->
        <div class="price-section mb-3">
          <div class="current-price">
            <strong class="h5 text-primary">{{ formatPrice(finalPrice) }} EGP</strong>
          </div>
          <div v-if="product.originalPrice && product.originalPrice > product.price" class="original-price">
            <small class="text-muted text-decoration-line-through">{{ formatPrice(product.originalPrice) }} EGP</small>
            <small class="text-success ms-2">Save {{ formatPrice(product.originalPrice - product.price) }} EGP</small>
          </div>
        </div>
        
        <!-- Stock Status -->
        <div class="stock-status mb-3">
          <span 
            v-if="product.inStock === true" 
            class="badge bg-success in-stock"
          >
            <i class="fas fa-check-circle me-1"></i>In Stock
          </span>
          <span 
            v-else-if="product.inStock === 'limited'" 
            class="badge bg-warning limited-stock"
          >
            <i class="fas fa-exclamation-triangle me-1"></i>Limited Stock
          </span>
          <span 
            v-else 
            class="badge bg-danger out-of-stock"
          >
            <i class="fas fa-times-circle me-1"></i>Out of Stock
          </span>
        </div>
        
        <!-- Action Buttons -->
        <div class="action-buttons mt-auto">
          <button 
            @click="$emit('add-to-cart', product)"
            :disabled="!canAddToCart"
            class="btn btn-primary flex-fill me-2"
            :class="{ 'disabled': !canAddToCart }"
          >
            <i class="fas fa-cart-plus me-2"></i>
            {{ canAddToCart ? 'Add to Cart' : 'Unavailable' }}
          </button>
          
          <div class="btn-group">
            <button class="btn btn-outline-secondary btn-sm" title="View Details">
              <i class="fas fa-eye"></i>
            </button>
            
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProductCard',
  props: {
    product: {
      type: Object,
      required: true
    },
    discount: {
      type: Number,
      default: 0
    },
    listView: {
      type: Boolean,
      default: false
    }
  },
  emits: ['add-to-cart', 'add-to-wishlist', 'remove-from-wishlist'],
  data() {
    return {
      isInWishlist: false
    }
  },
  computed: {
    stockClass() {
      if (this.product.inStock === true) {
        return 'border-success'
      } else if (this.product.inStock === 'limited') {
        return 'border-warning'
      } else {
        return 'border-danger opacity-75'
      }
    },
    canAddToCart() {
      return this.product.inStock === true || this.product.inStock === 'limited'
    },
    finalPrice() {
      if (this.discount > 0) {
        return this.product.price - (this.product.price * this.discount / 100)
      }
      return this.product.price
    }
  },
  methods: {
    formatPrice(price) {
      return Math.round(price).toLocaleString()
    },
    toggleWishlist() {
      this.isInWishlist = !this.isInWishlist
      if (this.isInWishlist) {
        this.$emit('add-to-wishlist', this.product)
      } else {
        this.$emit('remove-from-wishlist', this.product.id)
      }
    }
  }
}
</script>

<style scoped>
.product-card {
  transition: all 0.3s ease;
}

.card {
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.card:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.product-badges {
  position: relative;
  z-index: 10;
}

.wishlist-btn {
  top: 10px;
  right: 50px;
  z-index: 10;
  border-radius: 50%;
  width: 35px;
  height: 35px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-container {
  position: relative;
  overflow: hidden;
}

.product-image {
  height: 220px;
  width: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.card:hover .product-image {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.card:hover .image-overlay {
  opacity: 1;
}

.quick-add {
  transform: translateY(20px);
  transition: transform 0.3s ease;
}

.card:hover .quick-add {
  transform: translateY(0);
}

.rating .star {
  color: #ddd;
  font-size: 0.8rem;
}

.rating .star.active {
  color: #ffc107;
}

.features .badge {
  font-size: 0.7rem;
  border: 1px solid #dee2e6;
}

.price-section {
  border-top: 1px solid #f0f0f0;
  padding-top: 0.5rem;
}

.current-price {
  font-size: 1.2rem;
  font-weight: bold;
}

.original-price {
  font-size: 0.9rem;
}

.stock-status .badge {
  font-size: 0.8rem;
  padding: 0.5rem 0.8rem;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.btn-group .btn {
  padding: 0.25rem 0.5rem;
}

/* List View Styles */
.list-view .card {
  flex-direction: row !important;
  max-width: 100%;
}

.list-view .image-container {
  flex: 0 0 200px;
}

.list-view .product-image {
  height: 150px;
  border-radius: 0.375rem 0 0 0.375rem;
}

.list-view .card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.list-view .action-buttons {
  margin-top: auto;
}

.out-of-stock {
  color: #ffffffff;
}

.in-stock {
  color: #f9f9f9ff;
}

.limited-stock {
  color: #fd7e14;
}

.card.border-danger {
  background-color: #f8f9fa;
}

@media (max-width: 768px) {
  .list-view .card {
    flex-direction: column !important;
  }
  
  .list-view .image-container {
    flex: none;
  }
  
  .list-view .product-image {
    height: 200px;
    border-radius: 0.375rem 0.375rem 0 0;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons .btn {
    width: 100%;
    margin-bottom: 0.5rem;
  }
}
</style>