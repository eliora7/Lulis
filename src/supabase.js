import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY;
export const cloud=!!(url&&key);
export const supabase=cloud?createClient(url,key):null;
export const clientId=Math.random().toString(36).slice(2);
