// Database types matching our Supabase schema

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string;
          name: string;
          website: string;
          description: string;
          layer_id: string;
          sub_category_id: string;
          funding_stage: string;
          funding_amount: string | null;
          team_size: string | null;
          founded: string | null;
          headquarters: string | null;
          investors: string[];
          priority: string;
          opportunity_type: string;
          relevance_score: number;
          ai_cloud_relevance: string;
          mna_rationale: string | null;
          tags: string[];
          is_user_added: boolean;
          last_updated: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          website: string;
          description: string;
          layer_id: string;
          sub_category_id: string;
          funding_stage: string;
          funding_amount?: string | null;
          team_size?: string | null;
          founded?: string | null;
          headquarters?: string | null;
          investors?: string[];
          priority: string;
          opportunity_type: string;
          relevance_score: number;
          ai_cloud_relevance: string;
          mna_rationale?: string | null;
          tags?: string[];
          is_user_added?: boolean;
          last_updated: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          website?: string;
          description?: string;
          layer_id?: string;
          sub_category_id?: string;
          funding_stage?: string;
          funding_amount?: string | null;
          team_size?: string | null;
          founded?: string | null;
          headquarters?: string | null;
          investors?: string[];
          priority?: string;
          opportunity_type?: string;
          relevance_score?: number;
          ai_cloud_relevance?: string;
          mna_rationale?: string | null;
          tags?: string[];
          is_user_added?: boolean;
          last_updated?: string;
        };
      };
      momentum_signals: {
        Row: {
          id: string;
          company_id: string;
          type: string;
          title: string;
          url: string | null;
          date: string;
          summary: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          type: string;
          title: string;
          url?: string | null;
          date: string;
          summary: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          company_id?: string;
          type?: string;
          title?: string;
          url?: string | null;
          date?: string;
          summary?: string;
        };
      };
      research_runs: {
        Row: {
          id: string;
          query: string;
          status: string;
          executive_summary: string | null;
          created_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          query: string;
          status: string;
          executive_summary?: string | null;
          created_at?: string;
          completed_at?: string | null;
        };
        Update: {
          query?: string;
          status?: string;
          executive_summary?: string | null;
          completed_at?: string | null;
        };
      };
      agent_steps: {
        Row: {
          id: string;
          run_id: string;
          step_type: string;
          status: string;
          model: string;
          result: Record<string, unknown> | null;
          error: string | null;
          duration_ms: number | null;
          created_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          run_id: string;
          step_type: string;
          status: string;
          model: string;
          result?: Record<string, unknown> | null;
          error?: string | null;
          duration_ms?: number | null;
          created_at?: string;
          completed_at?: string | null;
        };
        Update: {
          status?: string;
          result?: Record<string, unknown> | null;
          error?: string | null;
          duration_ms?: number | null;
          completed_at?: string | null;
        };
      };
      discovered_companies: {
        Row: {
          id: string;
          run_id: string;
          name: string;
          website: string | null;
          description: string;
          layer_id: string | null;
          sub_category_id: string | null;
          vercel_product_connection: string | null;
          funding_stage: string | null;
          funding_amount: string | null;
          team_size: string | null;
          founded: string | null;
          headquarters: string | null;
          investors: string[];
          ai_cloud_relevance: string | null;
          mna_rationale: string | null;
          relevance_score: number;
          priority: string;
          opportunity_type: string;
          action_recommendation: string | null;
          time_horizon: string | null;
          rank: number | null;
          tags: string[];
          momentum_signals: Record<string, unknown>[];
          added_to_stack: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          run_id: string;
          name: string;
          website?: string | null;
          description: string;
          layer_id?: string | null;
          sub_category_id?: string | null;
          vercel_product_connection?: string | null;
          funding_stage?: string | null;
          funding_amount?: string | null;
          team_size?: string | null;
          founded?: string | null;
          headquarters?: string | null;
          investors?: string[];
          ai_cloud_relevance?: string | null;
          mna_rationale?: string | null;
          relevance_score?: number;
          priority?: string;
          opportunity_type?: string;
          action_recommendation?: string | null;
          time_horizon?: string | null;
          rank?: number | null;
          tags?: string[];
          momentum_signals?: Record<string, unknown>[];
          added_to_stack?: boolean;
          created_at?: string;
        };
        Update: {
          name?: string;
          added_to_stack?: boolean;
        };
      };
      newsletter_config: {
        Row: {
          id: string;
          email: string;
          frequency: string;
          layer_filters: string[];
          priority_filter: string[];
          enabled: boolean;
          last_sent: string | null;
          next_send: string | null;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          frequency: string;
          layer_filters?: string[];
          priority_filter?: string[];
          enabled?: boolean;
          last_sent?: string | null;
          next_send?: string | null;
          updated_at?: string;
        };
        Update: {
          email?: string;
          frequency?: string;
          layer_filters?: string[];
          priority_filter?: string[];
          enabled?: boolean;
          last_sent?: string | null;
          next_send?: string | null;
        };
      };
      refresh_logs: {
        Row: {
          id: string;
          company_id: string;
          latest_news: Record<string, unknown>[];
          updated_signals: Record<string, unknown>[];
          competitive_moves: string | null;
          refreshed_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          latest_news?: Record<string, unknown>[];
          updated_signals?: Record<string, unknown>[];
          competitive_moves?: string | null;
          refreshed_at?: string;
        };
        Update: {
          latest_news?: Record<string, unknown>[];
          updated_signals?: Record<string, unknown>[];
          competitive_moves?: string | null;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
