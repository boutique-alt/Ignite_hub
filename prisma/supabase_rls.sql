-- Enable Row Level Security and revoke public PostgREST access across all app tables.
-- Next.js server routes access Postgres strictly via Prisma server credentials.

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.admin_users FROM anon, authenticated;
REVOKE ALL ON TABLE public.password_reset_tokens FROM anon, authenticated;
REVOKE ALL ON TABLE public.admin_audit_logs FROM anon, authenticated;
REVOKE ALL ON TABLE public.packages FROM anon, authenticated;
REVOKE ALL ON TABLE public.site_content FROM anon, authenticated;
REVOKE ALL ON TABLE public.members FROM anon, authenticated;
REVOKE ALL ON TABLE public.payment_attempts FROM anon, authenticated;
REVOKE ALL ON TABLE public.whatsapp_groups FROM anon, authenticated;
REVOKE ALL ON TABLE public.visitor_sessions FROM anon, authenticated;
REVOKE ALL ON TABLE public.contact_inquiries FROM anon, authenticated;
REVOKE ALL ON TABLE public.community_events FROM anon, authenticated;
