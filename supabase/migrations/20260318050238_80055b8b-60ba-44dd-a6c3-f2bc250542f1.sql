
-- Create app_role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'sdr', 'closer');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE(user_id, role)
);

-- Create leads table
CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  telefone TEXT,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'novo' CHECK (status IN ('novo', 'contatado', 'qualificado', 'reuniao')),
  responsavel_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create deals table
CREATE TABLE public.deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  nome TEXT NOT NULL DEFAULT '',
  valor NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'lead' CHECK (status IN ('lead', 'reuniao', 'proposta', 'fechado')),
  closer_id UUID REFERENCES auth.users(id),
  data_fechamento TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create clients table
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  contato TEXT,
  produto TEXT,
  mrr NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'cancelado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create billing table
CREATE TABLE public.billing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  valor NUMERIC NOT NULL DEFAULT 0,
  tipo TEXT NOT NULL DEFAULT 'entrada' CHECK (tipo IN ('entrada', 'saida')),
  descricao TEXT,
  data TIMESTAMPTZ NOT NULL DEFAULT now(),
  deal_id UUID REFERENCES public.deals(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create goals table
CREATE TABLE public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo TEXT NOT NULL DEFAULT 'mensal' CHECK (tipo IN ('diaria', 'semanal', 'mensal')),
  valor NUMERIC NOT NULL DEFAULT 0,
  data_inicio TIMESTAMPTZ NOT NULL DEFAULT now(),
  data_fim TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Helper: get user role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles
  WHERE user_id = _user_id
  LIMIT 1
$$;

-- Profile policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User roles policies
CREATE POLICY "Users can view own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Leads policies
CREATE POLICY "Admins can do all on leads" ON public.leads FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "SDRs can view own leads" ON public.leads FOR SELECT USING (public.has_role(auth.uid(), 'sdr') AND responsavel_id = auth.uid());
CREATE POLICY "SDRs can create leads" ON public.leads FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'sdr'));
CREATE POLICY "SDRs can update own leads" ON public.leads FOR UPDATE USING (public.has_role(auth.uid(), 'sdr') AND responsavel_id = auth.uid());
CREATE POLICY "Closers can view all leads" ON public.leads FOR SELECT USING (public.has_role(auth.uid(), 'closer'));

-- Deals policies
CREATE POLICY "Admins can do all on deals" ON public.deals FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Closers can view own deals" ON public.deals FOR SELECT USING (public.has_role(auth.uid(), 'closer') AND closer_id = auth.uid());
CREATE POLICY "Closers can create deals" ON public.deals FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'closer'));
CREATE POLICY "Closers can update own deals" ON public.deals FOR UPDATE USING (public.has_role(auth.uid(), 'closer') AND closer_id = auth.uid());

-- Clients policies
CREATE POLICY "Admins can do all on clients" ON public.clients FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Closers can view clients" ON public.clients FOR SELECT USING (public.has_role(auth.uid(), 'closer'));

-- Billing policies
CREATE POLICY "Admins can do all on billing" ON public.billing FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Goals policies
CREATE POLICY "Admins can do all on goals" ON public.goals FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Authenticated can view goals" ON public.goals FOR SELECT USING (auth.uid() IS NOT NULL);

-- Trigger: auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, nome, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nome', ''), NEW.email);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- Trigger: auto-create client and billing when deal is closed
CREATE OR REPLACE FUNCTION public.handle_deal_closed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'fechado' AND (OLD.status IS NULL OR OLD.status <> 'fechado') THEN
    NEW.data_fechamento = now();
    
    IF NEW.lead_id IS NOT NULL THEN
      INSERT INTO public.clients (nome, contato, produto, mrr, status)
      SELECT l.nome, l.email, 'Serviço', NEW.valor, 'ativo'
      FROM public.leads l WHERE l.id = NEW.lead_id
      ON CONFLICT DO NOTHING;
    END IF;
    
    INSERT INTO public.billing (valor, tipo, descricao, deal_id)
    VALUES (NEW.valor, 'entrada', 'Venda fechada: ' || NEW.nome, NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_deal_closed
BEFORE UPDATE ON public.deals
FOR EACH ROW
EXECUTE FUNCTION public.handle_deal_closed();
