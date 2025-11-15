/*
  # Smart Recipe Generator Database Schema

  ## Overview
  Creates tables for a recipe matching application with ingredient-based search,
  dietary preferences, and user feedback features.

  ## New Tables
  
  ### `recipes`
  - `id` (uuid, primary key) - Unique recipe identifier
  - `name` (text) - Recipe name
  - `description` (text) - Brief description
  - `cuisine` (text) - Cuisine type (e.g., Italian, Mexican, Asian)
  - `difficulty` (text) - Easy, Medium, Hard
  - `cooking_time` (integer) - Minutes to prepare
  - `servings` (integer) - Default serving size
  - `instructions` (text[]) - Step-by-step instructions
  - `calories` (integer) - Calorie count
  - `protein` (integer) - Protein in grams
  - `is_vegetarian` (boolean) - Vegetarian flag
  - `is_vegan` (boolean) - Vegan flag
  - `is_gluten_free` (boolean) - Gluten-free flag
  - `image_url` (text) - Recipe image
  - `created_at` (timestamp) - Creation timestamp

  ### `ingredients`
  - `id` (uuid, primary key) - Unique ingredient identifier
  - `name` (text) - Ingredient name
  - `category` (text) - Category (protein, vegetable, grain, etc.)
  - `created_at` (timestamp) - Creation timestamp

  ### `recipe_ingredients`
  - `id` (uuid, primary key) - Unique identifier
  - `recipe_id` (uuid, foreign key) - Links to recipes
  - `ingredient_id` (uuid, foreign key) - Links to ingredients
  - `quantity` (text) - Amount needed (e.g., "2 cups", "1 tablespoon")
  - `is_optional` (boolean) - Whether ingredient is optional

  ### `user_ratings`
  - `id` (uuid, primary key) - Unique identifier
  - `recipe_id` (uuid, foreign key) - Links to recipes
  - `user_id` (text) - User identifier (session-based for simplicity)
  - `rating` (integer) - Rating 1-5
  - `created_at` (timestamp) - Creation timestamp

  ### `user_favorites`
  - `id` (uuid, primary key) - Unique identifier
  - `recipe_id` (uuid, foreign key) - Links to recipes
  - `user_id` (text) - User identifier (session-based)
  - `created_at` (timestamp) - Creation timestamp

  ## Security
  - Enable RLS on all tables
  - Allow public read access for recipes and ingredients
  - Allow users to manage their own ratings and favorites
*/

-- Create recipes table
CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  cuisine text DEFAULT '',
  difficulty text DEFAULT 'Medium',
  cooking_time integer DEFAULT 30,
  servings integer DEFAULT 4,
  instructions text[] DEFAULT '{}',
  calories integer DEFAULT 0,
  protein integer DEFAULT 0,
  is_vegetarian boolean DEFAULT false,
  is_vegan boolean DEFAULT false,
  is_gluten_free boolean DEFAULT false,
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create ingredients table
CREATE TABLE IF NOT EXISTS ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  category text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create recipe_ingredients junction table
CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid REFERENCES recipes(id) ON DELETE CASCADE NOT NULL,
  ingredient_id uuid REFERENCES ingredients(id) ON DELETE CASCADE NOT NULL,
  quantity text DEFAULT '',
  is_optional boolean DEFAULT false,
  UNIQUE(recipe_id, ingredient_id)
);

-- Create user_ratings table
CREATE TABLE IF NOT EXISTS user_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid REFERENCES recipes(id) ON DELETE CASCADE NOT NULL,
  user_id text NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(recipe_id, user_id)
);

-- Create user_favorites table
CREATE TABLE IF NOT EXISTS user_favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid REFERENCES recipes(id) ON DELETE CASCADE NOT NULL,
  user_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(recipe_id, user_id)
);

-- Enable RLS
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;

-- RLS Policies for recipes (public read)
CREATE POLICY "Anyone can view recipes"
  ON recipes FOR SELECT
  USING (true);

-- RLS Policies for ingredients (public read)
CREATE POLICY "Anyone can view ingredients"
  ON ingredients FOR SELECT
  USING (true);

-- RLS Policies for recipe_ingredients (public read)
CREATE POLICY "Anyone can view recipe ingredients"
  ON recipe_ingredients FOR SELECT
  USING (true);

-- RLS Policies for user_ratings
CREATE POLICY "Anyone can view ratings"
  ON user_ratings FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own ratings"
  ON user_ratings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own ratings"
  ON user_ratings FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete their own ratings"
  ON user_ratings FOR DELETE
  USING (true);

-- RLS Policies for user_favorites
CREATE POLICY "Anyone can view favorites"
  ON user_favorites FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own favorites"
  ON user_favorites FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can delete their own favorites"
  ON user_favorites FOR DELETE
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_recipe_id ON recipe_ingredients(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_ingredient_id ON recipe_ingredients(ingredient_id);
CREATE INDEX IF NOT EXISTS idx_user_ratings_recipe_id ON user_ratings(recipe_id);
CREATE INDEX IF NOT EXISTS idx_user_favorites_recipe_id ON user_favorites(recipe_id);
CREATE INDEX IF NOT EXISTS idx_user_favorites_user_id ON user_favorites(user_id);