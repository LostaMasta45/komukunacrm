-- ============================================
-- KOMUKUNA CONNECT CRM - Row Level Security
-- Version: 1.0
-- ============================================

-- Enable RLS on all tables
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE batch_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE blacklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- ============================================
-- BRANCHES: All authenticated can read
-- ============================================
CREATE POLICY "branches_select" ON branches
  FOR SELECT TO authenticated
  USING (true);

-- ============================================
-- USERS: Super admin full, admin own data
-- ============================================
CREATE POLICY "users_select" ON users
  FOR SELECT TO authenticated
  USING (
    is_super_admin() OR id = auth.uid() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "users_insert" ON users
  FOR INSERT TO authenticated
  WITH CHECK (is_super_admin());

CREATE POLICY "users_update" ON users
  FOR UPDATE TO authenticated
  USING (is_super_admin() OR id = auth.uid())
  WITH CHECK (is_super_admin() OR id = auth.uid());

CREATE POLICY "users_delete" ON users
  FOR DELETE TO authenticated
  USING (is_super_admin());

-- ============================================
-- CONTACTS: Branch-scoped
-- ============================================
CREATE POLICY "contacts_select" ON contacts
  FOR SELECT TO authenticated
  USING (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "contacts_insert" ON contacts
  FOR INSERT TO authenticated
  WITH CHECK (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "contacts_update" ON contacts
  FOR UPDATE TO authenticated
  USING (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "contacts_delete" ON contacts
  FOR DELETE TO authenticated
  USING (is_super_admin());

-- ============================================
-- TAGS: Branch-scoped
-- ============================================
CREATE POLICY "tags_select" ON tags
  FOR SELECT TO authenticated
  USING (
    is_super_admin() OR branch_id = get_user_branch_id() OR branch_id IS NULL
  );

CREATE POLICY "tags_insert" ON tags
  FOR INSERT TO authenticated
  WITH CHECK (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "tags_update" ON tags
  FOR UPDATE TO authenticated
  USING (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "tags_delete" ON tags
  FOR DELETE TO authenticated
  USING (is_super_admin());

-- ============================================
-- CONTACT_TAGS: Via contact access
-- ============================================
CREATE POLICY "contact_tags_select" ON contact_tags
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contacts
      WHERE contacts.id = contact_tags.contact_id
      AND (is_super_admin() OR contacts.branch_id = get_user_branch_id())
    )
  );

CREATE POLICY "contact_tags_insert" ON contact_tags
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM contacts
      WHERE contacts.id = contact_tags.contact_id
      AND (is_super_admin() OR contacts.branch_id = get_user_branch_id())
    )
  );

CREATE POLICY "contact_tags_delete" ON contact_tags
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contacts
      WHERE contacts.id = contact_tags.contact_id
      AND (is_super_admin() OR contacts.branch_id = get_user_branch_id())
    )
  );

-- ============================================
-- CAMPAIGNS: Branch-scoped
-- ============================================
CREATE POLICY "campaigns_select" ON campaigns
  FOR SELECT TO authenticated
  USING (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "campaigns_insert" ON campaigns
  FOR INSERT TO authenticated
  WITH CHECK (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "campaigns_update" ON campaigns
  FOR UPDATE TO authenticated
  USING (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "campaigns_delete" ON campaigns
  FOR DELETE TO authenticated
  USING (is_super_admin());

-- ============================================
-- CAMPAIGN_BATCHES: Via campaign access
-- ============================================
CREATE POLICY "batches_select" ON campaign_batches
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM campaigns
      WHERE campaigns.id = campaign_batches.campaign_id
      AND (is_super_admin() OR campaigns.branch_id = get_user_branch_id())
    )
  );

CREATE POLICY "batches_insert" ON campaign_batches
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM campaigns
      WHERE campaigns.id = campaign_batches.campaign_id
      AND (is_super_admin() OR campaigns.branch_id = get_user_branch_id())
    )
  );

CREATE POLICY "batches_update" ON campaign_batches
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM campaigns
      WHERE campaigns.id = campaign_batches.campaign_id
      AND (is_super_admin() OR campaigns.branch_id = get_user_branch_id())
    )
  );

-- ============================================
-- BATCH_CONTACTS: Via batch->campaign access
-- ============================================
CREATE POLICY "batch_contacts_select" ON batch_contacts
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM campaign_batches
      JOIN campaigns ON campaigns.id = campaign_batches.campaign_id
      WHERE campaign_batches.id = batch_contacts.batch_id
      AND (is_super_admin() OR campaigns.branch_id = get_user_branch_id())
    )
  );

CREATE POLICY "batch_contacts_insert" ON batch_contacts
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM campaign_batches
      JOIN campaigns ON campaigns.id = campaign_batches.campaign_id
      WHERE campaign_batches.id = batch_contacts.batch_id
      AND (is_super_admin() OR campaigns.branch_id = get_user_branch_id())
    )
  );

CREATE POLICY "batch_contacts_update" ON batch_contacts
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM campaign_batches
      JOIN campaigns ON campaigns.id = campaign_batches.campaign_id
      WHERE campaign_batches.id = batch_contacts.batch_id
      AND (is_super_admin() OR campaigns.branch_id = get_user_branch_id())
    )
  );

-- ============================================
-- CONTACT_INTERACTIONS: Via contact access
-- ============================================
CREATE POLICY "interactions_select" ON contact_interactions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contacts
      WHERE contacts.id = contact_interactions.contact_id
      AND (is_super_admin() OR contacts.branch_id = get_user_branch_id())
    )
  );

CREATE POLICY "interactions_insert" ON contact_interactions
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM contacts
      WHERE contacts.id = contact_interactions.contact_id
      AND (is_super_admin() OR contacts.branch_id = get_user_branch_id())
    )
  );

-- ============================================
-- ACTIVITY_LOGS: Super admin all, admin own
-- ============================================
CREATE POLICY "logs_select" ON activity_logs
  FOR SELECT TO authenticated
  USING (
    is_super_admin() OR user_id = auth.uid()
  );

CREATE POLICY "logs_insert" ON activity_logs
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ============================================
-- TEMPLATES: Branch-scoped
-- ============================================
CREATE POLICY "templates_select" ON templates
  FOR SELECT TO authenticated
  USING (
    is_super_admin() OR branch_id = get_user_branch_id() OR branch_id IS NULL
  );

CREATE POLICY "templates_insert" ON templates
  FOR INSERT TO authenticated
  WITH CHECK (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "templates_update" ON templates
  FOR UPDATE TO authenticated
  USING (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

CREATE POLICY "templates_delete" ON templates
  FOR DELETE TO authenticated
  USING (is_super_admin());

-- ============================================
-- BLACKLISTS: Via contact access
-- ============================================
CREATE POLICY "blacklists_select" ON blacklists
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contacts
      WHERE contacts.id = blacklists.contact_id
      AND (is_super_admin() OR contacts.branch_id = get_user_branch_id())
    )
  );

CREATE POLICY "blacklists_insert" ON blacklists
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM contacts
      WHERE contacts.id = blacklists.contact_id
      AND (is_super_admin() OR contacts.branch_id = get_user_branch_id())
    )
  );

CREATE POLICY "blacklists_delete" ON blacklists
  FOR DELETE TO authenticated
  USING (is_super_admin());

-- ============================================
-- NOTIFICATIONS: User own only
-- ============================================
CREATE POLICY "notifications_select" ON notifications
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "notifications_update" ON notifications
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "notifications_insert" ON notifications
  FOR INSERT TO authenticated
  WITH CHECK (true);
