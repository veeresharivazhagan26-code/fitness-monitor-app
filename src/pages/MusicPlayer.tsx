import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  Music, 
  Heart, 
  ListMusic,
  Search,
  Filter,
  Zap,
  Smile,
  Flame
} from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist: string;
  cover: string;
  url: string;
  mood: 'energetic' | 'calm' | 'focused';
  intensity: 'high' | 'medium' | 'low';
}

const mockTracks: Track[] = [
  { id: '1', title: 'Power Lift', artist: 'Synth Wave', cover: 'https://picsum.photos/seed/music1/300/300', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', mood: 'energetic', intensity: 'high' },
  { id: '2', title: 'Zen Flow', artist: 'Nature Beats', cover: 'https://picsum.photos/seed/music2/300/300', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', mood: 'calm', intensity: 'low' },
  { id: '3', title: 'Focus Run', artist: 'Beat Master', cover: 'https://picsum.photos/seed/music3/300/300', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', mood: 'focused', intensity: 'medium' },
  { id: '4', title: 'Adrenaline', artist: 'Rock Star', cover: 'https://picsum.photos/seed/music4/300/300', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', mood: 'energetic', intensity: 'high' },
];

export default function MusicPlayer() {
  const [currentTrack, setCurrentTrack] = useState<Track>(mockTracks[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(80);
  const [filter, setFilter] = useState<'all' | 'energetic' | 'calm' | 'focused'>('all');
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrack]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      setProgress((current / duration) * 100);
    }
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    const currentIndex = mockTracks.findIndex(t => t.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % mockTracks.length;
    setCurrentTrack(mockTracks[nextIndex]);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    const currentIndex = mockTracks.findIndex(t => t.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + mockTracks.length) % mockTracks.length;
    setCurrentTrack(mockTracks[prevIndex]);
    setIsPlaying(true);
  };

  const filteredTracks = filter === 'all' ? mockTracks : mockTracks.filter(t => t.mood === filter);

  return (
    <div className="p-6 max-w-7xl mx-auto grid lg:grid-cols-3 gap-8 h-[calc(100vh-6rem)]">
      {/* Playlist Section */}
      <div className="lg:col-span-2 flex flex-col space-y-8 overflow-hidden">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Workout Music</h1>
            <p className="text-neutral-500">Pick the perfect rhythm for your session.</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
              <input 
                type="text" 
                placeholder="Search tracks..." 
                className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button className="p-2 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-xl text-neutral-500 hover:text-emerald-500 transition-colors">
              <Filter size={20} />
            </button>
          </div>
        </header>

        {/* Mood Filters */}
        <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
          {[
            { id: 'all', label: 'All Moods', icon: Music },
            { id: 'energetic', label: 'Energetic', icon: Zap, color: 'text-yellow-500' },
            { id: 'calm', label: 'Calm', icon: Smile, color: 'text-blue-500' },
            { id: 'focused', label: 'Focused', icon: Flame, color: 'text-orange-500' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setFilter(m.id as any)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-bold whitespace-nowrap transition-all ${
                filter === m.id 
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                  : 'bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 text-neutral-500 hover:border-emerald-500'
              }`}
            >
              <m.icon size={18} className={filter === m.id ? 'text-white' : m.color} />
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Track List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
          {filteredTracks.map((track) => (
            <motion.div
              key={track.id}
              onClick={() => { setCurrentTrack(track); setIsPlaying(true); }}
              className={`flex items-center justify-between p-4 rounded-3xl border transition-all cursor-pointer group ${
                currentTrack.id === track.id 
                  ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-500 shadow-lg shadow-emerald-500/5' 
                  : 'bg-white dark:bg-neutral-900 border-neutral-100 dark:border-neutral-800 hover:border-emerald-500/50'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden">
                  <img src={track.cover} alt={track.title} className="w-full h-full object-cover" />
                  {currentTrack.id === track.id && isPlaying && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="flex space-x-1">
                        <div className="w-1 h-4 bg-emerald-500 animate-music-bar" />
                        <div className="w-1 h-6 bg-emerald-500 animate-music-bar [animation-delay:0.2s]" />
                        <div className="w-1 h-3 bg-emerald-500 animate-music-bar [animation-delay:0.4s]" />
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <h4 className={`font-bold ${currentTrack.id === track.id ? 'text-emerald-500' : ''}`}>{track.title}</h4>
                  <p className="text-sm text-neutral-500">{track.artist}</p>
                </div>
              </div>
              <div className="flex items-center space-x-6">
                <div className="hidden md:flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                    track.intensity === 'high' ? 'bg-red-100 text-red-600' : 
                    track.intensity === 'medium' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {track.intensity} Intensity
                  </span>
                </div>
                <button className="p-2 text-neutral-300 hover:text-red-500 transition-colors">
                  <Heart size={20} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Player Section */}
      <div className="lg:col-span-1">
        <div className="sticky top-0 p-8 rounded-[2.5rem] bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-xl flex flex-col items-center text-center">
          <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden mb-8 shadow-2xl">
            <img src={currentTrack.cover} alt={currentTrack.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-1">{currentTrack.title}</h2>
            <p className="text-neutral-500 font-medium">{currentTrack.artist}</p>
          </div>

          {/* Progress Bar */}
          <div className="w-full space-y-2 mb-8">
            <div className="relative h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden cursor-pointer">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-emerald-500 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
              <span>0:45</span>
              <span>3:20</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center space-x-8 mb-8">
            <button onClick={prevTrack} className="p-3 text-neutral-400 hover:text-emerald-500 transition-colors">
              <SkipBack size={28} fill="currentColor" />
            </button>
            <button 
              onClick={togglePlay}
              className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-xl shadow-emerald-500/30 hover:scale-105 transition-all"
            >
              {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
            </button>
            <button onClick={nextTrack} className="p-3 text-neutral-400 hover:text-emerald-500 transition-colors">
              <SkipForward size={28} fill="currentColor" />
            </button>
          </div>

          {/* Volume & More */}
          <div className="w-full flex items-center space-x-4 px-4">
            <Volume2 size={20} className="text-neutral-400" />
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={volume}
              onChange={(e) => setVolume(parseInt(e.target.value))}
              className="flex-1 h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full appearance-none cursor-pointer accent-emerald-500"
            />
            <button className="p-2 text-neutral-400 hover:text-emerald-500 transition-colors">
              <ListMusic size={20} />
            </button>
          </div>

          <audio 
            ref={audioRef}
            src={currentTrack.url}
            onTimeUpdate={handleTimeUpdate}
            onEnded={nextTrack}
          />
        </div>
      </div>

      <style>{`
        @keyframes music-bar {
          0%, 100% { height: 4px; }
          50% { height: 16px; }
        }
        .animate-music-bar {
          animation: music-bar 0.6s ease-in-out infinite;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e5e5;
          border-radius: 10px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #262626;
        }
      `}</style>
    </div>
  );
}
