import { useState, useEffect } from 'react';
import { supabase, Ingredient } from '../lib/supabase';
import { Search, X } from 'lucide-react';

interface IngredientSelectorProps {
  selectedIngredients: string[];
  onIngredientsChange: (ingredients: string[]) => void;
}

export default function IngredientSelector({ selectedIngredients, onIngredientsChange }: IngredientSelectorProps) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchIngredients();
  }, []);

  async function fetchIngredients() {
    try {
      const { data, error } = await supabase
        .from('ingredients')
        .select('*')
        .order('name');

      if (error) throw error;
      setIngredients(data || []);
    } catch (error) {
      console.error('Error fetching ingredients:', error);
    } finally {
      setIsLoading(false);
    }
  }

  const filteredIngredients = ingredients.filter(ing =>
    ing.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedIngredients.includes(ing.name)
  );

  const toggleIngredient = (name: string) => {
    if (selectedIngredients.includes(name)) {
      onIngredientsChange(selectedIngredients.filter(i => i !== name));
    } else {
      onIngredientsChange([...selectedIngredients, name]);
    }
  };

  if (isLoading) {
    return <div className="text-center py-4">Loading ingredients...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">Select Ingredients</h2>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search ingredients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {selectedIngredients.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Selected ({selectedIngredients.length})</h3>
          <div className="flex flex-wrap gap-2">
            {selectedIngredients.map(ingredient => (
              <button
                key={ingredient}
                onClick={() => toggleIngredient(ingredient)}
                className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-full text-sm hover:bg-blue-700 transition-colors"
              >
                {ingredient}
                <X className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="max-h-64 overflow-y-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {filteredIngredients.slice(0, 30).map(ingredient => (
            <button
              key={ingredient.id}
              onClick={() => toggleIngredient(ingredient.name)}
              className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors text-left"
            >
              {ingredient.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
