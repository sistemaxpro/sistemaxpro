-- Location: supabase/migrations/20241026144805_saas_platform_configuration.sql
-- Schema Analysis: Extends existing companies and sifen_parametros with SaaS platform branding
-- Integration Type: Extension of existing schema
-- Dependencies: companies, user_profiles (existing tables)

-- Create enum for platform environments
CREATE TYPE public.platform_environment AS ENUM ('production', 'staging', 'development');

-- Create SaaS platform configuration table
CREATE TABLE public.platform_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    
    -- Platform Branding
    logo_url TEXT,
    logo_dark_url TEXT,
    favicon_url TEXT,
    brand_name TEXT DEFAULT 'SaaS Platform',
    brand_color TEXT DEFAULT '#3b82f6',
    secondary_color TEXT DEFAULT '#64748b',
    
    -- Environment Settings
    environment public.platform_environment DEFAULT 'production'::public.platform_environment,
    last_sync TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    backup_enabled BOOLEAN DEFAULT true,
    backup_frequency INTEGER DEFAULT 24, -- hours
    
    -- Additional Company Details
    company_address TEXT,
    company_phone TEXT,
    company_email TEXT,
    business_registration TEXT,
    tax_registration TEXT,
    
    -- Audit fields
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_company_config UNIQUE (company_id)
);

-- Create configuration audit log table for change tracking
CREATE TABLE public.configuration_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform_config_id UUID REFERENCES public.platform_configurations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    
    -- Change tracking
    changed_field TEXT NOT NULL,
    old_value TEXT,
    new_value TEXT,
    change_reason TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for performance
CREATE INDEX idx_platform_configurations_company_id ON public.platform_configurations(company_id);
CREATE INDEX idx_platform_configurations_environment ON public.platform_configurations(environment);
CREATE INDEX idx_configuration_audit_log_config_id ON public.configuration_audit_log(platform_config_id);
CREATE INDEX idx_configuration_audit_log_user_id ON public.configuration_audit_log(user_id);
CREATE INDEX idx_configuration_audit_log_created_at ON public.configuration_audit_log(created_at);

-- Create trigger function for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $func$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$func$;

-- Create trigger for platform_configurations
CREATE TRIGGER platform_configurations_updated_at
    BEFORE UPDATE ON public.platform_configurations
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.platform_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuration_audit_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies using existing pattern from companies table
CREATE POLICY "users_manage_own_platform_configurations"
ON public.platform_configurations
FOR ALL
TO authenticated
USING (
    company_id IN (
        SELECT c.id FROM public.companies c WHERE c.owner_id = auth.uid()
    )
)
WITH CHECK (
    company_id IN (
        SELECT c.id FROM public.companies c WHERE c.owner_id = auth.uid()
    )
);

-- RLS for audit log - users can view their company's audit logs
CREATE POLICY "users_view_own_configuration_audit"
ON public.configuration_audit_log
FOR SELECT
TO authenticated
USING (
    platform_config_id IN (
        SELECT pc.id FROM public.platform_configurations pc
        JOIN public.companies c ON pc.company_id = c.id
        WHERE c.owner_id = auth.uid()
    )
);

-- RLS for audit log creation - system creates audit entries
CREATE POLICY "authenticated_users_create_audit_log"
ON public.configuration_audit_log
FOR INSERT
TO authenticated
WITH CHECK (
    platform_config_id IN (
        SELECT pc.id FROM public.platform_configurations pc
        JOIN public.companies c ON pc.company_id = c.id
        WHERE c.owner_id = auth.uid()
    )
);

-- Mock data for existing companies
DO $$
DECLARE
    existing_company_id UUID;
    platform_config_id UUID;
BEGIN
    -- Get existing company
    SELECT id INTO existing_company_id FROM public.companies LIMIT 1;
    
    IF existing_company_id IS NOT NULL THEN
        -- Create platform configuration for existing company
        INSERT INTO public.platform_configurations (
            id,
            company_id,
            brand_name,
            brand_color,
            secondary_color,
            environment,
            backup_enabled,
            company_address,
            company_phone,
            company_email,
            business_registration
        ) VALUES (
            gen_random_uuid(),
            existing_company_id,
            'sistemax.pro',
            '#2563eb',
            '#64748b',
            'production'::public.platform_environment,
            true,
            'Asunción, Paraguay',
            '+595 21 123-4567',
            'admin@sistemax.pro',
            'REG-2024-001'
        )
        RETURNING id INTO platform_config_id;
        
        -- Create initial audit log entry
        INSERT INTO public.configuration_audit_log (
            platform_config_id,
            user_id,
            changed_field,
            new_value,
            change_reason
        ) VALUES (
            platform_config_id,
            (SELECT owner_id FROM public.companies WHERE id = existing_company_id),
            'initial_setup',
            'Platform configuration created',
            'Initial system setup'
        );
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Platform configuration setup completed with info: %', SQLERRM;
END $$;