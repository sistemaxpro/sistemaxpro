-- Add Matrix User TI - soporte@sistemax.com.py
-- This migration adds the specific matrix user for IT support access

DO $$
DECLARE
    matrix_user_id UUID := gen_random_uuid();
BEGIN
    -- Add the matrix user to auth.users with all required fields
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
        is_super_admin,
        is_sso_user,
        is_anonymous,
        confirmation_token,
        confirmation_sent_at,
        recovery_token,
        recovery_sent_at,
        email_change_token_new,
        email_change,
        email_change_sent_at,
        email_change_token_current,
        email_change_confirm_status,
        reauthentication_token,
        reauthentication_sent_at,
        phone,
        phone_change,
        phone_change_token,
        phone_change_sent_at
    ) VALUES (
        matrix_user_id,
        '00000000-0000-0000-0000-000000000000',
        'authenticated',
        'authenticated',
        'soporte@sistemax.com.py',
        crypt('Armagedon123', gen_salt('bf')),
        NOW(),
        NOW(),
        NOW(),
        '{"provider":"email","providers":["email"]}',
        '{"full_name":"Matrix User TI","role":"admin"}',
        false,
        false,
        false,
        '',
        null,
        '',
        null,
        '',
        '',
        null,
        '',
        0,
        '',
        null,
        null,
        '',
        '',
        null
    )
    ON CONFLICT (email) DO UPDATE SET
        encrypted_password = EXCLUDED.encrypted_password,
        raw_user_meta_data = EXCLUDED.raw_user_meta_data,
        updated_at = NOW();

    -- Add corresponding user profile with admin role
    INSERT INTO public.user_profiles (
        id,
        email,
        full_name,
        role,
        created_at,
        updated_at
    ) VALUES (
        matrix_user_id,
        'soporte@sistemax.com.py',
        'Matrix User TI',
        'admin',
        NOW(),
        NOW()
    )
    ON CONFLICT (email) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        role = EXCLUDED.role,
        updated_at = NOW();

    -- Create a default company for the matrix user if needed
    INSERT INTO public.companies (
        id,
        name,
        ruc,
        razon_social,
        owner_id,
        created_at,
        updated_at
    ) VALUES (
        gen_random_uuid(),
        'SistemaX Support',
        '80000000-0',
        'SistemaX Technical Support Division',
        matrix_user_id,
        NOW(),
        NOW()
    )
    ON CONFLICT DO NOTHING;

    RAISE NOTICE 'Matrix user TI added successfully: soporte@sistemax.com.py';

EXCEPTION
    WHEN unique_violation THEN
        RAISE NOTICE 'User already exists, credentials updated';
    WHEN foreign_key_violation THEN
        RAISE NOTICE 'Foreign key error: %', SQLERRM;
    WHEN OTHERS THEN
        RAISE NOTICE 'Error adding matrix user: %', SQLERRM;
END $$;

-- Refresh the database stats
ANALYZE;