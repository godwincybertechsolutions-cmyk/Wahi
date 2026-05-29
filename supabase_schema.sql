-- SQL Schema for Wahi M-Pesa Microloans Application
-- This schema defines the database structure for profiles, statements, loans, and payments.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (Users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone_number TEXT NOT NULL UNIQUE,
  credit_limit NUMERIC(10, 2) DEFAULT 8000.00 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create Policies (Select and Update for everyone, or authenticated users/anon based on use case)
CREATE POLICY "Allow public read/write access to profiles"
  ON public.profiles FOR ALL
  USING (true)
  WITH CHECK (true);

-- 2. Statements Table (SMS or PDF Uploads)
CREATE TABLE IF NOT EXISTS public.statements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  statement_type TEXT NOT NULL CHECK (statement_type IN ('sms', 'file')),
  content TEXT, -- The pasted SMS text or uploaded file name
  suggested_limit NUMERIC(10, 2) NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('SMALL', 'MEDIUM', 'LARGE')),
  confidence NUMERIC(3, 2) NOT NULL,
  reasons TEXT[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.statements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read/write access to statements"
  ON public.statements FOR ALL
  USING (true)
  WITH CHECK (true);

-- 3. Loans Table
CREATE TABLE IF NOT EXISTS public.loans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('SMALL', 'MEDIUM', 'LARGE')),
  principal_amount NUMERIC(10, 2) NOT NULL,
  activation_fee NUMERIC(10, 2) NOT NULL,
  net_disbursed NUMERIC(10, 2) NOT NULL,
  interest_rate NUMERIC(4, 2) NOT NULL,
  repayment_period_days INTEGER NOT NULL,
  due_date TEXT NOT NULL, -- Stored as formatted KE string or Timestamp
  late_fee NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending_activation', 'active', 'paid', 'defaulted')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read/write access to loans"
  ON public.loans FOR ALL
  USING (true)
  WITH CHECK (true);

-- 4. Payments Table
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  loan_id UUID REFERENCES public.loans(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  transaction_id TEXT NOT NULL UNIQUE,
  amount NUMERIC(10, 2) NOT NULL,
  phone_number TEXT NOT NULL,
  payment_type TEXT NOT NULL CHECK (payment_type IN ('activation_fee', 'repayment')),
  status TEXT NOT NULL CHECK (status IN ('SUCCESS', 'FAILED', 'PENDING')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read/write access to payments"
  ON public.payments FOR ALL
  USING (true)
  WITH CHECK (true);
