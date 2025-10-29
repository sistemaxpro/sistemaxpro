-- Location: supabase/migrations/20251026204120_tenant_management_system.sql
-- Schema Analysis: Existing companies table can serve as tenants, user_profiles exists, partial SaaS config exists
-- Integration Type: PARTIAL_EXISTS - Extending existing companies table for full tenant management
-- Dependencies: companies, user_profiles (existing tables)

-- Create new types for tenant management
CREATE TYPE public.subscription_status AS ENUM ('active', 'suspended', 'cancelled', 'trial');
CREATE TYPE public.tenant_plan AS ENUM ('starter', 'professional', 'enterprise', 'custom');
CREATE TYPE public.feature_permission AS ENUM ('enabled', 'disabled', 'limited');

-- Extend existing companies table with tenant management fields
ALTER TABLE public.companies 
ADD COLUMN IF NOT EXISTS subscription_status public.subscription_status DEFAULT 'trial',
ADD COLUMN IF NOT EXISTS plan_type public.tenant_plan DEFAULT 'starter',
ADD COLUMN IF NOT EXISTS subscription_start_date TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS subscription_end_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS max_users INTEGER DEFAULT 5,
ADD COLUMN IF NOT EXISTS storage_limit_gb INTEGER DEFAULT 10,
ADD COLUMN IF NOT EXISTS api_rate_limit INTEGER DEFAULT 1000,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS tenant_settings JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS custom_domain TEXT,
ADD COLUMN IF NOT EXISTS branding_config JSONB DEFAULT '{"logo": null, "colors": {}, "theme": "default"}';

-- Create tenant features management table
CREATE TABLE public.tenant_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    feature_name TEXT NOT NULL,
    permission public.feature_permission DEFAULT 'enabled',
    usage_limit INTEGER,
    current_usage INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, feature_name)
);

-- Create tenant subscriptions table for detailed billing
CREATE TABLE public.tenant_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    plan_type public.tenant_plan NOT NULL,
    status public.subscription_status DEFAULT 'trial',
    start_date TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMPTZ,
    monthly_price DECIMAL(10,2),
    billing_cycle TEXT DEFAULT 'monthly',
    auto_renew BOOLEAN DEFAULT true,
    payment_method JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Create tenant usage tracking table
CREATE TABLE public.tenant_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    metric_name TEXT NOT NULL,
    metric_value INTEGER DEFAULT 0,
    metric_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, metric_name, metric_date)
);

-- Create tenant users management (extends existing user relationships)
CREATE TABLE public.tenant_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'member',
    permissions JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    invited_by UUID REFERENCES public.user_profiles(id),
    invited_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    joined_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, user_id)
);

-- Create tenant page builder configurations
CREATE TABLE public.tenant_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    page_name TEXT NOT NULL,
    page_slug TEXT NOT NULL,
    page_content JSONB DEFAULT '{}',
    page_settings JSONB DEFAULT '{}',
    is_published BOOLEAN DEFAULT false,
    created_by UUID REFERENCES public.user_profiles(id),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, page_slug)
);

-- Create essential indexes
CREATE INDEX idx_companies_subscription_status ON public.companies(subscription_status);
CREATE INDEX idx_companies_plan_type ON public.companies(plan_type);
CREATE INDEX idx_companies_is_active ON public.companies(is_active);
CREATE INDEX idx_tenant_features_tenant_id ON public.tenant_features(tenant_id);
CREATE INDEX idx_tenant_features_feature_name ON public.tenant_features(feature_name);
CREATE INDEX idx_tenant_subscriptions_tenant_id ON public.tenant_subscriptions(tenant_id);
CREATE INDEX idx_tenant_subscriptions_status ON public.tenant_subscriptions(status);
CREATE INDEX idx_tenant_usage_tenant_id ON public.tenant_usage(tenant_id);
CREATE INDEX idx_tenant_usage_metric_date ON public.tenant_usage(metric_date);
CREATE INDEX idx_tenant_users_tenant_id ON public.tenant_users(tenant_id);
CREATE INDEX idx_tenant_users_user_id ON public.tenant_users(user_id);
CREATE INDEX idx_tenant_users_role ON public.tenant_users(role);
CREATE INDEX idx_tenant_pages_tenant_id ON public.tenant_pages(tenant_id);
CREATE INDEX idx_tenant_pages_is_published ON public.tenant_pages(is_published);

-- Create helper functions for tenant management
CREATE OR REPLACE FUNCTION public.user_owns_tenant(tenant_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.companies c
    WHERE c.id = tenant_uuid AND c.owner_id = auth.uid()
)
$$;

CREATE OR REPLACE FUNCTION public.user_belongs_to_tenant(tenant_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.tenant_users tu
    WHERE tu.tenant_id = tenant_uuid 
    AND tu.user_id = auth.uid() 
    AND tu.is_active = true
) OR public.user_owns_tenant(tenant_uuid)
$$;

CREATE OR REPLACE FUNCTION public.get_tenant_stats(tenant_uuid UUID)
RETURNS TABLE(
    total_users INTEGER,
    active_users INTEGER,
    total_pages INTEGER,
    published_pages INTEGER,
    storage_used_gb DECIMAL,
    api_calls_today INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*)::INTEGER FROM public.tenant_users WHERE tenant_id = tenant_uuid),
        (SELECT COUNT(*)::INTEGER FROM public.tenant_users WHERE tenant_id = tenant_uuid AND is_active = true),
        (SELECT COUNT(*)::INTEGER FROM public.tenant_pages WHERE tenant_id = tenant_uuid),
        (SELECT COUNT(*)::INTEGER FROM public.tenant_pages WHERE tenant_id = tenant_uuid AND is_published = true),
        COALESCE((SELECT metric_value::DECIMAL FROM public.tenant_usage WHERE tenant_id = tenant_uuid AND metric_name = 'storage_gb' AND metric_date = CURRENT_DATE), 0),
        COALESCE((SELECT metric_value FROM public.tenant_usage WHERE tenant_id = tenant_uuid AND metric_name = 'api_calls' AND metric_date = CURRENT_DATE), 0);
END;
$$;

-- Enable RLS on all new tables
ALTER TABLE public.tenant_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_pages ENABLE ROW LEVEL SECURITY;

-- RLS Policies using established patterns

-- Pattern 2: Simple user ownership for companies (existing, but adding admin access)
DROP POLICY IF EXISTS "users_manage_own_companies" ON public.companies;
CREATE POLICY "users_manage_own_companies"
ON public.companies
FOR ALL
TO authenticated
USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());

-- Pattern 7: Complex relationships for tenant features
CREATE POLICY "tenant_members_access_features"
ON public.tenant_features
FOR ALL
TO authenticated
USING (public.user_belongs_to_tenant(tenant_id))
WITH CHECK (public.user_owns_tenant(tenant_id));

-- Pattern 7: Complex relationships for tenant subscriptions
CREATE POLICY "tenant_owners_manage_subscriptions"
ON public.tenant_subscriptions
FOR ALL
TO authenticated
USING (public.user_owns_tenant(tenant_id))
WITH CHECK (public.user_owns_tenant(tenant_id));

-- Pattern 7: Complex relationships for tenant usage
CREATE POLICY "tenant_members_view_usage"
ON public.tenant_usage
FOR SELECT
TO authenticated
USING (public.user_belongs_to_tenant(tenant_id));

CREATE POLICY "tenant_owners_manage_usage"
ON public.tenant_usage
FOR ALL
TO authenticated
USING (public.user_owns_tenant(tenant_id))
WITH CHECK (public.user_owns_tenant(tenant_id));

-- Pattern 7: Complex relationships for tenant users
CREATE POLICY "tenant_members_view_users"
ON public.tenant_users
FOR SELECT
TO authenticated
USING (public.user_belongs_to_tenant(tenant_id));

CREATE POLICY "tenant_owners_manage_users"
ON public.tenant_users
FOR ALL
TO authenticated
USING (public.user_owns_tenant(tenant_id))
WITH CHECK (public.user_owns_tenant(tenant_id));

-- Pattern 7: Complex relationships for tenant pages
CREATE POLICY "tenant_members_access_pages"
ON public.tenant_pages
FOR ALL
TO authenticated
USING (public.user_belongs_to_tenant(tenant_id))
WITH CHECK (public.user_belongs_to_tenant(tenant_id));

-- Mock data for tenant management features
DO $$
DECLARE
    existing_company_id UUID;
    existing_user_id UUID;
    feature_names TEXT[] := ARRAY['user_management', 'api_access', 'custom_domain', 'advanced_analytics', 'white_labeling'];
    feature_name TEXT;
BEGIN
    -- Get existing company and user IDs
    SELECT id INTO existing_company_id FROM public.companies LIMIT 1;
    SELECT id INTO existing_user_id FROM public.user_profiles LIMIT 1;
    
    IF existing_company_id IS NOT NULL AND existing_user_id IS NOT NULL THEN
        -- Update existing companies with tenant features
        UPDATE public.companies 
        SET 
            subscription_status = 'active',
            plan_type = 'professional',
            subscription_end_date = CURRENT_TIMESTAMP + INTERVAL '1 year',
            max_users = 25,
            storage_limit_gb = 50,
            api_rate_limit = 5000,
            tenant_settings = '{"notifications": true, "advanced_reporting": true}',
            branding_config = '{"logo": null, "colors": {"primary": "#3b82f6", "secondary": "#64748b"}, "theme": "professional"}'
        WHERE id = existing_company_id;

        -- Add tenant features
        FOREACH feature_name IN ARRAY feature_names
        LOOP
            INSERT INTO public.tenant_features (tenant_id, feature_name, permission, usage_limit)
            VALUES (existing_company_id, feature_name, 'enabled', 
                CASE feature_name 
                    WHEN 'api_access' THEN 5000
                    WHEN 'user_management' THEN 25
                    ELSE NULL
                END
            );
        END LOOP;

        -- Add subscription record
        INSERT INTO public.tenant_subscriptions (tenant_id, plan_type, status, monthly_price, end_date)
        VALUES (existing_company_id, 'professional', 'active', 99.00, CURRENT_TIMESTAMP + INTERVAL '1 year');

        -- Add tenant user relationship
        INSERT INTO public.tenant_users (tenant_id, user_id, role, permissions, is_active, joined_at)
        VALUES (existing_company_id, existing_user_id, 'owner', '{"all": true}', true, CURRENT_TIMESTAMP);

        -- Add usage tracking
        INSERT INTO public.tenant_usage (tenant_id, metric_name, metric_value, metric_date)
        VALUES 
            (existing_company_id, 'active_users', 5, CURRENT_DATE),
            (existing_company_id, 'api_calls', 1250, CURRENT_DATE),
            (existing_company_id, 'storage_gb', 12, CURRENT_DATE),
            (existing_company_id, 'page_views', 8500, CURRENT_DATE);

        -- Add sample tenant pages
        INSERT INTO public.tenant_pages (tenant_id, page_name, page_slug, page_content, is_published, created_by)
        VALUES 
            (existing_company_id, 'Homepage', 'home', 
             '{"sections": [{"type": "hero", "title": "Welcome to Our Platform", "subtitle": "Built with advanced SaaS capabilities"}]}', 
             true, existing_user_id),
            (existing_company_id, 'About Us', 'about', 
             '{"sections": [{"type": "text", "content": "We are a modern SaaS platform focused on efficiency."}]}', 
             true, existing_user_id),
            (existing_company_id, 'Contact', 'contact', 
             '{"sections": [{"type": "form", "fields": ["name", "email", "message"]}]}', 
             false, existing_user_id);
    END IF;
END $$;