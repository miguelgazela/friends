-- Add relationship type support to friends table
ALTER TABLE friends ADD COLUMN relationship_type text NOT NULL DEFAULT 'friend'
  CHECK (relationship_type IN ('friend', 'partner', 'family'));

-- Anniversary date (primarily for partners)
ALTER TABLE friends ADD COLUMN anniversary date;

-- Family role (for family members)
ALTER TABLE friends ADD COLUMN family_role text
  CHECK (family_role IS NULL OR family_role IN (
    'parent','sibling','child','cousin','grandparent','grandchild','aunt_uncle','niece_nephew','in_law','other'));

-- New interaction types
ALTER TYPE interaction_type ADD VALUE IF NOT EXISTS 'date_night';
ALTER TYPE interaction_type ADD VALUE IF NOT EXISTS 'family_gathering';

-- New reminder type
ALTER TYPE reminder_type ADD VALUE IF NOT EXISTS 'anniversary';

-- Indexes
CREATE INDEX idx_friends_user_id_relationship_type ON friends (user_id, relationship_type);
CREATE INDEX idx_friends_user_id_anniversary ON friends (user_id, anniversary);
