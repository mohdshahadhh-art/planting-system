-- Chène Plant Care - Supabase PostgreSQL Cloud Sync Schema
-- Run this in your Supabase SQL Editor to set up global real-time synchronization

-- 1. Create garden_sync table
CREATE TABLE IF NOT EXISTS public.garden_sync (
    id TEXT PRIMARY KEY,
    plants JSONB NOT NULL DEFAULT '[]'::jsonb,
    activity_logs JSONB NOT NULL DEFAULT '[]'::jsonb,
    settings JSONB NOT NULL DEFAULT '{}'::jsonb,
    user JSONB DEFAULT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.garden_sync ENABLE ROW LEVEL SECURITY;

-- 3. Policy: Allow authenticated and anonymous users to read and update their garden
CREATE POLICY "Allow public read and write for garden sync" 
ON public.garden_sync 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- 4. Enable Supabase Realtime for this table
ALTER PUBLICATION supabase_realtime ADD TABLE public.garden_sync;
