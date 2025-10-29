-- Location: supabase/migrations/20241025214102_sifen_electronic_invoicing.sql
-- SIFEN v150 Electronic Invoicing Module for Paraguay
-- Integration Type: Complete SIFEN electronic invoicing system
-- Dependencies: Creates multi-tenant SIFEN infrastructure

-- 1. Types and Enums
CREATE TYPE public.sifen_ambiente AS ENUM ('test', 'prod');
CREATE TYPE public.sifen_tipo_emision AS ENUM ('sync', 'async');
CREATE TYPE public.sifen_tipo_contribuyente AS ENUM ('persona_fisica', 'persona_juridica');
CREATE TYPE public.sifen_estado_local AS ENUM ('borrador', 'generado', 'firmado', 'enviado', 'procesado');
CREATE TYPE public.sifen_estado_set AS ENUM ('pendiente', 'aprobado', 'rechazado', 'cancelado');
CREATE TYPE public.sifen_tipo_documento AS ENUM ('factura_electronica', 'nota_credito', 'nota_debito', 'factura_exportacion');
CREATE TYPE public.sifen_tipo_evento AS ENUM ('cancelacion', 'nota_credito', 'nominacion', 'anulacion');
CREATE TYPE public.sifen_estado_lote AS ENUM ('pendiente', 'enviado', 'procesado', 'error');

-- 2. Core Tables

-- User profiles for multi-tenant system
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT DEFAULT 'member',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Companies/Tenants
CREATE TABLE public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    ruc TEXT NOT NULL UNIQUE,
    razon_social TEXT NOT NULL,  
    owner_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- SIFEN Parameters per company
CREATE TABLE public.sifen_parametros (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    ambiente public.sifen_ambiente DEFAULT 'test'::public.sifen_ambiente,
    endpoint_envio TEXT NOT NULL,
    endpoint_consulta TEXT NOT NULL,
    cert_p12 BYTEA,
    cert_pass TEXT,
    csc TEXT NOT NULL,
    timbrado TEXT NOT NULL,
    vigencia_ini DATE NOT NULL,
    vigencia_fin DATE NOT NULL,
    ruc TEXT NOT NULL,
    razon_social TEXT NOT NULL,
    tipo_emision public.sifen_tipo_emision DEFAULT 'async'::public.sifen_tipo_emision,
    tipo_contribuyente public.sifen_tipo_contribuyente DEFAULT 'persona_juridica'::public.sifen_tipo_contribuyente,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Electronic Documents (DE)
CREATE TABLE public.sifen_de (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    json_origen JSONB NOT NULL,
    xml_generado TEXT,
    cdc TEXT UNIQUE,
    qr TEXT,
    lote_id UUID,
    kude_pdf BYTEA,
    estado_local public.sifen_estado_local DEFAULT 'borrador'::public.sifen_estado_local,
    estado_set public.sifen_estado_set DEFAULT 'pendiente'::public.sifen_estado_set,
    nro_proceso TEXT,
    respuesta_set JSONB,
    fecha_emision TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(12,2),
    receptor_ruc TEXT,
    receptor_nombre TEXT,
    tipo_doc public.sifen_tipo_documento DEFAULT 'factura_electronica'::public.sifen_tipo_documento,
    evento_id UUID,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Events (Cancelations, Credit Notes, etc.)
CREATE TABLE public.sifen_evento (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    de_id UUID REFERENCES public.sifen_de(id) ON DELETE CASCADE,
    tipo_evento public.sifen_tipo_evento NOT NULL,
    xml_evento TEXT,
    respuesta_set JSONB,
    fecha_envio TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Batch processing
CREATE TABLE public.sifen_lote (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    identificador_lote TEXT NOT NULL UNIQUE,
    cantidad INTEGER DEFAULT 0,
    estado public.sifen_estado_lote DEFAULT 'pendiente'::public.sifen_estado_lote,
    nro_proceso TEXT,
    respuesta_set JSONB,
    fecha_envio TIMESTAMPTZ,
    fecha_actualizacion TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Activity logs
CREATE TABLE public.sifen_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    tipo TEXT NOT NULL,
    request_xml TEXT,
    response_xml TEXT,
    status_code INTEGER,
    fecha TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Add foreign key relationships
ALTER TABLE public.sifen_de 
ADD CONSTRAINT fk_sifen_de_lote 
FOREIGN KEY (lote_id) REFERENCES public.sifen_lote(id) ON DELETE SET NULL;

ALTER TABLE public.sifen_de 
ADD CONSTRAINT fk_sifen_de_evento 
FOREIGN KEY (evento_id) REFERENCES public.sifen_evento(id) ON DELETE SET NULL;

-- 4. Indexes for performance
CREATE INDEX idx_sifen_parametros_empresa_id ON public.sifen_parametros(empresa_id);
CREATE INDEX idx_sifen_de_empresa_id ON public.sifen_de(empresa_id);
CREATE INDEX idx_sifen_de_estado_local ON public.sifen_de(estado_local);
CREATE INDEX idx_sifen_de_estado_set ON public.sifen_de(estado_set);
CREATE INDEX idx_sifen_de_cdc ON public.sifen_de(cdc) WHERE cdc IS NOT NULL;
CREATE INDEX idx_sifen_de_fecha_emision ON public.sifen_de(fecha_emision);
CREATE INDEX idx_sifen_evento_de_id ON public.sifen_evento(de_id);
CREATE INDEX idx_sifen_lote_empresa_id ON public.sifen_lote(empresa_id);
CREATE INDEX idx_sifen_lote_estado ON public.sifen_lote(estado);
CREATE INDEX idx_sifen_log_empresa_id ON public.sifen_log(empresa_id);
CREATE INDEX idx_sifen_log_fecha ON public.sifen_log(fecha);
CREATE INDEX idx_user_profiles_email ON public.user_profiles(email);
CREATE INDEX idx_companies_owner_id ON public.companies(owner_id);
CREATE INDEX idx_companies_ruc ON public.companies(ruc);

-- 5. Functions for CDC generation and XML processing
CREATE OR REPLACE FUNCTION public.generate_sifen_cdc(
    establecimiento TEXT,
    punto_expedicion TEXT,
    numero_documento TEXT,
    tipo_documento INTEGER,
    fecha_emision DATE
) RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $func$
DECLARE
    dv INTEGER;
    cdc_base TEXT;
    cdc_completo TEXT;
BEGIN
    -- Generate base CDC (44 digits without DV)
    cdc_base := LPAD(establecimiento, 3, '0') ||
                LPAD(punto_expedicion, 3, '0') ||
                LPAD(numero_documento, 7, '0') ||
                LPAD(tipo_documento::TEXT, 2, '0') ||
                TO_CHAR(fecha_emision, 'YYYYMMDD') ||
                LPAD(EXTRACT(EPOCH FROM NOW())::INTEGER::TEXT, 8, '0') ||
                LPAD((RANDOM() * 999999)::INTEGER::TEXT, 6, '0') ||
                LPAD((RANDOM() * 99999)::INTEGER::TEXT, 5, '0');
    
    -- Calculate verification digit (simple mod 11)
    dv := 11 - (
        (SUBSTRING(cdc_base, 1, 1)::INTEGER * 2 +
         SUBSTRING(cdc_base, 2, 1)::INTEGER * 3 +
         SUBSTRING(cdc_base, 3, 1)::INTEGER * 4 +
         SUBSTRING(cdc_base, 4, 1)::INTEGER * 5 +
         SUBSTRING(cdc_base, 5, 1)::INTEGER * 6 +
         SUBSTRING(cdc_base, 6, 1)::INTEGER * 7 +
         SUBSTRING(cdc_base, 7, 1)::INTEGER * 2 +
         SUBSTRING(cdc_base, 8, 1)::INTEGER * 3) % 11
    );
    
    IF dv = 10 THEN dv := 0; END IF;
    IF dv = 11 THEN dv := 1; END IF;
    
    cdc_completo := cdc_base || dv::TEXT;
    
    RETURN cdc_completo;
END;
$func$;

CREATE OR REPLACE FUNCTION public.generate_sifen_qr(
    cdc TEXT,
    csc TEXT
) RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $func$
DECLARE
    qr_url TEXT;
BEGIN
    -- Generate QR URL pointing to SET verification system
    qr_url := 'https://ekuatia.set.gov.py/consultas/qr?nVersion=150&cdc=' || cdc || '&csc=' || csc;
    
    RETURN qr_url;
END;
$func$;

-- 6. Automatic profile creation trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $trigger$
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name, role)
    VALUES (
        NEW.id, 
        NEW.email, 
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'role', 'member')
    );
    RETURN NEW;
END;
$trigger$;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7. Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sifen_parametros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sifen_de ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sifen_evento ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sifen_lote ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sifen_log ENABLE ROW LEVEL SECURITY;

-- 8. RLS Policies

-- Pattern 1: Core user table
CREATE POLICY "users_manage_own_user_profiles"
ON public.user_profiles
FOR ALL
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Pattern 2: Simple user ownership for companies
CREATE POLICY "users_manage_own_companies"
ON public.companies
FOR ALL
TO authenticated
USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());

-- Company-based access for SIFEN tables
CREATE OR REPLACE FUNCTION public.user_owns_company(company_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $policy$
SELECT EXISTS (
    SELECT 1 FROM public.companies c
    WHERE c.id = company_uuid AND c.owner_id = auth.uid()
)
$policy$;

CREATE POLICY "users_manage_company_sifen_parametros"
ON public.sifen_parametros
FOR ALL
TO authenticated
USING (public.user_owns_company(empresa_id))
WITH CHECK (public.user_owns_company(empresa_id));

CREATE POLICY "users_manage_company_sifen_de"
ON public.sifen_de
FOR ALL
TO authenticated
USING (public.user_owns_company(empresa_id))
WITH CHECK (public.user_owns_company(empresa_id));

CREATE POLICY "users_manage_company_sifen_lote"
ON public.sifen_lote
FOR ALL
TO authenticated
USING (public.user_owns_company(empresa_id))
WITH CHECK (public.user_owns_company(empresa_id));

CREATE POLICY "users_manage_company_sifen_log"
ON public.sifen_log
FOR ALL
TO authenticated
USING (public.user_owns_company(empresa_id))
WITH CHECK (public.user_owns_company(empresa_id));

-- Event access through DE ownership
CREATE OR REPLACE FUNCTION public.user_owns_de_for_event(event_de_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $policy$
SELECT EXISTS (
    SELECT 1 FROM public.sifen_de de
    JOIN public.companies c ON de.empresa_id = c.id
    WHERE de.id = event_de_id AND c.owner_id = auth.uid()
)
$policy$;

CREATE POLICY "users_manage_de_events"
ON public.sifen_evento
FOR ALL
TO authenticated
USING (public.user_owns_de_for_event(de_id))
WITH CHECK (public.user_owns_de_for_event(de_id));

-- 9. Mock Data for Testing
DO $$
DECLARE
    admin_uuid UUID := gen_random_uuid();
    company_uuid UUID := gen_random_uuid();
    parametros_uuid UUID := gen_random_uuid();
    de_uuid UUID := gen_random_uuid();
    lote_uuid UUID := gen_random_uuid();
BEGIN
    -- Create auth user with complete structure
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES (
        admin_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'sifen@empresa.com.py', crypt('sifen123', gen_salt('bf', 10)), now(), now(), now(),
        '{"full_name": "Administrador SIFEN"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
        false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null
    );

    -- Create company
    INSERT INTO public.companies (id, name, ruc, razon_social, owner_id) VALUES
        (company_uuid, 'Empresa Demo SIFEN', '80012345-1', 'EMPRESA DEMO SIFEN S.A.', admin_uuid);

    -- Create SIFEN parameters
    INSERT INTO public.sifen_parametros (
        id, empresa_id, ambiente, endpoint_envio, endpoint_consulta, 
        csc, timbrado, vigencia_ini, vigencia_fin, ruc, razon_social
    ) VALUES (
        parametros_uuid, company_uuid, 'test', 
        import.meta.env.VITE_SIFEN_TEST_ENDPOINT || 'https://sifen-test.set.gov.py/de/ws/async/recibe.wsdl',
        import.meta.env.VITE_SIFEN_CONSUL_ENDPOINT || 'https://sifen-test.set.gov.py/de/ws/consultas/consulta.wsdl',
        'ABCD1234567890', '12345678', '2024-01-01', '2024-12-31', 
        '80012345-1', 'EMPRESA DEMO SIFEN S.A.'
    );

    -- Create batch
    INSERT INTO public.sifen_lote (id, empresa_id, identificador_lote, cantidad, estado) VALUES
        (lote_uuid, company_uuid, 'LOTE-001-2024', 1, 'pendiente');

    -- Create sample DE
    INSERT INTO public.sifen_de (
        id, empresa_id, lote_id, json_origen, cdc, estado_local, 
        total, receptor_ruc, receptor_nombre, tipo_doc
    ) VALUES (
        de_uuid, company_uuid, lote_uuid, 
        '{"establecimiento": "001", "punto_expedicion": "001", "numero": "0000001", "fecha": "2024-10-25"}'::jsonb,
        public.generate_sifen_cdc('001', '001', '0000001', 1, '2024-10-25'::DATE),
        'borrador', 150000.00, '12345678-9', 'Cliente Demo', 'factura_electronica'
    );

    -- Create sample log
    INSERT INTO public.sifen_log (empresa_id, tipo, status_code, fecha) VALUES
        (company_uuid, 'test_connection', 200, NOW());

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Error creating mock data: %', SQLERRM;
END $$;