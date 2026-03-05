export interface Database {
  public: {
    Tables: {
      sites: {
        Row: {
          id: string;
          site_name: string;
          site_number: string;
          location: string;
          incharge: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          site_name: string;
          site_number: string;
          location: string;
          incharge: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          site_name?: string;
          site_number?: string;
          location?: string;
          incharge?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      trucks: {
        Row: {
          id: string;
          code: string;
          truck_number: string;
          wheels: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          truck_number: string;
          wheels?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          truck_number?: string;
          wheels?: number;
          created_at?: string;
        };
      };
      bills: {
        Row: {
          id: string;
          bill_number: string;
          site_id: string;
          truck_id: string;
          operator_name: string;
          bitumen_category: string;
          bitumen_grade: string;
          quantity_tons: number;
          price_per_ton: number;
          total_amount: number;
          total_batch: string;
          supplier: string;
          bill_date: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          bill_number: string;
          site_id: string;
          truck_id: string;
          operator_name: string;
          bitumen_category: string;
          bitumen_grade: string;
          quantity_tons: number;
          price_per_ton: number;
          total_amount: number;
          total_batch?: string;
          supplier?: string;
          bill_date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          bill_number?: string;
          site_id?: string;
          truck_id?: string;
          operator_name?: string;
          bitumen_category?: string;
          bitumen_grade?: string;
          quantity_tons?: number;
          price_per_ton?: number;
          total_amount?: number;
          total_batch?: string;
          supplier?: string;
          bill_date?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      payments: {
        Row: {
          id: string;
          bill_id: string;
          amount_paid: number;
          payment_date: string;
          payment_mode: string;
          remarks: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          bill_id: string;
          amount_paid: number;
          payment_date?: string;
          payment_mode?: string;
          remarks?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          bill_id?: string;
          amount_paid?: number;
          payment_date?: string;
          payment_mode?: string;
          remarks?: string;
          created_at?: string;
        };
      };
      customers: {
        Row: {
          id: string;
          customer_name: string;
          mobile_number: string;
          address: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          customer_name: string;
          mobile_number: string;
          address: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          customer_name?: string;
          mobile_number?: string;
          address?: string;
          created_at?: string;
        };
      };
      aggregate_purchases: {
        Row: {
          id: string;
          bill_number: string;
          customer_id: string;
          truck_number: string;
          royalty_number: string;
          royalty_ton: number;
          material_name: string;
          price_per_ton: number;
          gross_weight_kg: number;
          tare_weight_kg: number;
          net_weight_ton: number;
          total_amount: number;
          bill_date: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          bill_number: string;
          customer_id: string;
          truck_number: string;
          royalty_number: string;
          royalty_ton: number;
          material_name: string;
          price_per_ton: number;
          gross_weight_kg: number;
          tare_weight_kg: number;
          net_weight_ton: number;
          total_amount: number;
          bill_date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          bill_number?: string;
          customer_id?: string;
          truck_number?: string;
          royalty_number?: string;
          royalty_ton?: number;
          material_name?: string;
          price_per_ton?: number;
          gross_weight_kg?: number;
          tare_weight_kg?: number;
          net_weight_ton?: number;
          total_amount?: number;
          bill_date?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      aggregate_payments: {
        Row: {
          id: string;
          bill_id: string;
          amount_paid: number;
          payment_date: string;
          payment_mode: string;
          remarks: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          bill_id: string;
          amount_paid: number;
          payment_date?: string;
          payment_mode?: string;
          remarks?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          bill_id?: string;
          amount_paid?: number;
          payment_date?: string;
          payment_mode?: string;
          remarks?: string;
          created_at?: string;
        };
      };
      operators: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      suppliers: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
    };
  };
}
