import { RecipeWithIngredients } from '../lib/supabase';

export function calculateRecipeMatch(
  recipe: RecipeWithIngredients,
  selectedIngredients: string[]
): number {
  if (!recipe.recipe_ingredients || recipe.recipe_ingredients.length === 0) {
    return 0;
  }

  const requiredIngredients = recipe.recipe_ingredients
    .filter(ri => !ri.is_optional)
    .map(ri => ri.ingredients.name.toLowerCase());

  if (requiredIngredients.length === 0) {
    return 100;
  }

  const normalizedSelected = selectedIngredients.map(i => i.toLowerCase());

  const matchCount = requiredIngredients.filter(ingredient =>
    normalizedSelected.some(selected =>
      ingredient.includes(selected) || selected.includes(ingredient)
    )
  ).length;

  return Math.round((matchCount / requiredIngredients.length) * 100);
}

export function filterRecipesByIngredients(
  recipes: RecipeWithIngredients[],
  selectedIngredients: string[],
  minMatchPercentage: number = 50
): RecipeWithIngredients[] {
  if (selectedIngredients.length === 0) {
    return recipes;
  }

  return recipes
    .map(recipe => ({
      ...recipe,
      matchPercentage: calculateRecipeMatch(recipe, selectedIngredients)
    }))
    .filter(recipe => recipe.matchPercentage >= minMatchPercentage)
    .sort((a, b) => b.matchPercentage - a.matchPercentage);
}

export function filterRecipesByDiet(
  recipes: RecipeWithIngredients[],
  dietaryPreferences: {
    vegetarian?: boolean;
    vegan?: boolean;
    glutenFree?: boolean;
  }
): RecipeWithIngredients[] {
  return recipes.filter(recipe => {
    if (dietaryPreferences.vegetarian && !recipe.is_vegetarian) return false;
    if (dietaryPreferences.vegan && !recipe.is_vegan) return false;
    if (dietaryPreferences.glutenFree && !recipe.is_gluten_free) return false;
    return true;
  });
}

export function filterRecipesByTime(
  recipes: RecipeWithIngredients[],
  maxTime?: number
): RecipeWithIngredients[] {
  if (!maxTime) return recipes;
  return recipes.filter(recipe => recipe.cooking_time <= maxTime);
}

export function filterRecipesByDifficulty(
  recipes: RecipeWithIngredients[],
  difficulty?: string
): RecipeWithIngredients[] {
  if (!difficulty) return recipes;
  return recipes.filter(recipe => recipe.difficulty === difficulty);
}

export function adjustServings(
  quantity: string,
  originalServings: number,
  newServings: number
): string {
  const match = quantity.match(/^(\d+\.?\d*)\s*(.*)$/);
  if (!match) return quantity;

  const [, amount, unit] = match;
  const originalAmount = parseFloat(amount);
  const newAmount = (originalAmount * newServings) / originalServings;

  return `${newAmount % 1 === 0 ? newAmount : newAmount.toFixed(1)} ${unit}`.trim();
}
