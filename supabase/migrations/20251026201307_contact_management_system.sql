-- Location: supabase/migrations/20251026201307_contact_management_system.sql
-- Schema Analysis: Existing SIFEN system with user_profiles and companies tables
-- Integration Type: NEW MODULE - Contact Management System
-- Dependencies: user_profiles (existing table for user ownership)

-- 1. Contact Types
CREATE TYPE public.contact_type AS ENUM ('client', 'supplier', 'employee', 'lead', 'other');
CREATE TYPE public.contact_status AS ENUM ('active', 'inactive', 'archived');
CREATE TYPE public.interaction_type AS ENUM ('call', 'email', 'meeting', 'note', 'task', 'document', 'social_media');
CREATE TYPE public.interaction_status AS ENUM ('scheduled', 'completed', 'cancelled', 'pending');

-- 2. Core Contacts Table
CREATE TABLE public.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    contact_type public.contact_type DEFAULT 'client'::public.contact_type,
    status public.contact_status DEFAULT 'active'::public.contact_status,
    
    -- Personal Information
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    full_name TEXT GENERATED ALWAYS AS (first_name || ' ' || last_name) STORED,
    email TEXT,
    phone TEXT,
    mobile TEXT,
    
    -- Company Information
    company_name TEXT,
    job_title TEXT,
    department TEXT,
    
    -- Address Information
    street_address TEXT,
    city TEXT,
    state_province TEXT,
    postal_code TEXT,
    country TEXT DEFAULT 'Paraguay',
    
    -- Additional Information
    website TEXT,
    notes TEXT,
    tags TEXT[],
    
    -- Relationship Management
    assigned_to UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    source TEXT, -- Where the contact came from
    priority INTEGER DEFAULT 3, -- 1 = High, 2 = Medium, 3 = Low
    
    -- Financial Information (for clients/suppliers)
    credit_limit DECIMAL(12,2),
    payment_terms INTEGER, -- Days
    tax_id TEXT,
    
    -- Tracking
    last_interaction_date TIMESTAMPTZ,
    next_followup_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Contact Kardex (Interaction History)
CREATE TABLE public.contact_interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    
    -- Interaction Details
    interaction_type public.interaction_type NOT NULL,
    interaction_status public.interaction_status DEFAULT 'completed'::public.interaction_status,
    subject TEXT NOT NULL,
    description TEXT,
    
    -- Scheduling
    scheduled_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    duration_minutes INTEGER,
    
    -- Outcomes
    outcome TEXT,
    follow_up_required BOOLEAN DEFAULT false,
    follow_up_date TIMESTAMPTZ,
    
    -- Attachments/References
    document_urls TEXT[],
    reference_id UUID, -- Link to related records (orders, quotes, etc.)
    reference_type TEXT, -- Type of related record
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Contact Relationships (for tracking connections between contacts)
CREATE TABLE public.contact_relationships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    primary_contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE,
    related_contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE,
    relationship_type TEXT NOT NULL, -- 'manager', 'colleague', 'assistant', etc.
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    -- Prevent duplicate relationships
    UNIQUE(primary_contact_id, related_contact_id, relationship_type)
);

-- 5. Contact Tags (for better organization)
CREATE TABLE public.contact_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT DEFAULT '#3B82F6',
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    -- User-specific tags
    UNIQUE(user_id, name)
);

-- 6. Indexes for Performance
CREATE INDEX idx_contacts_user_id ON public.contacts(user_id);
CREATE INDEX idx_contacts_type ON public.contacts(contact_type);
CREATE INDEX idx_contacts_status ON public.contacts(status);
CREATE INDEX idx_contacts_email ON public.contacts(email);
CREATE INDEX idx_contacts_company ON public.contacts(company_name);
CREATE INDEX idx_contacts_assigned_to ON public.contacts(assigned_to);
CREATE INDEX idx_contacts_last_interaction ON public.contacts(last_interaction_date);
CREATE INDEX idx_contacts_next_followup ON public.contacts(next_followup_date);
CREATE INDEX idx_contacts_full_name ON public.contacts USING gin(to_tsvector('english', full_name));

CREATE INDEX idx_contact_interactions_contact_id ON public.contact_interactions(contact_id);
CREATE INDEX idx_contact_interactions_user_id ON public.contact_interactions(user_id);
CREATE INDEX idx_contact_interactions_type ON public.contact_interactions(interaction_type);
CREATE INDEX idx_contact_interactions_date ON public.contact_interactions(created_at);
CREATE INDEX idx_contact_interactions_scheduled ON public.contact_interactions(scheduled_at);

CREATE INDEX idx_contact_relationships_primary ON public.contact_relationships(primary_contact_id);
CREATE INDEX idx_contact_relationships_related ON public.contact_relationships(related_contact_id);

-- 7. Functions for Contact Management
CREATE OR REPLACE FUNCTION public.update_contact_last_interaction()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Update last interaction date when new interaction is completed
    IF NEW.interaction_status = 'completed'::public.interaction_status THEN
        UPDATE public.contacts 
        SET last_interaction_date = COALESCE(NEW.completed_at, NEW.created_at),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.contact_id;
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_contact_stats(contact_uuid UUID)
RETURNS TABLE(
    total_interactions BIGINT,
    last_interaction_date TIMESTAMPTZ,
    next_followup TIMESTAMPTZ,
    pending_tasks BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT 
    COUNT(ci.id) as total_interactions,
    MAX(ci.completed_at) as last_interaction_date,
    MIN(ci.follow_up_date) as next_followup,
    COUNT(CASE WHEN ci.follow_up_required = true AND ci.follow_up_date <= CURRENT_TIMESTAMP THEN 1 END) as pending_tasks
FROM public.contact_interactions ci
WHERE ci.contact_id = contact_uuid
  AND ci.interaction_status = 'completed'::public.interaction_status;
$$;

-- 8. Enable RLS
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_tags ENABLE ROW LEVEL SECURITY;

-- 9. RLS Policies (Pattern 2: Simple User Ownership)
CREATE POLICY "users_manage_own_contacts"
ON public.contacts
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_manage_own_contact_interactions"
ON public.contact_interactions
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_manage_own_contact_relationships"
ON public.contact_relationships
FOR ALL
TO authenticated
USING (
    primary_contact_id IN (
        SELECT id FROM public.contacts WHERE user_id = auth.uid()
    )
)
WITH CHECK (
    primary_contact_id IN (
        SELECT id FROM public.contacts WHERE user_id = auth.uid()
    )
);

CREATE POLICY "users_manage_own_contact_tags"
ON public.contact_tags
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 10. Triggers
CREATE TRIGGER update_contact_last_interaction_trigger
    AFTER INSERT OR UPDATE ON public.contact_interactions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_contact_last_interaction();

-- 11. Mock Data for Testing
DO $$
DECLARE
    user1_id UUID;
    user2_id UUID;
    contact1_id UUID := gen_random_uuid();
    contact2_id UUID := gen_random_uuid();
    contact3_id UUID := gen_random_uuid();
    tag1_id UUID := gen_random_uuid();
    tag2_id UUID := gen_random_uuid();
BEGIN
    -- Get existing users
    SELECT id INTO user1_id FROM public.user_profiles LIMIT 1;
    SELECT id INTO user2_id FROM public.user_profiles OFFSET 1 LIMIT 1;
    
    -- If no users exist, create a notice
    IF user1_id IS NULL THEN
        RAISE NOTICE 'No existing users found. Please create user profiles first.';
        RETURN;
    END IF;
    
    -- Create sample contacts
    INSERT INTO public.contacts (
        id, user_id, contact_type, first_name, last_name, email, phone, 
        company_name, job_title, street_address, city, status, priority,
        credit_limit, payment_terms, notes, tags
    ) VALUES 
        (contact1_id, user1_id, 'client'::public.contact_type, 'Maria', 'González', 
         'maria.gonzalez@empresa.com.py', '+595-21-123456', 'Comercial González S.A.',
         'Gerente de Compras', 'Av. Mariscal López 1234', 'Asunción', 
         'active'::public.contact_status, 1, 50000.00, 30,
         'Cliente prioritario con excelente historial de pagos',
         ARRAY['vip', 'cliente-frecuente']),
         
        (contact2_id, user1_id, 'supplier'::public.contact_type, 'Carlos', 'Mendoza',
         'carlos@proveedores.com.py', '+595-21-654321', 'Distribuidora Mendoza',
         'Director Comercial', 'Ruta Transchaco Km 15', 'San Lorenzo',
         'active'::public.contact_status, 2, 25000.00, 15,
         'Proveedor confiable de materiales de oficina',
         ARRAY['proveedor', 'materiales']),
         
        (contact3_id, user1_id, 'employee'::public.contact_type, 'Ana', 'Rodríguez',
         'ana.rodriguez@miempresa.com', '+595-21-789012', 'Mi Empresa S.A.',
         'Desarrolladora Senior', 'Oficina Central', 'Asunción',
         'active'::public.contact_status, 2, NULL, NULL,
         'Desarrolladora con 5 años de experiencia en React',
         ARRAY['equipo', 'desarrollo']);
    
    -- Create sample tags
    INSERT INTO public.contact_tags (id, user_id, name, color, description) VALUES
        (tag1_id, user1_id, 'VIP', '#DC2626', 'Clientes de alta prioridad'),
        (tag2_id, user1_id, 'Proveedor', '#059669', 'Proveedores activos');
    
    -- Create sample interactions (kardex entries)
    INSERT INTO public.contact_interactions (
        contact_id, user_id, interaction_type, subject, description,
        interaction_status, completed_at, outcome, follow_up_required, follow_up_date
    ) VALUES 
        (contact1_id, user1_id, 'call'::public.interaction_type, 
         'Seguimiento pedido #1234', 
         'Llamada para confirmar entrega del pedido y verificar satisfacción del cliente.',
         'completed'::public.interaction_status, 
         CURRENT_TIMESTAMP - INTERVAL '2 days',
         'Cliente satisfecho, confirmó recepción completa del pedido',
         true, CURRENT_TIMESTAMP + INTERVAL '1 week'),
         
        (contact1_id, user1_id, 'email'::public.interaction_type,
         'Propuesta comercial 2024',
         'Envío de nueva propuesta comercial con descuentos especiales para el próximo año.',
         'completed'::public.interaction_status,
         CURRENT_TIMESTAMP - INTERVAL '1 week',
         'Propuesta enviada, pendiente respuesta del cliente',
         true, CURRENT_TIMESTAMP + INTERVAL '3 days'),
         
        (contact2_id, user1_id, 'meeting'::public.interaction_type,
         'Reunión revisión de precios',
         'Reunión presencial para negociar nuevos precios y condiciones de pago.',
         'completed'::public.interaction_status,
         CURRENT_TIMESTAMP - INTERVAL '3 days',
         'Acordados nuevos precios, 15% de descuento en pedidos mayores a $10,000',
         false, NULL),
         
        (contact3_id, user1_id, 'note'::public.interaction_type,
         'Evaluación de desempeño',
         'Evaluación trimestral del desempeño laboral.',
         'completed'::public.interaction_status,
         CURRENT_TIMESTAMP - INTERVAL '5 days',
         'Desempeño excelente, recomendada para promoción',
         true, CURRENT_TIMESTAMP + INTERVAL '1 month');
    
    -- Create sample relationship
    INSERT INTO public.contact_relationships (primary_contact_id, related_contact_id, relationship_type, notes)
    VALUES (contact1_id, contact3_id, 'account_manager', 'Ana es la account manager asignada a María');

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Error creating mock data: %', SQLERRM;
END $$;