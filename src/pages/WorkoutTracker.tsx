import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  Dumbbell, 
  Clock, 
  Flame, 
  MoreVertical,
  Trash2,
  Edit2,
  ChevronRight
} from 'lucide-react';
import { supabase } from '../supabase/client';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

interface Workout {
  id: string;
  exercise_name: string;
  sets: number;
  reps: number;
  weight: number;
  duration: number;
  calories_burned: number;
  created_at: string;
}

export default function WorkoutTracker() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    exercise_name: '',
    sets: 0,
    reps: 0,
    weight: 0,
    duration: 0,
    calories_burned: 0
  });

  useEffect(() => {
    fetchWorkouts();
  }, [user]);

  const fetchWorkouts = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('workouts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error) setWorkouts(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const { error } = await supabase.from('workouts').insert({
      ...formData,
      user_id: user.id
    });

    if (!error) {
      setIsModalOpen(false);
      setFormData({ exercise_name: '', sets: 0, reps: 0, weight: 0, duration: 0, calories_burned: 0 });
      fetchWorkouts();
    }
  };

  const deleteWorkout = async (id: string) => {
    const { error } = await supabase.from('workouts').delete().eq('id', id);
    if (!error) fetchWorkouts();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Workout Tracker</h1>
          <p className="text-neutral-500">Log and monitor your exercise progress.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
        >
          <Plus size={20} />
          <span>Log Workout</span>
        </button>
      </header>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center space-x-3 text-emerald-500 mb-4">
            <Dumbbell size={24} />
            <span className="font-bold uppercase text-xs tracking-widest">Total Sessions</span>
          </div>
          <p className="text-3xl font-bold">{workouts.length}</p>
        </div>
        <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center space-x-3 text-orange-500 mb-4">
            <Flame size={24} />
            <span className="font-bold uppercase text-xs tracking-widest">Calories Burned</span>
          </div>
          <p className="text-3xl font-bold">
            {workouts.reduce((acc, curr) => acc + (curr.calories_burned || 0), 0).toLocaleString()} kcal
          </p>
        </div>
        <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center space-x-3 text-blue-500 mb-4">
            <Clock size={24} />
            <span className="font-bold uppercase text-xs tracking-widest">Active Time</span>
          </div>
          <p className="text-3xl font-bold">
            {workouts.reduce((acc, curr) => acc + (curr.duration || 0), 0)} min
          </p>
        </div>
      </div>

      {/* Workout History */}
      <div className="bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-100 dark:border-neutral-800 overflow-hidden">
        <div className="p-6 border-b border-neutral-100 dark:border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-xl font-bold">Workout History</h3>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
              <input 
                type="text" 
                placeholder="Search exercise..." 
                className="bg-neutral-50 dark:bg-neutral-800 border-none rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button className="p-2 bg-neutral-50 dark:bg-neutral-800 rounded-xl text-neutral-500 hover:text-emerald-500 transition-colors">
              <Filter size={20} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-neutral-400 text-xs font-bold uppercase tracking-widest border-b border-neutral-100 dark:border-neutral-800">
                <th className="px-6 py-4">Exercise</th>
                <th className="px-6 py-4">Sets / Reps</th>
                <th className="px-6 py-4">Weight</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {workouts.map((workout) => (
                <tr key={workout.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-500">
                        <Dumbbell size={20} />
                      </div>
                      <span className="font-bold">{workout.exercise_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium">{workout.sets} × {workout.reps}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium">{workout.weight} kg</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium">{workout.duration} min</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-neutral-500">{format(new Date(workout.created_at), 'MMM d, yyyy')}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-neutral-400 hover:text-emerald-500 transition-colors">
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => deleteWorkout(workout.id)}
                        className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {workouts.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-neutral-500">
                    No workouts logged yet. Start your journey today!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Workout Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center">
                <h3 className="text-xl font-bold">Log New Workout</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors">
                  <Plus size={24} className="rotate-45" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Exercise Name</label>
                  <input
                    type="text"
                    required
                    value={formData.exercise_name}
                    onChange={(e) => setFormData({ ...formData, exercise_name: e.target.value })}
                    className="w-full bg-neutral-50 dark:bg-neutral-800 border-none rounded-2xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. Bench Press"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Sets</label>
                    <input
                      type="number"
                      value={formData.sets}
                      onChange={(e) => setFormData({ ...formData, sets: parseInt(e.target.value) })}
                      className="w-full bg-neutral-50 dark:bg-neutral-800 border-none rounded-2xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Reps</label>
                    <input
                      type="number"
                      value={formData.reps}
                      onChange={(e) => setFormData({ ...formData, reps: parseInt(e.target.value) })}
                      className="w-full bg-neutral-50 dark:bg-neutral-800 border-none rounded-2xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Weight (kg)</label>
                    <input
                      type="number"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) })}
                      className="w-full bg-neutral-50 dark:bg-neutral-800 border-none rounded-2xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Duration (min)</label>
                    <input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                      className="w-full bg-neutral-50 dark:bg-neutral-800 border-none rounded-2xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Calories Burned</label>
                  <input
                    type="number"
                    value={formData.calories_burned}
                    onChange={(e) => setFormData({ ...formData, calories_burned: parseInt(e.target.value) })}
                    className="w-full bg-neutral-50 dark:bg-neutral-800 border-none rounded-2xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-emerald-500 text-white rounded-2xl py-4 font-bold text-lg hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 transition-all mt-4"
                >
                  Save Workout
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
