-- Location: supabase/migrations/20251027132731_data_migration_catalog.sql
-- Schema Analysis: Data migration module - new functionality for SAAS tenant data imports
-- Integration Type: addition - new module for data migration management
-- Dependencies: existing user_profiles table for user relationships

-- 1. Custom Types for Data Migration
CREATE TYPE public.migration_status AS ENUM ('pending', 'in_progress', 'completed', 'failed', 'cancelled');
CREATE TYPE public.source_system_type AS ENUM ('crm', 'erp', 'accounting', 'database', 'api', 'file_upload', 'csv', 'json', 'xml');
CREATE TYPE public.data_validation_status AS ENUM ('valid', 'warnings', 'errors', 'not_validated');
CREATE TYPE public.field_mapping_type AS ENUM ('direct', 'transformation', 'conditional', 'calculated', 'static');

-- 2. Migration Projects Table
CREATE TABLE public.migration_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    source_system public.source_system_type NOT NULL,
    target_tenant_id UUID,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    status public.migration_status DEFAULT 'pending'::public.migration_status,
    data_volume_estimate INTEGER DEFAULT 0,
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    estimated_completion_time TIMESTAMPTZ,
    actual_completion_time TIMESTAMPTZ,
    error_message TEXT,
    configuration JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Field Mappings Table
CREATE TABLE public.field_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    migration_project_id UUID REFERENCES public.migration_projects(id) ON DELETE CASCADE,
    source_field_name TEXT NOT NULL,
    source_field_type TEXT,
    source_field_sample TEXT,
    target_field_name TEXT NOT NULL,
    target_field_type TEXT,
    mapping_type public.field_mapping_type DEFAULT 'direct'::public.field_mapping_type,
    transformation_rule TEXT,
    validation_rules JSONB DEFAULT '[]'::jsonb,
    is_required BOOLEAN DEFAULT false,
    default_value TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Migration Batches for Processing
CREATE TABLE public.migration_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    migration_project_id UUID REFERENCES public.migration_projects(id) ON DELETE CASCADE,
    batch_number INTEGER NOT NULL,
    status public.migration_status DEFAULT 'pending'::public.migration_status,
    records_total INTEGER DEFAULT 0,
    records_processed INTEGER DEFAULT 0,
    records_success INTEGER DEFAULT 0,
    records_failed INTEGER DEFAULT 0,
    validation_status public.data_validation_status DEFAULT 'not_validated'::public.data_validation_status,
    error_details JSONB DEFAULT '[]'::jsonb,
    processing_started_at TIMESTAMPTZ,
    processing_completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Migration Templates for Common Sources
CREATE TABLE public.migration_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    source_system public.source_system_type NOT NULL,
    template_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    field_mappings_template JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_public BOOLEAN DEFAULT false,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 6. Essential Indexes
CREATE INDEX idx_migration_projects_created_by ON public.migration_projects(created_by);
CREATE INDEX idx_migration_projects_status ON public.migration_projects(status);
CREATE INDEX idx_migration_projects_source_system ON public.migration_projects(source_system);
CREATE INDEX idx_field_mappings_project_id ON public.field_mappings(migration_project_id);
CREATE INDEX idx_migration_batches_project_id ON public.migration_batches(migration_project_id);
CREATE INDEX idx_migration_batches_status ON public.migration_batches(status);
CREATE INDEX idx_migration_templates_source_system ON public.migration_templates(source_system);
CREATE INDEX idx_migration_templates_public ON public.migration_templates(is_public);

-- 7. Updated At Triggers
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

CREATE TRIGGER migration_projects_updated_at
    BEFORE UPDATE ON public.migration_projects
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER field_mappings_updated_at
    BEFORE UPDATE ON public.field_mappings
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER migration_templates_updated_at
    BEFORE UPDATE ON public.migration_templates
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- 8. Enable RLS
ALTER TABLE public.migration_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.migration_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.migration_templates ENABLE ROW LEVEL SECURITY;

-- 9. RLS Policies using Pattern 2 (Simple User Ownership)
CREATE POLICY "users_manage_own_migration_projects"
ON public.migration_projects
FOR ALL
TO authenticated
USING (created_by = auth.uid())
WITH CHECK (created_by = auth.uid());

CREATE POLICY "users_access_project_field_mappings"
ON public.field_mappings
FOR ALL
TO authenticated
USING (
    migration_project_id IN (
        SELECT id FROM public.migration_projects 
        WHERE created_by = auth.uid()
    )
)
WITH CHECK (
    migration_project_id IN (
        SELECT id FROM public.migration_projects 
        WHERE created_by = auth.uid()
    )
);

CREATE POLICY "users_access_project_batches"
ON public.migration_batches
FOR ALL
TO authenticated
USING (
    migration_project_id IN (
        SELECT id FROM public.migration_projects 
        WHERE created_by = auth.uid()
    )
)
WITH CHECK (
    migration_project_id IN (
        SELECT id FROM public.migration_projects 
        WHERE created_by = auth.uid()
    )
);

-- Pattern 4: Public Read, Private Write for templates
CREATE POLICY "public_can_read_migration_templates"
ON public.migration_templates
FOR SELECT
TO public
USING (is_public = true);

CREATE POLICY "users_manage_own_migration_templates"
ON public.migration_templates
FOR ALL
TO authenticated
USING (created_by = auth.uid())
WITH CHECK (created_by = auth.uid());

-- 10. Helper Functions
CREATE OR REPLACE FUNCTION public.update_migration_progress(
    project_id UUID,
    new_progress INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.migration_projects
    SET 
        progress_percentage = new_progress,
        status = CASE 
            WHEN new_progress = 100 THEN 'completed'::public.migration_status
            WHEN new_progress > 0 THEN 'in_progress'::public.migration_status
            ELSE status
        END,
        actual_completion_time = CASE 
            WHEN new_progress = 100 THEN CURRENT_TIMESTAMP
            ELSE actual_completion_time
        END
    WHERE id = project_id;
END;
$$;

-- 11. Mock Data for Testing
DO $$
DECLARE
    existing_user_id UUID;
    project1_id UUID := gen_random_uuid();
    project2_id UUID := gen_random_uuid();
    template1_id UUID := gen_random_uuid();
    mapping1_id UUID := gen_random_uuid();
    batch1_id UUID := gen_random_uuid();
BEGIN
    -- Get existing user ID (assume users exist from previous modules)
    SELECT id INTO existing_user_id FROM public.user_profiles LIMIT 1;
    
    IF existing_user_id IS NOT NULL THEN
        -- Create sample migration projects
        INSERT INTO public.migration_projects (id, name, description, source_system, created_by, status, data_volume_estimate, progress_percentage, configuration)
        VALUES
            (project1_id, 'Customer Data Migration', 'Migrate customer records from legacy CRM system', 'crm'::public.source_system_type, existing_user_id, 'in_progress'::public.migration_status, 15000, 65, 
             '{"source_connection": {"host": "legacy.example.com", "database": "crm_db"}, "batch_size": 1000}'::jsonb),
            (project2_id, 'Product Catalog Import', 'Import product data from supplier ERP system', 'erp'::public.source_system_type, existing_user_id, 'pending'::public.migration_status, 8500, 0,
             '{"source_type": "api", "endpoint": "https://supplier-api.com/products", "auth_method": "oauth2"}'::jsonb);

        -- Create sample field mappings
        INSERT INTO public.field_mappings (id, migration_project_id, source_field_name, source_field_type, target_field_name, target_field_type, mapping_type, transformation_rule, is_required)
        VALUES
            (mapping1_id, project1_id, 'customer_name', 'VARCHAR(255)', 'full_name', 'TEXT', 'direct'::public.field_mapping_type, null, true),
            (gen_random_uuid(), project1_id, 'email_addr', 'VARCHAR(100)', 'email', 'TEXT', 'transformation'::public.field_mapping_type, 'LOWER(TRIM(source_value))', true),
            (gen_random_uuid(), project1_id, 'phone_number', 'VARCHAR(20)', 'phone', 'TEXT', 'transformation'::public.field_mapping_type, 'REGEXP_REPLACE(source_value, "[^0-9+]", "", "g")', false);

        -- Create sample migration batch
        INSERT INTO public.migration_batches (id, migration_project_id, batch_number, status, records_total, records_processed, records_success, records_failed, validation_status)
        VALUES
            (batch1_id, project1_id, 1, 'completed'::public.migration_status, 1000, 1000, 985, 15, 'warnings'::public.data_validation_status);

        -- Create sample template
        INSERT INTO public.migration_templates (id, name, description, source_system, template_config, field_mappings_template, is_public, created_by, usage_count)
        VALUES
            (template1_id, 'Standard CRM Migration', 'Template for migrating from common CRM systems', 'crm'::public.source_system_type,
             '{"common_fields": ["customer_name", "email", "phone", "address"], "data_types": {"customer_name": "string", "email": "email", "phone": "phone"}}'::jsonb,
             '[{"source": "customer_name", "target": "full_name", "type": "direct"}, {"source": "email_addr", "target": "email", "type": "transformation", "rule": "LOWER(TRIM(value))"}]'::jsonb,
             true, existing_user_id, 12);

    ELSE
        RAISE NOTICE 'No existing users found. Run user management migration first or create users manually.';
    END IF;
EXCEPTION
    WHEN foreign_key_violation THEN
        RAISE NOTICE 'Foreign key error: %', SQLERRM;
    WHEN unique_violation THEN
        RAISE NOTICE 'Unique constraint error: %', SQLERRM;
    WHEN OTHERS THEN
        RAISE NOTICE 'Unexpected error: %', SQLERRM;
END $$;