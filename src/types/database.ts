export type ProjectRow = {
  id: string;
  title: string;
  slug: string;
  description: string;
  tech_stack: string[];
  github_url: string | null;
  live_url: string | null;
  images: string[];
  featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ResumeAssetRow = {
  id: string;
  title: string;
  file_url: string;
  public_id: string | null;
  mime_type: string;
  bytes: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type CertificateRow = {
  id: string;
  title: string;
  issuer: string;
  issued_on: string | null;
  image_url: string;
  public_id: string | null;
  credential_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: ProjectRow;
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description: string;
          tech_stack?: string[];
          github_url?: string | null;
          live_url?: string | null;
          images?: string[];
          featured?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ProjectRow>;
        Relationships: [];
      };
      resume_assets: {
        Row: ResumeAssetRow;
        Insert: {
          id?: string;
          title?: string;
          file_url: string;
          public_id?: string | null;
          mime_type?: string;
          bytes?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ResumeAssetRow>;
        Relationships: [];
      };
      certificates: {
        Row: CertificateRow;
        Insert: {
          id?: string;
          title: string;
          issuer?: string;
          issued_on?: string | null;
          image_url: string;
          public_id?: string | null;
          credential_url?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<CertificateRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
