-- Read-only regression checks against the deployed access rules.
-- A missing or broadened rule raises division by zero.
SELECT 1 / CASE WHEN EXISTS (
  SELECT 1 FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'camisa_rodadas'
    AND cmd = 'SELECT' AND roles = ARRAY['authenticated']::name[]
    AND qual = '(get_my_unidade_id() IS NOT NULL)'
) AND NOT EXISTS (
  SELECT 1 FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'camisa_rodadas'
    AND cmd IN ('SELECT', 'ALL') AND qual = 'true'
) THEN 1 ELSE 0 END AS unit_link_required;

SELECT 1 / CASE WHEN EXISTS (
  SELECT 1 FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'camisa_rodadas'
    AND cmd = 'ALL' AND roles = ARRAY['authenticated']::name[]
    AND qual = 'has_role(auth.uid(), ''admin''::app_role)'
    AND with_check = 'has_role(auth.uid(), ''admin''::app_role)'
) THEN 1 ELSE 0 END AS admin_access_preserved;