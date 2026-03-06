import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Zap, 
  Flame, 
  TrendingUp, 
  Plus, 
  ChevronRight,
  Footprints,
  Droplets,
  Moon
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { supabase } from '../supabase/client';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

const data = [
  { name: 'Mon', steps: 4000, cal: 240 },
  { name: 'Tue', steps: 3000, cal: 180 },
  { name: 'Wed', steps: 2000, cal: 120 },
  { name: 'Thu', steps: 2780, cal: 160 },
  { name: 'Fri', steps: 1890, cal: 110 },
  { name: 'Sat', steps: 2390, cal: 140 },
  { name: 'Sun', steps: 3490, cal: 210 },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    steps: 0,
    calories: 0,
    workouts: 0,
    streak: 0,
    water: 0,
    sleep: 0
  });
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    fetchStats();
    // Real-time subscription for steps
    const channel = supabase
      .channel('dashboard-stats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'steps' }, fetchStats)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchStats = async () => {
    if (!user) return;
    
    // Get today's steps
    const today = format(new Date(), 'yyyy-MM-dd');
    const { data: stepData } = await supabase
      .from('steps')
      .select('step_count, calories_estimated')
      .eq('user_id', user.id)
      .eq('date', today)
      .single();

    // Get workout count
    const { count: workoutCount } = await supabase
      .from('workouts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    setStats({
      steps: stepData?.step_count || 0,
      calories: stepData?.calories_estimated || 0,
      workouts: workoutCount || 0,
      streak: 5,
      water: 1200, // Mock water
      sleep: 7.5 // Mock sleep
    });
  };

  const startMotionTracking = () => {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      (DeviceMotionEvent as any).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            window.addEventListener('devicemotion', handleMotion);
            setIsTracking(true);
          }
        })
        .catch(console.error);
    } else {
      window.addEventListener('devicemotion', handleMotion);
      setIsTracking(true);
    }
  };

  let lastX: number, lastY: number, lastZ: number;
  let moveCounter = 0;

  const handleMotion = (event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;

    const { x, y, z } = acc;
    if (lastX !== undefined) {
      const deltaX = Math.abs(lastX - (x || 0));
      const deltaY = Math.abs(lastY - (y || 0));
      const deltaZ = Math.abs(lastZ - (z || 0));

      if (deltaX + deltaY + deltaZ > 15) {
        moveCounter++;
        if (moveCounter >= 2) {
          updateSteps(1);
          moveCounter = 0;
        }
      }
    }

    lastX = x || 0;
    lastY = y || 0;
    lastZ = z || 0;
  };

  const updateSteps = async (increment: number) => {
    if (!user) return;
    const today = format(new Date(), 'yyyy-MM-dd');
    
    // Optimistic update
    setStats(prev => ({ ...prev, steps: prev.steps + increment }));

    const { data: existing } = await supabase
      .from('steps')
      .select('id, step_count')
      .eq('user_id', user.id)
      .eq('date', today)
      .single();

    if (existing) {
      await supabase
        .from('steps')
        .update({ 
          step_count: existing.step_count + increment,
          calories_estimated: (existing.step_count + increment) * 0.04
        })
        .eq('id', existing.id);
    } else {
      await supabase
        .from('steps')
        .insert({
          user_id: user.id,
          step_count: increment,
          calories_estimated: increment * 0.04,
          date: today
        });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.email?.split('@')[0]}!</h1>
          <p className="text-neutral-500">Here's your fitness summary for today.</p>
        </div>
        <button 
          onClick={() => setIsTracking(!isTracking)}
          className={`px-6 py-3 rounded-2xl font-bold flex items-center space-x-2 transition-all ${
            isTracking 
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' 
              : 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
          }`}
        >
          <Activity size={20} className={isTracking ? 'animate-pulse' : ''} />
          <span>{isTracking ? 'Stop Tracking' : 'Start Tracking'}</span>
        </button>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {[
          { label: 'Steps', value: stats.steps.toLocaleString(), icon: Footprints, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Calories', value: `${Math.round(stats.calories)} kcal`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
          { label: 'Workouts', value: stats.workouts, icon: Zap, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
          { label: 'Streak', value: `${stats.streak} days`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Water', value: `${stats.water} ml`, icon: Droplets, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-900/20' },
          { label: 'Sleep', value: `${stats.sleep} hrs`, icon: Moon, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">{stat.label}</span>
            </div>
            <p className="text-3xl font-bold">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold">Weekly Activity</h3>
            <select className="bg-neutral-50 dark:bg-neutral-800 border-none rounded-xl px-4 py-2 text-sm font-medium">
              <option>Steps</option>
              <option>Calories</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorSteps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="steps" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSteps)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-8 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-500/20">
            <h3 className="text-xl font-bold mb-2">Daily Goal</h3>
            <p className="text-emerald-100 mb-6">You're almost there! Keep going.</p>
            <div className="relative h-4 bg-white/20 rounded-full overflow-hidden mb-4">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(stats.steps / 10000) * 100}%` }}
                className="absolute top-0 left-0 h-full bg-white rounded-full"
              />
            </div>
            <div className="flex justify-between text-sm font-bold">
              <span>{stats.steps} / 10,000 steps</span>
              <span>{Math.round((stats.steps / 10000) * 100)}%</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
            <h3 className="text-lg font-bold mb-4">Recent Workouts</h3>
            <div className="space-y-4">
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-2xl hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer group">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                      <Dumbbell size={20} className="text-emerald-500" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Morning Run</p>
                      <p className="text-xs text-neutral-500">24 mins • 180 kcal</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-neutral-400 group-hover:translate-x-1 transition-transform" />
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-3 rounded-2xl border-2 border-dashed border-neutral-200 dark:border-neutral-800 text-neutral-500 font-bold hover:border-emerald-500 hover:text-emerald-500 transition-all flex items-center justify-center space-x-2">
              <Plus size={18} />
              <span>Log Workout</span>
            </button>
          </div>

          <div className="p-8 rounded-[2.5rem] bg-neutral-900 text-white shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Weekly Report</h3>
              <TrendingUp size={20} className="text-emerald-400" />
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400 text-sm">Avg. Steps</span>
                <span className="font-bold">8,420</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400 text-sm">Total Calories</span>
                <span className="font-bold">12,450 kcal</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400 text-sm">Active Days</span>
                <span className="font-bold text-emerald-400">6 / 7</span>
              </div>
              <div className="pt-4 border-t border-white/10">
                <p className="text-xs text-neutral-400 mb-4">You've improved your step count by 12% compared to last week!</p>
                <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-sm transition-colors">
                  View Detailed Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const Dumbbell = ({ size, className }: { size: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m6.5 6.5 11 11"/><path d="m11.8 5.8 5.8 11.8"/><path d="m6.6 12.1 11.7 5.7"/><path d="M6.5 17.5 17.5 6.5"/><path d="m17.4 11.8-11.8 5.8"/><path d="m17.4 6.6-5.7 11.7"/><path d="M18 13a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z"/><path d="M6 13a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z"/><path d="M18 23a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z"/><path d="M6 23a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z"/>
  </svg>
);
