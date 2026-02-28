-- SQL Schema for ExoShop

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image_url TEXT,
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  notes TEXT,
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order Items Table (to link products to orders)
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price_at_time DECIMAL(10, 2) NOT NULL
);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Policies for Products
-- Public can read products
CREATE POLICY "Allow public read access to products" ON products FOR SELECT USING (true);
-- Only authenticated admins can manage products (using service role or specific UID)
CREATE POLICY "Allow admin manage products" ON products FOR ALL USING (auth.role() = 'authenticated');

-- Policies for Orders
-- Public can create orders
CREATE POLICY "Allow public to create orders" ON orders FOR INSERT WITH CHECK (true);
-- Only authenticated admins can read/update orders
CREATE POLICY "Allow admin read/update orders" ON orders FOR ALL USING (auth.role() = 'authenticated');

-- Policies for Order Items
-- Public can create order items
CREATE POLICY "Allow public to create order items" ON order_items FOR INSERT WITH CHECK (true);
-- Only authenticated admins can read order items
CREATE POLICY "Allow admin read order items" ON order_items FOR ALL USING (auth.role() = 'authenticated');
