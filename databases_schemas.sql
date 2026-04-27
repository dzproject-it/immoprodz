-- ============================================================
-- SCHEMA COMPLET - Base de données ImmoConnect Algérie
-- ============================================================
-- Généré le: 2026-04-23
-- Tables: projets, biens, promoteurs, reservations, messages, favoris, alertes_notifications
-- ============================================================

-- ============================================================
-- TABLE: projets
-- ============================================================
CREATE TABLE IF NOT EXISTS public.projets (
    id              TEXT PRIMARY KEY,
    nom             TEXT NOT NULL,
    wilaya          TEXT,
    commune         TEXT,
    type            TEXT,
    gamme           TEXT,
    avancement      INTEGER DEFAULT 0,
    prix_min        BIGINT DEFAULT 0,
    prix_max        BIGINT DEFAULT 0,
    disponibilite   TEXT DEFAULT 'Disponible',
    image           TEXT,
    images          TEXT[] DEFAULT '{}',
    description     TEXT,
    nb_etages       INTEGER DEFAULT 0,
    nb_appartements INTEGER DEFAULT 0,
    nb_locaux       INTEGER DEFAULT 0,
    nb_parkings     INTEGER DEFAULT 0,
    ascenseur       BOOLEAN DEFAULT false,
    conformite_cnl  BOOLEAN DEFAULT false,
    conformite_lpa  BOOLEAN DEFAULT false,
    promoteur_id    TEXT,
    promoteur_nom   TEXT,
    date_livraison  TEXT,
    lat             NUMERIC,
    lng             NUMERIC,
    superficie      INTEGER DEFAULT 0,
    date_ajout      DATE,
    is_new          BOOLEAN DEFAULT false,
    video_url       TEXT,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE UNIQUE INDEX projets_pkey ON public.projets USING btree (id);

-- ============================================================
-- TABLE: biens
-- ============================================================
CREATE TABLE IF NOT EXISTS public.biens (
    id              TEXT PRIMARY KEY,
    projet_id       TEXT,
    type            TEXT,
    superficie      INTEGER DEFAULT 0,
    prix            BIGINT DEFAULT 0,
    disponibilite   TEXT DEFAULT 'Disponible',
    etage           INTEGER DEFAULT 0,
    reference       TEXT,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT biens_projet_id_fkey FOREIGN KEY (projet_id) REFERENCES public.projets(id)
);

CREATE UNIQUE INDEX biens_pkey ON public.biens USING btree (id);

-- ============================================================
-- TABLE: promoteurs
-- ============================================================
CREATE TABLE IF NOT EXISTS public.promoteurs (
    id                  TEXT PRIMARY KEY,
    nom                 TEXT NOT NULL,
    logo                TEXT DEFAULT 'ri-building-line',
    description         TEXT,
    ville               TEXT,
    wilaya              TEXT,
    adresse             TEXT,
    telephone           TEXT,
    email               TEXT,
    site_web            TEXT,
    date_creation       TEXT,
    agrement            TEXT,
    nb_projets          INTEGER DEFAULT 0,
    nb_biens_total      INTEGER DEFAULT 0,
    nb_biens_vendus     INTEGER DEFAULT 0,
    nb_biens_disponibles INTEGER DEFAULT 0,
    prix_moyen_m2       INTEGER DEFAULT 0,
    note                NUMERIC DEFAULT 0,
    nb_avis             INTEGER DEFAULT 0,
    zones               TEXT[] DEFAULT '{}',
    types               TEXT[] DEFAULT '{}',
    projets_ids         TEXT[] DEFAULT '{}',
    certif_cnl          BOOLEAN DEFAULT false,
    certif_lpa          BOOLEAN DEFAULT false,
    image               TEXT,
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE UNIQUE INDEX promoteurs_pkey ON public.promoteurs USING btree (id);

-- ============================================================
-- TABLE: reservations
-- ============================================================
CREATE TABLE IF NOT EXISTS public.reservations (
    id                  TEXT PRIMARY KEY,
    client              TEXT,
    telephone           TEXT,
    projet              TEXT,
    bien                TEXT,
    date                TEXT,
    statut              TEXT DEFAULT 'En attente',
    montant             BIGINT DEFAULT 0,
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at          TIMESTAMP WITH TIME ZONE DEFAULT now(),
    bien_id             TEXT,
    projet_id           TEXT,
    promoteur_id        TEXT,
    client_email        TEXT,
    client_telephone    TEXT,
    date_reservation    TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE UNIQUE INDEX reservations_pkey ON public.reservations USING btree (id);

-- ============================================================
-- TABLE: messages
-- ============================================================
CREATE TABLE IF NOT EXISTS public.messages (
    id              TEXT PRIMARY KEY,
    client          TEXT,
    email           TEXT,
    sujet           TEXT,
    message         TEXT,
    date            TEXT,
    lu              BOOLEAN DEFAULT false,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT now(),
    reservation_id  TEXT,
    projet_id       TEXT,
    promoteur_id    TEXT,
    date_message    TIMESTAMP WITH TIME ZONE DEFAULT now(),
    client_nom      TEXT,
    client_email    TEXT
);

CREATE UNIQUE INDEX messages_pkey ON public.messages USING btree (id);

-- ============================================================
-- TABLE: favoris
-- ============================================================
CREATE TABLE IF NOT EXISTS public.favoris (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL,
    projet_id   TEXT NOT NULL,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT favoris_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
    CONSTRAINT favoris_user_id_projet_id_key UNIQUE (user_id, projet_id)
);

CREATE UNIQUE INDEX favoris_pkey ON public.favoris USING btree (id);
CREATE UNIQUE INDEX favoris_user_id_projet_id_key ON public.favoris USING btree (user_id, projet_id);
CREATE INDEX idx_favoris_user_id ON public.favoris USING btree (user_id);

-- ============================================================
-- TABLE: alertes_notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS public.alertes_notifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID,
    projet_id       TEXT NOT NULL,
    projet_nom      TEXT NOT NULL,
    types           TEXT[] DEFAULT '{}',
    email           TEXT NOT NULL,
    active          BOOLEAN DEFAULT true,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT alertes_notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);

CREATE UNIQUE INDEX alertes_notifications_pkey ON public.alertes_notifications USING btree (id);
CREATE INDEX idx_alertes_user_id ON public.alertes_notifications USING btree (user_id);

-- ============================================================
-- RLS POLICIES - Row Level Security
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.projets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promoteurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favoris ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alertes_notifications ENABLE ROW LEVEL SECURITY;

-- projets: lecture publique
CREATE POLICY "Public read projets" ON public.projets
    FOR SELECT TO public USING (true);

-- biens: lecture publique
CREATE POLICY "Public read biens" ON public.biens
    FOR SELECT TO public USING (true);

-- promoteurs: lecture publique
CREATE POLICY "Public read promoteurs" ON public.promoteurs
    FOR SELECT TO public USING (true);

-- reservations: insertion publique, lecture authentifiée
CREATE POLICY "Public insert reservations" ON public.reservations
    FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Auth read reservations" ON public.reservations
    FOR SELECT TO public USING (auth.role() = 'authenticated');

-- messages: insertion publique, lecture authentifiée
CREATE POLICY "Public insert messages" ON public.messages
    FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Auth read messages" ON public.messages
    FOR SELECT TO public USING (auth.role() = 'authenticated');

-- favoris: utilisateurs peuvent voir/insérer/supprimer leurs propres favoris
CREATE POLICY "Users can view their own favoris" ON public.favoris
    FOR SELECT TO public USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own favoris" ON public.favoris
    FOR INSERT TO public WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own favoris" ON public.favoris
    FOR DELETE TO public USING (auth.uid() = user_id);

-- alertes_notifications: utilisateurs peuvent gérer leurs propres alertes
CREATE POLICY "Users can view their own alertes" ON public.alertes_notifications
    FOR SELECT TO public USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own alertes" ON public.alertes_notifications
    FOR INSERT TO public WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own alertes" ON public.alertes_notifications
    FOR UPDATE TO public USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own alertes" ON public.alertes_notifications
    FOR DELETE TO public USING (auth.uid() = user_id);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Trigger pour mettre à jour updated_at sur reservations
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_reservations_updated_at
    BEFORE UPDATE ON public.reservations
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- ACTIVER LA RÉPLICATION POUR REALTIME (si nécessaire)
-- ============================================================
-- ALTER TABLE public.reservations REPLICA IDENTITY FULL;
-- ALTER TABLE public.messages REPLICA IDENTITY FULL;

-- ============================================================
-- COMMENTAIRES SUR LES TABLES
-- ============================================================
COMMENT ON TABLE public.projets IS 'Liste des projets immobiliers';
COMMENT ON TABLE public.biens IS 'Biens immobiliers par projet (appartements, locaux, parkings)';
COMMENT ON TABLE public.promoteurs IS 'Promoteurs immobiliers agréés';
COMMENT ON TABLE public.reservations IS 'Réservations de biens par les clients';
COMMENT ON TABLE public.messages IS 'Messages et demandes de contact';
COMMENT ON TABLE public.favoris IS 'Projets favoris des utilisateurs connectés';
COMMENT ON TABLE public.alertes_notifications IS 'Alertes personnalisées de baisse de prix et disponibilité';
