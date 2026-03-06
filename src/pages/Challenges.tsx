import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  Target, 
  Calendar, 
  Users, 
  ChevronRight, 
  CheckCircle2, 
  Zap,
  Flame,
  Medal
} from 'lucide-react';
import { supabase } from '../supabase/client';
import { useAuth } from '../context/AuthContext';

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: string;
  target_value: number;
  duration_days: number;
  participants_count: number;
  is_joined: boolean;
  progress: number;
}

export default function Challenges() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChallenges();
  }, [user]);

  const fetchChallenges = async () => {
    if (!user) return;
    
    // Fetch all challenges
    const { data: allChallenges, error: chError } = await supabase
      .from('challenges')
      .select('*, challenge_participants(progress, completed)');

    if (chError) return;

    const formatted = allChallenges.map(ch => {
      const participant = ch.challenge_participants?.find((p: any) => p.user_id === user.id);
      return {
        ...ch,
        is_joined: !!participant,
        progress: participant?.progress || 0,
        completed: participant?.completed || false,
        participants_count: ch.challenge_participants?.length || 0
      };
    });

    setChallenges(formatted);
    setLoading(false);
  };

  const joinChallenge = async (challengeId: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('challenge_participants')
      .insert({ challenge_id: challengeId, user_id: user.id });

    if (!error) fetchChallenges();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Fitness Challenges</h1>
          <p className="text-neutral-500">Compete with yourself and others to reach new heights.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex -space-x-2">
            {[1, 2, 3, 4].map(i => (
              <img 
                key={i}
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} 
                className="w-10 h-10 rounded-full border-2 border-white dark:border-neutral-950 bg-neutral-100"
                alt="User"
              />
            ))}
          </div>
          <span className="text-sm font-bold text-neutral-500">+1.2k Active</span>
        </div>
      </header>

      {/* Featured Challenge */}
      <div className="relative overflow-hidden p-8 rounded-[2.5rem] bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-2xl shadow-emerald-500/30">
        <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest">
              <Zap size={14} className="text-yellow-300" />
              <span>Featured Challenge</span>
            </div>
            <h2 className="text-4xl font-bold leading-tight">30-Day Pushup <br />Mastery Challenge</h2>
            <p className="text-emerald-50/80 text-lg max-w-md">
              Complete 100 pushups every day for 30 days. Build strength, endurance, and discipline.
            </p>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Users size={20} className="text-emerald-200" />
                <span className="font-bold">4.8k Joined</span>
              </div>
              <div className="flex items-center space-x-2">
                <Medal size={20} className="text-emerald-200" />
                <span className="font-bold">Exclusive Badge</span>
              </div>
            </div>
            <button className="px-8 py-4 bg-white text-emerald-600 rounded-2xl font-bold text-lg hover:bg-emerald-50 transition-all shadow-xl shadow-black/10">
              Join Now
            </button>
          </div>
          <div className="hidden md:flex justify-center">
            <motion.div 
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="w-64 h-64 bg-white/10 backdrop-blur-2xl rounded-full flex items-center justify-center border border-white/20"
            >
              <Trophy size={120} className="text-yellow-300 drop-shadow-2xl" />
            </motion.div>
          </div>
        </div>
        {/* Decorative Circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl" />
      </div>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {challenges.map((challenge, i) => (
          <motion.div
            key={challenge.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="group p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 hover:border-emerald-500/50 transition-all shadow-sm hover:shadow-xl"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500">
                <Target size={24} />
              </div>
              <div className="flex items-center space-x-1 text-xs font-bold text-neutral-400 uppercase tracking-widest">
                <Calendar size={14} />
                <span>{challenge.duration_days} Days</span>
              </div>
            </div>

            <h3 className="text-xl font-bold mb-2 group-hover:text-emerald-500 transition-colors">{challenge.title}</h3>
            <p className="text-neutral-500 text-sm mb-6 line-clamp-2">{challenge.description}</p>

            <div className="space-y-4">
              {challenge.is_joined ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-neutral-400">Progress</span>
                    <span className="text-emerald-500">{Math.round((challenge.progress / challenge.target_value) * 100)}%</span>
                  </div>
                  <div className="h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(challenge.progress / challenge.target_value) * 100}%` }}
                      className="h-full bg-emerald-500 rounded-full"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{challenge.progress} / {challenge.target_value} {challenge.type}</span>
                    <CheckCircle2 size={18} className={challenge.progress >= challenge.target_value ? 'text-emerald-500' : 'text-neutral-200'} />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center space-x-2 text-neutral-400">
                    <Users size={16} />
                    <span className="text-xs font-bold">{challenge.participants_count} Participants</span>
                  </div>
                  <button 
                    onClick={() => joinChallenge(challenge.id)}
                    className="flex items-center space-x-2 text-emerald-500 font-bold hover:translate-x-1 transition-transform"
                  >
                    <span>Join Challenge</span>
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {challenges.length === 0 && !loading && (
          <div className="col-span-full p-12 text-center bg-neutral-50 dark:bg-neutral-900/50 rounded-3xl border-2 border-dashed border-neutral-200 dark:border-neutral-800">
            <Trophy size={48} className="mx-auto text-neutral-300 mb-4" />
            <p className="text-neutral-500 font-medium">No active challenges found. Check back later!</p>
          </div>
        )}
      </div>
    </div>
  );
}
