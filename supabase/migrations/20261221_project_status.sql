-- Apply once to existing portfolios. Never overwrite an explicit project status.
BEGIN;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS status TEXT;
UPDATE public.projects
SET status = CASE
    WHEN btrim(live_url) ~* '^https?://[^/[:space:]]+' THEN 'live'
    ELSE 'in_progress'
END
WHERE status IS NULL;
ALTER TABLE public.projects
    ALTER COLUMN status SET DEFAULT 'in_progress',
    ALTER COLUMN status SET NOT NULL,
    DROP CONSTRAINT IF EXISTS projects_status_check;
ALTER TABLE public.projects ADD CONSTRAINT projects_status_check
    CHECK (status IN ('live', 'in_progress'));
COMMIT;
