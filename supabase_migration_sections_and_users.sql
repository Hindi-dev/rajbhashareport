-- ============================================================================
-- Rajbhasha QPR - Complete SQL Migration: 25 Office Sections & User Accounts
-- Office of the Principal Director of Audit (PDA), Railway, Mumbai
-- ============================================================================

-- 1. Enable pgcrypto for secure password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create the sections table if it doesn't already exist
CREATE TABLE IF NOT EXISTS public.sections (
    id SERIAL PRIMARY KEY,
    section_name VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure profiles has section_id foreign key
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS section_id INTEGER REFERENCES public.sections(id);

-- Enable RLS on sections
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated read sections" ON public.sections;
CREATE POLICY "Allow authenticated read sections" 
ON public.sections FOR SELECT 
TO authenticated 
USING (true);

DROP POLICY IF EXISTS "Allow Hindi Cell manage sections" ON public.sections;
CREATE POLICY "Allow Hindi Cell manage sections" 
ON public.sections FOR ALL 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'HINDI_CELL'
    )
);

-- 3. Populate All 25 Official Sections (from Excel file)
TRUNCATE TABLE public.sections RESTART IDENTITY CASCADE;

INSERT INTO public.sections (id, section_name) VALUES
    (1, 'एसएओ/प्रशासन'),
    (2, 'एसएओ/बुक्सवबजट'),
    (3, 'एसएओ/समन्वय'),
    (4, 'एसएओ/रिपोर्ट'),
    (5, 'एसएओ/आंतरिकनमूनालेखापरीक्षा'),
    (6, 'एसएओ/स्थापनावव्यय'),
    (7, 'एसएओ/भंडार'),
    (8, 'एसएओ/ईडीपी'),
    (9, 'एसएओ/निरीक्षण'),
    (10, 'एसएओ/एमआरवीसी'),
    (11, 'एसएओ/सवनि-I'),
    (12, 'एसएओ/सवनि-II'),
    (13, 'एसएओ/यातायात दावा सहित'),
    (14, 'एसएओ-I, मुंबईसेंट्रलमंडल'),
    (15, 'एसएओ/कावभ'),
    (16, 'एसएओ/प्रशिक्षण'),
    (17, 'एसएओ-I/वड़ोदरा मंडल'),
    (18, 'एसएओ-I/अहमदाबाद'),
    (19, 'एसएओ-I/सवनि/अहमदाबाद'),
    (20, 'एसएओ-II/अहमदाबाद मंडल'),
    (21, 'एसएओ/राजकोट मंडल'),
    (22, 'एसएओ/भावनगर'),
    (23, 'एसएओ-I/रतलाम मंडल'),
    (24, 'एसएओ-II/रतलाम मंडल'),
    (25, 'एसएओ/अजमेर यातायात');

-- Reset sequence to continue after highest id
SELECT setval(pg_get_serial_sequence('public.sections', 'id'), COALESCE(MAX(id), 1)) FROM public.sections;


-- ============================================================================
-- 4. Helper Function: Create or Update Supabase User & Profile
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_or_update_user(
    p_email TEXT,
    p_password TEXT,
    p_full_name TEXT,
    p_role public.user_role,
    p_section_id INTEGER,
    p_section_name TEXT,
    p_designation TEXT,
    p_phone TEXT
) RETURNS UUID AS $$
DECLARE
    v_user_id UUID;
BEGIN
    SELECT id INTO v_user_id FROM auth.users WHERE email = LOWER(TRIM(p_email));

    IF v_user_id IS NULL THEN
        v_user_id := gen_random_uuid();
        INSERT INTO auth.users (
            id, instance_id, email, encrypted_password, email_confirmed_at,
            raw_app_meta_data, raw_user_meta_data, created_at, updated_at, aud, role
        ) VALUES (
            v_user_id, '00000000-0000-0000-0000-000000000000',
            LOWER(TRIM(p_email)), crypt(p_password, gen_salt('bf')), NOW(),
            '{"provider":"email","providers":["email"]}',
            jsonb_build_object('full_name', p_full_name),
            NOW(), NOW(), 'authenticated', 'authenticated'
        );
    ELSE
        UPDATE auth.users 
        SET encrypted_password = crypt(p_password, gen_salt('bf')),
            updated_at = NOW()
        WHERE id = v_user_id;
    END IF;

    INSERT INTO public.profiles (
        id, email, full_name, role, section_id, section_name, designation, phone, updated_at
    ) VALUES (
        v_user_id, LOWER(TRIM(p_email)), p_full_name, p_role, p_section_id,
        p_section_name, p_designation, p_phone, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        role = EXCLUDED.role,
        section_id = EXCLUDED.section_id,
        section_name = EXCLUDED.section_name,
        designation = EXCLUDED.designation,
        phone = EXCLUDED.phone,
        updated_at = NOW();

    RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ============================================================================
-- 5. GENERATE SUPERADMIN & OFFICERS
-- ============================================================================

-- Superadmin: Hindi Cell (वरिष्ठ अनुवाद अधिकारी)
SELECT public.create_or_update_user(
    'superadmin@railway.gov.in',
    'Admin@2026',
    'श्री भारत भूषण (वरिष्ठ अनुवाद अधिकारी)',
    'HINDI_CELL',
    NULL,
    'हिंदी प्रकोष्ठ / राजभाषा विभाग',
    'वरिष्ठ अनुवाद अधिकारी (STO) / Super Admin',
    '022-22007788'
);

-- AAO: Assistant Audit Officer
SELECT public.create_or_update_user(
    'aao@railway.gov.in',
    'Aao@2026',
    'श्री सुनील शर्मा (AAO)',
    'AAO',
    NULL,
    'सभी अनुभाग',
    'सहायक लेखापरीक्षा अधिकारी',
    '022-22003344'
);

-- SAO: Senior Audit Officer
SELECT public.create_or_update_user(
    'sao@railway.gov.in',
    'Sao@2026',
    'श्री अनिल मेहता (SAO)',
    'SAO',
    NULL,
    'सभी अनुभाग',
    'वरिष्ठ लेखापरीक्षा अधिकारी',
    '022-22005566'
);

-- Section 1: एसएओ/प्रशासन
SELECT public.create_or_update_user(
    'deo.admin@railway.gov.in',
    'Section@2026',
    'श्री राजेश कुमार (DEO प्रशासन)',
    'DEO',
    1,
    'एसएओ/प्रशासन',
    'DEO / एसएओ/प्रशासन',
    '022-22001101'
);

-- ============================================================================
-- 6. VERIFICATION QUERY
-- ============================================================================
SELECT id, section_name FROM public.sections ORDER BY id;
