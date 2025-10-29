-- Location: supabase/migrations/20241026144806_saas_storage_setup.sql
-- Storage bucket for SaaS platform branding assets (logos, favicons)
-- Integration Type: Storage extension for branding files
-- Dependencies: platform_configurations table

-- Create storage bucket for platform branding assets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'platform-branding',
    'platform-branding', 
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/x-icon']
);

-- RLS Policy: Anyone can view branding assets (public bucket)
CREATE POLICY "public_can_view_branding_assets"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'platform-branding');

-- RLS Policy: Only authenticated users can upload branding assets  
CREATE POLICY "authenticated_users_upload_branding_assets"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'platform-branding'
    AND (storage.foldername(name))[1] IN (
        SELECT c.id::text FROM public.companies c WHERE c.owner_id = auth.uid()
    )
);

-- RLS Policy: Users can update their company branding assets
CREATE POLICY "users_update_own_branding_assets"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'platform-branding'
    AND (storage.foldername(name))[1] IN (
        SELECT c.id::text FROM public.companies c WHERE c.owner_id = auth.uid()
    )
)
WITH CHECK (
    bucket_id = 'platform-branding'
    AND (storage.foldername(name))[1] IN (
        SELECT c.id::text FROM public.companies c WHERE c.owner_id = auth.uid()
    )
);

-- RLS Policy: Users can delete their company branding assets
CREATE POLICY "users_delete_own_branding_assets"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'platform-branding'
    AND (storage.foldername(name))[1] IN (
        SELECT c.id::text FROM public.companies c WHERE c.owner_id = auth.uid()
    )
);