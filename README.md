# 🍽️ Online Food Ordering App

A modern, feature-rich React application for discovering restaurants and ordering food online. Built with React, Supabase, Framer Motion, and Tailwind CSS.

## ✨ Features

### 🏪 Restaurant Discovery
- **Beautiful Restaurant Cards** with images, ratings, and cuisine types
- **Search Functionality** to find restaurants by name or cuisine
- **Advanced Filtering** by cuisine type and minimum rating
- **Responsive Grid Layout** that works on all devices

### 🛒 Shopping Cart
- **Add Items to Cart** from restaurant menus
- **Cart Management** with quantity updates and item removal
- **Real-time Cart Icon** showing item count
- **Persistent Cart State** during the session

### 📱 User Authentication
- **Secure Login/Register** with Supabase Auth
- **User Profiles** with welcome messages
- **Protected Features** for authenticated users

### 🍕 Menu System
- **Interactive Menu Modal** for each restaurant
- **Menu Categories** with filtering
- **Item Details** with descriptions and prices
- **Quick Add to Cart** functionality

### ❤️ Favorites System
- **Save Favorite Restaurants** for quick access
- **Visual Indicators** for favorited restaurants
- **User-specific Favorites** tied to accounts

### � Order Management
- **Order History** tracking past purchases
- **Order Status** updates (preparing, delivered, etc.)
- **Detailed Order Items** with quantities and prices

### 🎨 User Experience
- **Dark/Light Theme Toggle** for user preference
- **Smooth Animations** with Framer Motion
- **Loading States** with skeleton cards
- **Error Handling** with fallback content
- **Mobile-first Design** for all screen sizes

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

## 📁 Project Structure

```
src/
├── components/
│   └── RestaurantCard.js    # Main restaurant card component
├── App.jsx                  # Main application component
├── index.css               # Global styles with Tailwind directives
└── main.jsx                # Application entry point
```

## 🎯 RestaurantCard Component

The `RestaurantCard` component is the centerpiece of this project, featuring:

### Props
- `restaurant`: Object containing restaurant data
  - `imageUrl`: Restaurant image URL
  - `name`: Restaurant name
  - `cuisineTypes`: Array of cuisine types
  - `rating`: Numeric rating (0-5)
- `isLoading`: Boolean to show skeleton state

### Key Features

1. **Skeleton Loading**: Displays animated placeholders while content loads
2. **Progressive Disclosure**: Content appears in sequence for better UX
3. **Hover Interactions**: Subtle scale and shadow effects on hover
4. **Image Optimization**: Blur-to-clear loading with fallback handling
5. **Responsive Design**: Adapts to different screen sizes

## 🎨 Animation Techniques

### Framer Motion Implementation

1. **Stagger Children**: Sequential animation of multiple elements
2. **Custom Easing**: Professional animation curves
3. **Gesture Handling**: Hover and tap interactions
4. **Conditional Animations**: Different states based on props

## 📱 Responsive Behavior

- **Mobile**: Single column layout
- **Tablet**: Two-column grid
- **Desktop**: Three-column grid
- **Touch Devices**: Optimized tap targets and feedback

## 🚀 Build and Deploy

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```
