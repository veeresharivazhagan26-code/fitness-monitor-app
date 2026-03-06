import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Utensils, 
  Coffee, 
  Sun, 
  Moon, 
  Apple, 
  CheckCircle2, 
  Plus,
  Calculator,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { supabase } from '../supabase/client';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

interface Meal {
  id: string;
  name: string;
  calories: number;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  completed: boolean;
}

export default function DietPlanner() {
  const { user } = useAuth();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [calorieTarget, setCalorieTarget] = useState(2400);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeals();
  }, [user]);

  const fetchMeals = async () => {
    if (!user) return;
    const today = format(new Date(), 'yyyy-MM-dd');
    const { data, error } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today);

    if (!error) setMeals(data || []);
    setLoading(false);
  };

  const toggleMeal = async (id: string, completed: boolean) => {
    const { error } = await supabase
      .from('meals')
      .update({ completed: !completed })
      .eq('id', id);

    if (!error) fetchMeals();
  };

  const totalCalories = meals.reduce((acc, curr) => acc + (curr.completed ? curr.calories : 0), 0);
  const progress = (totalCalories / calorieTarget) * 100;

  const mealTypes = [
    { type: 'breakfast', icon: Coffee, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { type: 'lunch', icon: Sun, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
    { type: 'dinner', icon: Moon, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { type: 'snack', icon: Apple, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Diet Planner</h1>
          <p className="text-neutral-500">Fuel your body with the right nutrition.</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="flex items-center space-x-2 px-6 py-3 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl font-bold hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all">
            <Calculator size={20} />
            <span>Macro Calculator</span>
          </button>
          <button className="flex items-center space-x-2 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all">
            <Sparkles size={20} />
            <span>AI Suggestion</span>
          </button>
        </div>
      </header>

      {/* Calorie Progress */}
      <div className="p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4 flex-1">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-neutral-500 font-bold uppercase text-xs tracking-widest mb-1">Daily Calories</p>
                <h2 className="text-4xl font-bold">{totalCalories} <span className="text-lg text-neutral-400 font-medium">/ {calorieTarget} kcal</span></h2>
              </div>
              <span className="text-emerald-500 font-bold text-xl">{Math.round(progress)}%</span>
            </div>
            <div className="relative h-4 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(progress, 100)}%` }}
                className={`absolute top-0 left-0 h-full rounded-full ${progress > 100 ? 'bg-red-500' : 'bg-emerald-500'}`}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-8 px-8 border-l border-neutral-100 dark:border-neutral-800">
            <div>
              <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">Protein</p>
              <p className="text-xl font-bold">120g</p>
            </div>
            <div>
              <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">Carbs</p>
              <p className="text-xl font-bold">240g</p>
            </div>
            <div>
              <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">Fats</p>
              <p className="text-xl font-bold">80g</p>
            </div>
          </div>
        </div>
      </div>

      {/* Meals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mealTypes.map((mealType) => {
          const typeMeals = meals.filter(m => m.type === mealType.type);
          const Icon = mealType.icon;
          
          return (
            <div key={mealType.type} className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className={`p-3 rounded-2xl ${mealType.bg} ${mealType.color}`}>
                    <Icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold capitalize">{mealType.type}</h3>
                </div>
                <button className="p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl transition-colors">
                  <Plus size={20} />
                </button>
              </div>

              <div className="space-y-3">
                {typeMeals.map((meal) => (
                  <div 
                    key={meal.id}
                    onClick={() => toggleMeal(meal.id, meal.completed)}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer group ${
                      meal.completed 
                        ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30' 
                        : 'bg-neutral-50 dark:bg-neutral-800 border-transparent hover:border-neutral-200 dark:hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        meal.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-neutral-300 dark:border-neutral-600'
                      }`}>
                        {meal.completed && <CheckCircle2 size={14} />}
                      </div>
                      <div>
                        <p className={`font-bold text-sm ${meal.completed ? 'text-emerald-700 dark:text-emerald-400 line-through' : ''}`}>
                          {meal.name}
                        </p>
                        <p className="text-xs text-neutral-500">{meal.calories} kcal</p>
                      </div>
                    </div>
                    <ChevronRight size={16} className={`text-neutral-400 group-hover:translate-x-1 transition-transform ${meal.completed ? 'hidden' : ''}`} />
                  </div>
                ))}
                {typeMeals.length === 0 && (
                  <p className="text-sm text-neutral-400 text-center py-4">No meals logged for {mealType.type}.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
