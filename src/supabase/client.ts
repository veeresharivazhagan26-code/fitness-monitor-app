import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseInstance: SupabaseClient | null = null;

// Mock Supabase Client for Demo Mode
const createMockSupabase = (): any => {
  console.warn("FitTrack AI: Running in Demo Mode (Local Storage). Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for real database integration.");
  
  const mockStorage: Record<string, any[]> = {
    steps: [],
    workouts: [],
    meals: [],
    profiles: [],
    messages: []
  };

  const getFromStorage = (table: string) => {
    const data = localStorage.getItem(`fittrack_mock_${table}`);
    return data ? JSON.parse(data) : mockStorage[table];
  };

  const saveToStorage = (table: string, data: any[]) => {
    localStorage.setItem(`fittrack_mock_${table}`, JSON.stringify(data));
  };

  const authListeners: any[] = [];

  return {
    auth: {
      getSession: async () => {
        const session = JSON.parse(localStorage.getItem('fittrack_mock_session') || 'null');
        return { data: { session }, error: null };
      },
      onAuthStateChange: (callback: any) => {
        authListeners.push(callback);
        const session = JSON.parse(localStorage.getItem('fittrack_mock_session') || 'null');
        callback(session ? 'SIGNED_IN' : 'SIGNED_OUT', session);
        return { data: { subscription: { unsubscribe: () => {
          const index = authListeners.indexOf(callback);
          if (index > -1) authListeners.splice(index, 1);
        } } } };
      },
      signInWithPassword: async ({ email }: any) => {
        const session = { user: { id: 'demo-user', email, user_metadata: { full_name: 'Demo User' } } };
        localStorage.setItem('fittrack_mock_session', JSON.stringify(session));
        authListeners.forEach(cb => cb('SIGNED_IN', session));
        return { data: session, error: null };
      },
      signUp: async ({ email, options }: any) => {
        const session = { user: { id: 'demo-user', email, user_metadata: options?.data || {} } };
        localStorage.setItem('fittrack_mock_session', JSON.stringify(session));
        authListeners.forEach(cb => cb('SIGNED_IN', session));
        return { data: session, error: null };
      },
      signOut: async () => {
        localStorage.removeItem('fittrack_mock_session');
        authListeners.forEach(cb => cb('SIGNED_OUT', null));
        return { error: null };
      }
    },
    from: (table: string) => ({
      select: () => ({
        eq: (col: string, val: any) => ({
          eq: () => ({
            order: () => ({
              single: async () => ({ data: getFromStorage(table)[0] || null, error: null }),
              then: (cb: any) => cb({ data: getFromStorage(table), error: null })
            }),
            single: async () => ({ data: getFromStorage(table)[0] || null, error: null }),
            then: (cb: any) => cb({ data: getFromStorage(table), error: null })
          }),
          single: async () => ({ data: getFromStorage(table)[0] || null, error: null }),
          then: (cb: any) => cb({ data: getFromStorage(table), error: null })
        }),
        order: () => ({
          then: (cb: any) => cb({ data: getFromStorage(table), error: null })
        }),
        then: (cb: any) => cb({ data: getFromStorage(table), error: null })
      }),
      insert: async (data: any) => {
        const current = getFromStorage(table);
        const newData = Array.isArray(data) ? [...current, ...data] : [...current, { ...data, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() }];
        saveToStorage(table, newData);
        return { data: newData, error: null };
      },
      update: (data: any) => ({
        eq: async () => {
          const current = getFromStorage(table);
          saveToStorage(table, current.map((item: any) => ({ ...item, ...data })));
          return { error: null };
        }
      }),
      delete: () => ({
        eq: async () => {
          saveToStorage(table, []);
          return { error: null };
        }
      })
    }),
    channel: () => ({
      on: () => ({
        subscribe: () => ({ unsubscribe: () => {} })
      }),
      subscribe: () => {}
    }),
    removeChannel: () => {}
  };
};

export const getSupabase = (): SupabaseClient => {
  if (!supabaseInstance) {
    const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
    const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;
    const forceDemo = localStorage.getItem('fittrack_force_demo') === 'true';

    if (forceDemo || !supabaseUrl || !supabaseAnonKey || supabaseUrl === 'your_supabase_url') {
      supabaseInstance = createMockSupabase() as SupabaseClient;
    } else {
      try {
        supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
      } catch (err) {
        console.error("Failed to initialize Supabase client:", err);
        supabaseInstance = createMockSupabase() as SupabaseClient;
      }
    }
  }
  return supabaseInstance;
};

export const supabase = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    const instance = getSupabase();
    const value = (instance as any)[prop];
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    return value;
  }
});
