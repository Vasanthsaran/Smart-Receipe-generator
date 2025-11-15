import { Clock, Users, Star, Heart } from 'lucide-react';
import { useState } from 'react';
import { RecipeWithIngredients } from '../lib/supabase';

interface RecipeCardProps {
  recipe: RecipeWithIngredients;
  matchPercentage?: number;
  onViewDetails: () => void;
  onToggleFavorite: () => void;
  isFavorite: boolean;
}

export default function RecipeCard({ recipe, matchPercentage, onViewDetails, onToggleFavorite, isFavorite }: RecipeCardProps) {
  const [imageError, setImageError] = useState(false);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'Hard': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
      <div className="relative bg-gray-200">
        {!imageError ? (
          <img
            src={recipe.image_url}
            alt={recipe.name}
            className="w-full h-48 object-cover"
            onError={handleImageError}
          />
        ) : (
          <div className="w-full h-48 bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center">
            <div className="text-center">
              <div className="text-gray-600 font-semibold">{recipe.name}</div>
              <div className="text-xs text-gray-500">Image unavailable</div>
            </div>
          </div>
        )}
        {matchPercentage !== undefined && matchPercentage > 0 && (
          <div className="absolute top-2 left-2 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
            {matchPercentage}% Match
          </div>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className="absolute top-2 right-2 p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
        </button>
      </div>

      <div className="p-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">{recipe.name}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{recipe.description}</p>

        <div className="flex flex-wrap gap-2 mb-3">
          {recipe.is_vegetarian && (
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Vegetarian</span>
          )}
          {recipe.is_vegan && (
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">Vegan</span>
          )}
          {recipe.is_gluten_free && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">Gluten-Free</span>
          )}
          <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">{recipe.cuisine}</span>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{recipe.cooking_time} min</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{recipe.servings} servings</span>
          </div>
          <div className={`font-medium ${getDifficultyColor(recipe.difficulty)}`}>
            {recipe.difficulty}
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="text-sm text-gray-600">
            <span className="font-semibold">{recipe.calories}</span> cal
            <span className="mx-2">|</span>
            <span className="font-semibold">{recipe.protein}g</span> protein
          </div>
        </div>

        <button
          onClick={onViewDetails}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          View Recipe
        </button>
      </div>
    </div>
  );
}
