import { Filter } from 'lucide-react';

interface FilterPanelProps {
  filters: {
    vegetarian: boolean;
    vegan: boolean;
    glutenFree: boolean;
    maxTime?: number;
    difficulty?: string;
  };
  onFiltersChange: (filters: any) => void;
}

export default function FilterPanel({ filters, onFiltersChange }: FilterPanelProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-gray-700" />
        <h2 className="text-2xl font-semibold text-gray-800">Filters</h2>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Dietary Preferences</h3>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.vegetarian}
                onChange={(e) => onFiltersChange({ ...filters, vegetarian: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="ml-2 text-gray-700">Vegetarian</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.vegan}
                onChange={(e) => onFiltersChange({ ...filters, vegan: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="ml-2 text-gray-700">Vegan</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.glutenFree}
                onChange={(e) => onFiltersChange({ ...filters, glutenFree: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="ml-2 text-gray-700">Gluten-Free</span>
            </label>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Cooking Time</h3>
          <select
            value={filters.maxTime || ''}
            onChange={(e) => onFiltersChange({ ...filters, maxTime: e.target.value ? Number(e.target.value) : undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Any time</option>
            <option value="15">Under 15 minutes</option>
            <option value="30">Under 30 minutes</option>
            <option value="45">Under 45 minutes</option>
            <option value="60">Under 1 hour</option>
          </select>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Difficulty</h3>
          <select
            value={filters.difficulty || ''}
            onChange={(e) => onFiltersChange({ ...filters, difficulty: e.target.value || undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Any difficulty</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>
    </div>
  );
}
