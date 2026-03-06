import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  UserPlus, 
  MessageSquare, 
  Heart, 
  Share2, 
  MoreHorizontal,
  Search,
  Activity,
  Trophy,
  Plus,
  ChevronRight
} from 'lucide-react';
import { supabase } from '../supabase/client';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

interface Post {
  id: string;
  user_id: string;
  content: string;
  type: 'workout' | 'achievement' | 'text';
  likes: number;
  created_at: string;
  user: {
    name: string;
    avatar_url: string;
  };
}

export default function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCommunityData();
  }, [user]);

  const fetchCommunityData = async () => {
    // Mock data for now as we haven't implemented full social backend logic
    const mockPosts: Post[] = [
      {
        id: '1',
        user_id: 'u1',
        content: 'Just finished a 5km run! Feeling amazing. 🏃‍♂️💨',
        type: 'workout',
        likes: 24,
        created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        user: { name: 'Alex Johnson', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex' }
      },
      {
        id: '2',
        user_id: 'u2',
        content: 'Hit my 10k steps goal for 7 days straight! 🏆',
        type: 'achievement',
        likes: 56,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        user: { name: 'Sarah Miller', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah' }
      },
      {
        id: '3',
        user_id: 'u3',
        content: 'Anyone up for a morning HIIT session tomorrow? ⚡️',
        type: 'text',
        likes: 12,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        user: { name: 'Mike Ross', avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike' }
      }
    ];

    setPosts(mockPosts);
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto grid lg:grid-cols-3 gap-8">
      {/* Main Feed */}
      <div className="lg:col-span-2 space-y-8">
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Community</h1>
          <button className="p-3 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all">
            <Plus size={24} />
          </button>
        </header>

        {/* Create Post */}
        <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
          <div className="flex space-x-4">
            <img 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} 
              className="w-12 h-12 rounded-2xl bg-neutral-100"
              alt="Me"
            />
            <textarea 
              placeholder="Share your progress or ask a question..."
              className="flex-1 bg-neutral-50 dark:bg-neutral-800 border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500 resize-none h-24"
            />
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex space-x-2">
              <button className="p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors flex items-center space-x-2">
                <Activity size={18} className="text-emerald-500" />
                <span className="text-sm font-bold">Workout</span>
              </button>
              <button className="p-2 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors flex items-center space-x-2">
                <Trophy size={18} className="text-orange-500" />
                <span className="text-sm font-bold">Achievement</span>
              </button>
            </div>
            <button className="px-6 py-2 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all">
              Post
            </button>
          </div>
        </div>

        {/* Feed */}
        <div className="space-y-6">
          {posts.map((post) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <img src={post.user.avatar_url} className="w-10 h-10 rounded-xl bg-neutral-100" alt={post.user.name} />
                  <div>
                    <h4 className="font-bold text-sm">{post.user.name}</h4>
                    <p className="text-xs text-neutral-400">{formatDistanceToNow(new Date(post.created_at))} ago</p>
                  </div>
                </div>
                <button className="p-2 text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-xl transition-colors">
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <p className="text-neutral-600 dark:text-neutral-300 mb-6">{post.content}</p>

              {post.type === 'workout' && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-emerald-500 text-white rounded-lg">
                      <Activity size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Morning Run</p>
                      <p className="text-sm font-bold">5.2 km • 28 mins</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-emerald-500" />
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center space-x-6">
                  <button className="flex items-center space-x-2 text-neutral-500 hover:text-red-500 transition-colors group">
                    <Heart size={20} className="group-hover:fill-current" />
                    <span className="text-sm font-bold">{post.likes}</span>
                  </button>
                  <button className="flex items-center space-x-2 text-neutral-500 hover:text-emerald-500 transition-colors">
                    <MessageSquare size={20} />
                    <span className="text-sm font-bold">8</span>
                  </button>
                </div>
                <button className="text-neutral-500 hover:text-emerald-500 transition-colors">
                  <Share2 size={20} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-8">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
          <input 
            type="text" 
            placeholder="Find friends..." 
            className="w-full bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 shadow-sm"
          />
        </div>

        {/* Suggested Friends */}
        <div className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
          <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
            <Users size={20} className="text-emerald-500" />
            <span>Suggested Friends</span>
          </h3>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img 
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=User${i}`} 
                    className="w-10 h-10 rounded-xl bg-neutral-100"
                    alt="User"
                  />
                  <div>
                    <h4 className="font-bold text-sm">User {i}</h4>
                    <p className="text-xs text-neutral-400">Followed by Alex</p>
                  </div>
                </div>
                <button className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-white transition-all">
                  <UserPlus size={18} />
                </button>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-3 text-sm font-bold text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-colors">
            View All Suggestions
          </button>
        </div>

        {/* Community Stats */}
        <div className="p-8 rounded-3xl bg-gradient-to-br from-neutral-900 to-neutral-800 text-white shadow-xl">
          <h3 className="text-xl font-bold mb-6">Global Leaderboard</h3>
          <div className="space-y-4">
            {[
              { name: 'Alex J.', score: '12,450', rank: 1, color: 'text-yellow-400' },
              { name: 'Sarah M.', score: '11,200', rank: 2, color: 'text-neutral-300' },
              { name: 'Mike R.', score: '9,800', rank: 3, color: 'text-orange-400' },
            ].map((user, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center space-x-3">
                  <span className={`font-bold text-lg ${user.color}`}>#{user.rank}</span>
                  <span className="font-medium">{user.name}</span>
                </div>
                <span className="font-bold text-emerald-400">{user.score} pts</span>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-colors">
            Full Leaderboard
          </button>
        </div>
      </div>
    </div>
  );
}
