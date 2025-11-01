/*
  # E-Waste Management System Database Schema

  ## Overview
  This migration creates the complete database schema for the Smart E-Waste Management System.

  ## New Tables

  ### 1. `profiles`
  User profile information extending Supabase auth.users
  - `id` (uuid, primary key) - References auth.users
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `ewaste_categories`
  Categories for different types of e-waste
  - `id` (uuid, primary key)
  - `name` (text) - Category name (e.g., Computers, Smartphones)
  - `description` (text) - Category description
  - `co2_per_kg` (numeric) - CO2 savings per kg
  - `created_at` (timestamptz)

  ### 3. `ewaste_items`
  Individual e-waste items logged by users
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References profiles.id
  - `category_id` (uuid) - References ewaste_categories.id
  - `item_name` (text) - Name of the item
  - `quantity` (integer) - Number of items
  - `condition` (text) - Item condition (Working, Broken, Parts Only)
  - `weight_kg` (numeric) - Estimated weight
  - `description` (text) - Additional details
  - `status` (text) - Status (Pending, Collected, Recycled)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `recycling_centers`
  Available recycling centers
  - `id` (uuid, primary key)
  - `name` (text) - Center name
  - `address` (text) - Physical address
  - `city` (text) - City
  - `phone` (text) - Contact phone
  - `email` (text) - Contact email
  - `accepted_categories` (text[]) - Array of accepted category IDs
  - `latitude` (numeric) - Location latitude
  - `longitude` (numeric) - Location longitude
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Users can only access their own data
  - Public read access to categories and recycling centers
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create e-waste categories table
CREATE TABLE IF NOT EXISTS ewaste_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  co2_per_kg numeric DEFAULT 2.5,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ewaste_categories ENABLE ROW LEVEL SECURITY;

-- Create e-waste items table
CREATE TABLE IF NOT EXISTS ewaste_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES ewaste_categories(id),
  item_name text NOT NULL,
  quantity integer DEFAULT 1,
  condition text DEFAULT 'Working',
  weight_kg numeric,
  description text,
  status text DEFAULT 'Pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE ewaste_items ENABLE ROW LEVEL SECURITY;

-- Create recycling centers table
CREATE TABLE IF NOT EXISTS recycling_centers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  phone text,
  email text,
  accepted_categories text[] DEFAULT '{}',
  latitude numeric,
  longitude numeric,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE recycling_centers ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for ewaste_categories (public read)
CREATE POLICY "Anyone can view categories"
  ON ewaste_categories FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for ewaste_items
CREATE POLICY "Users can view own items"
  ON ewaste_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own items"
  ON ewaste_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own items"
  ON ewaste_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own items"
  ON ewaste_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for recycling_centers (public read)
CREATE POLICY "Anyone can view recycling centers"
  ON recycling_centers FOR SELECT
  TO authenticated
  USING (true);

-- Insert default categories
INSERT INTO ewaste_categories (name, description, co2_per_kg) VALUES
  ('Computers & Laptops', 'Desktop computers, laptops, and related accessories', 3.2),
  ('Smartphones & Tablets', 'Mobile phones, tablets, and e-readers', 2.1),
  ('TVs & Monitors', 'Televisions and computer monitors', 4.5),
  ('Home Appliances', 'Refrigerators, washing machines, microwaves', 5.0),
  ('Audio Equipment', 'Speakers, headphones, stereos', 1.8),
  ('Gaming Consoles', 'Video game consoles and accessories', 2.5),
  ('Batteries', 'Rechargeable and disposable batteries', 1.2),
  ('Cables & Accessories', 'Chargers, cables, adapters', 0.8)
ON CONFLICT DO NOTHING;

-- Insert sample recycling centers
INSERT INTO recycling_centers (name, address, city, phone, email, latitude, longitude) VALUES
  ('Green Tech Recycling', '123 Eco Street', 'San Francisco', '555-0101', 'contact@greentech.com', 37.7749, -122.4194),
  ('EcoWaste Solutions', '456 Sustainability Ave', 'Los Angeles', '555-0102', 'info@ecowaste.com', 34.0522, -118.2437),
  ('City E-Waste Center', '789 Recycle Blvd', 'Seattle', '555-0103', 'help@cityewaste.com', 47.6062, -122.3321)
ON CONFLICT DO NOTHING;