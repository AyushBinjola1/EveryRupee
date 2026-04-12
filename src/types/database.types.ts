export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "retail" | "business" | "advisor";

export type TransactionType = "CREDIT" | "DEBIT";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: UserRole;
          created_at: string | null;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role: UserRole;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string | null;
        };
        Relationships: [];
      };
      retail_profiles: {
        Row: {
          user_id: string;
          annual_income: string | null;
          target_retirement_age: number | null;
        };
        Insert: {
          user_id: string;
          annual_income?: string | null;
          target_retirement_age?: number | null;
        };
        Update: {
          user_id?: string;
          annual_income?: string | null;
          target_retirement_age?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "retail_profiles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      retail_transactions: {
        Row: {
          id: string;
          user_id: string | null;
          transaction_date: string;
          description: string;
          amount: string;
          category: string;
          transaction_type: TransactionType | null;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          transaction_date: string;
          description: string;
          amount: string;
          category: string;
          transaction_type?: TransactionType | null;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          transaction_date?: string;
          description?: string;
          amount?: string;
          category?: string;
          transaction_type?: TransactionType | null;
        };
        Relationships: [
          {
            foreignKeyName: "retail_transactions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      retail_credit_risk: {
        Row: {
          id: string;
          user_id: string | null;
          risk_score: string | null;
          default_probability: string | null;
          last_assessed: string | null;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          risk_score?: string | null;
          default_probability?: string | null;
          last_assessed?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          risk_score?: string | null;
          default_probability?: string | null;
          last_assessed?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "retail_credit_risk_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      document_vault: {
        Row: {
          id: string;
          user_id: string | null;
          document_type: string | null;
          storage_path: string;
          file_hash: string;
          blockchain_tx_id: string | null;
          uploaded_at: string | null;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          document_type?: string | null;
          storage_path: string;
          file_hash: string;
          blockchain_tx_id?: string | null;
          uploaded_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          document_type?: string | null;
          storage_path?: string;
          file_hash?: string;
          blockchain_tx_id?: string | null;
          uploaded_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "document_vault_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<
  TableName extends keyof Database["public"]["Tables"],
> = Database["public"]["Tables"][TableName]["Row"];

export type TableInsert<
  TableName extends keyof Database["public"]["Tables"],
> = Database["public"]["Tables"][TableName]["Insert"];

export type TableUpdate<
  TableName extends keyof Database["public"]["Tables"],
> = Database["public"]["Tables"][TableName]["Update"];

export type Profile = Tables<"profiles">;
export type RetailProfile = Tables<"retail_profiles">;
export type RetailTransaction = Tables<"retail_transactions">;
export type RetailCreditRisk = Tables<"retail_credit_risk">;
export type DocumentVaultEntry = Tables<"document_vault">;
