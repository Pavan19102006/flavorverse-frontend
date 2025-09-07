# Setting Up Orders in Supabase

## Step 1: Create the Orders Table

1. Go to your Supabase Dashboard
2. Navigate to "SQL Editor" in the left sidebar
3. Click "New query"
4. Copy and paste the contents of `supabase_orders_table.sql` into the editor
5. Click "Run" to execute the SQL

## Step 2: Verify the Table

1. Go to "Table Editor" in the left sidebar
2. You should see a new "orders" table
3. The table should have the following columns:
   - id (UUID, Primary Key)
   - user_id (UUID, Foreign Key to auth.users)
   - restaurant_id (VARCHAR)
   - restaurant_name (VARCHAR)
   - items (JSONB)
   - total (DECIMAL)
   - address (JSONB)
   - payment (JSONB)
   - status (VARCHAR)
   - placed_at (TIMESTAMPTZ)
   - estimated_delivery (TIMESTAMPTZ)
   - tracking_steps (JSONB)
   - created_at (TIMESTAMPTZ)
   - updated_at (TIMESTAMPTZ)

## Step 3: Test the Integration

1. Make sure your Supabase environment variables are set in your `.env` file:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

2. Start your development server:
   ```bash
   npm run dev
   ```

3. Sign in to your app and place a test order
4. Check the orders table in Supabase to verify the order was saved
5. Refresh the page and check that the order history persists

## Features Implemented

✅ **Supabase Integration**: Orders are now stored in Supabase database
✅ **User Authentication**: Orders are tied to authenticated users
✅ **Row Level Security**: Users can only see their own orders
✅ **Automatic Timestamps**: created_at and updated_at are handled automatically
✅ **Fallback Support**: Local storage backup if Supabase is unavailable
✅ **Real-time Updates**: Order status changes are synced to database
✅ **Data Persistence**: Orders persist across page refreshes and browser sessions

## Troubleshooting

If you encounter issues:

1. **Check Environment Variables**: Make sure your Supabase credentials are correct
2. **Verify Table Creation**: Ensure the SQL script ran without errors
3. **Check Browser Console**: Look for any error messages in the developer tools
4. **Test Authentication**: Make sure you're signed in before placing orders
5. **Database Permissions**: Verify RLS policies are working correctly
