-- Location: supabase/migrations/20251026201307_contact_management_kardex.sql
-- Schema Analysis: Building upon existing user_profiles and companies tables
-- Integration Type: NEW_MODULE - Contact management with kardex functionality
-- Dependencies: user_profiles, companies tables

-- 1. Create custom types for contact management
CREATE TYPE public.contact_type AS ENUM ('client', 'supplier', 'prospect', 'partner', 'employee');
CREATE TYPE public.contact_status AS ENUM ('active', 'inactive', 'suspended', 'archived');
CREATE TYPE public.transaction_type AS ENUM ('invoice', 'payment', 'purchase', 'credit_note', 'debit_note', 'activity', 'meeting', 'call', 'email');
CREATE TYPE public.transaction_status AS ENUM ('pending', 'completed', 'cancelled', 'overdue', 'partial');
CREATE TYPE public.payment_terms AS ENUM ('cash', 'net_15', 'net_30', 'net_45', 'net_60', 'net_90');

-- 2. Create contacts table
CREATE TABLE public.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    
    -- Basic contact information
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE,
    phone TEXT,
    mobile TEXT,
    
    -- Business information
    contact_type public.contact_type DEFAULT 'client'::public.contact_type,
    status public.contact_status DEFAULT 'active'::public.contact_status,
    company_name TEXT,
    position TEXT,
    department TEXT,
    
    -- Address information
    address_line_1 TEXT,
    address_line_2 TEXT,
    city TEXT,
    state TEXT,
    postal_code TEXT,
    country TEXT DEFAULT 'Paraguay',
    
    -- Business details
    tax_id TEXT, -- RUC or CI
    payment_terms public.payment_terms DEFAULT 'net_30'::public.payment_terms,
    credit_limit DECIMAL(15,2) DEFAULT 0.00,
    current_balance DECIMAL(15,2) DEFAULT 0.00,
    
    -- Relationship management
    assigned_to UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    relationship_score INTEGER DEFAULT 50 CHECK (relationship_score >= 0 AND relationship_score <= 100),
    last_activity_date TIMESTAMPTZ,
    
    -- Notes and additional info
    notes TEXT,
    tags TEXT[],
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create contact transactions table (Kardex)
CREATE TABLE public.contact_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    
    -- Transaction details
    transaction_type public.transaction_type NOT NULL,
    transaction_status public.transaction_status DEFAULT 'pending'::public.transaction_status,
    reference_number TEXT,
    
    -- Financial information
    amount DECIMAL(15,2) DEFAULT 0.00,
    balance_after DECIMAL(15,2) DEFAULT 0.00,
    currency TEXT DEFAULT 'PYG',
    
    -- Document references
    invoice_number TEXT,
    document_url TEXT,
    sifen_de_id UUID REFERENCES public.sifen_de(id) ON DELETE SET NULL,
    
    -- Description and details
    description TEXT NOT NULL,
    notes TEXT,
    
    -- Timeline and status
    transaction_date DATE DEFAULT CURRENT_DATE,
    due_date DATE,
    paid_date DATE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create contact activities table (Non-financial interactions)
CREATE TABLE public.contact_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    
    -- Activity details
    activity_type TEXT NOT NULL, -- 'meeting', 'call', 'email', 'visit', 'followup'
    subject TEXT NOT NULL,
    description TEXT,
    outcome TEXT,
    
    -- Scheduling
    activity_date TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER,
    location TEXT,
    
    -- Follow-up management
    requires_followup BOOLEAN DEFAULT false,
    followup_date DATE,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Create contact documents table
CREATE TABLE public.contact_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE,
    uploaded_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    
    -- Document information
    document_name TEXT NOT NULL,
    document_type TEXT, -- 'contract', 'invoice', 'receipt', 'identification', 'other'
    file_path TEXT, -- Supabase storage path
    file_size INTEGER,
    mime_type TEXT,
    
    -- Document metadata
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    expiry_date DATE,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 6. Create indexes for performance
CREATE INDEX idx_contacts_company_id ON public.contacts(company_id);
CREATE INDEX idx_contacts_created_by ON public.contacts(created_by);
CREATE INDEX idx_contacts_assigned_to ON public.contacts(assigned_to);
CREATE INDEX idx_contacts_type ON public.contacts(contact_type);
CREATE INDEX idx_contacts_status ON public.contacts(status);
CREATE INDEX idx_contacts_email ON public.contacts(email);
CREATE INDEX idx_contacts_tax_id ON public.contacts(tax_id);

CREATE INDEX idx_contact_transactions_contact_id ON public.contact_transactions(contact_id);
CREATE INDEX idx_contact_transactions_created_by ON public.contact_transactions(created_by);
CREATE INDEX idx_contact_transactions_type ON public.contact_transactions(transaction_type);
CREATE INDEX idx_contact_transactions_status ON public.contact_transactions(transaction_status);
CREATE INDEX idx_contact_transactions_date ON public.contact_transactions(transaction_date);
CREATE INDEX idx_contact_transactions_reference ON public.contact_transactions(reference_number);

CREATE INDEX idx_contact_activities_contact_id ON public.contact_activities(contact_id);
CREATE INDEX idx_contact_activities_created_by ON public.contact_activities(created_by);
CREATE INDEX idx_contact_activities_date ON public.contact_activities(activity_date);
CREATE INDEX idx_contact_activities_type ON public.contact_activities(activity_type);

CREATE INDEX idx_contact_documents_contact_id ON public.contact_documents(contact_id);
CREATE INDEX idx_contact_documents_uploaded_by ON public.contact_documents(uploaded_by);

-- 7. Enable RLS on all tables
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_documents ENABLE ROW LEVEL SECURITY;

-- 8. Create RLS policies using Pattern 2 (Simple User Ownership)
-- Contacts - users can manage contacts in their companies
CREATE POLICY "users_manage_company_contacts"
ON public.contacts
FOR ALL
TO authenticated
USING (
    company_id IN (
        SELECT id FROM public.companies 
        WHERE owner_id = auth.uid()
    )
)
WITH CHECK (
    company_id IN (
        SELECT id FROM public.companies 
        WHERE owner_id = auth.uid()
    )
);

-- Contact Transactions - users can manage transactions for their company's contacts
CREATE POLICY "users_manage_company_contact_transactions"
ON public.contact_transactions
FOR ALL
TO authenticated
USING (
    contact_id IN (
        SELECT c.id FROM public.contacts c
        JOIN public.companies co ON c.company_id = co.id
        WHERE co.owner_id = auth.uid()
    )
)
WITH CHECK (
    contact_id IN (
        SELECT c.id FROM public.contacts c
        JOIN public.companies co ON c.company_id = co.id
        WHERE co.owner_id = auth.uid()
    )
);

-- Contact Activities - users can manage activities for their company's contacts
CREATE POLICY "users_manage_company_contact_activities"
ON public.contact_activities
FOR ALL
TO authenticated
USING (
    contact_id IN (
        SELECT c.id FROM public.contacts c
        JOIN public.companies co ON c.company_id = co.id
        WHERE co.owner_id = auth.uid()
    )
)
WITH CHECK (
    contact_id IN (
        SELECT c.id FROM public.contacts c
        JOIN public.companies co ON c.company_id = co.id
        WHERE co.owner_id = auth.uid()
    )
);

-- Contact Documents - users can manage documents for their company's contacts
CREATE POLICY "users_manage_company_contact_documents"
ON public.contact_documents
FOR ALL
TO authenticated
USING (
    contact_id IN (
        SELECT c.id FROM public.contacts c
        JOIN public.companies co ON c.company_id = co.id
        WHERE co.owner_id = auth.uid()
    )
)
WITH CHECK (
    contact_id IN (
        SELECT c.id FROM public.contacts c
        JOIN public.companies co ON c.company_id = co.id
        WHERE co.owner_id = auth.uid()
    )
);

-- 9. Create functions for contact balance calculation
CREATE OR REPLACE FUNCTION public.update_contact_balance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_balance DECIMAL(15,2);
BEGIN
    -- Calculate new balance based on transaction type
    SELECT COALESCE(SUM(
        CASE 
            WHEN transaction_type IN ('invoice', 'debit_note') THEN amount
            WHEN transaction_type IN ('payment', 'credit_note') THEN -amount
            ELSE 0
        END
    ), 0.00) INTO new_balance
    FROM public.contact_transactions 
    WHERE contact_id = NEW.contact_id
    AND transaction_status = 'completed'::public.transaction_status;
    
    -- Update contact balance
    UPDATE public.contacts 
    SET current_balance = new_balance,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.contact_id;
    
    -- Update balance_after in the transaction record
    NEW.balance_after = new_balance;
    
    RETURN NEW;
END;
$$;

-- Create trigger for balance updates
CREATE TRIGGER update_contact_balance_trigger
    AFTER INSERT OR UPDATE ON public.contact_transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_contact_balance();

-- 10. Create function to update last activity date
CREATE OR REPLACE FUNCTION public.update_contact_last_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.contacts 
    SET last_activity_date = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.contact_id;
    
    RETURN NEW;
END;
$$;

-- Create triggers for activity tracking
CREATE TRIGGER update_contact_last_activity_from_transactions
    AFTER INSERT ON public.contact_transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_contact_last_activity();

CREATE TRIGGER update_contact_last_activity_from_activities
    AFTER INSERT ON public.contact_activities
    FOR EACH ROW
    EXECUTE FUNCTION public.update_contact_last_activity();

-- 11. Mock data for testing
DO $$
DECLARE
    existing_company_id UUID;
    existing_user_id UUID;
    contact1_id UUID := gen_random_uuid();
    contact2_id UUID := gen_random_uuid();
    contact3_id UUID := gen_random_uuid();
BEGIN
    -- Get existing company and user for relationships
    SELECT id INTO existing_company_id FROM public.companies LIMIT 1;
    SELECT id INTO existing_user_id FROM public.user_profiles LIMIT 1;

    IF existing_company_id IS NOT NULL AND existing_user_id IS NOT NULL THEN
        -- Insert sample contacts
        INSERT INTO public.contacts (
            id, company_id, created_by, first_name, last_name, email, phone,
            contact_type, company_name, position, tax_id, payment_terms,
            credit_limit, assigned_to, relationship_score, address_line_1,
            city, country, notes
        ) VALUES
        (contact1_id, existing_company_id, existing_user_id,
         'María', 'González', 'maria.gonzalez@example.com', '0981-123456',
         'client'::public.contact_type, 'Importadora San José S.A.', 'Gerente de Compras',
         '80012345-7', 'net_30'::public.payment_terms, 50000000.00, existing_user_id, 85,
         'Av. España 1234', 'Asunción', 'Paraguay',
         'Cliente importante con historial de pagos puntuales'),
        
        (contact2_id, existing_company_id, existing_user_id,
         'Carlos', 'Rodríguez', 'carlos.rodriguez@supplier.com', '0971-987654',
         'supplier'::public.contact_type, 'Suministros Técnicos Ltda.', 'Representante de Ventas',
         '80087654-3', 'net_15'::public.payment_terms, 0.00, existing_user_id, 72,
         'Ruta Transchaco Km 15', 'Luque', 'Paraguay',
         'Proveedor confiable de materiales técnicos'),
        
        (contact3_id, existing_company_id, existing_user_id,
         'Ana', 'Benítez', 'ana.benitez@prospect.com', '0985-456789',
         'prospect'::public.contact_type, 'Comercial Nueva Era', 'Directora Comercial',
         '12345678-9', 'net_30'::public.payment_terms, 25000000.00, existing_user_id, 45,
         'Av. Mariscal López 567', 'Asunción', 'Paraguay',
         'Prospecto potencial para servicios de consultoría');

        -- Insert sample transactions (Kardex entries)
        INSERT INTO public.contact_transactions (
            contact_id, created_by, transaction_type, transaction_status,
            reference_number, amount, description, transaction_date, due_date
        ) VALUES
        (contact1_id, existing_user_id, 'invoice'::public.transaction_type, 'completed'::public.transaction_status,
         'FAC-001-2024', 5500000.00, 'Factura por servicios de consultoría empresarial', '2024-10-01', '2024-10-31'),
        
        (contact1_id, existing_user_id, 'payment'::public.transaction_type, 'completed'::public.transaction_status,
         'PAG-001-2024', 5500000.00, 'Pago recibido por factura FAC-001-2024', '2024-10-25', NULL),
        
        (contact1_id, existing_user_id, 'invoice'::public.transaction_type, 'pending'::public.transaction_status,
         'FAC-002-2024', 3200000.00, 'Factura por desarrollo de software', '2024-10-15', '2024-11-14'),
        
        (contact2_id, existing_user_id, 'purchase'::public.transaction_type, 'completed'::public.transaction_status,
         'COMP-001-2024', 1850000.00, 'Compra de equipos de oficina', '2024-10-10', '2024-10-25'),
        
        (contact3_id, existing_user_id, 'activity'::public.transaction_type, 'completed'::public.transaction_status,
         'ACT-001-2024', 0.00, 'Reunión inicial de prospección', '2024-10-20', NULL);

        -- Insert sample activities
        INSERT INTO public.contact_activities (
            contact_id, created_by, activity_type, subject, description,
            activity_date, duration_minutes, outcome, requires_followup, followup_date
        ) VALUES
        (contact1_id, existing_user_id, 'meeting', 'Reunión de seguimiento de proyecto',
         'Revisión de avances del proyecto de consultoría empresarial',
         '2024-10-22 10:00:00', 90, 'Proyecto en buen avance, cliente satisfecho', true, '2024-11-05'),
        
        (contact1_id, existing_user_id, 'call', 'Llamada de confirmación de pago',
         'Confirmación de recepción de pago de factura FAC-001-2024',
         '2024-10-25 14:30:00', 15, 'Pago confirmado, relación comercial fortalecida', false, NULL),
        
        (contact2_id, existing_user_id, 'email', 'Solicitud de cotización',
         'Envío de solicitud de cotización para nuevos equipos',
         '2024-10-18 09:15:00', 5, 'Cotización recibida dentro del presupuesto', true, '2024-10-30'),
        
        (contact3_id, existing_user_id, 'meeting', 'Presentación de servicios',
         'Presentación inicial de servicios de la empresa al prospecto',
         '2024-10-20 15:00:00', 120, 'Interés moderado, requiere propuesta formal', true, '2024-11-01');
    END IF;
END $$;