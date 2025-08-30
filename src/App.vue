<template>
  <div id="app">
    <!-- Loading Spinner -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Global Navbar Component -->
    <Navbar 
      :cartCount="cartCount" 
      :cartTotal="totalPrice"
      @toggle-cart="showCart = !showCart"
      @clear-cart="clearCart"
    />
    
    <div class="container mt-4">
      <!-- Hero Section -->
      <div class="hero-section mb-5">
        <div class="row align-items-center">
          <div class="col-md-8">
            <h1 class="display-4 fw-bold">Welcome to TechStore Egypt</h1>
            <p class="lead">Discover the latest technology with unbeatable prices in Egyptian Pounds</p>
          </div>
          <div class="col-md-4 text-end">
            <div class="stats-card">
              <h3>{{ availableProductsCount }}</h3>
              <small>Products Available</small>
            </div>
          </div>
        </div>
      </div>

      <!-- Controls & Filters -->
      <div class="row mb-4">
        <div class="col-md-6">
          <!-- Search Bar -->
          <div class="input-group">
            <span class="input-group-text">🔍</span>
            <input 
              v-model="searchQuery" 
              type="text" 
              class="form-control" 
              placeholder="Search products..."
            >
            <button @click="clearSearch" class="btn btn-outline-secondary">Clear</button>
          </div>
        </div>
        <div class="col-md-6">
          <!-- Filter & Sort Controls -->
          <div class="d-flex gap-2">
            <select v-model="selectedCategory" class="form-select">
              <option value="">All Categories</option>
              <option v-for="category in categories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
            <select v-model="sortBy" class="form-select">
              <option value="">Sort By</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name A-Z</option>
              <option value="stock">In Stock First</option>
            </select>
          </div>
        </div>
      </div>

      <!-- View Toggle Buttons -->
      <div class="row mb-3">
        <div class="col-12">
          <div class="btn-group me-3" role="group">
            <button 
              @click="activeView = 'products'" 
              class="btn"
              :class="activeView === 'products' ? 'btn-primary' : 'btn-outline-primary'"
            >
              <i class="fas fa-th-large me-2"></i>Products ({{ filteredProducts.length }})
            </button>
            <button 
              @click="activeView = 'cart'" 
              class="btn"
              :class="activeView === 'cart' ? 'btn-success' : 'btn-outline-success'"
            >
              <i class="fas fa-shopping-cart me-2"></i>Cart ({{ cartCount }})
            </button>
          </div>
          
          <!-- View Mode Toggle -->
          <div class="btn-group" role="group" v-show="activeView === 'products'">
            <button 
              @click="viewMode = 'grid'" 
              class="btn btn-sm"
              :class="viewMode === 'grid' ? 'btn-secondary' : 'btn-outline-secondary'"
            >
              <i class="fas fa-th"></i>
            </button>
            <button 
              @click="viewMode = 'list'" 
              class="btn btn-sm"
              :class="viewMode === 'list' ? 'btn-secondary' : 'btn-outline-secondary'"
            >
              <i class="fas fa-list"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Discount Message -->
      <div v-if="discount > 0" class="alert alert-success alert-dismissible fade show">
        <i class="fas fa-percentage me-2"></i>
        <strong>Special Offer!</strong> Get {{ discount }}% discount on all products!
        <small class="d-block">Use code: <code>TECH{{ discount }}</code> at checkout</small>
        <button type="button" class="btn-close" @click="discount = 0"></button>
      </div>

      <!-- Products Section -->
      <div v-show="activeView === 'products'">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h2>
            <i class="fas fa-laptop me-2 text-primary"></i>
            Our Products
          </h2>
          <div class="text-muted">
            Showing {{ filteredProducts.length }} of {{ products.length }} products
          </div>
        </div>
        
        <!-- No Products Message -->
        <div v-if="filteredProducts.length === 0 && searchQuery" class="alert alert-warning">
          <i class="fas fa-search me-2"></i>
          No products found for "<strong>{{ searchQuery }}</strong>". Try a different search term.
        </div>
        
        <div v-else-if="products.length === 0" class="alert alert-info">
          <i class="fas fa-box-open me-2"></i>
          No products available at the moment. Check back soon!
        </div>
        
        <!-- Products Grid/List -->
        <div v-else>
          <!-- Grid View -->
          <div v-if="viewMode === 'grid'" class="row">
            <div 
              v-for="product in filteredProducts" 
              :key="product.id" 
              class="col-xl-3 col-lg-4 col-md-6 mb-4"
              :class="{ 'animate-fade-in': true }"
            >
              <ProductCard 
                :product="product" 
                :discount="discount"
                @add-to-cart="addToCart"
                @add-to-wishlist="addToWishlist"
              />
            </div>
          </div>
          
          <!-- List View -->
          <div v-else class="list-view">
            <ProductCard 
              v-for="product in filteredProducts" 
              :key="product.id"
              :product="product" 
              :discount="discount"
              :listView="true"
              class="mb-3"
              @add-to-cart="addToCart"
              @add-to-wishlist="addToWishlist"
            />
          </div>
        </div>
      </div>

      <!-- Cart Section -->
      <div v-show="activeView === 'cart'">
        <Cart 
          :cart="cart" 
          :totalPrice="totalPrice"
          :discount="discount"
          @remove-from-cart="removeFromCart" 
          @update-quantity="updateQuantity"
          @apply-coupon="applyCoupon"
        />
      </div>

      <!-- Wishlist Section -->
      <div v-show="activeView === 'wishlist'" class="mt-4">
        <h3><i class="fas fa-heart me-2 text-danger"></i>Wishlist</h3>
        <div v-if="wishlist.length === 0" class="alert alert-info">
          Your wishlist is empty. Add some products you love!
        </div>
        <div v-else class="row">
          <div 
            v-for="product in wishlist" 
            :key="product.id" 
            class="col-lg-4 col-md-6 mb-4"
          >
            <ProductCard 
              :product="product" 
              :discount="discount"
              @add-to-cart="addToCart"
              @remove-from-wishlist="removeFromWishlist"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Toast Notifications -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3">
      <div 
        v-for="(toast, index) in toasts" 
        :key="index"
        class="toast show"
        :class="`bg-${toast.type}`"
      >
        <div class="toast-body text-white">
          <i :class="toast.icon" class="me-2"></i>
          {{ toast.message }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Navbar from './components/Navbar.vue'
import ProductCard from './components/ProductCard.vue'
import Cart from './components/Cart.vue'

export default {
  name: 'App',
  components: {
    Navbar,
    ProductCard,
    Cart
  },
  data() {
    return {
      isLoading: false,
      cartCount: 0,
      activeView: 'products', // 'products', 'cart', 'wishlist'
      viewMode: 'grid', // 'grid', 'list'
      discount: 15,
      searchQuery: '',
      selectedCategory: '',
      sortBy: '',
      cart: [],
      wishlist: [],
      toasts: [],
      products: [
        {
          id: 1,
          name: 'Gaming Laptop',
          category: 'Electronics',
          price: 25000,
          originalPrice: 28000,
          inStock: true,
          quantity: 1,
          rating: 4.8,
          reviews: 245,
          description: 'High-performance gaming laptop with RTX 4060 graphics card, Intel i7 processor, and 16GB RAM',
          image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400&h=300&fit=crop',
          features: ['RTX 4060', '16GB RAM', '1TB SSD', '15.6" 144Hz Display']
        },
        {
          id: 2,
          name: 'Wireless Headphones',
          category: 'Audio',
          price: 1200,
          originalPrice: 1500,
          inStock: true,
          quantity: 1,
          rating: 4.6,
          reviews: 189,
          description: 'Premium wireless headphones with active noise cancellation and 30-hour battery life',
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop',
          features: ['Active Noise Cancellation', '30h Battery', 'Bluetooth 5.2', 'Quick Charge']
        },
        {
          id: 3,
          name: 'Smartphone Pro Max',
          category: 'Electronics',
          price: 15000,
          originalPrice: 18000,
          inStock: false,
          quantity: 1,
          rating: 4.9,
          reviews: 512,
          description: 'Latest flagship smartphone with triple camera system and 5G connectivity',
          image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop',
          features: ['Triple Camera', '5G Ready', '128GB Storage', 'Face ID']
        },
        {
          id: 4,
          name: 'Smart Watch Series 9',
          category: 'Wearables',
          price: 3500,
          originalPrice: 4200,
          inStock: 'limited',
          quantity: 1,
          rating: 4.5,
          reviews: 98,
          description: 'Advanced fitness tracking smartwatch with heart rate monitoring and GPS',
          image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop',
          features: ['Heart Rate Monitor', 'GPS Tracking', 'Water Resistant', '7-day Battery']
        },
        {
          id: 5,
          name: 'Tablet Pro 12.9"',
          category: 'Electronics',
          price: 8000,
          originalPrice: 9500,
          inStock: true,
          quantity: 1,
          rating: 4.7,
          reviews: 156,
          description: 'Professional tablet with M2 chip, perfect for creative work and productivity',
          image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop',
          features: ['M2 Chip', '12.9" Liquid Retina', 'Apple Pencil Support', '256GB Storage']
        },
        {
          id: 6,
          name: 'Bluetooth Speaker',
          category: 'Audio',
          price: 800,
          originalPrice: 1000,
          inStock: false,
          quantity: 1,
          rating: 4.3,
          reviews: 78,
          description: 'Portable bluetooth speaker with 360-degree sound and waterproof design',
          image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop',
          features: ['360° Sound', 'Waterproof IPX7', '12h Playtime', 'Voice Assistant']
        },
        {
          id: 7,
          name: 'Mechanical Keyboard',
          category: 'Accessories',
          price: 2500,
          originalPrice: 3000,
          inStock: true,
          quantity: 1,
          rating: 4.8,
          reviews: 234,
          description: 'RGB mechanical gaming keyboard with Cherry MX switches',
          image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop',
          features: ['Cherry MX Blue', 'RGB Backlight', 'Anti-ghosting', 'USB-C']
        },
        {
          id: 8,
          name: 'Wireless Mouse',
          category: 'Accessories',
          price: 650,
          originalPrice: 800,
          inStock: true,
          quantity: 1,
          rating: 4.4,
          reviews: 167,
          description: 'Ergonomic wireless gaming mouse with customizable DPI settings',
          image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop',
          features: ['12000 DPI', 'Ergonomic Design', 'RGB Lighting', '60h Battery']
        }
      ]
    }
  },
  methods: {
    addToCart(product) {
      const existingItem = this.cart.find(item => item.id === product.id)
      
      if (existingItem) {
        existingItem.quantity++
      } else {
        this.cart.push({ ...product, quantity: 1 })
      }
      
      this.cartCount = this.cart.reduce((total, item) => total + item.quantity, 0)
      this.showToast(`${product.name} added to cart!`, 'success', 'fas fa-cart-plus')
    },
    
    removeFromCart(index) {
      const removedItem = this.cart[index]
      this.cart.splice(index, 1)
      this.cartCount = this.cart.reduce((total, item) => total + item.quantity, 0)
      this.showToast(`${removedItem.name} removed from cart`, 'warning', 'fas fa-trash')
    },
    
    updateQuantity(index, newQuantity) {
      if (newQuantity <= 0) {
        this.removeFromCart(index)
      } else {
        this.cart[index].quantity = newQuantity
        this.cartCount = this.cart.reduce((total, item) => total + item.quantity, 0)
      }
    },
    
    addToWishlist(product) {
      if (!this.wishlist.find(item => item.id === product.id)) {
        this.wishlist.push(product)
        this.showToast(`${product.name} added to wishlist!`, 'info', 'fas fa-heart')
      } else {
        this.showToast(`${product.name} is already in wishlist`, 'warning', 'fas fa-exclamation')
      }
    },
    
    removeFromWishlist(productId) {
      const index = this.wishlist.findIndex(item => item.id === productId)
      if (index > -1) {
        const removedItem = this.wishlist[index]
        this.wishlist.splice(index, 1)
        this.showToast(`${removedItem.name} removed from wishlist`, 'info', 'fas fa-heart-broken')
      }
    },
    
    clearCart() {
      if (this.cart.length > 0) {
        this.cart = []
        this.cartCount = 0
        this.showToast('Cart cleared successfully', 'info', 'fas fa-broom')
      }
    },
    
    clearSearch() {
      this.searchQuery = ''
    },
    
    applyCoupon(couponCode) {
      const validCoupons = {
        'TECH15': 15,
        'WELCOME10': 10,
        'SAVE20': 20
      }
      
      if (validCoupons[couponCode.toUpperCase()]) {
        this.discount = validCoupons[couponCode.toUpperCase()]
        this.showToast(`Coupon applied! ${this.discount}% discount`, 'success', 'fas fa-percentage')
      } else {
        this.showToast('Invalid coupon code', 'danger', 'fas fa-times')
      }
    },
    
    showToast(message, type = 'info', icon = 'fas fa-info') {
      const toast = { message, type, icon }
      this.toasts.push(toast)
      
      setTimeout(() => {
        const index = this.toasts.indexOf(toast)
        if (index > -1) {
          this.toasts.splice(index, 1)
        }
      }, 4000)
    }
  },
  
  computed: {
    categories() {
      return [...new Set(this.products.map(p => p.category))]
    },
    
    availableProductsCount() {
      return this.products.filter(p => p.inStock === true || p.inStock === 'limited').length
    },
    
    filteredProducts() {
      let filtered = this.products
      
      // Search filter
      if (this.searchQuery) {
        filtered = filtered.filter(product => 
          product.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          product.description.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          product.category.toLowerCase().includes(this.searchQuery.toLowerCase())
        )
      }
      
      // Category filter
      if (this.selectedCategory) {
        filtered = filtered.filter(product => product.category === this.selectedCategory)
      }
      
      // Sort
      if (this.sortBy) {
        filtered = [...filtered].sort((a, b) => {
          switch (this.sortBy) {
            case 'price-low':
              return a.price - b.price
            case 'price-high':
              return b.price - a.price
            case 'name':
              return a.name.localeCompare(b.name)
            case 'stock':
              if (a.inStock === true && b.inStock !== true) return -1
              if (a.inStock !== true && b.inStock === true) return 1
              return 0
            default:
              return 0
          }
        })
      }
      
      return filtered
    },
    
    totalPrice() {
      const subtotal = this.cart.reduce((total, item) => {
        return total + (item.price * item.quantity)
      }, 0)
      
      const discountAmount = (subtotal * this.discount) / 100
      return subtotal - discountAmount
    },
    
    subtotal() {
      return this.cart.reduce((total, item) => {
        return total + (item.price * item.quantity)
      }, 0)
    }
  },
  
  mounted() {
    // Simulate loading
    this.isLoading = true
    setTimeout(() => {
      this.isLoading = false
      this.showToast('Welcome to TechStore Egypt!', 'success', 'fas fa-store')
    }, 1500)
  }
}
</script>

<style>
#app {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 3rem 2rem;
  border-radius: 15px;
  margin-bottom: 2rem;
}

.stats-card {
  background: rgba(255, 255, 255, 0.2);
  padding: 1rem;
  border-radius: 10px;
  text-align: center;
  backdrop-filter: blur(10px);
}

.stats-card h3 {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 0;
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.list-view .card {
  flex-direction: row;
  max-width: 100%;
}

.list-view .card-img-top {
  width: 200px;
  height: 150px;
  object-fit: cover;
  border-radius: 0.375rem 0 0 0.375rem;
}

.toast-container .toast {
  margin-bottom: 0.5rem;
  border: none;
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
}

.input-group .input-group-text {
  background: #f8f9fa;
  border: 1px solid #dee2e6;
}

.btn-group .btn {
  transition: all 0.3s ease;
}

.btn-group .btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.alert {
  border: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

/* Smooth transitions */
* {
  transition: all 0.3s ease;
}

/* Responsive improvements */
@media (max-width: 768px) {
  .hero-section {
    text-align: center;
    padding: 2rem 1rem;
  }
  
  .hero-section .display-4 {
    font-size: 2rem;
  }
  
  .btn-group {
    width: 100%;
  }
  
  .btn-group .btn {
    flex: 1;
  }
}
</style>