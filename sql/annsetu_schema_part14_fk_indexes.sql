-- =====================================================================
-- AnnSetu PART 14: indexes on foreign-key columns that had none.
--  Found by an audit of the live database (Dec 2026). Without these, joins on
--  these columns and deletes of the referenced rows scan the whole table, which
--  gets slow as data grows. Indexes only: no data or behaviour changes.
-- Run AFTER parts 1-13. Additive and safe to re-run.
-- =====================================================================

create index if not exists reviews_reviewee_org_idx            on public.reviews(reviewee_org);
create index if not exists reviews_reviewer_org_idx            on public.reviews(reviewer_org);
create index if not exists org_badges_badge_code_idx           on public.org_badges(badge_code);
create index if not exists certificates_badge_code_idx         on public.certificates(badge_code);
create index if not exists reports_request_id_idx              on public.reports(request_id);
create index if not exists messages_sender_id_idx              on public.messages(sender_id);
create index if not exists leaderboard_overrides_admin_id_idx  on public.leaderboard_overrides(admin_id);
create index if not exists document_reviews_created_by_idx     on public.document_reviews(created_by);
create index if not exists feedback_org_id_idx                 on public.feedback(org_id);
create index if not exists feedback_responded_by_idx           on public.feedback(responded_by);
