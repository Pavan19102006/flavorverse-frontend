# 🍕 FlavorVerse Frontend

A modern, responsive React frontend for the FlavorVerse food delivery application.

## 🌟 Features

- **Modern UI/UX**: Built with React 18, Vite, and Tailwind CSS
- **Authentication**: User registration, login, and profile management
- **Restaurant Browsing**: Search, filter, and browse restaurants
- **Shopping Cart**: Add items, manage quantities, and checkout
- **Order Management**: Place orders and track order history
- **Real-time Updates**: Live backend connectivity status
- **Responsive Design**: Mobile-first approach with dark/light themes
- **Performance Optimized**: Fast loading with Vite bundling

## 🚀 Live Demo

**Frontend**: https://online-food-g3nrmryxu-boppanapavanprasads-projects.vercel.app

## 🛠️ Tech Stack

- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Authentication**: Supabase Auth
- **Database**: Supabase PostgreSQL
- **Animations**: Framer Motion
- **State Management**: React Context API
- **Deployment**: Vercel
- **Backend API**: Node.js/Express (separate repository)

## 📦 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Pavan19102006/flavorverse-frontend.git
   cd flavorverse-frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_API_URL=https://your-backend-api-url.com/api
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Auth/           # Authentication components
│   ├── BackendStatus.jsx
│   ├── CartIcon.jsx
│   ├── CartModal.jsx
│   ├── CheckoutModal.jsx
│   ├── MenuModal.jsx
│   ├── OrdersModal.jsx
│   ├── ProfileModal.jsx
│   ├── RestaurantCard.jsx
│   ├── SearchAndFilter.jsx
│   ├── SettingsModal.jsx
│   └── Sidebar.jsx
├── contexts/           # React Context providers
│   ├── CartContext.jsx
│   ├── OrderContext.jsx
│   ├── ThemeContext.jsx
│   └── ToastContext.jsx
├── hooks/              # Custom React hooks
│   ├── useAuth.js
│   └── useRestaurants.js
├── lib/                # External service configurations
│   └── supabase.js
├── services/           # API service layer
│   └── api.js
├── utils/              # Utility functions
├── styles/             # Global styles and themes
└── App.jsx             # Main application component
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌐 Deployment

### Vercel (Recommended)

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Deploy:**
   ```bash
   vercel --prod
   ```

3. **Set environment variables** in Vercel dashboard

### Manual Deployment

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder** to your hosting provider

## 🔗 Related Repositories

- **Backend API**: [flavorverse-backend](https://github.com/Pavan19102006/flavorverse-backend)
- **Database**: Supabase (cloud-hosted)

## 🎯 Key Features Explained

### Authentication System
- Supabase Auth integration
- JWT token management
- User profile management
- Secure authentication flow

### Shopping Cart
- Local state management
- Persistent cart across sessions
- Real-time price calculations
- Smooth animations

### Order Management
- Order placement with Supabase
- Order history tracking
- Real-time order status updates
- Order details modal

### Backend Integration
- API service layer for backend communication
- Real-time connectivity status
- Fallback to local data when offline
- CORS-enabled cross-origin requests

## 🎨 Customization

### Themes
- Built-in dark/light mode toggle
- Customizable color schemes in `tailwind.config.js`
- CSS custom properties for theming

### Components
- Modular component architecture
- Easy to customize and extend
- Consistent design system

## 🐛 Troubleshooting

### Common Issues

1. **Environment Variables**: Ensure all required environment variables are set
2. **Supabase Connection**: Verify Supabase URL and keys are correct
3. **Backend API**: Check if backend is running and accessible
4. **CORS Issues**: Verify backend CORS configuration includes your domain

### Debug Mode
- Open browser console to see detailed logs
- Backend status indicator shows connection status
- Error boundaries catch and display errors gracefully

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 👨‍💻 Author

**Pavan Prasad**
- GitHub: [@Pavan19102006](https://github.com/Pavan19102006)

## 🙏 Acknowledgments

- React team for the amazing framework
- Vercel for seamless deployment
- Supabase for backend-as-a-service
- Tailwind CSS for utility-first styling

---

Built with ❤️ using React, Vite, and modern web technologies.
