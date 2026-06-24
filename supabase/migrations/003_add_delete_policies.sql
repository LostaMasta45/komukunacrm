-- ============================================
-- KOMUKUNA CONNECT CRM - Add Delete Policies
-- Version: 1.1
-- ============================================

-- Drop old campaigns_delete policy (super admin only)
DROP POLICY IF EXISTS "campaigns_delete" ON campaigns;

-- Create new campaigns_delete policy (super admin + branch admin)
CREATE POLICY "campaigns_delete" ON campaigns
  FOR DELETE TO authenticated
  USING (
    is_super_admin() OR branch_id = get_user_branch_id()
  );

-- Create new batches_delete policy (super admin + branch admin via campaign)
CREATE POLICY "batches_delete" ON campaign_batches
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM campaigns
      WHERE campaigns.id = campaign_batches.campaign_id
      AND (is_super_admin() OR campaigns.branch_id = get_user_branch_id())
    )
  );

-- Note: batch_contacts will be automatically deleted because of ON DELETE CASCADE in the schema:
-- batch_id UUID NOT NULL REFERENCES campaign_batches(id) ON DELETE CASCADE
