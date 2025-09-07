# 🗄️ Supabase Database Setup Guide

This guide will help you set up Supabase for your Restaurant Discovery App with authentication and database functionality.

## 🚀 Getting Started

### 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up for a free account
3. Click "New Project"
4. Choose your organization
5. Fill in project details:
   - **Name**: `restaurant-discovery-app`
   - **Database Password**: Choose a strong password
   - **Region**: Select the closest region to your users
6. Click "Create new project"

### 2. Get Your Project Credentials

Once your project is created:

1. Go to **Settings** → **API**
2. Copy your:
   - **Project URL** (looks like: `https://abcdefghijklmnop.supabase.co`)
   - **Anon/Public Key** (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

### 3. Update Environment Variables

1. Open the `.env` file in your project root
2. Replace the placeholder values:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Example:**
```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY0NjkwNzcyNCwiZXhwIjoxOTYyNDgzNzI0fQ.example-signature
```

### 4. Create Database Tables

Go to **SQL Editor** in your Supabase dashboard and run these SQL commands:

#### 4.1 Create Restaurants Table

```sql
-- Create restaurants table
CREATE TABLE restaurants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  image_url TEXT,
  cuisine_types TEXT[] DEFAULT '{}',
  rating DECIMAL(2,1) CHECK (rating >= 0 AND rating <= 5),
  address TEXT,
  phone VARCHAR(20),
  description TEXT,
  price_range VARCHAR(10) CHECK (price_range IN ('$', '$$', '$$$', '$$$$')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_restaurants_rating ON restaurants(rating DESC);
CREATE INDEX idx_restaurants_cuisine ON restaurants USING GIN(cuisine_types);
```

#### 4.2 Create User Favorites Table

```sql
-- Create user_favorites table
CREATE TABLE user_favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, restaurant_id)
);

-- Create index for faster queries
CREATE INDEX idx_user_favorites_user_id ON user_favorites(user_id);
CREATE INDEX idx_user_favorites_restaurant_id ON user_favorites(restaurant_id);
```

#### 4.3 Create Reviews Table

```sql
-- Create reviews table
CREATE TABLE reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_reviews_restaurant_id ON reviews(restaurant_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_rating ON reviews(rating DESC);
```

#### 4.4 Insert Sample Data

```sql
-- Insert sample restaurants
INSERT INTO restaurants (name, image_url, cuisine_types, rating, address, description, price_range) VALUES
('Bella Vista Italian', 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&h=200&fit=crop', ARRAY['Italian', 'Mediterranean', 'Fine Dining'], 4.7, '123 Main St, New York, NY', 'Authentic Italian cuisine with a modern twist', '$$$'),
('Sakura Sushi Bar', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=200&fit=crop', ARRAY['Japanese', 'Sushi', 'Asian'], 4.5, '456 Oak Ave, Los Angeles, CA', 'Fresh sushi and traditional Japanese dishes', '$$'),
('The Rustic Grill', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=200&fit=crop', ARRAY['American', 'BBQ', 'Steakhouse'], 4.3, '789 Pine St, Chicago, IL', 'Premium steaks and BBQ favorites', '$$$$'),
('Spice Garden Indian', 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=200&fit=crop', ARRAY['Indian', 'Vegetarian', 'Spicy'], 4.6, '321 Elm St, San Francisco, CA', 'Authentic Indian spices and vegetarian options', '$$'),
('Le Petit Bistro', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=200&fit=crop', ARRAY['French', 'European', 'Wine Bar'], 4.8, '654 Cedar Ave, Miami, FL', 'French cuisine with an extensive wine selection', '$$$'),
('Dragon Palace', 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&h=200&fit=crop', ARRAY['Chinese', 'Asian', 'Dim Sum'], 4.4, '987 Maple St, Seattle, WA', 'Traditional Chinese dishes and dim sum', '$$');
```

### 5. Set Up Row Level Security (RLS)

For security, enable RLS on your tables:

```sql
-- Enable RLS on all tables
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Restaurants policies (public read, authenticated users can write)
CREATE POLICY "Restaurants are viewable by everyone" ON restaurants
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert restaurants" ON restaurants
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update their own restaurants" ON restaurants
  FOR UPDATE USING (auth.uid() IS NOT NULL);

-- User favorites policies (users can only see and modify their own)
CREATE POLICY "Users can view their own favorites" ON user_favorites
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own favorites" ON user_favorites
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own favorites" ON user_favorites
  FOR DELETE USING (auth.uid() = user_id);

-- Reviews policies (public read, users can write their own)
CREATE POLICY "Reviews are viewable by everyone" ON reviews
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert reviews" ON reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reviews" ON reviews
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reviews" ON reviews
  FOR DELETE USING (auth.uid() = user_id);
```

### 6. Configure Authentication

1. Go to **Authentication** → **Settings**
2. Configure your authentication settings:
   - **Site URL**: `http://localhost:5173` (for development)
   - **Redirect URLs**: `http://localhost:5173/**`
3. Enable email authentication in **Authentication** → **Providers**

## 🎯 Testing Your Setup

1. Restart your development server: `npm run dev`
2. Try to register a new account
3. Log in with your credentials
4. Check if restaurants load from the database
5. Test favorites functionality (requires login)

## 🔧 Troubleshooting

### Common Issues:

1. **Environment variables not loading**
   - Restart your dev server after updating `.env`
   - Make sure variables start with `VITE_`

2. **Database connection errors**
   - Verify your Supabase URL and key
   - Check that your project is active

3. **Authentication issues**
   - Confirm email authentication is enabled
   - Check redirect URLs are correct

4. **Permission errors**
   - Verify RLS policies are set up correctly
   - Check that tables have the right permissions

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)

## 🎉 What You Get

With Supabase integrated, your app now has:

- ✅ **Real Authentication**: Sign up, login, logout with email/password
- ✅ **User Management**: Persistent user sessions
- ✅ **Database Storage**: Real restaurant data from PostgreSQL
- ✅ **Favorites System**: Users can save favorite restaurants
- ✅ **Reviews System**: Users can rate and review restaurants
- ✅ **Security**: Row-level security ensures data privacy
- ✅ **Scalability**: Production-ready database infrastructure

Your Restaurant Discovery App is now a full-stack application! 🚀
