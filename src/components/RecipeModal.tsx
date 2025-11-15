import { X, Clock, Users, Star } from 'lucide-react';
import { RecipeWithIngredients } from '../lib/supabase';
import { adjustServings } from '../utils/recipeMatching';
import { useState } from 'react';

interface RecipeModalProps {
  recipe: RecipeWithIngredients;
  onClose: () => void;
  onRate: (rating: number) => void;
  userRating?: number;
}

export default function RecipeModal({ recipe, onClose, onRate, userRating }: RecipeModalProps) {
  const [servings, setServings] = useState(recipe.servings);
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-gray-800">{recipe.name}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {!imageError ? (
            <img
              src={recipe.image_url}
              alt={recipe.name}
              className="w-full h-64 object-cover rounded-lg mb-6"
              onError={handleImageError}
            />
          ) : (
            <div className="w-full h-64 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg mb-6 flex items-center justify-center">
              <div className="text-center">
                <div className="text-gray-600 font-semibold text-lg">{recipe.name}</div>
                <div className="text-gray-500">Image unavailable</div>
              </div>
            </div>
          )}

          <p className="text-gray-600 mb-4">{recipe.description}</p>

          <div className="flex flex-wrap gap-4 mb-6 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-600" />
              <span>{recipe.cooking_time} minutes</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-gray-600" />
              <input
                type="number"
                min="1"
                max="20"
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                className="w-16 px-2 py-1 border border-gray-300 rounded"
              />
              <span>servings</span>
            </div>
            <div>
              <span className="font-semibold">{recipe.difficulty}</span>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">Rate this recipe</h3>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => onRate(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-6 h-6 ${
                      userRating && star <= userRating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Nutritional Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-gray-600 text-sm">Calories</div>
                <div className="text-xl font-semibold">{recipe.calories}</div>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <div className="text-gray-600 text-sm">Protein</div>
                <div className="text-xl font-semibold">{recipe.protein}g</div>
              </div>
            </div>
          </div>

          {recipe.recipe_ingredients && recipe.recipe_ingredients.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">Ingredients</h3>
              <ul className="space-y-2">
                {recipe.recipe_ingredients.map((ri) => (
                  <li key={ri.id} className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    <span>
                      {adjustServings(ri.quantity, recipe.servings, servings)} {ri.ingredients.name}
                      {ri.is_optional && <span className="text-gray-500 text-sm ml-1">(optional)</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3 className="text-lg font-semibold mb-3">Instructions</h3>
            <ol className="space-y-3">
              {recipe.instructions.map((instruction, index) => (
                <li key={index} className="flex">
                  <span className="font-semibold text-blue-600 mr-3">{index + 1}.</span>
                  <span className="text-gray-700">{instruction}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
