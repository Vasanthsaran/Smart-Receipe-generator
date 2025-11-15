import { useState, useEffect } from 'react';
import { supabase, RecipeWithIngredients } from './lib/supabase';
import { getUserId } from './utils/userSession';
import {
  filterRecipesByIngredients,
  filterRecipesByDiet,
  filterRecipesByTime,
  filterRecipesByDifficulty,
  calculateRecipeMatch
} from './utils/recipeMatching';
import IngredientSelector from './components/IngredientSelector';
import FilterPanel from './components/FilterPanel';
import RecipeCard from './components/RecipeCard';
import RecipeModal from './components/RecipeModal';
import { ChefHat } from 'lucide-react';

function App() {
  const [recipes, setRecipes] = useState<RecipeWithIngredients[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    maxTime: undefined as number | undefined,
    difficulty: undefined as string | undefined,
  });
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeWithIngredients | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [userRatings, setUserRatings] = useState<Map<string, number>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const userId = getUserId();

  useEffect(() => {
    fetchRecipes();
    fetchUserData();
  }, []);

  async function fetchRecipes() {
    try {
      const { data, error } = await supabase
        .from('recipes')
        .select(`
          *,
          recipe_ingredients (
            id,
            recipe_id,
            ingredient_id,
            quantity,
            is_optional,
            ingredients (
              id,
              name,
              category
            )
          )
        `)
        .order('name');

      if (error) throw error;
      setRecipes(data || []);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchUserData() {
    try {
      const [favoritesData, ratingsData] = await Promise.all([
        supabase
          .from('user_favorites')
          .select('recipe_id')
          .eq('user_id', userId),
        supabase
          .from('user_ratings')
          .select('recipe_id, rating')
          .eq('user_id', userId)
      ]);

      if (favoritesData.data) {
        setFavorites(new Set(favoritesData.data.map(f => f.recipe_id)));
      }

      if (ratingsData.data) {
        setUserRatings(new Map(ratingsData.data.map(r => [r.recipe_id, r.rating])));
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  }

  async function toggleFavorite(recipeId: string) {
    try {
      if (favorites.has(recipeId)) {
        await supabase
          .from('user_favorites')
          .delete()
          .eq('recipe_id', recipeId)
          .eq('user_id', userId);
        setFavorites(prev => {
          const next = new Set(prev);
          next.delete(recipeId);
          return next;
        });
      } else {
        await supabase
          .from('user_favorites')
          .insert({ recipe_id: recipeId, user_id: userId });
        setFavorites(prev => new Set(prev).add(recipeId));
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  }

  async function rateRecipe(recipeId: string, rating: number) {
    try {
      await supabase
        .from('user_ratings')
        .upsert({ recipe_id: recipeId, user_id: userId, rating });
      setUserRatings(prev => new Map(prev).set(recipeId, rating));
    } catch (error) {
      console.error('Error rating recipe:', error);
    }
  }

  const filteredRecipes = (() => {
    let result = [...recipes];

    result = filterRecipesByDiet(result, {
      vegetarian: filters.vegetarian,
      vegan: filters.vegan,
      glutenFree: filters.glutenFree
    });

    result = filterRecipesByTime(result, filters.maxTime);
    result = filterRecipesByDifficulty(result, filters.difficulty);

    if (selectedIngredients.length > 0) {
      result = filterRecipesByIngredients(result, selectedIngredients, 30);
    } else {
      result = result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <ChefHat className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Smart Recipe Generator</h1>
          </div>
          <p className="mt-2 text-gray-600">Find recipes based on your available ingredients</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3">
            <IngredientSelector
              selectedIngredients={selectedIngredients}
              onIngredientsChange={setSelectedIngredients}
            />
          </div>
          <div>
            <FilterPanel filters={filters} onFiltersChange={setFilters} />
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-600">Loading recipes...</div>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-800">
                {selectedIngredients.length > 0 ? 'Matching Recipes' : 'All Recipes'}
                <span className="text-gray-500 text-lg ml-2">({filteredRecipes.length})</span>
              </h2>
            </div>

            {filteredRecipes.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <p className="text-xl text-gray-600">No recipes found matching your criteria</p>
                <p className="text-gray-500 mt-2">Try adjusting your filters or selecting different ingredients</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    matchPercentage={selectedIngredients.length > 0 ? calculateRecipeMatch(recipe, selectedIngredients) : undefined}
                    onViewDetails={() => setSelectedRecipe(recipe)}
                    onToggleFavorite={() => toggleFavorite(recipe.id)}
                    isFavorite={favorites.has(recipe.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {selectedRecipe && (
        <RecipeModal
          recipe={selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
          onRate={(rating) => rateRecipe(selectedRecipe.id, rating)}
          userRating={userRatings.get(selectedRecipe.id)}
        />
      )}
    </div>
  );
}

export default App;
