-- Location: supabase/migrations/20251027132731_data_migration_system.sql
-- Schema Analysis: Building upon existing tenant management system for data migration features
-- Integration Type: NEW_MODULE - Data migration system for SAAS and tenant management
-- Dependencies: user_profiles, companies (existing tables)

-- 1. Create types for data migration system
CREATE TYPE public.data_source_type AS ENUM ('csv', 'json', 'xml', 'database', 'api', 'spreadsheet');
CREATE TYPE public.migration_status AS ENUM ('pending', 'in_progress', 'completed', 'failed', 'cancelled', 'paused');
CREATE TYPE public.validation_result AS ENUM ('passed', 'failed', 'warning', 'skipped');
CREATE TYPE public.processing_priority AS ENUM ('low', 'normal', 'high', 'urgent');

-- 2. Create data sources table for third-party integrations
CREATE TABLE public.data_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    source_type public.data_source_type NOT NULL,
    connection_config JSONB DEFAULT '{}'::jsonb,
    authentication_config JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create migration batches table for processing control
CREATE TABLE public.migration_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_name TEXT NOT NULL,
    description TEXT,
    source_id UUID REFERENCES public.data_sources(id) ON DELETE CASCADE,
    target_company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    status public.migration_status DEFAULT 'pending'::public.migration_status,
    priority public.processing_priority DEFAULT 'normal'::public.processing_priority,
    total_records INTEGER DEFAULT 0,
    processed_records INTEGER DEFAULT 0,
    successful_records INTEGER DEFAULT 0,
    failed_records INTEGER DEFAULT 0,
    validation_errors INTEGER DEFAULT 0,
    processing_config JSONB DEFAULT '{}'::jsonb,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    estimated_completion_time TIMESTAMPTZ,
    error_details JSONB DEFAULT '{}'::jsonb,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create field mapping configurations
CREATE TABLE public.field_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID REFERENCES public.migration_batches(id) ON DELETE CASCADE,
    source_field TEXT NOT NULL,
    target_field TEXT NOT NULL,
    field_type TEXT NOT NULL,
    transformation_rules JSONB DEFAULT '{}'::jsonb,
    validation_rules JSONB DEFAULT '{}'::jsonb,
    is_required BOOLEAN DEFAULT false,
    default_value TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Create migration processing logs
CREATE TABLE public.migration_processing_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID REFERENCES public.migration_batches(id) ON DELETE CASCADE,
    record_index INTEGER,
    operation_type TEXT NOT NULL,
    status public.validation_result NOT NULL,
    error_message TEXT,
    processing_details JSONB DEFAULT '{}'::jsonb,
    processed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 6. Create validation errors table
CREATE TABLE public.validation_errors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID REFERENCES public.migration_batches(id) ON DELETE CASCADE,
    record_index INTEGER,
    field_name TEXT,
    error_type TEXT NOT NULL,
    error_message TEXT NOT NULL,
    suggested_fix TEXT,
    is_resolved BOOLEAN DEFAULT false,
    resolved_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 7. Create system performance metrics
CREATE TABLE public.migration_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID REFERENCES public.migration_batches(id) ON DELETE CASCADE,
    metric_name TEXT NOT NULL,
    metric_value DECIMAL NOT NULL,
    metric_unit TEXT,
    recorded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 8. Essential indexes for performance
CREATE INDEX idx_data_sources_company_id ON public.data_sources(company_id);
CREATE INDEX idx_data_sources_type ON public.data_sources(source_type);
CREATE INDEX idx_migration_batches_company_id ON public.migration_batches(target_company_id);
CREATE INDEX idx_migration_batches_status ON public.migration_batches(status);
CREATE INDEX idx_migration_batches_priority ON public.migration_batches(priority);
CREATE INDEX idx_migration_batches_created_at ON public.migration_batches(created_at);
CREATE INDEX idx_field_mappings_batch_id ON public.field_mappings(batch_id);
CREATE INDEX idx_processing_logs_batch_id ON public.migration_processing_logs(batch_id);
CREATE INDEX idx_processing_logs_status ON public.migration_processing_logs(status);
CREATE INDEX idx_validation_errors_batch_id ON public.validation_errors(batch_id);
CREATE INDEX idx_validation_errors_resolved ON public.validation_errors(is_resolved);
CREATE INDEX idx_migration_metrics_batch_id ON public.migration_metrics(batch_id);

-- 9. Enable RLS on all tables
ALTER TABLE public.data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.migration_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.migration_processing_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.validation_errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.migration_metrics ENABLE ROW LEVEL SECURITY;

-- 10. Helper functions for migration management
CREATE OR REPLACE FUNCTION public.get_batch_progress(batch_uuid UUID)
RETURNS TABLE(
    batch_id UUID,
    progress_percentage DECIMAL,
    records_per_minute DECIMAL,
    estimated_completion_minutes INTEGER,
    current_status public.migration_status
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT 
    mb.id,
    CASE 
        WHEN mb.total_records > 0 
        THEN ROUND((mb.processed_records::DECIMAL / mb.total_records::DECIMAL) * 100, 2)
        ELSE 0
    END as progress_percentage,
    CASE 
        WHEN mb.started_at IS NOT NULL AND mb.processed_records > 0
        THEN ROUND(mb.processed_records::DECIMAL / EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - mb.started_at)) * 60, 2)
        ELSE 0
    END as records_per_minute,
    CASE 
        WHEN mb.started_at IS NOT NULL AND mb.processed_records > 0 AND mb.total_records > mb.processed_records
        THEN CEIL((mb.total_records - mb.processed_records)::DECIMAL / GREATEST(mb.processed_records::DECIMAL / EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - mb.started_at)) * 60, 1))
        ELSE 0
    END as estimated_completion_minutes,
    mb.status
FROM public.migration_batches mb
WHERE mb.id = batch_uuid;
$$;

CREATE OR REPLACE FUNCTION public.get_company_migration_stats(company_uuid UUID)
RETURNS TABLE(
    total_batches INTEGER,
    active_batches INTEGER,
    completed_batches INTEGER,
    failed_batches INTEGER,
    total_records_processed BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT 
    COUNT(*)::INTEGER as total_batches,
    COUNT(*) FILTER (WHERE status IN ('pending', 'in_progress', 'paused'))::INTEGER as active_batches,
    COUNT(*) FILTER (WHERE status = 'completed')::INTEGER as completed_batches,
    COUNT(*) FILTER (WHERE status = 'failed')::INTEGER as failed_batches,
    COALESCE(SUM(processed_records), 0)::BIGINT as total_records_processed
FROM public.migration_batches mb
WHERE mb.target_company_id = company_uuid;
$$;

CREATE OR REPLACE FUNCTION public.update_batch_progress(
    batch_uuid UUID,
    processed_count INTEGER,
    successful_count INTEGER,
    failed_count INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.migration_batches
    SET 
        processed_records = processed_count,
        successful_records = successful_count,
        failed_records = failed_count,
        updated_at = CURRENT_TIMESTAMP,
        estimated_completion_time = CASE 
            WHEN processed_count > 0 AND total_records > processed_count
            THEN started_at + (INTERVAL '1 second' * 
                ((EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - started_at)) / processed_count) * total_records))
            ELSE NULL
        END
    WHERE id = batch_uuid;
END;
$$;

-- 11. RLS Policies using Pattern 2 (Simple User Ownership via Company)

-- Data sources policies
CREATE POLICY "company_members_manage_data_sources"
ON public.data_sources
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.tenant_memberships tm
        WHERE tm.company_id = data_sources.company_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.tenant_memberships tm
        WHERE tm.company_id = data_sources.company_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
);

-- Migration batches policies
CREATE POLICY "company_members_manage_migration_batches"
ON public.migration_batches
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.tenant_memberships tm
        WHERE tm.company_id = migration_batches.target_company_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.tenant_memberships tm
        WHERE tm.company_id = migration_batches.target_company_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
);

-- Field mappings policies (access via batch)
CREATE POLICY "batch_access_controls_field_mappings"
ON public.field_mappings
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.migration_batches mb
        JOIN public.tenant_memberships tm ON mb.target_company_id = tm.company_id
        WHERE mb.id = field_mappings.batch_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.migration_batches mb
        JOIN public.tenant_memberships tm ON mb.target_company_id = tm.company_id
        WHERE mb.id = field_mappings.batch_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
);

-- Processing logs policies
CREATE POLICY "batch_access_controls_processing_logs"
ON public.migration_processing_logs
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.migration_batches mb
        JOIN public.tenant_memberships tm ON mb.target_company_id = tm.company_id
        WHERE mb.id = migration_processing_logs.batch_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.migration_batches mb
        JOIN public.tenant_memberships tm ON mb.target_company_id = tm.company_id
        WHERE mb.id = migration_processing_logs.batch_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
);

-- Validation errors policies
CREATE POLICY "batch_access_controls_validation_errors"
ON public.validation_errors
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.migration_batches mb
        JOIN public.tenant_memberships tm ON mb.target_company_id = tm.company_id
        WHERE mb.id = validation_errors.batch_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.migration_batches mb
        JOIN public.tenant_memberships tm ON mb.target_company_id = tm.company_id
        WHERE mb.id = validation_errors.batch_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
);

-- Migration metrics policies
CREATE POLICY "batch_access_controls_migration_metrics"
ON public.migration_metrics
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.migration_batches mb
        JOIN public.tenant_memberships tm ON mb.target_company_id = tm.company_id
        WHERE mb.id = migration_metrics.batch_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.migration_batches mb
        JOIN public.tenant_memberships tm ON mb.target_company_id = tm.company_id
        WHERE mb.id = migration_metrics.batch_id
        AND tm.user_id = auth.uid()
        AND tm.is_active = true
    )
);

-- 12. Mock data for demonstration
DO $$
DECLARE
    demo_company_id UUID;
    admin_user_id UUID;
    csv_source_id UUID := gen_random_uuid();
    api_source_id UUID := gen_random_uuid();
    batch1_id UUID := gen_random_uuid();
    batch2_id UUID := gen_random_uuid();
BEGIN
    -- Get existing company and user
    SELECT id INTO demo_company_id FROM public.companies WHERE name = 'Demo Company S.A.' LIMIT 1;
    SELECT id INTO admin_user_id FROM public.user_profiles WHERE email = 'admin@demo.com' LIMIT 1;

    -- Create sample data sources
    INSERT INTO public.data_sources (id, name, description, source_type, company_id, created_by, connection_config, authentication_config)
    VALUES 
        (csv_source_id, 'Legacy Customer CSV', 'Customer data from legacy CRM system', 'csv'::public.data_source_type, demo_company_id, admin_user_id,
         '{"file_format": "csv", "delimiter": ",", "encoding": "utf-8", "has_header": true}'::jsonb,
         '{"auth_type": "none"}'::jsonb),
        (api_source_id, 'External API Integration', 'Real-time data from external service provider', 'api'::public.data_source_type, demo_company_id, admin_user_id,
         '{"api_url": "https://api.external-service.com/data", "method": "GET", "timeout": 30}'::jsonb,
         '{"auth_type": "api_key", "key_location": "header"}'::jsonb);

    -- Create sample migration batches
    INSERT INTO public.migration_batches (id, batch_name, description, source_id, target_company_id, status, priority, total_records, processed_records, successful_records, failed_records, validation_errors, created_by, started_at)
    VALUES 
        (batch1_id, 'Customer Data Import - Phase 1', 'Initial customer migration from legacy system', csv_source_id, demo_company_id, 'in_progress'::public.migration_status, 'high'::public.processing_priority, 5000, 3200, 3180, 20, 5, admin_user_id, CURRENT_TIMESTAMP - INTERVAL '2 hours'),
        (batch2_id, 'Product Catalog Sync', 'Synchronization of product data via API', api_source_id, demo_company_id, 'pending'::public.migration_status, 'normal'::public.processing_priority, 1200, 0, 0, 0, 0, admin_user_id, NULL);

    -- Create sample field mappings
    INSERT INTO public.field_mappings (batch_id, source_field, target_field, field_type, transformation_rules, validation_rules, is_required)
    VALUES 
        (batch1_id, 'customer_name', 'full_name', 'text', '{"trim": true, "title_case": true}'::jsonb, '{"min_length": 2, "max_length": 100}'::jsonb, true),
        (batch1_id, 'email_address', 'email', 'email', '{"lowercase": true}'::jsonb, '{"email_format": true, "unique": true}'::jsonb, true),
        (batch1_id, 'phone_number', 'phone', 'phone', '{"format": "international"}'::jsonb, '{"phone_format": true}'::jsonb, false),
        (batch2_id, 'product_title', 'name', 'text', '{"trim": true}'::jsonb, '{"min_length": 1, "max_length": 200}'::jsonb, true),
        (batch2_id, 'price_usd', 'price', 'decimal', '{"currency_conversion": "USD_to_PYG"}'::jsonb, '{"min_value": 0}'::jsonb, true);

    -- Create sample processing logs
    INSERT INTO public.migration_processing_logs (batch_id, record_index, operation_type, status, processing_details)
    VALUES 
        (batch1_id, 1, 'record_validation', 'passed'::public.validation_result, '{"validation_time_ms": 45}'::jsonb),
        (batch1_id, 2, 'data_transformation', 'passed'::public.validation_result, '{"transformation_time_ms": 32}'::jsonb),
        (batch1_id, 3, 'record_insertion', 'failed'::public.validation_result, '{"error_code": "DUPLICATE_KEY", "retry_count": 2}'::jsonb);

    -- Create sample validation errors
    INSERT INTO public.validation_errors (batch_id, record_index, field_name, error_type, error_message, suggested_fix)
    VALUES 
        (batch1_id, 150, 'email', 'format_error', 'Invalid email format: missing @ symbol', 'Add @ symbol between username and domain'),
        (batch1_id, 234, 'phone', 'validation_error', 'Phone number contains invalid characters', 'Remove non-numeric characters except + and -'),
        (batch1_id, 567, 'full_name', 'required_field', 'Customer name cannot be empty', 'Provide a default name or mark record for manual review');

    -- Create sample metrics
    INSERT INTO public.migration_metrics (batch_id, metric_name, metric_value, metric_unit)
    VALUES 
        (batch1_id, 'records_per_second', 15.7, 'rps'),
        (batch1_id, 'memory_usage_peak', 256.8, 'MB'),
        (batch1_id, 'cpu_usage_average', 45.2, 'percent'),
        (batch1_id, 'error_rate', 0.625, 'percent');

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Mock data creation failed: %', SQLERRM;
END $$;