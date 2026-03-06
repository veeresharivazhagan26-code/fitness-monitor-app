import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Settings, 
  Bell, 
  Shield, 
  LogOut, 
  Camera, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  ChevronRight, 
  Award, 
  Star, 
  Zap,
  Plus,
  Sun,
  Footprints,
  Droplets,
  Users
} from 'lucide-react';
import { supabase } from '../supabase/client';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!error) setProfile(data);
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Profile</h1>
        <div className="flex items-center space-x-2">
          <button className="p-3 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-neutral-500 hover:text-emerald-500 transition-all">
            <Bell size={20} />
          </button>
          <button className="p-3 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-neutral-500 hover:text-emerald-500 transition-all">
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Profile Card */}
      <div className="relative overflow-hidden p-8 rounded-[2.5rem] bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
          <div className="relative">
            <div className="w-32 h-32 rounded-[2.5rem] bg-emerald-100 dark:bg-emerald-900/20 p-1">
              <img 
                src={profile?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} 
                className="w-full h-full rounded-[2.2rem] object-cover bg-white dark:bg-neutral-800"
                alt="Avatar"
              />
            </div>
            <button className="absolute -bottom-2 -right-2 p-3 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-500/20 hover:scale-110 transition-transform">
              <Camera size={18} />
            </button>
          </div>

          <div className="flex-1 text-center md:text-left space-y-4">
            <div>
              <h2 className="text-3xl font-bold">{profile?.name || user?.email?.split('@')[0]}</h2>
              <p className="text-neutral-500 font-medium">Fitness Enthusiast • Joined Jan 2024</p>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <div className="flex items-center space-x-2 px-4 py-2 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
                <Award size={18} className="text-yellow-500" />
                <span className="text-sm font-bold">Level 12</span>
              </div>
              <div className="flex items-center space-x-2 px-4 py-2 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
                <Star size={18} className="text-emerald-500" />
                <span className="text-sm font-bold">4,250 XP</span>
              </div>
              <div className="flex items-center space-x-2 px-4 py-2 bg-neutral-50 dark:bg-neutral-800 rounded-xl">
                <Zap size={18} className="text-orange-500" />
                <span className="text-sm font-bold">7 Day Streak</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col space-y-3 w-full md:w-auto">
            <button className="px-8 py-3 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20">
              Edit Profile
            </button>
            <button 
              onClick={() => signOut()}
              className="px-8 py-3 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-2xl font-bold hover:bg-red-500 hover:text-white transition-all"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Weight', value: `${profile?.weight || 75} kg`, sub: '-2kg this month' },
          { label: 'Height', value: `${profile?.height || 180} cm`, sub: 'Ideal BMI' },
          { label: 'Goal', value: profile?.fitness_goal || 'Weight Loss', sub: '65% Complete' },
          { label: 'Age', value: profile?.age || 28, sub: 'Years old' },
        ].map((stat, i) => (
          <div key={i} className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 text-center">
            <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2">{stat.label}</p>
            <p className="text-2xl font-bold mb-1">{stat.value}</p>
            <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Progress Photos */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xl font-bold">Progress Photos</h3>
          <button className="text-emerald-500 font-bold text-sm flex items-center space-x-1 hover:underline">
            <Plus size={16} />
            <span>Add Photo</span>
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="aspect-[3/4] rounded-3xl bg-neutral-100 dark:bg-neutral-800 overflow-hidden relative group">
              <img 
                src={`https://picsum.photos/seed/progress${i}/300/400`} 
                className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500" 
                alt="Progress"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <p className="text-white text-xs font-bold">Jan {i * 5}, 2024</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold px-2">Achievements</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {[
            { label: 'Early Bird', icon: Sun, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
            { label: 'Step Master', icon: Footprints, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
            { label: 'Iron Will', icon: Zap, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
            { label: 'Hydrated', icon: Droplets, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-900/20' },
            { label: 'Social Star', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          ].map((ach, i) => (
            <div key={i} className="p-6 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 text-center space-y-3 group hover:border-emerald-500/50 transition-all">
              <div className={`w-12 h-12 mx-auto rounded-2xl ${ach.bg} ${ach.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <ach.icon size={24} />
              </div>
              <p className="font-bold text-xs uppercase tracking-widest">{ach.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Menu Sections */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-xl font-bold px-2">Account Settings</h3>
          <div className="bg-white dark:bg-neutral-900 rounded-[2rem] border border-neutral-100 dark:border-neutral-800 overflow-hidden">
            {[
              { icon: Mail, label: 'Email Address', value: user?.email },
              { icon: Phone, label: 'Phone Number', value: '+1 (555) 000-0000' },
              { icon: MapPin, label: 'Location', value: 'San Francisco, CA' },
              { icon: Calendar, label: 'Date of Birth', value: 'Oct 24, 1995' },
            ].map((item, i) => (
              <button key={i} className="w-full flex items-center justify-between p-6 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors group">
                <div className="flex items-center space-x-4">
                  <div className="p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800 text-neutral-500 group-hover:text-emerald-500 transition-colors">
                    <item.icon size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{item.label}</p>
                    <p className="font-bold">{item.value}</p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-neutral-300 group-hover:translate-x-1 transition-transform" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold px-2">Privacy & Security</h3>
          <div className="bg-white dark:bg-neutral-900 rounded-[2rem] border border-neutral-100 dark:border-neutral-800 overflow-hidden">
            {[
              { icon: Shield, label: 'Privacy Policy', sub: 'Manage your data' },
              { icon: Bell, label: 'Notifications', sub: 'Push & Email alerts' },
              { icon: User, label: 'Two-Factor Auth', sub: 'Secure your account' },
              { icon: LogOut, label: 'Delete Account', sub: 'Permanent action', color: 'text-red-500' },
            ].map((item, i) => (
              <button key={i} className="w-full flex items-center justify-between p-6 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors group">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-2xl bg-neutral-50 dark:bg-neutral-800 ${item.color || 'text-neutral-500'} group-hover:text-emerald-500 transition-colors`}>
                    <item.icon size={20} />
                  </div>
                  <div className="text-left">
                    <p className="font-bold">{item.label}</p>
                    <p className="text-xs text-neutral-400 font-medium">{item.sub}</p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-neutral-300 group-hover:translate-x-1 transition-transform" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
