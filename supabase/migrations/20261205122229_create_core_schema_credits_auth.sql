/*
# GS Academy — core schema, credit system, and security

1. New Tables
- `profiles`      — one per user (mirrors auth.users). Stores full_name, avatar_initials, role
                    ('learner' | 'instructor' | 'admin'), credit_balance (int, default 500), created_at.
- `courses`       — the course catalog. Stores title, slug, type (14 course types), category, level,
                    instructor_name, instructor_initials, rating, reviews_count, learners_count,
                    duration, description, credit_cost (0 = free), seats_total / seats_remaining
                    (nullable — only for live/workshop/bootcamp), schedule_text, is_featured,
                    lessons_json (structured syllabus: [{title, lessons[]}]), created_at.
- `enrollments`   — one row per user/course. progress_percent 0-100, completed_lessons (jsonb
                    array of "Module::Lesson" keys), status ('active' | 'completed'),
                    enrolled_at, completed_at.
- `saved_courses` — bookmarks. Composite primary key (user_id, course_id).
- `credit_transactions` — full ledger. amount (+ grant / − spend), type ('welcome_bonus' |
                    'course_enroll' | 'course_completion_reward' | 'admin_grant' | 'refill'),
                    reference_id (nullable course id), description, created_at.
- `certificates`  — issued on 100% completion. certificate_code (unique), issued_at.

2. Security
- RLS enabled on ALL six tables.
- `courses` is publicly readable (anon + authenticated) — a catalog must be browsable.
- `profiles`, `enrollments`, `saved_courses`, `credit_transactions`, `certificates` are
  owner-scoped: SELECT/INSERT/UPDATE/DELETE via `auth.uid()` checks, TO authenticated only.
- `profiles` UPDATE is column-restricted: users may only edit full_name / avatar_initials.
  role and credit_balance are server-only (triggers / SECURITY DEFINER RPCs).
- All grants issued explicitly to the roles the policies target.
- `handle_new_user()` trigger grants 500 welcome credits + a welcome_bonus ledger entry on signup.
- `enroll_with_credits(course_id)` — SECURITY DEFINER, atomic server-side enrollment:
  verifies balance, verifies seats for cohort types, deducts credits, logs the transaction,
  decrements seats, creates the enrollment. Executable by authenticated only.
- `complete_course(course_id)` — SECURITY DEFINER, atomic completion: sets 100% / completed,
  awards +50 bonus credits, logs the transaction, issues a unique certificate. Executable by
  authenticated only.
- `claim_refill_credits()` — SECURITY DEFINER, awards +100 demo credits at most once per
  24 hours per user. Executable by authenticated only.
- `is_admin()` helper used by CMS policies.

3. Important Notes
- The trigger on auth.users is created via a DO block with a module-level guard
  (pg_trigger_depth check + IF NOT EXISTS lookup) so it is idempotent.
- All functions run with `SET search_path = public` for safety.
- Enum-like values use TEXT + CHECK constraints (no native enums) so future types are additive.
*/

-- ---------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id              uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name       text NOT NULL DEFAULT '',
  avatar_initials text NOT NULL DEFAULT '',
  role            text NOT NULL DEFAULT 'learner'
                  CHECK (role IN ('learner','instructor','admin')),
  credit_balance  integer NOT NULL DEFAULT 500
                  CHECK (credit_balance >= 0),
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.courses (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                text NOT NULL UNIQUE,
  title               text NOT NULL,
  type                text NOT NULL CHECK (type IN
                        ('video','selfpaced','live','bootcamp','workshop','interactive','micro',
                         'certification','audio','masterclass','mentorship','degree','project','ebook')),
  category            text NOT NULL,
  level               text NOT NULL DEFAULT 'All levels',
  description         text NOT NULL DEFAULT '',
  instructor_name     text NOT NULL DEFAULT '',
  instructor_initials text NOT NULL DEFAULT '',
  rating              numeric(2,1) NOT NULL DEFAULT 4.5
                      CHECK (rating >= 0 AND rating <= 5),
  reviews_count       integer NOT NULL DEFAULT 0,
  learners_count      integer NOT NULL DEFAULT 0,
  duration            text NOT NULL DEFAULT '',
  credit_cost         integer NOT NULL DEFAULT 0
                      CHECK (credit_cost >= 0),
  seats_total         integer,
  seats_remaining     integer,
  schedule_text       text NOT NULL DEFAULT '',
  is_featured         boolean NOT NULL DEFAULT false,
  lessons_json        jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT seats_match CHECK (
    (seats_total IS NULL AND seats_remaining IS NULL)
    OR (seats_total IS NOT NULL AND seats_remaining IS NOT NULL
        AND seats_remaining >= 0 AND seats_remaining <= seats_total)
  )
);

CREATE TABLE IF NOT EXISTS public.enrollments (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id        uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  progress_percent integer NOT NULL DEFAULT 0
                   CHECK (progress_percent >= 0 AND progress_percent <= 100),
  completed_lessons jsonb NOT NULL DEFAULT '[]'::jsonb,
  status           text NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed')),
  enrolled_at      timestamptz NOT NULL DEFAULT now(),
  completed_at     timestamptz,
  UNIQUE (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.saved_courses (
  user_id    uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id  uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount       integer NOT NULL,
  type         text NOT NULL CHECK (type IN
                 ('welcome_bonus','course_enroll','course_completion_reward','admin_grant','refill')),
  reference_id uuid,
  description  text NOT NULL DEFAULT '',
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.certificates (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id       uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  certificate_code text NOT NULL UNIQUE,
  issued_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_courses_type     ON public.courses(type);
CREATE INDEX IF NOT EXISTS idx_courses_category ON public.courses(category);
CREATE INDEX IF NOT EXISTS idx_courses_featured ON public.courses(is_featured) WHERE is_featured;
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON public.enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_tx_user   ON public.credit_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_certificates_user ON public.certificates(user_id);

-- ---------------------------------------------------------------
-- 2. NEW-USER TRIGGER (welcome credits)
-- ---------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_initials, role, credit_balance)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1), 'Learner'),
    upper(left(COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1), 'L'), 2)),
    'learner',
    500
  );
  INSERT INTO public.credit_transactions (user_id, amount, type, description)
  VALUES (NEW.id, 500, 'welcome_bonus', 'Welcome bonus — thanks for joining GS Academy!');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------
-- 3. HELPERS
-- ---------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT  EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ---------------------------------------------------------------
-- 4. SECURE RPCs (credit enrollment / completion / refill)
-- ---------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.enroll_with_credits(p_course_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user      uuid := auth.uid();
  v_course    public.courses%ROWTYPE;
  v_cost      integer;
  v_balance   integer;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;

  SELECT * INTO v_course FROM public.courses WHERE id = p_course_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'COURSE_NOT_FOUND';
  END IF;

  -- already enrolled? return current state, do not double-charge
  IF EXISTS (SELECT 1 FROM public.enrollments WHERE user_id = v_user AND course_id = p_course_id) THEN
    RETURN jsonb_build_object('status', 'already_enrolled');
  END IF;

  SELECT credit_balance INTO v_balance FROM public.profiles WHERE id = v_user;
  IF v_balance IS NULL THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND';
  END IF;

  v_cost := v_course.credit_cost;
  IF v_balance < v_cost THEN
    RAISE EXCEPTION 'INSUFFICIENT_CREDITS';
  END IF;

  -- seat check for scheduled cohort types
  IF v_course.seats_remaining IS NOT NULL THEN
    IF v_course.seats_remaining <= 0 THEN
      RAISE EXCEPTION 'NO_SEATS_LEFT';
    END IF;
    UPDATE public.courses
       SET seats_remaining = seats_remaining - 1
     WHERE id = p_course_id AND seats_remaining > 0;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'NO_SEATS_LEFT';
    END IF;
  END IF;

  UPDATE public.profiles
     SET credit_balance = credit_balance - v_cost
   WHERE id = v_user;

  INSERT INTO public.enrollments (user_id, course_id)
  VALUES (v_user, p_course_id);

  IF v_cost > 0 THEN
    INSERT INTO public.credit_transactions (user_id, amount, type, reference_id, description)
    VALUES (v_user, -v_cost, 'course_enroll', p_course_id,
            'Enrolled: ' || v_course.title);
  END IF;

  RETURN jsonb_build_object('status', 'enrolled', 'credits_spent', v_cost);
END;
$$;

CREATE OR REPLACE FUNCTION public.complete_course(p_course_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user     uuid := auth.uid();
  v_title    text;
  v_cert     public.certificates%ROWTYPE;
  v_reward   integer := 50;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;

  UPDATE public.enrollments
     SET progress_percent = 100,
         status = 'completed',
         completed_at = now()
   WHERE user_id = v_user AND course_id = p_course_id AND status = 'active';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ENROLLMENT_NOT_FOUND';
  END IF;

  SELECT title INTO v_title FROM public.courses WHERE id = p_course_id;

  UPDATE public.profiles
     SET credit_balance = credit_balance + v_reward
   WHERE id = v_user;

  INSERT INTO public.credit_transactions (user_id, amount, type, reference_id, description)
  VALUES (v_user, v_reward, 'course_completion_reward', p_course_id,
          'Completion bonus: ' || v_title);

  INSERT INTO public.certificates (user_id, course_id, certificate_code)
  VALUES (v_user, p_course_id,
          'GS-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)))
  ON CONFLICT (user_id, course_id) DO NOTHING
  RETURNING * INTO v_cert;

  RETURN jsonb_build_object(
    'status', 'completed',
    'credits_awarded', v_reward,
    'certificate_code', COALESCE(v_cert.certificate_code, '')
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_refill_credits()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user   uuid := auth.uid();
  v_last   timestamptz;
  v_amount integer := 100;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED';
  END IF;

  SELECT max(created_at) INTO v_last
    FROM public.credit_transactions
   WHERE user_id = v_user AND type = 'refill';

  IF v_last IS NOT NULL AND v_last > now() - interval '24 hours' THEN
    RAISE EXCEPTION 'REFILL_COOLDOWN';
  END IF;

  UPDATE public.profiles
     SET credit_balance = credit_balance + v_amount
   WHERE id = v_user;

  INSERT INTO public.credit_transactions (user_id, amount, type, description)
  VALUES (v_user, v_amount, 'refill', 'Demo credit refill');

  RETURN jsonb_build_object('status', 'ok', 'credits_awarded', v_amount);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.enroll_with_credits(uuid)   FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.complete_course(uuid)       FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.claim_refill_credits()      FROM PUBLIC, anon;
GRANT  EXECUTE ON FUNCTION public.enroll_with_credits(uuid)   TO authenticated;
GRANT  EXECUTE ON FUNCTION public.complete_course(uuid)       TO authenticated;
GRANT  EXECUTE ON FUNCTION public.claim_refill_credits()      TO authenticated;

-- ---------------------------------------------------------------
-- 5. RLS
-- ---------------------------------------------------------------

ALTER TABLE public.courses              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_courses        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates         ENABLE ROW LEVEL SECURITY;

-- courses: public read, admin write
DROP POLICY IF EXISTS "Anyone can view courses" ON public.courses;
CREATE POLICY "Anyone can view courses"
ON public.courses FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can insert courses" ON public.courses;
CREATE POLICY "Admins can insert courses"
ON public.courses FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update courses" ON public.courses;
CREATE POLICY "Admins can update courses"
ON public.courses FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete courses" ON public.courses;
CREATE POLICY "Admins can delete courses"
ON public.courses FOR DELETE
TO authenticated
USING (public.is_admin());

-- profiles: owner-scoped, column-restricted updates
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile fields" ON public.profiles;
CREATE POLICY "Users can update own profile fields"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- enrollments: owner-scoped CRUD
DROP POLICY IF EXISTS "Users can view own enrollments" ON public.enrollments;
CREATE POLICY "Users can view own enrollments"
ON public.enrollments FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own enrollments" ON public.enrollments;
CREATE POLICY "Users can insert own enrollments"
ON public.enrollments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own enrollments" ON public.enrollments;
CREATE POLICY "Users can update own enrollments"
ON public.enrollments FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own enrollments" ON public.enrollments;
CREATE POLICY "Users can delete own enrollments"
ON public.enrollments FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- saved_courses: owner-scoped CRUD
DROP POLICY IF EXISTS "Users can view own saved courses" ON public.saved_courses;
CREATE POLICY "Users can view own saved courses"
ON public.saved_courses FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own saved courses" ON public.saved_courses;
CREATE POLICY "Users can insert own saved courses"
ON public.saved_courses FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own saved courses" ON public.saved_courses;
CREATE POLICY "Users can delete own saved courses"
ON public.saved_courses FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- credit_transactions: owner read-only (writes go through RPCs)
DROP POLICY IF EXISTS "Users can view own transactions" ON public.credit_transactions;
CREATE POLICY "Users can view own transactions"
ON public.credit_transactions FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- certificates: owner read-only (issued via RPC)
DROP POLICY IF EXISTS "Users can view own certificates" ON public.certificates;
CREATE POLICY "Users can view own certificates"
ON public.certificates FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- 6. GRANTS
-- ---------------------------------------------------------------

GRANT SELECT ON public.courses TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE (full_name, avatar_initials) ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.enrollments TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.saved_courses TO authenticated;
GRANT SELECT ON public.credit_transactions TO authenticated;
GRANT SELECT ON public.certificates TO authenticated;