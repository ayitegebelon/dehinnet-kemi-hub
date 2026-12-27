ALTER TABLE public.experiments ADD COLUMN IF NOT EXISTS activity_key text, ADD COLUMN IF NOT EXISTS activity_progress jsonb NOT NULL DEFAULT '{}'::jsonb;
CREATE UNIQUE INDEX IF NOT EXISTS experiments_user_activity_key_idx ON public.experiments(user_id, activity_key);
COMMENT ON COLUMN public.experiments.activity_key IS 'Stable virtual project or recipe identity; null for historical experiment records';
COMMENT ON COLUMN public.experiments.activity_progress IS 'Virtual guided stages, object inspections, knowledge checks, mode, and resume point';
GRANT SELECT, INSERT, UPDATE, DELETE ON public.experiments TO authenticated;