import { NextResponse } from 'next/server';
import { isServerSupabaseConfigured } from '@/lib/supabase/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'SignalRank GEO Engine',
    supabaseConfigured: isServerSupabaseConfigured(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
}
