-- Add mock data for SIFEN Electronic Invoicing system
-- This migration adds sample data to test the integration

-- Add sample data with pre-defined UUIDs for consistent testing
DO $$
DECLARE
  user_id_1 uuid := '12345678-1234-5678-9000-000000000001';
  user_id_2 uuid := '12345678-1234-5678-9000-000000000002';
  company_id_1 uuid := 'c0000000-0000-0000-0000-000000000001';
  company_id_2 uuid := 'c0000000-0000-0000-0000-000000000002';
  company_id_3 uuid := 'c0000000-0000-0000-0000-000000000003';
BEGIN
  -- Insert test users into auth.users with minimal required columns
  -- Only use columns that are guaranteed to exist in Supabase auth schema
  INSERT INTO auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin
  ) VALUES 
  (
    user_id_1,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'admin@demo.com',
    crypt('password123', gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Admin Demo"}',
    false
  ),
  (
    user_id_2,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated', 
    'user@empresa.com',
    crypt('password123', gen_salt('bf')),
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Usuario Empresa"}',
    false
  )
  ON CONFLICT (id) DO NOTHING;

  -- Insert corresponding user profiles
  INSERT INTO public.user_profiles (id, email, full_name, role) VALUES
  (user_id_1, 'admin@demo.com', 'Admin Demo', 'admin'),
  (user_id_2, 'user@empresa.com', 'Usuario Empresa', 'member')
  ON CONFLICT (id) DO NOTHING;

  -- Insert sample companies
  INSERT INTO public.companies (id, name, ruc, razon_social, owner_id) VALUES
  (company_id_1, 'Empresa Demo S.A.', '80012345-7', 'Empresa Demo Sociedad Anónima', user_id_1),
  (company_id_2, 'Comercial Paraguay S.R.L.', '80098765-4', 'Comercial Paraguay Sociedad de Responsabilidad Limitada', user_id_1),
  (company_id_3, 'Servicios Integrados S.A.', '80055511-1', 'Servicios Integrados Sociedad Anónima', user_id_2)
  ON CONFLICT (id) DO NOTHING;

  -- Insert SIFEN parameters for companies
  -- Remove ON CONFLICT as empresa_id is not unique
  INSERT INTO public.sifen_parametros (
    empresa_id,
    ambiente,
    endpoint_envio,
    endpoint_consulta,
    ruc,
    razon_social,
    timbrado,
    vigencia_ini,
    vigencia_fin,
    tipo_contribuyente,
    tipo_emision,
    csc,
    is_active
  ) 
  SELECT 
    company_id_1,
    'test'::sifen_ambiente,
    'https://sifen-test.set.gov.py/de/ws/async/recibe.wsdl',
    'https://sifen-test.set.gov.py/de/ws/consultas/consulta.wsdl',
    '80012345-7',
    'Empresa Demo Sociedad Anónima',
    '12345678',
    '2024-01-01',
    '2024-12-31',
    'persona_juridica'::sifen_tipo_contribuyente,
    'async'::sifen_tipo_emision,
    'ABCD1234567890EFGH',
    true
  WHERE NOT EXISTS (SELECT 1 FROM public.sifen_parametros WHERE empresa_id = company_id_1);

  INSERT INTO public.sifen_parametros (
    empresa_id,
    ambiente,
    endpoint_envio,
    endpoint_consulta,
    ruc,
    razon_social,
    timbrado,
    vigencia_ini,
    vigencia_fin,
    tipo_contribuyente,
    tipo_emision,
    csc,
    is_active
  ) 
  SELECT 
    company_id_2,
    'test'::sifen_ambiente,
    'https://sifen-test.set.gov.py/de/ws/async/recibe.wsdl',
    'https://sifen-test.set.gov.py/de/ws/consultas/consulta.wsdl',
    '80098765-4',
    'Comercial Paraguay Sociedad de Responsabilidad Limitada',
    '87654321',
    '2024-01-01',
    '2024-12-31',
    'persona_juridica'::sifen_tipo_contribuyente,
    'sync'::sifen_tipo_emision,
    'XYZA9876543210BCDE',
    true
  WHERE NOT EXISTS (SELECT 1 FROM public.sifen_parametros WHERE empresa_id = company_id_2);

  INSERT INTO public.sifen_parametros (
    empresa_id,
    ambiente,
    endpoint_envio,
    endpoint_consulta,
    ruc,
    razon_social,
    timbrado,
    vigencia_ini,
    vigencia_fin,
    tipo_contribuyente,
    tipo_emision,
    csc,
    is_active
  ) 
  SELECT 
    company_id_3,
    'test'::sifen_ambiente,
    'https://sifen-test.set.gov.py/de/ws/async/recibe.wsdl',
    'https://sifen-test.set.gov.py/de/ws/consultas/consulta.wsdl',
    '80055511-1',
    'Servicios Integrados Sociedad Anónima',
    '11223344',
    '2024-01-01',
    '2024-12-31',
    'persona_juridica'::sifen_tipo_contribuyente,
    'async'::sifen_tipo_emision,
    'MNOP5555111122334',
    true
  WHERE NOT EXISTS (SELECT 1 FROM public.sifen_parametros WHERE empresa_id = company_id_3);

  -- Insert sample electronic documents (DE)
  INSERT INTO public.sifen_de (
    empresa_id,
    json_origen,
    xml_generado,
    cdc,
    qr,
    estado_local,
    estado_set,
    tipo_doc,
    receptor_nombre,
    receptor_ruc,
    total,
    fecha_emision,
    nro_proceso
  ) VALUES
  (
    company_id_1,
    '{"cliente": {"nombre": "Juan Pérez", "ruc": "12345678-9"}, "items": [{"descripcion": "Servicio de consultoría", "cantidad": 1, "precio": 500000}]}',
    '<DE>Sample XML content for document 1</DE>',
    '01012024001001001000012345678901234567890123',
    'QR_CODE_DATA_1',
    'generado'::sifen_estado_local,
    'aprobado'::sifen_estado_set,
    'factura_electronica'::sifen_tipo_documento,
    'Juan Pérez',
    '12345678-9',
    500000.00,
    NOW() - INTERVAL '5 days',
    'PROC2024001'
  ),
  (
    company_id_1,
    '{"cliente": {"nombre": "María González", "ruc": "98765432-1"}, "items": [{"descripcion": "Producto A", "cantidad": 2, "precio": 150000}]}',
    '<DE>Sample XML content for document 2</DE>',
    '01012024001001002000098765432101234567890123',
    'QR_CODE_DATA_2',
    'enviado'::sifen_estado_local,
    'pendiente'::sifen_estado_set,
    'factura_electronica'::sifen_tipo_documento,
    'María González',
    '98765432-1',
    300000.00,
    NOW() - INTERVAL '3 days',
    'PROC2024002'
  ),
  (
    company_id_2,
    '{"cliente": {"nombre": "Carlos Silva", "ruc": "11111111-1"}, "items": [{"descripcion": "Nota de crédito", "cantidad": 1, "precio": -50000}]}',
    '<DE>Sample XML content for credit note</DE>',
    '01012024002001001000011111111101234567890123',
    'QR_CODE_DATA_3',
    'firmado'::sifen_estado_local,
    'aprobado'::sifen_estado_set,
    'nota_credito'::sifen_tipo_documento,
    'Carlos Silva',
    '11111111-1',
    -50000.00,
    NOW() - INTERVAL '2 days',
    'PROC2024003'
  ),
  (
    company_id_1,
    '{"cliente": {"nombre": "Ana López", "ruc": "22222222-2"}, "items": [{"descripcion": "Servicio técnico", "cantidad": 1, "precio": 750000}]}',
    NULL,
    NULL,
    NULL,
    'borrador'::sifen_estado_local,
    'pendiente'::sifen_estado_set,
    'factura_electronica'::sifen_tipo_documento,
    'Ana López',
    '22222222-2',
    750000.00,
    NOW() - INTERVAL '1 day',
    NULL
  ),
  (
    company_id_3,
    '{"cliente": {"nombre": "Roberto Martínez", "ruc": "33333333-3"}, "items": [{"descripcion": "Consultoría IT", "cantidad": 8, "precio": 125000}]}',
    '<DE>Sample XML content for document 5</DE>',
    '01012024003001001000033333333301234567890123',
    'QR_CODE_DATA_5',
    'procesado'::sifen_estado_local,
    'rechazado'::sifen_estado_set,
    'factura_electronica'::sifen_tipo_documento,
    'Roberto Martínez',
    '33333333-3',
    1000000.00,
    NOW() - INTERVAL '1 day',
    'PROC2024005'
  )
  ON CONFLICT (cdc) DO NOTHING;

  -- Insert sample batch records
  INSERT INTO public.sifen_lote (
    empresa_id,
    identificador_lote,
    cantidad,
    estado,
    fecha_envio,
    nro_proceso
  ) VALUES
  (
    company_id_1,
    'LOTE2024001',
    2,
    'procesado'::sifen_estado_lote,
    NOW() - INTERVAL '3 days',
    'PROC_LOTE_001'
  ),
  (
    company_id_2,
    'LOTE2024002',
    1,
    'procesado'::sifen_estado_lote,
    NOW() - INTERVAL '2 days',
    'PROC_LOTE_002'
  )
  ON CONFLICT (identificador_lote) DO NOTHING;

  -- Insert sample activity logs (no ON CONFLICT needed as no unique constraints)
  INSERT INTO public.sifen_log (
    empresa_id,
    tipo,
    request_xml,
    response_xml,
    status_code,
    fecha
  ) VALUES
  (
    company_id_1,
    'xml_generation',
    '<request>Generate XML for document</request>',
    '<response>XML generated successfully</response>',
    200,
    NOW() - INTERVAL '5 days'
  ),
  (
    company_id_1,
    'set_submission',
    '<request>Submit document to SET</request>',
    '<response>Document submitted successfully</response>',
    200,
    NOW() - INTERVAL '4 days'
  ),
  (
    company_id_1,
    'status_consultation',
    '<request>Consult document status</request>',
    '<response>Document approved</response>',
    200,
    NOW() - INTERVAL '3 days'
  ),
  (
    company_id_2,
    'xml_generation',
    '<request>Generate XML for credit note</request>',
    '<response>XML generated successfully</response>',
    200,
    NOW() - INTERVAL '2 days'
  ),
  (
    company_id_3,
    'set_submission',
    '<request>Submit document to SET</request>',
    '<response>Document rejected - validation error</response>',
    400,
    NOW() - INTERVAL '1 day'
  );

END $$;

-- Refresh the database stats
ANALYZE;