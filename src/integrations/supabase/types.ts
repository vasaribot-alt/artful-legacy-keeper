export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      alliance_outreach_targets: {
        Row: {
          assigned_to: string | null
          category: string
          contact_email: string | null
          contact_person: string | null
          contact_title: string | null
          country: string | null
          created_at: string
          decision_maker_research: string | null
          email_body: string | null
          email_generated_at: string | null
          email_subject: string | null
          id: string
          last_contacted_at: string | null
          name: string
          notes: string | null
          research_at: string | null
          status: string
          tag: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          category?: string
          contact_email?: string | null
          contact_person?: string | null
          contact_title?: string | null
          country?: string | null
          created_at?: string
          decision_maker_research?: string | null
          email_body?: string | null
          email_generated_at?: string | null
          email_subject?: string | null
          id?: string
          last_contacted_at?: string | null
          name: string
          notes?: string | null
          research_at?: string | null
          status?: string
          tag?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string
          contact_email?: string | null
          contact_person?: string | null
          contact_title?: string | null
          country?: string | null
          created_at?: string
          decision_maker_research?: string | null
          email_body?: string | null
          email_generated_at?: string | null
          email_subject?: string | null
          id?: string
          last_contacted_at?: string | null
          name?: string
          notes?: string | null
          research_at?: string | null
          status?: string
          tag?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      archival_documents: {
        Row: {
          context: string | null
          created_at: string
          creator: string | null
          document_date: string | null
          document_type: string
          file_name: string
          file_size: number
          file_type: string
          id: string
          is_public: boolean
          owner_id: string
          reference_number: string
          rights_note: string | null
          role_context: string
          storage_path: string
          title: string
        }
        ComputedFields: never
        Insert: {
          context?: string | null
          created_at?: string
          creator?: string | null
          document_date?: string | null
          document_type?: string
          file_name: string
          file_size: number
          file_type: string
          id?: string
          is_public?: boolean
          owner_id: string
          reference_number?: string
          rights_note?: string | null
          role_context?: string
          storage_path: string
          title: string
        }
        Update: {
          context?: string | null
          created_at?: string
          creator?: string | null
          document_date?: string | null
          document_type?: string
          file_name?: string
          file_size?: number
          file_type?: string
          id?: string
          is_public?: boolean
          owner_id?: string
          reference_number?: string
          rights_note?: string | null
          role_context?: string
          storage_path?: string
          title?: string
        }
        Relationships: []
      }
      artist_invites: {
        Row: {
          added_by: string
          artist_name: string
          bio: string | null
          birth_year: number | null
          born: number | null
          city: string | null
          country: string | null
          created_at: string
          cv_text: string | null
          died: number | null
          email: string | null
          email_draft: string | null
          email_sent_at: string | null
          email_subject: string | null
          enriched_at: string | null
          enrichment_sources: Json | null
          enrichment_status: string | null
          galleries: string[] | null
          id: string
          invite_code_id: string | null
          notes: string | null
          phone: string | null
          ranking: string | null
          social_links: Json | null
          status: string
          studio_address: string | null
          tier: Database["public"]["Enums"]["founding_artist_tier"]
          website: string | null
        }
        ComputedFields: never
        Insert: {
          added_by: string
          artist_name: string
          bio?: string | null
          birth_year?: number | null
          born?: number | null
          city?: string | null
          country?: string | null
          created_at?: string
          cv_text?: string | null
          died?: number | null
          email?: string | null
          email_draft?: string | null
          email_sent_at?: string | null
          email_subject?: string | null
          enriched_at?: string | null
          enrichment_sources?: Json | null
          enrichment_status?: string | null
          galleries?: string[] | null
          id?: string
          invite_code_id?: string | null
          notes?: string | null
          phone?: string | null
          ranking?: string | null
          social_links?: Json | null
          status?: string
          studio_address?: string | null
          tier?: Database["public"]["Enums"]["founding_artist_tier"]
          website?: string | null
        }
        Update: {
          added_by?: string
          artist_name?: string
          bio?: string | null
          birth_year?: number | null
          born?: number | null
          city?: string | null
          country?: string | null
          created_at?: string
          cv_text?: string | null
          died?: number | null
          email?: string | null
          email_draft?: string | null
          email_sent_at?: string | null
          email_subject?: string | null
          enriched_at?: string | null
          enrichment_sources?: Json | null
          enrichment_status?: string | null
          galleries?: string[] | null
          id?: string
          invite_code_id?: string | null
          notes?: string | null
          phone?: string | null
          ranking?: string | null
          social_links?: Json | null
          status?: string
          studio_address?: string | null
          tier?: Database["public"]["Enums"]["founding_artist_tier"]
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "artist_invites_invite_code_id_fkey"
            columns: ["invite_code_id"]
            isOneToOne: false
            referencedRelation: "invite_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_news: {
        Row: {
          body: string | null
          created_at: string
          id: string
          image_url: string | null
          is_published: boolean
          news_date: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          news_date?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          news_date?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      artist_websites: {
        Row: {
          about_text: string | null
          artwork_ids: string[] | null
          billing_status: string
          contact_options: NonNullable<Json>
          created_at: string
          custom_domain: string | null
          custom_domain_status: string
          home_artwork_ids: string[] | null
          home_featured_artwork_id: string | null
          home_layout: string
          id: string
          is_enabled: boolean
          legacy_mode: boolean
          sections: NonNullable<Json>
          setup_fee_paid_at: string | null
          site_title: string | null
          slug: string
          tagline: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          about_text?: string | null
          artwork_ids?: string[] | null
          billing_status?: string
          contact_options?: NonNullable<Json>
          created_at?: string
          custom_domain?: string | null
          custom_domain_status?: string
          home_artwork_ids?: string[] | null
          home_featured_artwork_id?: string | null
          home_layout?: string
          id?: string
          is_enabled?: boolean
          legacy_mode?: boolean
          sections?: NonNullable<Json>
          setup_fee_paid_at?: string | null
          site_title?: string | null
          slug: string
          tagline?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          about_text?: string | null
          artwork_ids?: string[] | null
          billing_status?: string
          contact_options?: NonNullable<Json>
          created_at?: string
          custom_domain?: string | null
          custom_domain_status?: string
          home_artwork_ids?: string[] | null
          home_featured_artwork_id?: string | null
          home_layout?: string
          id?: string
          is_enabled?: boolean
          legacy_mode?: boolean
          sections?: NonNullable<Json>
          setup_fee_paid_at?: string | null
          site_title?: string | null
          slug?: string
          tagline?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "artist_websites_home_featured_artwork_id_fkey"
            columns: ["home_featured_artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
        ]
      }
      artwork_catalogues: {
        Row: {
          artwork_id: string
          catalogue_id: string
          created_at: string
          id: string
          page_reference: string | null
        }
        ComputedFields: never
        Insert: {
          artwork_id: string
          catalogue_id: string
          created_at?: string
          id?: string
          page_reference?: string | null
        }
        Update: {
          artwork_id?: string
          catalogue_id?: string
          created_at?: string
          id?: string
          page_reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "artwork_catalogues_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artwork_catalogues_catalogue_id_fkey"
            columns: ["catalogue_id"]
            isOneToOne: false
            referencedRelation: "catalogues"
            referencedColumns: ["id"]
          },
        ]
      }
      artwork_documents: {
        Row: {
          artwork_id: string
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string | null
          id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          artwork_id: string
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          storage_path: string
        }
        Update: {
          artwork_id?: string
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "artwork_documents_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
        ]
      }
      artwork_exhibitions: {
        Row: {
          artwork_id: string
          created_at: string
          cv_entry_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          artwork_id: string
          created_at?: string
          cv_entry_id: string
          id?: string
        }
        Update: {
          artwork_id?: string
          created_at?: string
          cv_entry_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "artwork_exhibitions_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artwork_exhibitions_cv_entry_id_fkey"
            columns: ["cv_entry_id"]
            isOneToOne: false
            referencedRelation: "cv_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      artwork_identity_requests: {
        Row: {
          artist_artwork_id: string | null
          artist_id: string
          collector_artwork_id: string
          collector_details: NonNullable<Json>
          collector_id: string
          created_at: string
          decided_at: string | null
          id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          artist_artwork_id?: string | null
          artist_id: string
          collector_artwork_id: string
          collector_details: NonNullable<Json>
          collector_id: string
          created_at?: string
          decided_at?: string | null
          id?: string
          status?: string
        }
        Update: {
          artist_artwork_id?: string | null
          artist_id?: string
          collector_artwork_id?: string
          collector_details?: NonNullable<Json>
          collector_id?: string
          created_at?: string
          decided_at?: string | null
          id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "artwork_identity_requests_artist_artwork_id_fkey"
            columns: ["artist_artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artwork_identity_requests_collector_artwork_id_fkey"
            columns: ["collector_artwork_id"]
            isOneToOne: true
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
        ]
      }
      artwork_images: {
        Row: {
          artwork_id: string
          created_at: string
          display_order: number
          file_size: number | null
          height: number | null
          id: string
          mime_type: string | null
          original_size: number | null
          protected_storage_path: string | null
          storage_path: string
          web_storage_path: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          artwork_id: string
          created_at?: string
          display_order?: number
          file_size?: number | null
          height?: number | null
          id?: string
          mime_type?: string | null
          original_size?: number | null
          protected_storage_path?: string | null
          storage_path: string
          web_storage_path?: string | null
          width?: number | null
        }
        Update: {
          artwork_id?: string
          created_at?: string
          display_order?: number
          file_size?: number | null
          height?: number | null
          id?: string
          mime_type?: string | null
          original_size?: number | null
          protected_storage_path?: string | null
          storage_path?: string
          web_storage_path?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "artwork_images_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
        ]
      }
      artwork_location_history: {
        Row: {
          artwork_id: string
          created_at: string
          id: string
          location: string
          moved_by: string | null
          moved_date: string | null
          notes: string | null
          reason: string | null
          to_box: string | null
          to_cabinet: string | null
          to_facility: string | null
          to_room: string | null
          to_shelf: string | null
        }
        ComputedFields: never
        Insert: {
          artwork_id: string
          created_at?: string
          id?: string
          location: string
          moved_by?: string | null
          moved_date?: string | null
          notes?: string | null
          reason?: string | null
          to_box?: string | null
          to_cabinet?: string | null
          to_facility?: string | null
          to_room?: string | null
          to_shelf?: string | null
        }
        Update: {
          artwork_id?: string
          created_at?: string
          id?: string
          location?: string
          moved_by?: string | null
          moved_date?: string | null
          notes?: string | null
          reason?: string | null
          to_box?: string | null
          to_cabinet?: string | null
          to_facility?: string | null
          to_room?: string | null
          to_shelf?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "artwork_location_history_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
        ]
      }
      artwork_match_suggestions: {
        Row: {
          artwork_id: string
          confidence: number
          created_at: string
          crop_height: number | null
          crop_width: number | null
          crop_x: number | null
          crop_y: number | null
          exhibition_id: string
          exhibition_image_id: string
          id: string
          owner_id: string
          reasoning: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          artwork_id: string
          confidence: number
          created_at?: string
          crop_height?: number | null
          crop_width?: number | null
          crop_x?: number | null
          crop_y?: number | null
          exhibition_id: string
          exhibition_image_id: string
          id?: string
          owner_id: string
          reasoning?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          artwork_id?: string
          confidence?: number
          created_at?: string
          crop_height?: number | null
          crop_width?: number | null
          crop_x?: number | null
          crop_y?: number | null
          exhibition_id?: string
          exhibition_image_id?: string
          id?: string
          owner_id?: string
          reasoning?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "artwork_match_suggestions_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artwork_match_suggestions_exhibition_id_fkey"
            columns: ["exhibition_id"]
            isOneToOne: false
            referencedRelation: "exhibitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artwork_match_suggestions_exhibition_image_id_fkey"
            columns: ["exhibition_image_id"]
            isOneToOne: false
            referencedRelation: "exhibition_images"
            referencedColumns: ["id"]
          },
        ]
      }
      artwork_sizes: {
        Row: {
          artist_proofs: number
          artwork_id: string
          created_at: string
          currency: string | null
          edition_count: number
          height: number | null
          id: string
          price: number | null
          size_label: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          artist_proofs?: number
          artwork_id: string
          created_at?: string
          currency?: string | null
          edition_count?: number
          height?: number | null
          id?: string
          price?: number | null
          size_label: string
          width?: number | null
        }
        Update: {
          artist_proofs?: number
          artwork_id?: string
          created_at?: string
          currency?: string | null
          edition_count?: number
          height?: number | null
          id?: string
          price?: number | null
          size_label?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "artwork_sizes_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
        ]
      }
      artworks: {
        Row: {
          acquisition_cost: number | null
          ai_described_at: string | null
          ai_description: string | null
          appraised_at: string | null
          appraised_by: string | null
          appraised_value: number | null
          artist_artwork_id: string | null
          artist_name: string | null
          artist_nationality: string | null
          artist_proofs: number | null
          artwork_location: string | null
          artwork_type: string | null
          buyer_name: string | null
          canonical_global_artwork_id: number | null
          catalogue_number: string | null
          cr_number: number | null
          created_at: string
          created_by: string | null
          currency: string | null
          current_market_value: number | null
          decline_reason: string | null
          depth: number | null
          description: string | null
          dimensions: string | null
          edition_count: number | null
          edition_number: string | null
          env_humidity_note: string | null
          env_light_note: string | null
          env_temperature_note: string | null
          estimated_value: number | null
          exhibition_history: string | null
          global_artwork_id: number
          hazard_notes: string | null
          height: number | null
          id: string
          image_url: string | null
          is_unique: boolean
          last_sold_at: string | null
          last_sold_price: number | null
          location_box: string | null
          location_cabinet: string | null
          location_facility: string | null
          location_room: string | null
          location_shelf: string | null
          medium: string | null
          original_retail_price: number | null
          owner_id: string
          price: number | null
          protected_display: boolean
          provenance: string | null
          purchase_price: number | null
          replacement_value: number | null
          reserve_price: number | null
          restoration_cost: number | null
          role_context: string
          series: string | null
          signed: string | null
          sold_date: string | null
          status: string
          sub_category: string | null
          support: string | null
          time_based_details: Json | null
          title: string
          updated_at: string
          verification_status: string
          verified_at: string | null
          verified_by: string | null
          weight: number | null
          width: number | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          acquisition_cost?: number | null
          ai_described_at?: string | null
          ai_description?: string | null
          appraised_at?: string | null
          appraised_by?: string | null
          appraised_value?: number | null
          artist_artwork_id?: string | null
          artist_name?: string | null
          artist_nationality?: string | null
          artist_proofs?: number | null
          artwork_location?: string | null
          artwork_type?: string | null
          buyer_name?: string | null
          canonical_global_artwork_id?: number | null
          catalogue_number?: string | null
          cr_number?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          current_market_value?: number | null
          decline_reason?: string | null
          depth?: number | null
          description?: string | null
          dimensions?: string | null
          edition_count?: number | null
          edition_number?: string | null
          env_humidity_note?: string | null
          env_light_note?: string | null
          env_temperature_note?: string | null
          estimated_value?: number | null
          exhibition_history?: string | null
          global_artwork_id?: number
          hazard_notes?: string | null
          height?: number | null
          id?: string
          image_url?: string | null
          is_unique?: boolean
          last_sold_at?: string | null
          last_sold_price?: number | null
          location_box?: string | null
          location_cabinet?: string | null
          location_facility?: string | null
          location_room?: string | null
          location_shelf?: string | null
          medium?: string | null
          original_retail_price?: number | null
          owner_id: string
          price?: number | null
          protected_display?: boolean
          provenance?: string | null
          purchase_price?: number | null
          replacement_value?: number | null
          reserve_price?: number | null
          restoration_cost?: number | null
          role_context?: string
          series?: string | null
          signed?: string | null
          sold_date?: string | null
          status?: string
          sub_category?: string | null
          support?: string | null
          time_based_details?: Json | null
          title: string
          updated_at?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          weight?: number | null
          width?: number | null
          year?: number | null
        }
        Update: {
          acquisition_cost?: number | null
          ai_described_at?: string | null
          ai_description?: string | null
          appraised_at?: string | null
          appraised_by?: string | null
          appraised_value?: number | null
          artist_artwork_id?: string | null
          artist_name?: string | null
          artist_nationality?: string | null
          artist_proofs?: number | null
          artwork_location?: string | null
          artwork_type?: string | null
          buyer_name?: string | null
          canonical_global_artwork_id?: number | null
          catalogue_number?: string | null
          cr_number?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          current_market_value?: number | null
          decline_reason?: string | null
          depth?: number | null
          description?: string | null
          dimensions?: string | null
          edition_count?: number | null
          edition_number?: string | null
          env_humidity_note?: string | null
          env_light_note?: string | null
          env_temperature_note?: string | null
          estimated_value?: number | null
          exhibition_history?: string | null
          global_artwork_id?: number
          hazard_notes?: string | null
          height?: number | null
          id?: string
          image_url?: string | null
          is_unique?: boolean
          last_sold_at?: string | null
          last_sold_price?: number | null
          location_box?: string | null
          location_cabinet?: string | null
          location_facility?: string | null
          location_room?: string | null
          location_shelf?: string | null
          medium?: string | null
          original_retail_price?: number | null
          owner_id?: string
          price?: number | null
          protected_display?: boolean
          provenance?: string | null
          purchase_price?: number | null
          replacement_value?: number | null
          reserve_price?: number | null
          restoration_cost?: number | null
          role_context?: string
          series?: string | null
          signed?: string | null
          sold_date?: string | null
          status?: string
          sub_category?: string | null
          support?: string | null
          time_based_details?: Json | null
          title?: string
          updated_at?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          weight?: number | null
          width?: number | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "artworks_artist_artwork_id_fkey"
            columns: ["artist_artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
        ]
      }
      catalogues: {
        Row: {
          authors: string | null
          cover_file_size: number | null
          cover_image_path: string | null
          created_at: string
          id: string
          isbn: string | null
          language: string | null
          page_count: number | null
          publication_year: number | null
          publisher: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          authors?: string | null
          cover_file_size?: number | null
          cover_image_path?: string | null
          created_at?: string
          id?: string
          isbn?: string | null
          language?: string | null
          page_count?: number | null
          publication_year?: number | null
          publisher?: string | null
          title: string
          user_id: string
        }
        Update: {
          authors?: string | null
          cover_file_size?: number | null
          cover_image_path?: string | null
          created_at?: string
          id?: string
          isbn?: string | null
          language?: string | null
          page_count?: number | null
          publication_year?: number | null
          publisher?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      collector_facilities: {
        Row: {
          address: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          owner_id: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled: boolean
          id: string
          message: string
          name: string
          organisation: string | null
          role: string | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handled?: boolean
          id?: string
          message: string
          name: string
          organisation?: string | null
          role?: string | null
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          handled?: boolean
          id?: string
          message?: string
          name?: string
          organisation?: string | null
          role?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      correspondence_attachments: {
        Row: {
          created_at: string
          file_name: string
          file_size: number
          id: string
          message_id: string
          mime_type: string | null
          owner_id: string
          sha256: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number
          id?: string
          message_id: string
          mime_type?: string | null
          owner_id: string
          sha256: string
          storage_path: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number
          id?: string
          message_id?: string
          mime_type?: string | null
          owner_id?: string
          sha256?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "correspondence_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "correspondence_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      correspondence_imports: {
        Row: {
          attachment_bytes: number
          created_at: string
          date_from: string | null
          date_to: string | null
          error_message: string | null
          file_name: string
          file_size: number
          id: string
          ingested_count: number
          message_count: number
          owner_id: string
          role_context: string
          status: string
          storage_path: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachment_bytes?: number
          created_at?: string
          date_from?: string | null
          date_to?: string | null
          error_message?: string | null
          file_name: string
          file_size?: number
          id?: string
          ingested_count?: number
          message_count?: number
          owner_id: string
          role_context?: string
          status?: string
          storage_path: string
          updated_at?: string
        }
        Update: {
          attachment_bytes?: number
          created_at?: string
          date_from?: string | null
          date_to?: string | null
          error_message?: string | null
          file_name?: string
          file_size?: number
          id?: string
          ingested_count?: number
          message_count?: number
          owner_id?: string
          role_context?: string
          status?: string
          storage_path?: string
          updated_at?: string
        }
        Relationships: []
      }
      correspondence_links: {
        Row: {
          artwork_id: string | null
          confidence: number | null
          created_at: string
          exhibition_id: string | null
          id: string
          message_id: string
          owner_id: string
          reasoning: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          artwork_id?: string | null
          confidence?: number | null
          created_at?: string
          exhibition_id?: string | null
          id?: string
          message_id: string
          owner_id: string
          reasoning?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          artwork_id?: string | null
          confidence?: number | null
          created_at?: string
          exhibition_id?: string | null
          id?: string
          message_id?: string
          owner_id?: string
          reasoning?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "correspondence_links_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "correspondence_links_exhibition_id_fkey"
            columns: ["exhibition_id"]
            isOneToOne: false
            referencedRelation: "exhibitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "correspondence_links_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "correspondence_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      correspondence_messages: {
        Row: {
          body_html_path: string | null
          body_text: string | null
          cc_emails: string[]
          created_at: string
          embargo_until_year: number | null
          from_email: string | null
          from_name: string | null
          has_attachments: boolean
          id: string
          import_id: string | null
          message_id_header: string | null
          notes: string | null
          owner_id: string
          role_context: string
          search_tsv: unknown
          sent_at: string | null
          subject: string | null
          thread_key: string | null
          to_emails: string[]
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          body_html_path?: string | null
          body_text?: string | null
          cc_emails?: string[]
          created_at?: string
          embargo_until_year?: number | null
          from_email?: string | null
          from_name?: string | null
          has_attachments?: boolean
          id?: string
          import_id?: string | null
          message_id_header?: string | null
          notes?: string | null
          owner_id: string
          role_context?: string
          search_tsv?: unknown
          sent_at?: string | null
          subject?: string | null
          thread_key?: string | null
          to_emails?: string[]
          updated_at?: string
          visibility?: string
        }
        Update: {
          body_html_path?: string | null
          body_text?: string | null
          cc_emails?: string[]
          created_at?: string
          embargo_until_year?: number | null
          from_email?: string | null
          from_name?: string | null
          has_attachments?: boolean
          id?: string
          import_id?: string | null
          message_id_header?: string | null
          notes?: string | null
          owner_id?: string
          role_context?: string
          search_tsv?: unknown
          sent_at?: string | null
          subject?: string | null
          thread_key?: string | null
          to_emails?: string[]
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "correspondence_messages_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "correspondence_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          payload: Json | null
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          payload?: Json | null
          submission_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          payload?: Json | null
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cr_audit_log_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "cr_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_committee_members: {
        Row: {
          affiliation: string | null
          artist_user_id: string
          created_at: string
          email: string | null
          id: string
          name: string
          role: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliation?: string | null
          artist_user_id: string
          created_at?: string
          email?: string | null
          id?: string
          name: string
          role?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          affiliation?: string | null
          artist_user_id?: string
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          role?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      cr_committee_votes: {
        Row: {
          created_at: string
          id: string
          note: string | null
          submission_id: string
          updated_at: string
          vote: string
          voter_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          submission_id: string
          updated_at?: string
          vote: string
          voter_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          submission_id?: string
          updated_at?: string
          vote?: string
          voter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cr_committee_votes_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "cr_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_submission_images: {
        Row: {
          caption: string | null
          created_at: string
          display_order: number
          id: string
          storage_path: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          display_order?: number
          id?: string
          storage_path: string
          submission_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          display_order?: number
          id?: string
          storage_path?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cr_submission_images_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "cr_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      cr_submissions: {
        Row: {
          artist_owner_id: string
          condition_notes: string | null
          cr_number: number | null
          created_at: string
          decision_at: string | null
          decision_by: string | null
          depth: number | null
          height: number | null
          id: string
          medium: string | null
          owner_contact: string | null
          provenance: string | null
          public_token: string
          rejection_notes: string | null
          rejection_reason: string | null
          resulting_artwork_id: string | null
          status: string
          submitted_by: string | null
          submitter_email: string | null
          submitter_name: string | null
          title: string
          updated_at: string
          width: number | null
          year_estimated: string | null
        }
        ComputedFields: never
        Insert: {
          artist_owner_id: string
          condition_notes?: string | null
          cr_number?: number | null
          created_at?: string
          decision_at?: string | null
          decision_by?: string | null
          depth?: number | null
          height?: number | null
          id?: string
          medium?: string | null
          owner_contact?: string | null
          provenance?: string | null
          public_token?: string
          rejection_notes?: string | null
          rejection_reason?: string | null
          resulting_artwork_id?: string | null
          status?: string
          submitted_by?: string | null
          submitter_email?: string | null
          submitter_name?: string | null
          title: string
          updated_at?: string
          width?: number | null
          year_estimated?: string | null
        }
        Update: {
          artist_owner_id?: string
          condition_notes?: string | null
          cr_number?: number | null
          created_at?: string
          decision_at?: string | null
          decision_by?: string | null
          depth?: number | null
          height?: number | null
          id?: string
          medium?: string | null
          owner_contact?: string | null
          provenance?: string | null
          public_token?: string
          rejection_notes?: string | null
          rejection_reason?: string | null
          resulting_artwork_id?: string | null
          status?: string
          submitted_by?: string | null
          submitter_email?: string | null
          submitter_name?: string | null
          title?: string
          updated_at?: string
          width?: number | null
          year_estimated?: string | null
        }
        Relationships: []
      }
      cv_entries: {
        Row: {
          created_at: string
          display_order: number
          entry_text: string
          id: string
          profile_id: string
          section: string
          year: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          entry_text?: string
          id?: string
          profile_id: string
          section?: string
          year?: string | null
        }
        Update: {
          created_at?: string
          display_order?: number
          entry_text?: string
          id?: string
          profile_id?: string
          section?: string
          year?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cv_entries_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_entry_images: {
        Row: {
          caption: string | null
          created_at: string
          cv_entry_id: string
          display_order: number
          file_size: number | null
          id: string
          mime_type: string | null
          original_size: number | null
          storage_path: string
          web_storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          cv_entry_id: string
          display_order?: number
          file_size?: number | null
          id?: string
          mime_type?: string | null
          original_size?: number | null
          storage_path: string
          web_storage_path?: string | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          cv_entry_id?: string
          display_order?: number
          file_size?: number | null
          id?: string
          mime_type?: string | null
          original_size?: number | null
          storage_path?: string
          web_storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cv_entry_images_cv_entry_id_fkey"
            columns: ["cv_entry_id"]
            isOneToOne: false
            referencedRelation: "cv_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      donation_subscriptions: {
        Row: {
          amount_cents: number | null
          cancel_at_period_end: boolean | null
          created_at: string
          currency: string
          current_period_end: string | null
          current_period_start: string | null
          email: string | null
          environment: string
          id: string
          kind: string
          price_id: string
          product_id: string | null
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          cancel_at_period_end?: boolean | null
          created_at?: string
          currency?: string
          current_period_end?: string | null
          current_period_start?: string | null
          email?: string | null
          environment?: string
          id?: string
          kind: string
          price_id: string
          product_id?: string | null
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount_cents?: number | null
          cancel_at_period_end?: boolean | null
          created_at?: string
          currency?: string
          current_period_end?: string | null
          current_period_start?: string | null
          email?: string | null
          environment?: string
          id?: string
          kind?: string
          price_id?: string
          product_id?: string | null
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      donations: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          donor_name: string | null
          email: string | null
          environment: string
          id: string
          kind: string
          receipt_sent_at: string | null
          status: string
          stripe_customer_id: string | null
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          donor_name?: string | null
          email?: string | null
          environment?: string
          id?: string
          kind: string
          receipt_sent_at?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          user_id?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          donor_name?: string | null
          email?: string | null
          environment?: string
          id?: string
          kind?: string
          receipt_sent_at?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      donors: {
        Row: {
          added_by: string
          avatar_url: string | null
          created_at: string
          descriptor: string | null
          email: string | null
          full_name: string
          id: string
          is_public: boolean
          message: string | null
          tier: Database["public"]["Enums"]["donor_tier"]
        }
        ComputedFields: never
        Insert: {
          added_by: string
          avatar_url?: string | null
          created_at?: string
          descriptor?: string | null
          email?: string | null
          full_name: string
          id?: string
          is_public?: boolean
          message?: string | null
          tier?: Database["public"]["Enums"]["donor_tier"]
        }
        Update: {
          added_by?: string
          avatar_url?: string | null
          created_at?: string
          descriptor?: string | null
          email?: string | null
          full_name?: string
          id?: string
          is_public?: boolean
          message?: string | null
          tier?: Database["public"]["Enums"]["donor_tier"]
        }
        Relationships: []
      }
      edition_items: {
        Row: {
          artwork_location: string | null
          artwork_size_id: string
          buyer_name: string | null
          created_at: string
          edition_label: string
          id: string
          is_ap: boolean
          provenance: string | null
          sold_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          artwork_location?: string | null
          artwork_size_id: string
          buyer_name?: string | null
          created_at?: string
          edition_label: string
          id?: string
          is_ap?: boolean
          provenance?: string | null
          sold_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          artwork_location?: string | null
          artwork_size_id?: string
          buyer_name?: string | null
          created_at?: string
          edition_label?: string
          id?: string
          is_ap?: boolean
          provenance?: string | null
          sold_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "edition_items_artwork_size_id_fkey"
            columns: ["artwork_size_id"]
            isOneToOne: false
            referencedRelation: "artwork_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          bounced_at: string | null
          click_count: number
          created_at: string
          delivered_at: string | null
          error_message: string | null
          first_clicked_at: string | null
          first_opened_at: string | null
          id: string
          last_event: string | null
          last_event_at: string | null
          last_opened_at: string | null
          message_id: string | null
          metadata: Json | null
          open_count: number
          recipient_email: string
          status: string
          template_name: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          bounced_at?: string | null
          click_count?: number
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          first_clicked_at?: string | null
          first_opened_at?: string | null
          id?: string
          last_event?: string | null
          last_event_at?: string | null
          last_opened_at?: string | null
          message_id?: string | null
          metadata?: Json | null
          open_count?: number
          recipient_email: string
          status: string
          template_name: string
          unsubscribed_at?: string | null
        }
        Update: {
          bounced_at?: string | null
          click_count?: number
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          first_clicked_at?: string | null
          first_opened_at?: string | null
          id?: string
          last_event?: string | null
          last_event_at?: string | null
          last_opened_at?: string | null
          message_id?: string | null
          metadata?: Json | null
          open_count?: number
          recipient_email?: string
          status?: string
          template_name?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      estate_successors: {
        Row: {
          activated_at: string | null
          activated_by: string | null
          artist_id: string
          created_at: string
          estate_display_name: string | null
          id: string
          named_at: string
          notes: string | null
          proof_document_path: string | null
          relationship: string | null
          status: string
          successor_email: string
          successor_name: string
          successor_user_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          activated_by?: string | null
          artist_id: string
          created_at?: string
          estate_display_name?: string | null
          id?: string
          named_at?: string
          notes?: string | null
          proof_document_path?: string | null
          relationship?: string | null
          status?: string
          successor_email: string
          successor_name: string
          successor_user_id?: string | null
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          activated_by?: string | null
          artist_id?: string
          created_at?: string
          estate_display_name?: string | null
          id?: string
          named_at?: string
          notes?: string | null
          proof_document_path?: string | null
          relationship?: string | null
          status?: string
          successor_email?: string
          successor_name?: string
          successor_user_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      exhibition_artworks: {
        Row: {
          artwork_id: string
          created_at: string
          exhibition_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          artwork_id: string
          created_at?: string
          exhibition_id: string
          id?: string
        }
        Update: {
          artwork_id?: string
          created_at?: string
          exhibition_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exhibition_artworks_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exhibition_artworks_exhibition_id_fkey"
            columns: ["exhibition_id"]
            isOneToOne: false
            referencedRelation: "exhibitions"
            referencedColumns: ["id"]
          },
        ]
      }
      exhibition_documents: {
        Row: {
          created_at: string
          exhibition_id: string
          file_name: string
          file_size: number | null
          file_type: string | null
          id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exhibition_id: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          storage_path: string
        }
        Update: {
          created_at?: string
          exhibition_id?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "exhibition_documents_exhibition_id_fkey"
            columns: ["exhibition_id"]
            isOneToOne: false
            referencedRelation: "exhibitions"
            referencedColumns: ["id"]
          },
        ]
      }
      exhibition_images: {
        Row: {
          ai_described_at: string | null
          ai_description: string | null
          caption: string | null
          created_at: string
          display_order: number
          exhibition_id: string
          file_size: number | null
          height: number | null
          id: string
          mime_type: string | null
          original_size: number | null
          storage_path: string
          web_storage_path: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          ai_described_at?: string | null
          ai_description?: string | null
          caption?: string | null
          created_at?: string
          display_order?: number
          exhibition_id: string
          file_size?: number | null
          height?: number | null
          id?: string
          mime_type?: string | null
          original_size?: number | null
          storage_path: string
          web_storage_path?: string | null
          width?: number | null
        }
        Update: {
          ai_described_at?: string | null
          ai_description?: string | null
          caption?: string | null
          created_at?: string
          display_order?: number
          exhibition_id?: string
          file_size?: number | null
          height?: number | null
          id?: string
          mime_type?: string | null
          original_size?: number | null
          storage_path?: string
          web_storage_path?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "exhibition_images_exhibition_id_fkey"
            columns: ["exhibition_id"]
            isOneToOne: false
            referencedRelation: "exhibitions"
            referencedColumns: ["id"]
          },
        ]
      }
      exhibition_plans: {
        Row: {
          budget: NonNullable<Json>
          created_at: string
          exhibition_id: string
          id: string
          notes: string | null
          owner_id: string
          tasks: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          budget?: NonNullable<Json>
          created_at?: string
          exhibition_id: string
          id?: string
          notes?: string | null
          owner_id: string
          tasks?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          budget?: NonNullable<Json>
          created_at?: string
          exhibition_id?: string
          id?: string
          notes?: string | null
          owner_id?: string
          tasks?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exhibition_plans_exhibition_id_fkey"
            columns: ["exhibition_id"]
            isOneToOne: true
            referencedRelation: "exhibitions"
            referencedColumns: ["id"]
          },
        ]
      }
      exhibitions: {
        Row: {
          artists: string | null
          city: string | null
          closing_date: string | null
          country: string | null
          created_at: string
          curator: string | null
          description: string | null
          exhibition_text: string | null
          exhibition_type: string
          hide_from_cv: boolean
          id: string
          opening_date: string | null
          organizer_type: string
          title: string
          updated_at: string
          user_id: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          artists?: string | null
          city?: string | null
          closing_date?: string | null
          country?: string | null
          created_at?: string
          curator?: string | null
          description?: string | null
          exhibition_text?: string | null
          exhibition_type?: string
          hide_from_cv?: boolean
          id?: string
          opening_date?: string | null
          organizer_type?: string
          title: string
          updated_at?: string
          user_id: string
          venue?: string | null
        }
        Update: {
          artists?: string | null
          city?: string | null
          closing_date?: string | null
          country?: string | null
          created_at?: string
          curator?: string | null
          description?: string | null
          exhibition_text?: string | null
          exhibition_type?: string
          hide_from_cv?: boolean
          id?: string
          opening_date?: string | null
          organizer_type?: string
          title?: string
          updated_at?: string
          user_id?: string
          venue?: string | null
        }
        Relationships: []
      }
      foundation_documents: {
        Row: {
          category: string
          created_at: string
          description: string | null
          file_name: string
          file_path: string
          file_size: number
          file_type: string | null
          id: string
          share_token: string | null
          title: string
          updated_at: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          file_name: string
          file_path: string
          file_size?: number
          file_type?: string | null
          id?: string
          share_token?: string | null
          title: string
          updated_at?: string
          uploaded_by: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          file_name?: string
          file_path?: string
          file_size?: number
          file_type?: string | null
          id?: string
          share_token?: string | null
          title?: string
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      founding_artists: {
        Row: {
          id: string
          invite_code_id: string | null
          joined_at: string
          tier: Database["public"]["Enums"]["founding_artist_tier"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          invite_code_id?: string | null
          joined_at?: string
          tier: Database["public"]["Enums"]["founding_artist_tier"]
          user_id: string
        }
        Update: {
          id?: string
          invite_code_id?: string | null
          joined_at?: string
          tier?: Database["public"]["Enums"]["founding_artist_tier"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "founding_artists_invite_code_id_fkey"
            columns: ["invite_code_id"]
            isOneToOne: false
            referencedRelation: "invite_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      founding_supporter_applications: {
        Row: {
          anonymous_public: boolean
          applicant_type: Database["public"]["Enums"]["founding_supporter_applicant_type"]
          contact_name: string
          country: string | null
          created_at: string
          email: string
          followup_at: string | null
          foundation_notes: string | null
          id: string
          message: string | null
          organization_name: string | null
          phone: string | null
          pledge_amount_eur: number | null
          source: string | null
          status: Database["public"]["Enums"]["founding_supporter_status"]
          tier: Database["public"]["Enums"]["founding_supporter_tier"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anonymous_public?: boolean
          applicant_type?: Database["public"]["Enums"]["founding_supporter_applicant_type"]
          contact_name: string
          country?: string | null
          created_at?: string
          email: string
          followup_at?: string | null
          foundation_notes?: string | null
          id?: string
          message?: string | null
          organization_name?: string | null
          phone?: string | null
          pledge_amount_eur?: number | null
          source?: string | null
          status?: Database["public"]["Enums"]["founding_supporter_status"]
          tier?: Database["public"]["Enums"]["founding_supporter_tier"]
          updated_at?: string
        }
        Update: {
          anonymous_public?: boolean
          applicant_type?: Database["public"]["Enums"]["founding_supporter_applicant_type"]
          contact_name?: string
          country?: string | null
          created_at?: string
          email?: string
          followup_at?: string | null
          foundation_notes?: string | null
          id?: string
          message?: string | null
          organization_name?: string | null
          phone?: string | null
          pledge_amount_eur?: number | null
          source?: string | null
          status?: Database["public"]["Enums"]["founding_supporter_status"]
          tier?: Database["public"]["Enums"]["founding_supporter_tier"]
          updated_at?: string
        }
        Relationships: []
      }
      galleries: {
        Row: {
          city: string | null
          contact_name: string | null
          contact_title: string | null
          country: string | null
          created_at: string
          email: string | null
          enrichment_attempted_at: string | null
          enrichment_notes: string | null
          enrichment_status: string
          established_year: number | null
          id: string
          name: string
          phone: string | null
          rank: number | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          contact_name?: string | null
          contact_title?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          enrichment_attempted_at?: string | null
          enrichment_notes?: string | null
          enrichment_status?: string
          established_year?: number | null
          id?: string
          name: string
          phone?: string | null
          rank?: number | null
          website?: string | null
        }
        Update: {
          city?: string | null
          contact_name?: string | null
          contact_title?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          enrichment_attempted_at?: string | null
          enrichment_notes?: string | null
          enrichment_status?: string
          established_year?: number | null
          id?: string
          name?: string
          phone?: string | null
          rank?: number | null
          website?: string | null
        }
        Relationships: []
      }
      gallery_accounts: {
        Row: {
          address: string | null
          business_id: string | null
          city: string | null
          country: string | null
          created_at: string
          id: string
          name: string
          owner_id: string
          updated_at: string
          vat_number: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_id?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          name: string
          owner_id: string
          updated_at?: string
          vat_number?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          business_id?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          updated_at?: string
          vat_number?: string | null
          website?: string | null
        }
        Relationships: []
      }
      gallery_artist_representations: {
        Row: {
          artist_id: string | null
          created_at: string
          ended_at: string | null
          gallery_id: string
          id: string
          invited_email: string | null
          invited_name: string | null
          notes: string | null
          started_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          artist_id?: string | null
          created_at?: string
          ended_at?: string | null
          gallery_id: string
          id?: string
          invited_email?: string | null
          invited_name?: string | null
          notes?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          artist_id?: string | null
          created_at?: string
          ended_at?: string | null
          gallery_id?: string
          id?: string
          invited_email?: string | null
          invited_name?: string | null
          notes?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_artist_representations_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "gallery_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_inventory: {
        Row: {
          acquisition_cost: number | null
          artwork_id: string
          commission_split: string | null
          consignment_status: string
          created_at: string
          gallery_id: string
          gallery_location: string | null
          id: string
          retail_price: number | null
          sale_price: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acquisition_cost?: number | null
          artwork_id: string
          commission_split?: string | null
          consignment_status?: string
          created_at?: string
          gallery_id: string
          gallery_location?: string | null
          id?: string
          retail_price?: number | null
          sale_price?: number | null
          updated_at?: string
        }
        Update: {
          acquisition_cost?: number | null
          artwork_id?: string
          commission_split?: string | null
          consignment_status?: string
          created_at?: string
          gallery_id?: string
          gallery_location?: string | null
          id?: string
          retail_price?: number | null
          sale_price?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_inventory_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_inventory_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "gallery_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_outreach: {
        Row: {
          assigned_to: string | null
          campaign_tag: string | null
          contact_name: string | null
          contact_title: string | null
          created_at: string
          email_body: string | null
          email_generated_at: string | null
          email_subject: string | null
          first_contacted_at: string | null
          gallery_id: string
          id: string
          invited_artists: string | null
          last_contacted_at: string | null
          replied_at: string | null
          reply_notes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          campaign_tag?: string | null
          contact_name?: string | null
          contact_title?: string | null
          created_at?: string
          email_body?: string | null
          email_generated_at?: string | null
          email_subject?: string | null
          first_contacted_at?: string | null
          gallery_id: string
          id?: string
          invited_artists?: string | null
          last_contacted_at?: string | null
          replied_at?: string | null
          reply_notes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          campaign_tag?: string | null
          contact_name?: string | null
          contact_title?: string | null
          created_at?: string
          email_body?: string | null
          email_generated_at?: string | null
          email_subject?: string | null
          first_contacted_at?: string | null
          gallery_id?: string
          id?: string
          invited_artists?: string | null
          last_contacted_at?: string | null
          replied_at?: string | null
          reply_notes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_outreach_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "galleries"
            referencedColumns: ["id"]
          },
        ]
      }
      global_alliance_members: {
        Row: {
          category: string
          consent_contact: boolean
          country: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          institution: string | null
          internal_notes: string | null
          linkedin: string | null
          message: string | null
          referral_source: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          role_title: string | null
          status: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          consent_contact?: boolean
          country?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          institution?: string | null
          internal_notes?: string | null
          linkedin?: string | null
          message?: string | null
          referral_source?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role_title?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          category?: string
          consent_contact?: boolean
          country?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          institution?: string | null
          internal_notes?: string | null
          linkedin?: string | null
          message?: string | null
          referral_source?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role_title?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      institution_members: {
        Row: {
          added_at: string
          email: string
          id: string
          institution_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          email: string
          id?: string
          institution_id: string
          user_id: string
        }
        Update: {
          added_at?: string
          email?: string
          id?: string
          institution_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_members_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_students: {
        Row: {
          id: string
          institution_id: string
          joined_at: string
          share_name: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          institution_id: string
          joined_at?: string
          share_name?: boolean
          user_id: string
        }
        Update: {
          id?: string
          institution_id?: string
          joined_at?: string
          share_name?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_students_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      institutions: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          kind: string
          name: string
          owner_id: string
          status: string
          student_link_code: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          kind?: string
          name: string
          owner_id: string
          status?: string
          student_link_code?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          kind?: string
          name?: string
          owner_id?: string
          status?: string
          student_link_code?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      invitation_requests: {
        Row: {
          applicant_role: string
          birth_year: number | null
          city: string | null
          country: string | null
          created_at: string
          cv_url: string | null
          email: string
          foundation_notes: string | null
          full_name: string
          id: string
          invite_code_id: string | null
          message: string | null
          practice_summary: string | null
          referred_by: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source: string | null
          status: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          applicant_role?: string
          birth_year?: number | null
          city?: string | null
          country?: string | null
          created_at?: string
          cv_url?: string | null
          email: string
          foundation_notes?: string | null
          full_name: string
          id?: string
          invite_code_id?: string | null
          message?: string | null
          practice_summary?: string | null
          referred_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          applicant_role?: string
          birth_year?: number | null
          city?: string | null
          country?: string | null
          created_at?: string
          cv_url?: string | null
          email?: string
          foundation_notes?: string | null
          full_name?: string
          id?: string
          invite_code_id?: string | null
          message?: string | null
          practice_summary?: string | null
          referred_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitation_requests_invite_code_id_fkey"
            columns: ["invite_code_id"]
            isOneToOne: false
            referencedRelation: "invite_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      invite_codes: {
        Row: {
          code: string
          created_at: string
          created_by: string
          id: string
          is_active: boolean
          tier: Database["public"]["Enums"]["founding_artist_tier"]
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          created_by: string
          id?: string
          is_active?: boolean
          tier: Database["public"]["Enums"]["founding_artist_tier"]
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string
          id?: string
          is_active?: boolean
          tier?: Database["public"]["Enums"]["founding_artist_tier"]
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      linkedin_posts: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          id: string
          last_error: string | null
          link_url: string | null
          post_urn: string | null
          published_at: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          last_error?: string | null
          link_url?: string | null
          post_urn?: string | null
          published_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          last_error?: string | null
          link_url?: string | null
          post_urn?: string | null
          published_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      major_gift_inquiries: {
        Row: {
          country: string | null
          created_at: string
          email: string
          estimated_amount_eur: number | null
          full_name: string
          id: string
          intended_frequency: string | null
          internal_notes: string | null
          message: string | null
          organisation: string | null
          phone: string | null
          preferred_contact: string | null
          source: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          email: string
          estimated_amount_eur?: number | null
          full_name: string
          id?: string
          intended_frequency?: string | null
          internal_notes?: string | null
          message?: string | null
          organisation?: string | null
          phone?: string | null
          preferred_contact?: string | null
          source?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          country?: string | null
          created_at?: string
          email?: string
          estimated_amount_eur?: number | null
          full_name?: string
          id?: string
          intended_frequency?: string | null
          internal_notes?: string | null
          message?: string | null
          organisation?: string | null
          phone?: string | null
          preferred_contact?: string | null
          source?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      orphan_artworks: {
        Row: {
          artist_name: string
          artist_name_normalized: string | null
          claimed_artwork_id: string | null
          claimed_at: string | null
          claimed_by: string | null
          created_at: string
          created_by: string | null
          dimensions: string | null
          edition_info: string | null
          id: string
          image_url: string | null
          medium: string | null
          notes: string | null
          source_institution: string | null
          source_reference: string | null
          status: string
          support: string | null
          title: string | null
          updated_at: string
          year: string | null
        }
        ComputedFields: never
        Insert: {
          artist_name: string
          artist_name_normalized?: never
          claimed_artwork_id?: string | null
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          created_by?: string | null
          dimensions?: string | null
          edition_info?: string | null
          id?: string
          image_url?: string | null
          medium?: string | null
          notes?: string | null
          source_institution?: string | null
          source_reference?: string | null
          status?: string
          support?: string | null
          title?: string | null
          updated_at?: string
          year?: string | null
        }
        Update: {
          artist_name?: string
          artist_name_normalized?: never
          claimed_artwork_id?: string | null
          claimed_at?: string | null
          claimed_by?: string | null
          created_at?: string
          created_by?: string | null
          dimensions?: string | null
          edition_info?: string | null
          id?: string
          image_url?: string | null
          medium?: string | null
          notes?: string | null
          source_institution?: string | null
          source_reference?: string | null
          status?: string
          support?: string | null
          title?: string | null
          updated_at?: string
          year?: string | null
        }
        Relationships: []
      }
      outreach_email_templates: {
        Row: {
          body: string
          category: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          subject?: string | null
          updated_at?: string
        }
        Update: {
          body?: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          subject?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      partner_organisations: {
        Row: {
          contact_email: string | null
          country: string | null
          created_at: string
          dashboard_key: string
          id: string
          intro_text: string | null
          is_active: boolean
          logo_url: string | null
          name: string
          parent_id: string | null
          slug: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          country?: string | null
          created_at?: string
          dashboard_key?: string
          id?: string
          intro_text?: string | null
          is_active?: boolean
          logo_url?: string | null
          name: string
          parent_id?: string | null
          slug: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          contact_email?: string | null
          country?: string | null
          created_at?: string
          dashboard_key?: string
          id?: string
          intro_text?: string | null
          is_active?: boolean
          logo_url?: string | null
          name?: string
          parent_id?: string | null
          slug?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_organisations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "partner_organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      peer_invites: {
        Row: {
          created_at: string
          id: string
          invite_code_id: string | null
          invitee_email: string | null
          invitee_name: string
          inviter_id: string
          personal_message: string | null
          redeemed_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invite_code_id?: string | null
          invitee_email?: string | null
          invitee_name: string
          inviter_id: string
          personal_message?: string | null
          redeemed_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          invite_code_id?: string | null
          invitee_email?: string | null
          invitee_name?: string
          inviter_id?: string
          personal_message?: string | null
          redeemed_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "peer_invites_invite_code_id_fkey"
            columns: ["invite_code_id"]
            isOneToOne: false
            referencedRelation: "invite_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_artworks: {
        Row: {
          artwork_id: string
          created_at: string
          display_order: number
          id: string
          portfolio_id: string
        }
        ComputedFields: never
        Insert: {
          artwork_id: string
          created_at?: string
          display_order?: number
          id?: string
          portfolio_id: string
        }
        Update: {
          artwork_id?: string
          created_at?: string
          display_order?: number
          id?: string
          portfolio_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_artworks_artwork_id_fkey"
            columns: ["artwork_id"]
            isOneToOne: false
            referencedRelation: "artworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_artworks_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolios: {
        Row: {
          created_at: string
          id: string
          name: string
          role_context: string
          share_token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          role_context?: string
          share_token?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          role_context?: string
          share_token?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          biography: string | null
          birth_city: string | null
          birth_country: string | null
          birth_year: number | null
          bonus_invites: number
          chronology: string | null
          city: string | null
          committee_connected: boolean
          committee_quorum: number
          contact_visibility: NonNullable<Json>
          contacts: string | null
          country: string | null
          cr_compilers: string | null
          cr_contact_email: string | null
          cr_first_volume_year: number | null
          cr_isbn: string | null
          cr_listed: boolean
          cr_publisher: string | null
          cr_scope: string | null
          cr_sponsor: string | null
          cr_status: string | null
          cr_website_url: string | null
          created_at: string
          cv: string | null
          death_country: string | null
          death_year: number | null
          email: string | null
          estate_activated_at: string | null
          estate_managed_by: string | null
          full_name: string | null
          galleries: Json | null
          global_artist_id: number
          id: string
          id_verified: boolean
          is_deceased: boolean
          lending_notes: string | null
          nationality: string | null
          partner_org_id: string | null
          period_activity_end: number | null
          period_activity_start: number | null
          phone: string | null
          phone_prefix: string | null
          protect_new_artworks: boolean
          social_media_links: Json | null
          studio_address: string | null
          unit_preference: string
          updated_at: string
          updated_by: string | null
          user_id: string
          verification_status: string
          verified_at: string | null
          website: string | null
          willing_to_lend: boolean
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          biography?: string | null
          birth_city?: string | null
          birth_country?: string | null
          birth_year?: number | null
          bonus_invites?: number
          chronology?: string | null
          city?: string | null
          committee_connected?: boolean
          committee_quorum?: number
          contact_visibility?: NonNullable<Json>
          contacts?: string | null
          country?: string | null
          cr_compilers?: string | null
          cr_contact_email?: string | null
          cr_first_volume_year?: number | null
          cr_isbn?: string | null
          cr_listed?: boolean
          cr_publisher?: string | null
          cr_scope?: string | null
          cr_sponsor?: string | null
          cr_status?: string | null
          cr_website_url?: string | null
          created_at?: string
          cv?: string | null
          death_country?: string | null
          death_year?: number | null
          email?: string | null
          estate_activated_at?: string | null
          estate_managed_by?: string | null
          full_name?: string | null
          galleries?: Json | null
          global_artist_id?: number
          id?: string
          id_verified?: boolean
          is_deceased?: boolean
          lending_notes?: string | null
          nationality?: string | null
          partner_org_id?: string | null
          period_activity_end?: number | null
          period_activity_start?: number | null
          phone?: string | null
          phone_prefix?: string | null
          protect_new_artworks?: boolean
          social_media_links?: Json | null
          studio_address?: string | null
          unit_preference?: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
          verification_status?: string
          verified_at?: string | null
          website?: string | null
          willing_to_lend?: boolean
        }
        Update: {
          avatar_url?: string | null
          biography?: string | null
          birth_city?: string | null
          birth_country?: string | null
          birth_year?: number | null
          bonus_invites?: number
          chronology?: string | null
          city?: string | null
          committee_connected?: boolean
          committee_quorum?: number
          contact_visibility?: NonNullable<Json>
          contacts?: string | null
          country?: string | null
          cr_compilers?: string | null
          cr_contact_email?: string | null
          cr_first_volume_year?: number | null
          cr_isbn?: string | null
          cr_listed?: boolean
          cr_publisher?: string | null
          cr_scope?: string | null
          cr_sponsor?: string | null
          cr_status?: string | null
          cr_website_url?: string | null
          created_at?: string
          cv?: string | null
          death_country?: string | null
          death_year?: number | null
          email?: string | null
          estate_activated_at?: string | null
          estate_managed_by?: string | null
          full_name?: string | null
          galleries?: Json | null
          global_artist_id?: number
          id?: string
          id_verified?: boolean
          is_deceased?: boolean
          lending_notes?: string | null
          nationality?: string | null
          partner_org_id?: string | null
          period_activity_end?: number | null
          period_activity_start?: number | null
          phone?: string | null
          phone_prefix?: string | null
          protect_new_artworks?: boolean
          social_media_links?: Json | null
          studio_address?: string | null
          unit_preference?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
          verification_status?: string
          verified_at?: string | null
          website?: string | null
          willing_to_lend?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "profiles_partner_org_id_fkey"
            columns: ["partner_org_id"]
            isOneToOne: false
            referencedRelation: "partner_organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      registrar_access: {
        Row: {
          granted_at: string
          id: string
          message: string | null
          owner_id: string
          registrar_id: string
          requested_by: string
          status: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          id?: string
          message?: string | null
          owner_id: string
          registrar_id: string
          requested_by?: string
          status?: string
        }
        Update: {
          granted_at?: string
          id?: string
          message?: string | null
          owner_id?: string
          registrar_id?: string
          requested_by?: string
          status?: string
        }
        Relationships: []
      }
      registrar_applications: {
        Row: {
          arcs_member: boolean
          arcs_member_id: string | null
          cms_experience: NonNullable<Json>
          created_at: string
          credentials: string | null
          cv_file_path: string | null
          education: string | null
          experience_summary: string | null
          geographic_coverage: string | null
          id: string
          languages: string[]
          nationality: string | null
          professional_statement: string | null
          references_json: NonNullable<Json>
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          specializations: string[]
          status: string
          updated_at: string
          user_id: string
          work_areas: string[]
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          arcs_member?: boolean
          arcs_member_id?: string | null
          cms_experience?: NonNullable<Json>
          created_at?: string
          credentials?: string | null
          cv_file_path?: string | null
          education?: string | null
          experience_summary?: string | null
          geographic_coverage?: string | null
          id?: string
          languages?: string[]
          nationality?: string | null
          professional_statement?: string | null
          references_json?: NonNullable<Json>
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specializations?: string[]
          status?: string
          updated_at?: string
          user_id: string
          work_areas?: string[]
          years_experience?: number | null
        }
        Update: {
          arcs_member?: boolean
          arcs_member_id?: string | null
          cms_experience?: NonNullable<Json>
          created_at?: string
          credentials?: string | null
          cv_file_path?: string | null
          education?: string | null
          experience_summary?: string | null
          geographic_coverage?: string | null
          id?: string
          languages?: string[]
          nationality?: string | null
          professional_statement?: string | null
          references_json?: NonNullable<Json>
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          specializations?: string[]
          status?: string
          updated_at?: string
          user_id?: string
          work_areas?: string[]
          years_experience?: number | null
        }
        Relationships: []
      }
      registrar_entries: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          end_year: number | null
          id: string
          is_current: boolean
          kind: string
          location: string | null
          organisation: string | null
          start_year: number | null
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          end_year?: number | null
          id?: string
          is_current?: boolean
          kind?: string
          location?: string | null
          organisation?: string | null
          start_year?: number | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          end_year?: number | null
          id?: string
          is_current?: boolean
          kind?: string
          location?: string | null
          organisation?: string | null
          start_year?: number | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      registrar_entry_images: {
        Row: {
          caption: string | null
          created_at: string
          credit: string | null
          display_order: number
          entry_id: string
          id: string
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          credit?: string | null
          display_order?: number
          entry_id: string
          id?: string
          storage_path: string
          user_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          credit?: string | null
          display_order?: number
          entry_id?: string
          id?: string
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrar_entry_images_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "registrar_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      registrar_profiles: {
        Row: {
          arcs_member: boolean
          arcs_member_id: string | null
          availability_note: string | null
          available_for_freelance: boolean
          available_for_travel: boolean
          cms_experience: NonNullable<Json>
          created_at: string
          credentials: string | null
          cv_file_path: string | null
          education: string | null
          geographic_coverage: string | null
          is_listed: boolean
          is_verified: boolean
          languages: string[]
          nationality: string | null
          professional_statement: string | null
          rate_indication: string | null
          specializations: string[]
          updated_at: string
          user_id: string
          verified_at: string | null
          verified_by: string | null
          work_areas: string[]
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          arcs_member?: boolean
          arcs_member_id?: string | null
          availability_note?: string | null
          available_for_freelance?: boolean
          available_for_travel?: boolean
          cms_experience?: NonNullable<Json>
          created_at?: string
          credentials?: string | null
          cv_file_path?: string | null
          education?: string | null
          geographic_coverage?: string | null
          is_listed?: boolean
          is_verified?: boolean
          languages?: string[]
          nationality?: string | null
          professional_statement?: string | null
          rate_indication?: string | null
          specializations?: string[]
          updated_at?: string
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
          work_areas?: string[]
          years_experience?: number | null
        }
        Update: {
          arcs_member?: boolean
          arcs_member_id?: string | null
          availability_note?: string | null
          available_for_freelance?: boolean
          available_for_travel?: boolean
          cms_experience?: NonNullable<Json>
          created_at?: string
          credentials?: string | null
          cv_file_path?: string | null
          education?: string | null
          geographic_coverage?: string | null
          is_listed?: boolean
          is_verified?: boolean
          languages?: string[]
          nationality?: string | null
          professional_statement?: string | null
          rate_indication?: string | null
          specializations?: string[]
          updated_at?: string
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
          work_areas?: string[]
          years_experience?: number | null
        }
        Relationships: []
      }
      research_access_requests: {
        Row: {
          artist_id: string
          created_at: string
          decided_at: string | null
          id: string
          institution_id: string
          purpose: string
          requester_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          artist_id: string
          created_at?: string
          decided_at?: string | null
          id?: string
          institution_id: string
          purpose: string
          requester_id: string
          status?: string
        }
        Update: {
          artist_id?: string
          created_at?: string
          decided_at?: string | null
          id?: string
          institution_id?: string
          purpose?: string
          requester_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "research_access_requests_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      research_findings: {
        Row: {
          confidence: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          field: string | null
          id: string
          kind: string
          label: string
          owner_id: string
          payload: NonNullable<Json>
          run_id: string
          source_url: string | null
          status: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          confidence?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          field?: string | null
          id?: string
          kind: string
          label: string
          owner_id: string
          payload?: NonNullable<Json>
          run_id: string
          source_url?: string | null
          status?: string
          value?: string | null
        }
        Update: {
          confidence?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          field?: string | null
          id?: string
          kind?: string
          label?: string
          owner_id?: string
          payload?: NonNullable<Json>
          run_id?: string
          source_url?: string | null
          status?: string
          value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "research_findings_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "research_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      research_runs: {
        Row: {
          artist_name: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          error: string | null
          hints: string | null
          id: string
          owner_id: string
          seed_urls: string[]
          sources: NonNullable<Json>
          status: string
        }
        ComputedFields: never
        Insert: {
          artist_name?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          error?: string | null
          hints?: string | null
          id?: string
          owner_id: string
          seed_urls?: string[]
          sources?: NonNullable<Json>
          status?: string
        }
        Update: {
          artist_name?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          error?: string | null
          hints?: string | null
          id?: string
          owner_id?: string
          seed_urls?: string[]
          sources?: NonNullable<Json>
          status?: string
        }
        Relationships: []
      }
      series_groups: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      sketchbooks: {
        Row: {
          allow_public_download: boolean
          created_at: string
          file_size: number
          id: string
          is_public: boolean
          notes: string | null
          owner_id: string
          page_count: number
          pages: NonNullable<Json>
          pdf_path: string
          role_context: string
          title: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          allow_public_download?: boolean
          created_at?: string
          file_size?: number
          id?: string
          is_public?: boolean
          notes?: string | null
          owner_id: string
          page_count: number
          pages?: NonNullable<Json>
          pdf_path: string
          role_context?: string
          title: string
          year?: number | null
        }
        Update: {
          allow_public_download?: boolean
          created_at?: string
          file_size?: number
          id?: string
          is_public?: boolean
          notes?: string | null
          owner_id?: string
          page_count?: number
          pages?: NonNullable<Json>
          pdf_path?: string
          role_context?: string
          title?: string
          year?: number | null
        }
        Relationships: []
      }
      statement_signatories: {
        Row: {
          comment: string | null
          country: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          is_public: boolean
          organisation: string | null
          signatory_type: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          country?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          is_public?: boolean
          organisation?: string | null
          signatory_type?: string
        }
        Update: {
          comment?: string | null
          country?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_public?: boolean
          organisation?: string | null
          signatory_type?: string
        }
        Relationships: []
      }
      storage_tiers: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_active: boolean
          monthly_price_eur: number
          name: string
          quota_bytes: number
          slug: string
          stripe_price_id: string | null
          stripe_product_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          monthly_price_eur?: number
          name: string
          quota_bytes: number
          slug: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          monthly_price_eur?: number
          name?: string
          quota_bytes?: number
          slug?: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      tier_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          id: string
          pending_tier_id: string | null
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          tier_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          id?: string
          pending_tier_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tier_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          id?: string
          pending_tier_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tier_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tier_subscriptions_pending_tier_id_fkey"
            columns: ["pending_tier_id"]
            isOneToOne: false
            referencedRelation: "storage_tiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tier_subscriptions_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "storage_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      tracked_link_clicks: {
        Row: {
          clicked_at: string
          country: string | null
          device: string | null
          id: string
          link_id: string
          referrer: string | null
          visitor_hash: string | null
        }
        ComputedFields: never
        Insert: {
          clicked_at?: string
          country?: string | null
          device?: string | null
          id?: string
          link_id: string
          referrer?: string | null
          visitor_hash?: string | null
        }
        Update: {
          clicked_at?: string
          country?: string | null
          device?: string | null
          id?: string
          link_id?: string
          referrer?: string | null
          visitor_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tracked_link_clicks_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "tracked_links"
            referencedColumns: ["id"]
          },
        ]
      }
      tracked_links: {
        Row: {
          code: string
          created_at: string
          created_by: string | null
          destination: string
          id: string
          label: string | null
          recipient_email: string | null
          recipient_name: string | null
          source_id: string | null
          source_table: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          created_by?: string | null
          destination: string
          id?: string
          label?: string | null
          recipient_email?: string | null
          recipient_name?: string | null
          source_id?: string | null
          source_table?: string | null
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string | null
          destination?: string
          id?: string
          label?: string | null
          recipient_email?: string | null
          recipient_name?: string | null
          source_id?: string | null
          source_table?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_storage_tiers: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          tier_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          tier_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          tier_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_storage_tiers_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "storage_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_uploads: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          folder_label: string | null
          folder_number: number | null
          folder_path: string | null
          height: number | null
          id: string
          mime_type: string | null
          note: string | null
          original_size: number | null
          role_context: string
          series: string | null
          storage_path: string
          user_id: string
          web_storage_path: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          folder_label?: string | null
          folder_number?: number | null
          folder_path?: string | null
          height?: number | null
          id?: string
          mime_type?: string | null
          note?: string | null
          original_size?: number | null
          role_context?: string
          series?: string | null
          storage_path: string
          user_id: string
          web_storage_path?: string | null
          width?: number | null
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          folder_label?: string | null
          folder_number?: number | null
          folder_path?: string | null
          height?: number | null
          id?: string
          mime_type?: string | null
          note?: string | null
          original_size?: number | null
          role_context?: string
          series?: string | null
          storage_path?: string
          user_id?: string
          web_storage_path?: string | null
          width?: number | null
        }
        Relationships: []
      }
      welcome_letters: {
        Row: {
          account_role: Database["public"]["Enums"]["app_role"]
          body: string | null
          created_at: string
          discovered_website: string | null
          drafted_at: string | null
          id: string
          sent_at: string | null
          sent_by: string | null
          status: string
          subject: string | null
          updated_at: string
          user_id: string
          website_findings: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          account_role?: Database["public"]["Enums"]["app_role"]
          body?: string | null
          created_at?: string
          discovered_website?: string | null
          drafted_at?: string | null
          id?: string
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_id: string
          website_findings?: NonNullable<Json>
        }
        Update: {
          account_role?: Database["public"]["Enums"]["app_role"]
          body?: string | null
          created_at?: string
          discovered_website?: string | null
          drafted_at?: string | null
          id?: string
          sent_at?: string | null
          sent_by?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_id?: string
          website_findings?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activate_estate_succession: {
        Args: { _death_year?: number; _successor_id: string }
        Returns: undefined
      }
      active_research_institution: { Args: { _user: string }; Returns: string }
      add_institution_member: { Args: { _email: string }; Returns: undefined }
      bulk_upsert_galleries: {
        Args: { _payload: Json }
        Returns: {
          inserted_count: number
          updated_count: number
        }[]
      }
      create_cr_submission: {
        Args: {
          _artist_owner_id: string
          _condition_notes?: string
          _depth?: number
          _height?: number
          _medium?: string
          _owner_contact?: string
          _provenance?: string
          _submitter_email?: string
          _submitter_name?: string
          _title: string
          _width?: number
          _year_estimated?: string
        }
        Returns: string
      }
      create_peer_invite: {
        Args: {
          _invitee_email?: string
          _invitee_name: string
          _personal_message?: string
        }
        Returns: {
          code: string
          invite_id: string
        }[]
      }
      decide_artwork_identity: {
        Args: { _approve: boolean; _request_id: string }
        Returns: undefined
      }
      decide_institution: {
        Args: { _approve: boolean; _institution_id: string }
        Returns: undefined
      }
      decide_research_access: {
        Args: { _approve: boolean; _request_id: string }
        Returns: undefined
      }
      find_artist_by_email: { Args: { _email: string }; Returns: string }
      find_identity_artists: {
        Args: { _collector_artwork_id: string }
        Returns: {
          full_name: string
          global_artist_id: number
          user_id: string
        }[]
      }
      find_registrar_by_email: { Args: { _email: string }; Returns: string }
      finish_collector_photo_verification: {
        Args: { _artist_id: string; _photo_path: string; _request_id: string }
        Returns: string
      }
      get_academy_public: {
        Args: { _code: string }
        Returns: {
          city: string
          country: string
          name: string
          website: string
        }[]
      }
      get_academy_student_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          named: number
          total: number
        }[]
      }
      get_artist_archive_usage: {
        Args: Record<PropertyKey, never>
        Returns: {
          archival_document_count: number
          sketchbook_count: number
          user_id: string
        }[]
      }
      get_artist_site: {
        Args: { _key: string }
        Returns: {
          about_text: string
          artwork_ids: string[]
          avatar_url: string
          biography: string
          birth_year: number
          city: string
          contact_options: Json
          contact_visibility: Json
          country: string
          email: string
          full_name: string
          galleries: Json
          global_artist_id: number
          home_artwork_ids: string[]
          home_featured_artwork_id: string
          home_layout: string
          legacy_mode: boolean
          phone: string
          phone_prefix: string
          sections: Json
          site_title: string
          slug: string
          social_media_links: Json
          tagline: string
          user_id: string
          website: string
        }[]
      }
      get_cr_committee: {
        Args: { _artist_user_id: string }
        Returns: {
          affiliation: string
          artist_user_id: string
          email: string
          id: string
          name: string
          role: string
          sort_order: number
        }[]
      }
      get_cr_submission_status: {
        Args: { _token: string }
        Returns: {
          artist_id: string
          artist_name: string
          cr_number: number
          created_at: string
          decision_at: string
          id: string
          rejection_reason: string
          status: string
          title: string
        }[]
      }
      get_cr_submission_timeline: {
        Args: { _token: string }
        Returns: {
          action: string
          created_at: string
          payload: Json
        }[]
      }
      get_gallery_roster: {
        Args: { _gallery_id: string }
        Returns: {
          artist_email: string
          artist_id: string
          artist_name: string
          created_at: string
          gallery_id: string
          id: string
          notes: string
          status: string
        }[]
      }
      get_onboarding_progress: {
        Args: Record<PropertyKey, never>
        Returns: {
          artist_artworks: number
          artist_artworks_with_image: number
          city: string
          collector_artworks: number
          collector_artworks_with_image: number
          collector_has_registrar: boolean
          country: string
          created_at: string
          cv_entries: number
          discovered_website: string
          email: string
          exhibitions: number
          full_name: string
          has_avatar: boolean
          has_biography: boolean
          id_verified: boolean
          last_activity: string
          letter_body: string
          letter_role: string
          letter_sent_at: string
          letter_status: string
          letter_subject: string
          registrar_available: boolean
          registrar_clients: number
          registrar_has_cv: boolean
          registrar_profile_complete: boolean
          registrar_verified: boolean
          roles: string[]
          user_id: string
          website_enabled: boolean
        }[]
      }
      get_partner_org_breakdown: {
        Args: { _key: string; _slug: string }
        Returns: {
          artworks_archived: number
          country: string
          exhibitions_recorded: number
          last_join_at: string
          members_id_verified: number
          members_joined: number
          name: string
          slug: string
        }[]
      }
      get_partner_org_public: {
        Args: { _slug: string }
        Returns: {
          country: string
          intro_text: string
          logo_url: string
          name: string
          slug: string
          website: string
        }[]
      }
      get_partner_org_stats: {
        Args: { _key: string; _slug: string }
        Returns: {
          artworks_archived: number
          country: string
          exhibitions_recorded: number
          first_join_at: string
          last_join_at: string
          logo_url: string
          members_id_verified: number
          members_joined: number
          name: string
        }[]
      }
      get_public_artwork_images: {
        Args: { _artwork_ids: string[] }
        Returns: {
          artwork_id: string
          bucket: string
          display_order: number
          height: number
          id: string
          path: string
          protected: boolean
          width: number
        }[]
      }
      get_public_donors: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          created_at: string
          descriptor: string
          full_name: string
          id: string
          message: string
          tier: Database["public"]["Enums"]["donor_tier"]
        }[]
      }
      get_registrar_access_details: {
        Args: { _owner_id: string }
        Returns: {
          access_id: string
          granted_at: string
          registrar_email: string
          registrar_id: string
          registrar_name: string
          status: string
        }[]
      }
      get_registrar_presentation: {
        Args: { _user_id: string }
        Returns: {
          arcs_member: boolean
          arcs_member_id: string
          availability_note: string
          available_for_freelance: boolean
          available_for_travel: boolean
          avatar_url: string
          city: string
          cms_experience: Json
          country: string
          credentials: string
          cv_file_path: string
          education: string
          entries: Json
          full_name: string
          geographic_coverage: string
          languages: string[]
          nationality: string
          professional_statement: string
          rate_indication: string
          specializations: string[]
          user_id: string
          work_areas: string[]
          years_experience: number
        }[]
      }
      get_registrar_profiles: {
        Args: { _owner_id: string }
        Returns: {
          email: string
          full_name: string
          user_id: string
        }[]
      }
      get_research_artist: {
        Args: { _artist_id: string }
        Returns: {
          biography: string
          birth_year: number
          full_name: string
          global_artist_id: number
          nationality: string
        }[]
      }
      get_research_artworks: {
        Args: {
          _artist_id: string
          _limit: number
          _offset: number
          _search: string
        }
        Returns: {
          artwork_type: string
          depth: number
          dimensions: string
          global_artwork_id: number
          height: number
          id: string
          image_bucket: string
          image_id: string
          image_path: string
          image_protected: boolean
          medium: string
          series: string
          signed: string
          support: string
          title: string
          width: number
          year: number
        }[]
      }
      get_shared_portfolio: {
        Args: { _token: string }
        Returns: {
          artist_name: string
          artwork_id: string
          currency: string
          depth: number
          display_order: number
          height: number
          image_path: string
          image_paths: string[]
          medium: string
          portfolio_id: string
          portfolio_name: string
          price: number
          support: string
          title: string
          width: number
          year: number
        }[]
      }
      get_statement_signatories: {
        Args: Record<PropertyKey, never>
        Returns: {
          country: string
          created_at: string
          display_name: string
          organisation: string
          signatory_type: string
        }[]
      }
      get_statement_signatory_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_user_storage_status: {
        Args: { _user_id: string }
        Returns: {
          file_count: number
          quota_bytes: number
          tier_name: string
          tier_slug: string
          used_bytes: number
        }[]
      }
      get_user_storage_usage: {
        Args: { _user_id: string }
        Returns: {
          bytes: number
          file_count: number
          source: string
        }[]
      }
      get_verified_registrars: {
        Args: Record<PropertyKey, never>
        Returns: {
          arcs_member: boolean
          arcs_member_id: string
          avatar_url: string
          city: string
          cms_systems: string[]
          country: string
          credentials: string
          education: string
          full_name: string
          geographic_coverage: string
          languages: string[]
          professional_statement: string
          specializations: string[]
          user_id: string
          work_areas: string[]
          years_experience: number
        }[]
      }
      has_collector_access: {
        Args: { _env?: string; _user_id: string }
        Returns: boolean
      }
      has_gallery_workspace_access: {
        Args: { _user_id: string }
        Returns: boolean
      }
      has_published_artist_site: {
        Args: { _user_id: string }
        Returns: boolean
      }
      has_registrar_access: {
        Args: { _owner_id: string; _registrar_id: string }
        Returns: boolean
      }
      has_registrar_access_path: {
        Args: { _owner_text: string; _registrar_id: string }
        Returns: boolean
      }
      has_research_access: {
        Args: { _artist: string; _user: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_cr_committee_voter: {
        Args: { _artist_owner_id: string; _user_id: string }
        Returns: boolean
      }
      join_academy: {
        Args: { _code: string; _share_name: boolean }
        Returns: undefined
      }
      leave_academy: { Args: { _institution_id: string }; Returns: undefined }
      list_academy_students: {
        Args: { _limit: number; _offset: number }
        Returns: {
          full_name: string
          joined_at: string
          student_id: string
        }[]
      }
      list_galleries_admin: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          contact_name: string
          contact_title: string
          country: string
          email: string
          enrichment_attempted_at: string
          enrichment_status: string
          established_year: number
          id: string
          name: string
          phone: string
          rank: number
          website: string
        }[]
      }
      list_institutions_admin: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          country: string
          created_at: string
          id: string
          kind: string
          name: string
          owner_email: string
          owner_name: string
          staff_count: number
          status: string
          website: string
        }[]
      }
      list_my_academies: {
        Args: Record<PropertyKey, never>
        Returns: {
          institution_id: string
          joined_at: string
          name: string
          share_name: boolean
        }[]
      }
      list_my_research_requests: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          institution_city: string
          institution_country: string
          institution_kind: string
          institution_name: string
          institution_website: string
          purpose: string
          request_id: string
          requester_email: string
          requester_name: string
          status: string
        }[]
      }
      list_public_artist_websites: {
        Args: Record<PropertyKey, never>
        Returns: {
          custom_domain: string
          full_name: string
          slug: string
        }[]
      }
      list_research_artists: {
        Args: {
          _limit: number
          _offset: number
          _only_mine: boolean
          _search: string
        }
        Returns: {
          artist_id: string
          country: string
          full_name: string
          global_artist_id: number
          request_id: string
          request_status: string
        }[]
      }
      lookup_cr_artist: {
        Args: { _query: string }
        Returns: {
          full_name: string
          global_artist_id: number
          user_id: string
        }[]
      }
      partner_org_tree_ids: { Args: { _root: string }; Returns: string[] }
      propose_artwork_identity: {
        Args: { _artist_number: number; _collector_artwork_id: string }
        Returns: undefined
      }
      record_tracked_link_click: {
        Args: {
          _code: string
          _country?: string
          _device?: string
          _referrer?: string
          _visitor_hash?: string
        }
        Returns: string
      }
      redeem_invite_code: {
        Args: { _code: string }
        Returns: {
          invite_code_id: string
          tier: Database["public"]["Enums"]["founding_artist_tier"]
        }[]
      }
      register_institution: {
        Args: {
          _city: string
          _country: string
          _kind?: string
          _name: string
          _website: string
        }
        Returns: string
      }
      remove_institution_member: {
        Args: { _member_id: string }
        Returns: undefined
      }
      request_artist_verification: {
        Args: { _artist_id: string; _collector_artwork_id: string }
        Returns: undefined
      }
      request_research_access: {
        Args: { _artist_id: string; _purpose: string }
        Returns: string
      }
      revoke_peer_invite: { Args: { _invite_id: string }; Returns: undefined }
      revoke_research_access: {
        Args: { _request_id: string }
        Returns: undefined
      }
      search_galleries: {
        Args: { _query: string }
        Returns: {
          city: string
          country: string
          established_year: number
          id: string
          name: string
          website: string
        }[]
      }
      send_collector_verification: {
        Args: {
          _artist_id: string
          _collector_artwork_id: string
          _provenance?: string
          _share_name?: boolean
        }
        Returns: undefined
      }
      send_collector_verification_with_photo: {
        Args: {
          _allow_photo_copy?: boolean
          _artist_id: string
          _collector_artwork_id: string
          _provenance?: string
          _share_name?: boolean
        }
        Returns: undefined
      }
      set_academy_name_sharing: {
        Args: { _institution_id: string; _share_name: boolean }
        Returns: undefined
      }
      user_institution_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      validate_invite_code: {
        Args: { _code: string }
        Returns: {
          already_used: boolean
          id: string
          inactive: boolean
          is_valid: boolean
          tier: Database["public"]["Enums"]["founding_artist_tier"]
        }[]
      }
      verify_collector_artwork: {
        Args: { _artist_artwork_id: string; _request_id: string }
        Returns: string
      }
    }
    Enums: {
      app_role:
        | "artist"
        | "collector"
        | "registrar"
        | "foundation"
        | "gallery"
        | "institution"
      donor_tier: "platinum" | "gold" | "silver" | "bronze" | "ambassador"
      founding_artist_tier:
        | "internationally_established"
        | "mid_career"
        | "emerging"
        | "peer"
      founding_supporter_applicant_type:
        | "individual"
        | "foundation"
        | "corporation"
      founding_supporter_status:
        | "new"
        | "contacted"
        | "pledged"
        | "gifted"
        | "declined"
      founding_supporter_tier: "bronze" | "silver" | "gold" | "platinum"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "artist",
        "collector",
        "registrar",
        "foundation",
        "gallery",
        "institution",
      ],
      donor_tier: ["platinum", "gold", "silver", "bronze", "ambassador"],
      founding_artist_tier: [
        "internationally_established",
        "mid_career",
        "emerging",
        "peer",
      ],
      founding_supporter_applicant_type: [
        "individual",
        "foundation",
        "corporation",
      ],
      founding_supporter_status: [
        "new",
        "contacted",
        "pledged",
        "gifted",
        "declined",
      ],
      founding_supporter_tier: ["bronze", "silver", "gold", "platinum"],
    },
  },
} as const
