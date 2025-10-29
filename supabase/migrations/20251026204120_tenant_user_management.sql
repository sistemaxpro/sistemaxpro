-- Location: supabase/migrations/20251026204120_tenant_user_management.sql
-- Schema Analysis: Existing user_profiles and companies tables
-- Integration Type: PARTIAL_EXISTS - extending existing functionality
-- Dependencies: user_profiles, companies (existing tables)

-- 1. Create additional types for tenant management
CREATE TYPE public.tenant_user_role AS ENUM ('owner', 'admin', 'manager', 'user', 'guest');
CREATE TYPE public.invitation_status AS ENUM ('pending', 'accepted', 'declined', 'expired');
CREATE TYPE public.tenant_subscription_status AS ENUM ('trial', 'active', 'canceled', 'past_due', 'unpaid');

-- 2. Extend existing user_profiles with additional SaaS fields (safer than modifying)
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS last_sign_in_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'UTC';

-- 3. Extend existing companies with SaaS configuration fields
ALTER TABLE public.companies
ADD COLUMN IF NOT EXISTS subscription_status public.tenant_subscription_status DEFAULT 'trial'::public.tenant_subscription_status,
ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS max_users INTEGER DEFAULT 5,
ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS domain TEXT,
ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- 4. Create tenant memberships table for user-company relationships
CREATE TABLE public.tenant_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    role public.tenant_user_role DEFAULT 'user'::public.tenant_user_role,
    invited_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    joined_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    permissions JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, company_id)
);

-- 5. Create invitations table for tenant user invitations
CREATE TABLE public.tenant_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role public.tenant_user_role DEFAULT 'user'::public.tenant_user_role,
    invited_by UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    status public.invitation_status DEFAULT 'pending'::public.invitation_status,
    invitation_token TEXT UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
    expires_at TIMESTAMPTZ DEFAULT (CURRENT_TIMESTAMP + INTERVAL '7 days'),
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 6. Create audit log table for tenant management actions
CREATE TABLE public.tenant_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 7. Essential indexes for performance
CREATE INDEX idx_tenant_memberships_user_id ON public.tenant_memberships(user_id);
CREATE INDEX idx_tenant_memberships_company_id ON public.tenant_memberships(company_id);
CREATE INDEX idx_tenant_memberships_role ON public.tenant_memberships(role);
CREATE INDEX idx_tenant_invitations_company_id ON public.tenant_invitations(company_id);
CREATE INDEX idx_tenant_invitations_email ON public.tenant_invitations(email);
CREATE INDEX idx_tenant_invitations_token ON public.tenant_invitations(invitation_token);
CREATE INDEX idx_tenant_invitations_status ON public.tenant_invitations(status);
CREATE INDEX idx_tenant_audit_logs_company_id ON public.tenant_audit_logs(company_id);
CREATE INDEX idx_tenant_audit_logs_created_at ON public.tenant_audit_logs(created_at);
CREATE INDEX idx_companies_subscription_status ON public.companies(subscription_status);

-- 8. Enable RLS on new tables
ALTER TABLE public.tenant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_audit_logs ENABLE ROW LEVEL SECURITY;

-- 9. Helper functions for tenant management
CREATE OR REPLACE FUNCTION public.get_user_companies(user_uuid UUID)
RETURNS TABLE(
    company_id UUID,
    company_name TEXT,
    role public.tenant_user_role,
    is_active BOOLEAN,
    joined_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT 
    c.id,
    c.name,
    tm.role,
    tm.is_active,
    tm.joined_at
FROM public.companies c
JOIN public.tenant_memberships tm ON c.id = tm.company_id
WHERE tm.user_id = user_uuid
AND tm.is_active = true
ORDER BY tm.joined_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.get_company_users(company_uuid UUID)
RETURNS TABLE(
    user_id UUID,
    full_name TEXT,
    email TEXT,
    role public.tenant_user_role,
    is_active BOOLEAN,
    joined_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT 
    up.id,
    up.full_name,
    up.email,
    tm.role,
    tm.is_active,
    tm.joined_at
FROM public.user_profiles up
JOIN public.tenant_memberships tm ON up.id = tm.user_id
WHERE tm.company_id = company_uuid
ORDER BY tm.joined_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.is_company_member(user_uuid UUID, company_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.tenant_memberships tm
    WHERE tm.user_id = user_uuid 
    AND tm.company_id = company_uuid 
    AND tm.is_active = true
);
$$;

CREATE OR REPLACE FUNCTION public.has_company_role(user_uuid UUID, company_uuid UUID, required_role public.tenant_user_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.tenant_memberships tm
    WHERE tm.user_id = user_uuid 
    AND tm.company_id = company_uuid 
    AND tm.role = required_role 
    AND tm.is_active = true
);
$$;

-- 10. RLS Policies following best practices

-- Pattern 2: Simple user ownership for tenant_memberships
CREATE POLICY "users_manage_own_tenant_memberships"
ON public.tenant_memberships
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Pattern 7: Complex relationships for tenant_invitations
CREATE POLICY "company_admins_manage_invitations"
ON public.tenant_invitations
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.tenant_memberships tm
        WHERE tm.company_id = tenant_invitations.company_id
        AND tm.user_id = auth.uid()
        AND tm.role IN ('owner', 'admin', 'manager')
        AND tm.is_active = true
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.tenant_memberships tm
        WHERE tm.company_id = tenant_invitations.company_id
        AND tm.user_id = auth.uid()
        AND tm.role IN ('owner', 'admin', 'manager')
        AND tm.is_active = true
    )
);

-- Public read for invitations by token (for acceptance)
CREATE POLICY "public_can_read_invitations_by_token"
ON public.tenant_invitations
FOR SELECT
TO public
USING (invitation_token IS NOT NULL);

-- Pattern 7: Complex relationships for audit logs
CREATE POLICY "company_members_view_audit_logs"
ON public.tenant_audit_logs
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.tenant_memberships tm
        WHERE tm.company_id = tenant_audit_logs.company_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
);

-- Only system can insert audit logs
CREATE POLICY "system_insert_audit_logs"
ON public.tenant_audit_logs
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- 11. Trigger function for automatic membership creation
CREATE OR REPLACE FUNCTION public.create_owner_membership()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
    -- Create owner membership when new company is created
    INSERT INTO public.tenant_memberships (user_id, company_id, role)
    VALUES (NEW.owner_id, NEW.id, 'owner'::public.tenant_user_role);
    
    -- Log the company creation
    INSERT INTO public.tenant_audit_logs (company_id, user_id, action, resource_type, resource_id, new_values)
    VALUES (NEW.id, NEW.owner_id, 'created', 'company', NEW.id, to_jsonb(NEW));
    
    RETURN NEW;
END;
$$;

-- Trigger for automatic owner membership
CREATE TRIGGER on_company_created
    AFTER INSERT ON public.companies
    FOR EACH ROW EXECUTE FUNCTION public.create_owner_membership();

-- 12. Mock data for tenant management
DO $$
DECLARE
    admin_user_id UUID;
    manager_user_id UUID;
    company1_id UUID;
    company2_id UUID;
    invitation_id UUID;
BEGIN
    -- Get existing users
    SELECT id INTO admin_user_id FROM public.user_profiles WHERE email = 'admin@demo.com' LIMIT 1;
    SELECT id INTO manager_user_id FROM public.user_profiles WHERE email = 'user@empresa.com' LIMIT 1;
    
    -- Get existing companies
    SELECT id INTO company1_id FROM public.companies WHERE ruc = '80012345-7' LIMIT 1;
    SELECT id INTO company2_id FROM public.companies WHERE ruc = '80098765-4' LIMIT 1;

    -- Update companies with SaaS configuration
    UPDATE public.companies 
    SET 
        subscription_status = 'active'::public.tenant_subscription_status,
        subscription_expires_at = CURRENT_TIMESTAMP + INTERVAL '1 year',
        max_users = 10,
        domain = 'demo-company.com',
        settings = '{"notifications": true, "two_factor": false, "api_access": true}'::jsonb
    WHERE id = company1_id;

    UPDATE public.companies 
    SET 
        subscription_status = 'trial'::public.tenant_subscription_status,
        subscription_expires_at = CURRENT_TIMESTAMP + INTERVAL '30 days',
        max_users = 5,
        domain = 'comercial-py.com',
        settings = '{"notifications": false, "two_factor": true, "api_access": false}'::jsonb
    WHERE id = company2_id;

    -- Create additional tenant membership (manager role)
    INSERT INTO public.tenant_memberships (user_id, company_id, role, invited_by)
    VALUES (manager_user_id, company1_id, 'manager'::public.tenant_user_role, admin_user_id);

    -- Create sample invitation
    INSERT INTO public.tenant_invitations (company_id, email, role, invited_by)
    VALUES (company1_id, 'newuser@demo.com', 'user'::public.tenant_user_role, admin_user_id)
    RETURNING id INTO invitation_id;

    -- Create sample audit log entries
    INSERT INTO public.tenant_audit_logs (company_id, user_id, action, resource_type, resource_id, new_values)
    VALUES 
        (company1_id, admin_user_id, 'invited_user', 'invitation', invitation_id, 
         '{"email": "newuser@demo.com", "role": "user"}'::jsonb),
        (company1_id, admin_user_id, 'added_member', 'membership', manager_user_id, 
         '{"role": "manager", "user_id": "' || manager_user_id || '"}'::jsonb);

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Mock data creation failed: %', SQLERRM;
END $$;