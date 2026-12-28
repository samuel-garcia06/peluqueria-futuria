export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      cierres: {
        Row: {
          actualizado_en: string;
          creado_en: string;
          fin: string;
          id: number;
          inicio: string;
          motivo: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          creado_en?: string;
          fin: string;
          id?: never;
          inicio: string;
          motivo?: string;
        };
        Update: {
          actualizado_en?: string;
          creado_en?: string;
          fin?: string;
          id?: never;
          inicio?: string;
          motivo?: string;
        };
        Relationships: [];
      };
      citas: {
        Row: {
          actualizado_en: string;
          cancelada_por_cliente: boolean;
          cliente_id: string | null;
          contacto_nombre: string | null;
          contacto_telefono: string | null;
          creado_en: string;
          duracion_minutos: number;
          estado: string;
          fin: string;
          id: string;
          inicio: string;
          precio_centimos: number;
          servicio_id: number;
          servicio_nombre: string;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          cancelada_por_cliente?: boolean;
          cliente_id?: string | null;
          contacto_nombre?: string | null;
          contacto_telefono?: string | null;
          creado_en?: string;
          duracion_minutos: number;
          estado?: string;
          fin: string;
          id?: string;
          inicio: string;
          precio_centimos: number;
          servicio_id: number;
          servicio_nombre: string;
        };
        Update: {
          actualizado_en?: string;
          cancelada_por_cliente?: boolean;
          cliente_id?: string | null;
          contacto_nombre?: string | null;
          contacto_telefono?: string | null;
          creado_en?: string;
          duracion_minutos?: number;
          estado?: string;
          fin?: string;
          id?: string;
          inicio?: string;
          precio_centimos?: number;
          servicio_id?: number;
          servicio_nombre?: string;
        };
        Relationships: [
          {
            foreignKeyName: "citas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "citas_servicio_id_fkey";
            columns: ["servicio_id"];
            isOneToOne: false;
            referencedRelation: "servicios";
            referencedColumns: ["id"];
          },
        ];
      };
      horarios: {
        Row: {
          actualizado_en: string;
          apertura: string;
          cierre: string;
          creado_en: string;
          dia_semana: number;
          id: number;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          apertura: string;
          cierre: string;
          creado_en?: string;
          dia_semana: number;
          id?: never;
        };
        Update: {
          actualizado_en?: string;
          apertura?: string;
          cierre?: string;
          creado_en?: string;
          dia_semana?: number;
          id?: never;
        };
        Relationships: [];
      };
      perfiles: {
        Row: {
          actualizado_en: string;
          creado_en: string;
          id: string;
          nombre: string;
          telefono: string | null;
        };
        ComputedFields: never;
        Insert: {
          actualizado_en?: string;
          creado_en?: string;
          id: string;
          nombre?: string;
          telefono?: string | null;
        };
        Update: {
          actualizado_en?: string;
          creado_en?: string;
          id?: string;
          nombre?: string;
          telefono?: string | null;
        };
        Relationships: [];
      };
      servicios: {
        Row: {
          activo: boolean;
          actualizado_en: string;
          categoria: string;
          creado_en: string;
          descripcion: string;
          duracion_minutos: number;
          id: number;
          nombre: string;
          orden: number;
          precio_centimos: number;
        };
        ComputedFields: never;
        Insert: {
          activo?: boolean;
          actualizado_en?: string;
          categoria: string;
          creado_en?: string;
          descripcion?: string;
          duracion_minutos: number;
          id?: never;
          nombre: string;
          orden?: number;
          precio_centimos: number;
        };
        Update: {
          activo?: boolean;
          actualizado_en?: string;
          categoria?: string;
          creado_en?: string;
          descripcion?: string;
          duracion_minutos?: number;
          id?: never;
          nombre?: string;
          orden?: number;
          precio_centimos?: number;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      apuntar_cita: {
        Args: { p_inicio: string; p_nombre: string; p_servicio_id: number; p_telefono: string };
        Returns: {
          actualizado_en: string;
          cancelada_por_cliente: boolean;
          cliente_id: string | null;
          contacto_nombre: string | null;
          contacto_telefono: string | null;
          creado_en: string;
          duracion_minutos: number;
          estado: string;
          fin: string;
          id: string;
          inicio: string;
          precio_centimos: number;
          servicio_id: number;
          servicio_nombre: string;
        };
        SetofOptions: {
          from: "*";
          to: "citas";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      cambiar_estado_cita: {
        Args: { p_cita_id: string; p_estado: string };
        Returns: {
          actualizado_en: string;
          cancelada_por_cliente: boolean;
          cliente_id: string | null;
          contacto_nombre: string | null;
          contacto_telefono: string | null;
          creado_en: string;
          duracion_minutos: number;
          estado: string;
          fin: string;
          id: string;
          inicio: string;
          precio_centimos: number;
          servicio_id: number;
          servicio_nombre: string;
        };
        SetofOptions: {
          from: "*";
          to: "citas";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      cancelar_mi_cita: {
        Args: { p_cita_id: string };
        Returns: {
          actualizado_en: string;
          cancelada_por_cliente: boolean;
          cliente_id: string | null;
          contacto_nombre: string | null;
          contacto_telefono: string | null;
          creado_en: string;
          duracion_minutos: number;
          estado: string;
          fin: string;
          id: string;
          inicio: string;
          precio_centimos: number;
          servicio_id: number;
          servicio_nombre: string;
        };
        SetofOptions: {
          from: "*";
          to: "citas";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      cierres_con_motivo: {
        Args: Record<PropertyKey, never>;
        Returns: {
          actualizado_en: string;
          creado_en: string;
          fin: string;
          id: number;
          inicio: string;
          motivo: string;
        }[];
        SetofOptions: {
          from: "*";
          to: "cierres";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      dias_con_huecos: {
        Args: { p_desde: string; p_hasta: string; p_servicio_id: number };
        Returns: string[];
      };
      huecos_disponibles: { Args: { p_fecha: string; p_servicio_id: number }; Returns: string[] };
      reglas_reserva: {
        Args: Record<PropertyKey, never>;
        Returns: {
          antelacion_cancelacion_minutos: number;
          antelacion_minima_minutos: number;
          dias_vista: number;
          max_citas_activas: number;
          rejilla_minutos: number;
          zona_horaria: string;
        }[];
      };
      reservar_cita: {
        Args: { p_inicio: string; p_servicio_id: number };
        Returns: {
          actualizado_en: string;
          cancelada_por_cliente: boolean;
          cliente_id: string | null;
          contacto_nombre: string | null;
          contacto_telefono: string | null;
          creado_en: string;
          duracion_minutos: number;
          estado: string;
          fin: string;
          id: string;
          inicio: string;
          precio_centimos: number;
          servicio_id: number;
          servicio_nombre: string;
        };
        SetofOptions: {
          from: "*";
          to: "citas";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      soy_administradora: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
