import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  MessageSquare, 
  Send, 
  LogOut, 
  Activity, 
  Trophy,
  Zap,
  Flame,
  ChevronRight,
  User
} from 'lucide-react';
import { supabase } from '../supabase/client';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

interface Message {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  user_name?: string;
}

interface Member {
  user_id: string;
  name: string;
  avatar_url: string;
  status: 'active' | 'idle';
  progress: number;
}

export default function WorkoutRoom() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [room, setRoom] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (roomId) {
      fetchRoomData();
      subscribeToRoom();
    }
  }, [roomId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchRoomData = async () => {
    const { data: roomData } = await supabase
      .from('workout_rooms')
      .select('*')
      .eq('join_code', roomId)
      .single();

    if (!roomData) {
      navigate('/community');
      return;
    }

    setRoom(roomData);

    const { data: msgData } = await supabase
      .from('messages')
      .select('*, profiles(name)')
      .eq('room_id', roomData.id)
      .order('created_at', { ascending: true });

    setMessages(msgData?.map(m => ({
      ...m,
      user_name: m.profiles?.name || 'User'
    })) || []);

    setLoading(false);
  };

  const subscribeToRoom = () => {
    const channel = supabase.channel(`room:${roomId}`, {
      config: {
        presence: {
          key: user?.id,
        },
      },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        // Handle presence state
      })
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `room_id=eq.${room?.id}`
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const sendMessage = async () => {
    if (!input.trim() || !user || !room) return;

    const { error } = await supabase.from('messages').insert({
      room_id: room.id,
      user_id: user.id,
      content: input
    });

    if (!error) setInput('');
  };

  if (loading) return <div className="flex items-center justify-center h-screen">Loading Room...</div>;

  return (
    <div className="h-[calc(100vh-4rem)] md:h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950">
      {/* Header */}
      <header className="p-6 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold">{room.name}</h1>
            <p className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Join Code: <span className="text-emerald-500">{room.join_code}</span></p>
          </div>
        </div>
        <button 
          onClick={() => navigate('/community')}
          className="flex items-center space-x-2 px-6 py-2 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl font-bold hover:bg-red-500 hover:text-white transition-all"
        >
          <LogOut size={18} />
          <span>Leave Room</span>
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Content: Leaderboard & Stats */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-500/20">
              <h3 className="text-xl font-bold mb-6 flex items-center space-x-2">
                <Trophy size={24} />
                <span>Room Leaderboard</span>
              </h3>
              <div className="space-y-4">
                {[1, 2, 3].map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/10 border border-white/20">
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-lg">#{i + 1}</span>
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} className="w-8 h-8 rounded-lg bg-white/20" alt="User" />
                      <span className="font-medium">User {i + 1}</span>
                    </div>
                    <span className="font-bold">2,450 pts</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8 rounded-[2.5rem] bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
              <h3 className="text-xl font-bold mb-6 flex items-center space-x-2">
                <Activity size={24} className="text-emerald-500" />
                <span>Group Progress</span>
              </h3>
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-neutral-400 uppercase tracking-widest">Total Steps</span>
                    <span className="text-emerald-500">42,500 / 50,000</span>
                  </div>
                  <div className="h-3 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 w-[85%]" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-900/10 text-orange-500">
                    <Flame size={20} className="mb-2" />
                    <p className="text-2xl font-bold">1,240</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest">Calories</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-900/10 text-purple-500">
                    <Zap size={20} className="mb-2" />
                    <p className="text-2xl font-bold">12</p>
                    <p className="text-[10px] font-bold uppercase tracking-widest">Workouts</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold px-2">Active Members</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map((_, i) => (
                <div key={i} className="p-4 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 text-center space-y-3">
                  <div className="relative inline-block">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} className="w-16 h-16 rounded-2xl bg-neutral-50 dark:bg-neutral-800" alt="Member" />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-neutral-900 rounded-full" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Member {i + 1}</p>
                    <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Training</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        <aside className="hidden lg:flex flex-col w-96 bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800">
          <div className="p-6 border-b border-neutral-200 dark:border-neutral-800 flex items-center space-x-2">
            <MessageSquare size={20} className="text-emerald-500" />
            <h3 className="font-bold">Room Chat</h3>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.user_id === user?.id ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{msg.user_name}</span>
                  <span className="text-[10px] text-neutral-300">{format(new Date(msg.created_at), 'HH:mm')}</span>
                </div>
                <div className={`p-3 rounded-2xl text-sm ${
                  msg.user_id === user?.id 
                    ? 'bg-emerald-500 text-white rounded-tr-none' 
                    : 'bg-neutral-100 dark:bg-neutral-800 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 border-t border-neutral-200 dark:border-neutral-800">
            <div className="relative">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="w-full bg-neutral-50 dark:bg-neutral-800 border-none rounded-2xl py-4 pl-6 pr-14 focus:ring-2 focus:ring-emerald-500 transition-all"
              />
              <button 
                onClick={sendMessage}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-all"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
