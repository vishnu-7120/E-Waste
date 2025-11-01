/*
  # Performance and Security Improvements

  ## Overview
  This migration addresses performance issues identified in the security audit.

  ## Changes

  ### 1. Add Indexes for Foreign Keys
  - Add index on `ewaste_items.user_id` for faster user-based queries
  - Add index on `ewaste_items.category_id` for faster category-based queries

  ### 2. Optimize RLS Policies
  - Update all RLS policies to use `(select auth.uid())` instead of `auth.uid()`
  - This prevents re-evaluation of the auth function for each row
  - Significantly improves query performance at scale

  ## Security Notes
  - All RLS policies remain restrictive and secure
  - Only performance optimizations, no security changes
*/

-- Add indexes for foreign keys to improve query performance
CREATE INDEX IF NOT EXISTS idx_ewaste_items_user_id 
  ON ewaste_items(user_id);

CREATE INDEX IF NOT EXISTS idx_ewaste_items_category_id 
  ON ewaste_items(category_id);

-- Drop existing RLS policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own items" ON ewaste_items;
DROP POLICY IF EXISTS "Users can insert own items" ON ewaste_items;
DROP POLICY IF EXISTS "Users can update own items" ON ewaste_items;
DROP POLICY IF EXISTS "Users can delete own items" ON ewaste_items;

-- Recreate RLS policies with optimized auth function calls

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

-- E-waste items policies
CREATE POLICY "Users can view own items"
  ON ewaste_items FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own items"
  ON ewaste_items FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own items"
  ON ewaste_items FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own items"
  ON ewaste_items FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);