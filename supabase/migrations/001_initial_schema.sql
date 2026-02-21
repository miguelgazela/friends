-- ============================================================================
-- Friendship CRM - Initial Schema Migration
-- ============================================================================

-- --------------------------------------------------------------------------
-- ENUMS
-- --------------------------------------------------------------------------

CREATE TYPE interaction_type AS ENUM (
  'coffee', 'dinner', 'drinks', 'call', 'video_call', 'text', 'social_media', 'activity', 'other'
);

CREATE TYPE mood_type AS ENUM (
  'great', 'good', 'neutral', 'difficult'
);

CREATE TYPE thread_status AS ENUM (
  'open', 'resolved'
);

CREATE TYPE price_range AS ENUM (
  'budget', 'moderate', 'splurge'
);

CREATE TYPE reminder_type AS ENUM (
  'birthday', 'drift', 'custom'
);

CREATE TYPE reminder_status AS ENUM (
  'pending', 'dismissed', 'snoozed', 'acted'
);

-- --------------------------------------------------------------------------
-- TABLES
-- --------------------------------------------------------------------------

-- profiles
CREATE TABLE profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name   text,
  avatar_url  text,
  timezone    text DEFAULT 'UTC',
  default_contact_frequency_days int DEFAULT 30,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- friends
CREATE TABLE friends (
  id                            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                       uuid REFERENCES auth.users NOT NULL,
  first_name                    text NOT NULL,
  last_name                     text,
  nickname                      text,
  email                         text,
  phone                         text,
  birthday                      date,
  location                      text,
  company                       text,
  job_title                     text,
  how_we_met                    text,
  family_details                text,
  interests                     text[] DEFAULT '{}',
  food_preferences              text,
  notes                         text,
  avatar_url                    text,
  desired_contact_frequency_days int DEFAULT 30,
  last_interaction_at           timestamptz,
  archived_at                   timestamptz,
  created_at                    timestamptz DEFAULT now(),
  updated_at                    timestamptz DEFAULT now()
);

ALTER TABLE friends ENABLE ROW LEVEL SECURITY;

-- interactions
CREATE TABLE interactions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid REFERENCES auth.users NOT NULL,
  friend_id     uuid REFERENCES friends ON DELETE CASCADE NOT NULL,
  type          interaction_type NOT NULL,
  date          date NOT NULL DEFAULT CURRENT_DATE,
  notes         text,
  promises      jsonb DEFAULT '[]',
  mood          mood_type,
  parsed_topics text[] DEFAULT '{}',
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;

-- threads
CREATE TABLE threads (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES auth.users NOT NULL,
  friend_id   uuid REFERENCES friends ON DELETE CASCADE NOT NULL,
  title       text NOT NULL,
  description text,
  status      thread_status DEFAULT 'open',
  resolved_at timestamptz,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

ALTER TABLE threads ENABLE ROW LEVEL SECURITY;

-- thread_updates
CREATE TABLE thread_updates (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id      uuid REFERENCES threads ON DELETE CASCADE NOT NULL,
  interaction_id uuid REFERENCES interactions ON DELETE SET NULL,
  note           text NOT NULL,
  created_at     timestamptz DEFAULT now()
);

ALTER TABLE thread_updates ENABLE ROW LEVEL SECURITY;

-- circles
CREATE TABLE circles (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES auth.users NOT NULL,
  name        text NOT NULL,
  color       text DEFAULT '#f59e0b',
  description text,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

ALTER TABLE circles ENABLE ROW LEVEL SECURITY;

-- friend_circles (join table)
CREATE TABLE friend_circles (
  friend_id uuid REFERENCES friends ON DELETE CASCADE,
  circle_id uuid REFERENCES circles ON DELETE CASCADE,
  PRIMARY KEY (friend_id, circle_id)
);

ALTER TABLE friend_circles ENABLE ROW LEVEL SECURITY;

-- gift_ideas
CREATE TABLE gift_ideas (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES auth.users NOT NULL,
  friend_id   uuid REFERENCES friends ON DELETE CASCADE NOT NULL,
  title       text NOT NULL,
  url         text,
  price_range price_range,
  occasion    text,
  notes       text,
  purchased   boolean DEFAULT false,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

ALTER TABLE gift_ideas ENABLE ROW LEVEL SECURITY;

-- reminders
CREATE TABLE reminders (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid REFERENCES auth.users NOT NULL,
  friend_id     uuid REFERENCES friends ON DELETE SET NULL,
  type          reminder_type NOT NULL,
  title         text NOT NULL,
  description   text,
  due_at        timestamptz NOT NULL,
  status        reminder_status DEFAULT 'pending',
  snoozed_until timestamptz,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

-- briefings
CREATE TABLE briefings (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid REFERENCES auth.users NOT NULL,
  friend_id    uuid REFERENCES friends ON DELETE CASCADE NOT NULL,
  content      text NOT NULL,
  stale        boolean DEFAULT false,
  generated_at timestamptz DEFAULT now(),
  created_at   timestamptz DEFAULT now()
);

ALTER TABLE briefings ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------------------------
-- RLS POLICIES
-- --------------------------------------------------------------------------

-- profiles: users can only read/update their own profile
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Allow insert for new user trigger"
  ON profiles FOR INSERT
  WITH CHECK (true);

-- friends
CREATE POLICY "Users can view their own friends"
  ON friends FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own friends"
  ON friends FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own friends"
  ON friends FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own friends"
  ON friends FOR DELETE
  USING (user_id = auth.uid());

-- interactions
CREATE POLICY "Users can view their own interactions"
  ON interactions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own interactions"
  ON interactions FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own interactions"
  ON interactions FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own interactions"
  ON interactions FOR DELETE
  USING (user_id = auth.uid());

-- threads
CREATE POLICY "Users can view their own threads"
  ON threads FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own threads"
  ON threads FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own threads"
  ON threads FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own threads"
  ON threads FOR DELETE
  USING (user_id = auth.uid());

-- thread_updates: access through the threads table ownership
CREATE POLICY "Users can view their own thread updates"
  ON thread_updates FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM threads
      WHERE threads.id = thread_updates.thread_id
        AND threads.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own thread updates"
  ON thread_updates FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM threads
      WHERE threads.id = thread_updates.thread_id
        AND threads.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own thread updates"
  ON thread_updates FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM threads
      WHERE threads.id = thread_updates.thread_id
        AND threads.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own thread updates"
  ON thread_updates FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM threads
      WHERE threads.id = thread_updates.thread_id
        AND threads.user_id = auth.uid()
    )
  );

-- circles
CREATE POLICY "Users can view their own circles"
  ON circles FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own circles"
  ON circles FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own circles"
  ON circles FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own circles"
  ON circles FOR DELETE
  USING (user_id = auth.uid());

-- friend_circles: access through friends table ownership
CREATE POLICY "Users can view their own friend_circles"
  ON friend_circles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM friends
      WHERE friends.id = friend_circles.friend_id
        AND friends.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own friend_circles"
  ON friend_circles FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM friends
      WHERE friends.id = friend_circles.friend_id
        AND friends.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own friend_circles"
  ON friend_circles FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM friends
      WHERE friends.id = friend_circles.friend_id
        AND friends.user_id = auth.uid()
    )
  );

-- gift_ideas
CREATE POLICY "Users can view their own gift ideas"
  ON gift_ideas FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own gift ideas"
  ON gift_ideas FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own gift ideas"
  ON gift_ideas FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own gift ideas"
  ON gift_ideas FOR DELETE
  USING (user_id = auth.uid());

-- reminders
CREATE POLICY "Users can view their own reminders"
  ON reminders FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own reminders"
  ON reminders FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own reminders"
  ON reminders FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own reminders"
  ON reminders FOR DELETE
  USING (user_id = auth.uid());

-- briefings
CREATE POLICY "Users can view their own briefings"
  ON briefings FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own briefings"
  ON briefings FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own briefings"
  ON briefings FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own briefings"
  ON briefings FOR DELETE
  USING (user_id = auth.uid());

-- --------------------------------------------------------------------------
-- TRIGGER FUNCTIONS
-- --------------------------------------------------------------------------

-- Generic: set updated_at to now() on any UPDATE
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Handle new user: create a profile row automatically
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Update last_interaction_at on the related friend
CREATE OR REPLACE FUNCTION update_last_interaction_at()
RETURNS TRIGGER AS $$
DECLARE
  target_friend_id uuid;
BEGIN
  -- Determine which friend_id to update
  IF TG_OP = 'DELETE' THEN
    target_friend_id := OLD.friend_id;
  ELSE
    target_friend_id := NEW.friend_id;
  END IF;

  UPDATE friends
  SET last_interaction_at = (
    SELECT MAX(date) FROM interactions WHERE friend_id = target_friend_id
  )
  WHERE id = target_friend_id;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Mark briefings as stale when a new interaction is logged
CREATE OR REPLACE FUNCTION mark_briefings_stale()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE briefings
  SET stale = true
  WHERE friend_id = NEW.friend_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------------
-- TRIGGERS
-- --------------------------------------------------------------------------

-- Auto-create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Update last_interaction_at on interactions changes
CREATE TRIGGER on_interaction_change
  AFTER INSERT OR UPDATE OR DELETE ON interactions
  FOR EACH ROW
  EXECUTE FUNCTION update_last_interaction_at();

-- Mark briefings stale on new interaction
CREATE TRIGGER on_interaction_insert_mark_briefings
  AFTER INSERT ON interactions
  FOR EACH ROW
  EXECUTE FUNCTION mark_briefings_stale();

-- set_updated_at triggers for all tables with updated_at
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_updated_at_friends
  BEFORE UPDATE ON friends
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_updated_at_interactions
  BEFORE UPDATE ON interactions
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_updated_at_threads
  BEFORE UPDATE ON threads
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_updated_at_circles
  BEFORE UPDATE ON circles
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_updated_at_gift_ideas
  BEFORE UPDATE ON gift_ideas
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_updated_at_reminders
  BEFORE UPDATE ON reminders
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- --------------------------------------------------------------------------
-- INDEXES
-- --------------------------------------------------------------------------

-- friends
CREATE INDEX idx_friends_user_id ON friends (user_id);
CREATE INDEX idx_friends_user_id_last_interaction ON friends (user_id, last_interaction_at);
CREATE INDEX idx_friends_user_id_birthday ON friends (user_id, birthday);

-- interactions
CREATE INDEX idx_interactions_friend_id_date ON interactions (friend_id, date DESC);
CREATE INDEX idx_interactions_user_id_date ON interactions (user_id, date DESC);

-- threads
CREATE INDEX idx_threads_friend_id_status ON threads (friend_id, status);
CREATE INDEX idx_threads_user_id_status ON threads (user_id, status);

-- reminders
CREATE INDEX idx_reminders_user_id_status_due ON reminders (user_id, status, due_at);

-- briefings
CREATE INDEX idx_briefings_friend_id_stale ON briefings (friend_id, stale);

-- gift_ideas
CREATE INDEX idx_gift_ideas_friend_id ON gift_ideas (friend_id);
