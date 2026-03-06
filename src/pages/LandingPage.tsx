import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Activity, Zap, Shield, Heart } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] bg-gradient-to-b from-emerald-500/10 to-transparent -z-10 blur-3xl" />
      
      <div className="max-w-7xl mx-auto px-6 pt-20 pb-32">
        <nav className="flex justify-between items-center mb-24">
          <h1 className="text-2xl font-bold text-emerald-500">FitTrack AI</h1>
          <div className="space-x-4">
            <Link to="/login" className="px-6 py-2 font-medium hover:text-emerald-500 transition-colors">Login</Link>
            <Link to="/signup" className="px-6 py-2 bg-emerald-500 text-white rounded-full font-medium hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/25">Get Started</Link>
          </div>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-6xl md:text-7xl font-bold leading-tight mb-6">
              Your AI-Powered <br />
              <span className="text-emerald-500">Fitness Journey</span>
            </h2>
            <p className="text-xl text-neutral-600 dark:text-neutral-400 mb-10 max-w-lg">
              Track workouts, monitor steps with motion sensors, plan diets with AI, and compete in real-time rooms. The only fitness app you'll ever need.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/signup" className="flex items-center justify-center space-x-2 px-8 py-4 bg-emerald-500 text-white rounded-2xl font-bold text-lg hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/30 group">
                <span>Start Free Trial</span>
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="px-8 py-4 border-2 border-neutral-200 dark:border-neutral-800 rounded-2xl font-bold text-lg hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all">
                Watch Demo
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="aspect-square rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-500 p-1">
              <div className="w-full h-full rounded-[22px] bg-white dark:bg-neutral-900 overflow-hidden relative">
                <img 
                  src="https://picsum.photos/seed/fitness/800/800" 
                  alt="Fitness App Preview" 
                  className="w-full h-full object-cover opacity-80"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium">Daily Progress</span>
                      <span className="text-emerald-400 font-bold">85%</span>
                    </div>
                    <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                      <div className="w-[85%] h-full bg-emerald-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating Cards */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -top-6 -right-6 bg-white dark:bg-neutral-800 p-4 rounded-2xl shadow-2xl border border-neutral-100 dark:border-neutral-700"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 dark:bg-orange-900/30 text-orange-500 rounded-lg">
                  <Zap size={20} />
                </div>
                <div>
                  <p className="text-xs text-neutral-500">Calories</p>
                  <p className="font-bold">1,240 kcal</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Features */}
        <div className="mt-32 grid md:grid-cols-3 gap-8">
          {[
            { icon: Activity, title: 'Motion Tracking', desc: 'Advanced motion sensor integration for accurate step counting.' },
            { icon: Shield, title: 'AI Coaching', desc: 'Personalized workout and diet advice powered by Gemini AI.' },
            { icon: Heart, title: 'Real-time Rooms', desc: 'Join live workout rooms and compete with friends globally.' }
          ].map((feature, i) => (
            <div key={i} className="p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 hover:border-emerald-500/50 transition-colors">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 rounded-xl flex items-center justify-center mb-6">
                <feature.icon size={24} />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-neutral-600 dark:text-neutral-400">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
