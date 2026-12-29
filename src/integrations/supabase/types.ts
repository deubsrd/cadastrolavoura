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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      camisa_pedido_itens: {
        Row: {
          genero: string
          id: string
          pedido_id: string
          quantidade: number
          tamanho: string
        }
        ComputedFields: never
        Insert: {
          genero?: string
          id?: string
          pedido_id: string
          quantidade: number
          tamanho: string
        }
        Update: {
          genero?: string
          id?: string
          pedido_id?: string
          quantidade?: number
          tamanho?: string
        }
        Relationships: [
          {
            foreignKeyName: "camisa_pedido_itens_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "camisa_pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      calendario_posts: {
        Row: {
          id: string
          unidade_id: string
          data_post: string
          peca: string
          versao: string
          slide: number
          titulo: string | null
          legenda: string | null
          image_path: string
          criado_por: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          unidade_id: string
          data_post: string
          peca: string
          versao: string
          slide?: number
          titulo?: string | null
          legenda?: string | null
          image_path: string
          criado_por?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          unidade_id?: string
          data_post?: string
          peca?: string
          versao?: string
          slide?: number
          titulo?: string | null
          legenda?: string | null
          image_path?: string
          criado_por?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendario_posts_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      camisa_pedidos: {
        Row: {
          created_at: string
          id: string
          observacoes: string | null
          pago: boolean
          pago_em: string | null
          rodada_id: string
          socio_id: string
          status: string
          unidade_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          observacoes?: string | null
          pago?: boolean
          pago_em?: string | null
          rodada_id: string
          socio_id: string
          status?: string
          unidade_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          observacoes?: string | null
          pago?: boolean
          pago_em?: string | null
          rodada_id?: string
          socio_id?: string
          status?: string
          unidade_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "camisa_pedidos_rodada_id_fkey"
            columns: ["rodada_id"]
            isOneToOne: false
            referencedRelation: "camisa_rodadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camisa_pedidos_socio_id_fkey"
            columns: ["socio_id"]
            isOneToOne: false
            referencedRelation: "socios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camisa_pedidos_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      camisa_pedidos_publicos: {
        Row: {
          atendido: boolean
          created_at: string
          genero: string
          id: string
          lote_id: string
          nome: string
          pago: boolean
          pago_em: string | null
          rodada_id: string
          tamanho: string
          unidade_id: string
        }
        ComputedFields: never
        Insert: {
          atendido?: boolean
          created_at?: string
          genero: string
          id?: string
          lote_id: string
          nome: string
          pago?: boolean
          pago_em?: string | null
          rodada_id: string
          tamanho: string
          unidade_id: string
        }
        Update: {
          atendido?: boolean
          created_at?: string
          genero?: string
          id?: string
          lote_id?: string
          nome?: string
          pago?: boolean
          pago_em?: string | null
          rodada_id?: string
          tamanho?: string
          unidade_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "camisa_pedidos_publicos_rodada_id_fkey"
            columns: ["rodada_id"]
            isOneToOne: false
            referencedRelation: "camisa_rodadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camisa_pedidos_publicos_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      camisa_rodadas: {
        Row: {
          created_at: string
          id: string
          numero: number
          preco_unitario: number
          status: string
          tamanhos_indisponiveis: string[]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          numero: number
          preco_unitario: number
          status?: string
          tamanhos_indisponiveis?: string[]
        }
        Update: {
          created_at?: string
          id?: string
          numero?: number
          preco_unitario?: number
          status?: string
          tamanhos_indisponiveis?: string[]
        }
        Relationships: []
      }
      chat_conhecimento: {
        Row: {
          created_at: string
          id: string
          pergunta: string
          resposta: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          pergunta: string
          resposta: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          pergunta?: string
          resposta?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_duvidas_pendentes: {
        Row: {
          created_at: string
          id: string
          pergunta: string
          respondida_em: string | null
          resposta: string | null
          socio_id: string | null
          status: string
          unidade_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          pergunta: string
          respondida_em?: string | null
          resposta?: string | null
          socio_id?: string | null
          status?: string
          unidade_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          pergunta?: string
          respondida_em?: string | null
          resposta?: string | null
          socio_id?: string | null
          status?: string
          unidade_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_duvidas_pendentes_socio_id_fkey"
            columns: ["socio_id"]
            isOneToOne: false
            referencedRelation: "socios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_duvidas_pendentes_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      financeiro_mensal: {
        Row: {
          created_at: string
          created_by: string | null
          custom_items: NonNullable<Json>
          data: NonNullable<Json>
          id: string
          label: string
          month: number
          removed_items: NonNullable<Json>
          unidade_id: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          custom_items?: NonNullable<Json>
          data?: NonNullable<Json>
          id?: string
          label: string
          month: number
          removed_items?: NonNullable<Json>
          unidade_id: string
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          custom_items?: NonNullable<Json>
          data?: NonNullable<Json>
          id?: string
          label?: string
          month?: number
          removed_items?: NonNullable<Json>
          unidade_id?: string
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "financeiro_mensal_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      generated_posts: {
        Row: {
          briefing_id: string
          caption: string | null
          created_at: string
          hashtags: string[] | null
          headline: string | null
          id: string
          image_path: string | null
          image_url: string | null
          pillar: string | null
          socio_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          briefing_id: string
          caption?: string | null
          created_at?: string
          hashtags?: string[] | null
          headline?: string | null
          id?: string
          image_path?: string | null
          image_url?: string | null
          pillar?: string | null
          socio_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          briefing_id?: string
          caption?: string | null
          created_at?: string
          hashtags?: string[] | null
          headline?: string | null
          id?: string
          image_path?: string | null
          image_url?: string | null
          pillar?: string | null
          socio_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "generated_posts_briefing_id_fkey"
            columns: ["briefing_id"]
            isOneToOne: false
            referencedRelation: "post_briefings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_posts_socio_id_fkey"
            columns: ["socio_id"]
            isOneToOne: false
            referencedRelation: "socios"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_etapas: {
        Row: {
          prazo_dias: number
          descricao: string | null
          id: string
          nome: string
          numero: number
          ordem: number
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          prazo_dias?: number
          descricao?: string | null
          id?: string
          nome: string
          numero: number
          ordem?: number
          video_url?: string | null
        }
        Update: {
          prazo_dias?: number
          descricao?: string | null
          id?: string
          nome?: string
          numero?: number
          ordem?: number
          video_url?: string | null
        }
        Relationships: []
      }
      jornada_movimentos: {
        Row: {
          id: string
          unidade_id: string
          de_etapa: number | null
          para_etapa: number
          origem: string
          com_pendencia: boolean
          por: string | null
          em: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          unidade_id: string
          de_etapa?: number | null
          para_etapa: number
          origem?: string
          com_pendencia?: boolean
          por?: string | null
          em?: string
        }
        Update: {
          id?: string
          unidade_id?: string
          de_etapa?: number | null
          para_etapa?: number
          origem?: string
          com_pendencia?: boolean
          por?: string | null
          em?: string
        }
        Relationships: []
      }
      unidade_link: {
        Row: {
          unidade_id: string
          titulo: string | null
          descricao: string | null
          whatsapp: string | null
          instagram: string | null
          endereco: string | null
          maps_url: string | null
          horario: string | null
          avaliacao_url: string | null
          foto_url: string | null
          preco_ciclo: string | null
          preco_terca: string | null
          botoes: Json
          publicado: boolean
          acessos: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          unidade_id: string
          titulo?: string | null
          descricao?: string | null
          whatsapp?: string | null
          instagram?: string | null
          endereco?: string | null
          maps_url?: string | null
          horario?: string | null
          avaliacao_url?: string | null
          foto_url?: string | null
          preco_ciclo?: string | null
          preco_terca?: string | null
          botoes?: Json
          publicado?: boolean
          acessos?: number
          updated_at?: string
        }
        Update: {
          unidade_id?: string
          titulo?: string | null
          descricao?: string | null
          whatsapp?: string | null
          instagram?: string | null
          endereco?: string | null
          maps_url?: string | null
          horario?: string | null
          avaliacao_url?: string | null
          foto_url?: string | null
          preco_ciclo?: string | null
          preco_terca?: string | null
          botoes?: Json
          publicado?: boolean
          acessos?: number
          updated_at?: string
        }
        Relationships: []
      }
      delivery_unidades: {
        Row: {
          id: string
          nome: string
          slug: string
          cidade: string
          unidade_id: string | null
          ativo: boolean
        }
        ComputedFields: never
        Insert: {
          id?: string
          nome: string
          slug: string
          cidade: string
          unidade_id?: string | null
          ativo?: boolean
        }
        Update: {
          id?: string
          nome?: string
          slug?: string
          cidade?: string
          unidade_id?: string | null
          ativo?: boolean
        }
        Relationships: []
      }
      jornada_progresso: {
        Row: {
          concluido_por: string | null
          origem: string | null
          concluido: boolean
          concluido_em: string | null
          id: string
          subitem_id: string
          unidade_id: string
        }
        ComputedFields: never
        Insert: {
          concluido_por?: string | null
          origem?: string | null
          concluido?: boolean
          concluido_em?: string | null
          id?: string
          subitem_id: string
          unidade_id: string
        }
        Update: {
          concluido_por?: string | null
          origem?: string | null
          concluido?: boolean
          concluido_em?: string | null
          id?: string
          subitem_id?: string
          unidade_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jornada_progresso_subitem_id_fkey"
            columns: ["subitem_id"]
            isOneToOne: false
            referencedRelation: "jornada_subitens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_progresso_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_subitens: {
        Row: {
          responsavel: string
          obrigatoria: boolean
          automatica: string | null
          descricao: string | null
          etapa_id: string
          id: string
          ordem: number
          texto: string
        }
        ComputedFields: never
        Insert: {
          responsavel?: string
          obrigatoria?: boolean
          automatica?: string | null
          descricao?: string | null
          etapa_id: string
          id?: string
          ordem?: number
          texto: string
        }
        Update: {
          responsavel?: string
          obrigatoria?: boolean
          automatica?: string | null
          descricao?: string | null
          etapa_id?: string
          id?: string
          ordem?: number
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "jornada_subitens_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "jornada_etapas"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_calendario: {
        Row: {
          created_at: string
          id: string
          mes: string
          pilar: string
          post_id: string | null
          socio_id: string
          status: string
          tema: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mes: string
          pilar: string
          post_id?: string | null
          socio_id: string
          status?: string
          tema: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          mes?: string
          pilar?: string
          post_id?: string | null
          socio_id?: string
          status?: string
          tema?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketing_calendario_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "generated_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketing_calendario_socio_id_fkey"
            columns: ["socio_id"]
            isOneToOne: false
            referencedRelation: "socios"
            referencedColumns: ["id"]
          },
        ]
      }
      obra_checklist_itens: {
        Row: {
          categoria: string
          created_at: string
          foto_url: string | null
          id: string
          item: string
          link_compra: string | null
          observacao: string | null
          ordem: number
          quantidade_sugerida: string | null
          status: string
          unidade_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string
          foto_url?: string | null
          id?: string
          item: string
          link_compra?: string | null
          observacao?: string | null
          ordem?: number
          quantidade_sugerida?: string | null
          status?: string
          unidade_id: string
          updated_at?: string
        }
        Update: {
          categoria?: string
          created_at?: string
          foto_url?: string | null
          id?: string
          item?: string
          link_compra?: string | null
          observacao?: string | null
          ordem?: number
          quantidade_sugerida?: string | null
          status?: string
          unidade_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "obra_checklist_itens_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      obra_gastos: {
        Row: {
          categoria: string
          created_at: string
          descricao: string
          id: string
          ordem: number
          quantidade: string | null
          unidade_id: string
          updated_at: string
          valor_pago: number | null
          valor_previsto: number | null
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string
          descricao: string
          id?: string
          ordem?: number
          quantidade?: string | null
          unidade_id: string
          updated_at?: string
          valor_pago?: number | null
          valor_previsto?: number | null
        }
        Update: {
          categoria?: string
          created_at?: string
          descricao?: string
          id?: string
          ordem?: number
          quantidade?: string | null
          unidade_id?: string
          updated_at?: string
          valor_pago?: number | null
          valor_previsto?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "obra_gastos_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      obra_itens_biblioteca: {
        Row: {
          categoria: string
          created_at: string
          id: string
          item: string
          link_compra: string | null
          observacao: string | null
          quantidade_sugerida: string | null
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string
          id?: string
          item: string
          link_compra?: string | null
          observacao?: string | null
          quantidade_sugerida?: string | null
        }
        Update: {
          categoria?: string
          created_at?: string
          id?: string
          item?: string
          link_compra?: string | null
          observacao?: string | null
          quantidade_sugerida?: string | null
        }
        Relationships: []
      }
      post_briefings: {
        Row: {
          briefing_text: string
          created_at: string
          id: string
          photo_url: string | null
          pillar: string | null
          socio_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          briefing_text: string
          created_at?: string
          id?: string
          photo_url?: string | null
          pillar?: string | null
          socio_id: string
          status?: string
        }
        Update: {
          briefing_text?: string
          created_at?: string
          id?: string
          photo_url?: string | null
          pillar?: string | null
          socio_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_briefings_socio_id_fkey"
            columns: ["socio_id"]
            isOneToOne: false
            referencedRelation: "socios"
            referencedColumns: ["id"]
          },
        ]
      }
      post_caption_versions: {
        Row: {
          caption: string
          created_at: string
          hashtags: string[] | null
          headline: string | null
          id: string
          post_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          caption: string
          created_at?: string
          hashtags?: string[] | null
          headline?: string | null
          id?: string
          post_id: string
          version: number
        }
        Update: {
          caption?: string
          created_at?: string
          hashtags?: string[] | null
          headline?: string | null
          id?: string
          post_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "post_caption_versions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "generated_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      sdr_config: {
        Row: {
          base_conhecimento: string
          cidades_plano: string
          closer_email: string | null
          ia_ligada: boolean
          id: boolean
          instrucoes: string
          mensagem_abertura: string
          sdr_whatsapp: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_conhecimento?: string
          cidades_plano?: string
          closer_email?: string | null
          ia_ligada?: boolean
          id?: boolean
          instrucoes?: string
          mensagem_abertura?: string
          sdr_whatsapp?: string | null
          updated_at?: string
        }
        Update: {
          base_conhecimento?: string
          cidades_plano?: string
          closer_email?: string | null
          ia_ligada?: boolean
          id?: boolean
          instrucoes?: string
          mensagem_abertura?: string
          sdr_whatsapp?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sdr_leads: {
        Row: {
          anuncio: Json | null
          bairro: string | null
          cidade: string | null
          created_at: string
          entrou_em: string
          etapa: string
          faixa: string | null
          ia_ativa: boolean
          id: string
          last_inbound_at: string | null
          last_message_at: string | null
          last_message_preview: string | null
          motivo_humano: string | null
          motivo_perda: string | null
          nome: string | null
          nome_perfil: string | null
          nota: number | null
          observacoes: string | null
          opt_out: boolean
          origem: string
          precisa_humano: boolean
          primeiro_contato_em: string | null
          qualificado_em: string | null
          respostas: NonNullable<Json>
          unread: number
          updated_at: string
          wa_id: string
        }
        ComputedFields: never
        Insert: {
          anuncio?: Json | null
          bairro?: string | null
          cidade?: string | null
          created_at?: string
          entrou_em?: string
          etapa?: string
          faixa?: string | null
          ia_ativa?: boolean
          id?: string
          last_inbound_at?: string | null
          last_message_at?: string | null
          last_message_preview?: string | null
          motivo_humano?: string | null
          motivo_perda?: string | null
          nome?: string | null
          nome_perfil?: string | null
          nota?: number | null
          observacoes?: string | null
          opt_out?: boolean
          origem?: string
          precisa_humano?: boolean
          primeiro_contato_em?: string | null
          qualificado_em?: string | null
          respostas?: NonNullable<Json>
          unread?: number
          updated_at?: string
          wa_id: string
        }
        Update: {
          anuncio?: Json | null
          bairro?: string | null
          cidade?: string | null
          created_at?: string
          entrou_em?: string
          etapa?: string
          faixa?: string | null
          ia_ativa?: boolean
          id?: string
          last_inbound_at?: string | null
          last_message_at?: string | null
          last_message_preview?: string | null
          motivo_humano?: string | null
          motivo_perda?: string | null
          nome?: string | null
          nome_perfil?: string | null
          nota?: number | null
          observacoes?: string | null
          opt_out?: boolean
          origem?: string
          precisa_humano?: boolean
          primeiro_contato_em?: string | null
          qualificado_em?: string | null
          respostas?: NonNullable<Json>
          unread?: number
          updated_at?: string
          wa_id?: string
        }
        Relationships: []
      }
      sdr_messages: {
        Row: {
          body: string | null
          created_at: string
          direction: string
          error: string | null
          id: string
          lead_id: string
          payload: Json | null
          sent_by: string
          status: string | null
          type: string
          wa_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          direction: string
          error?: string | null
          id?: string
          lead_id: string
          payload?: Json | null
          sent_by: string
          status?: string | null
          type?: string
          wa_message_id?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          direction?: string
          error?: string | null
          id?: string
          lead_id?: string
          payload?: Json | null
          sent_by?: string
          status?: string | null
          type?: string
          wa_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sdr_messages_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "sdr_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      socio_app_state: {
        Row: {
          socio_id: string
          tour_completo: boolean
          ultima_atualizacao_vista_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          socio_id: string
          tour_completo?: boolean
          ultima_atualizacao_vista_em?: string | null
          updated_at?: string
        }
        Update: {
          socio_id?: string
          tour_completo?: boolean
          ultima_atualizacao_vista_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "socio_app_state_socio_id_fkey"
            columns: ["socio_id"]
            isOneToOne: true
            referencedRelation: "socios"
            referencedColumns: ["id"]
          },
        ]
      }
      socio_unidades: {
        Row: { socio_id: string; unidade_id: string; created_at: string }
        Insert: { socio_id: string; unidade_id: string; created_at?: string }
        Update: { socio_id?: string; unidade_id?: string; created_at?: string }
        Relationships: [
          {
            foreignKeyName: "socio_unidades_socio_id_fkey"
            columns: ["socio_id"]
            isOneToOne: false
            referencedRelation: "socios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "socio_unidades_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      socios: {
        Row: {
          bairro: string
          cep: string
          cidade: string
          cpf: string
          created_at: string
          data_nascimento: string
          documento_cpf_path: string | null
          documento_identidade_path: string | null
          email: string
          estado_civil: string
          id: string
          logradouro: string
          nacionalidade: string
          nome_completo: string
          numero_casa: string
          numero_unidade: string
          profissao: string | null
          rg: string
          rg_orgao: string
          telefone: string
          tipo: Database["public"]["Enums"]["tipo_socio"]
          uf: string
          unidade_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bairro: string
          cep: string
          cidade: string
          cpf: string
          created_at?: string
          data_nascimento: string
          documento_cpf_path?: string | null
          documento_identidade_path?: string | null
          email: string
          estado_civil: string
          id?: string
          logradouro: string
          nacionalidade: string
          nome_completo: string
          numero_casa: string
          numero_unidade: string
          profissao?: string | null
          rg: string
          rg_orgao: string
          telefone: string
          tipo: Database["public"]["Enums"]["tipo_socio"]
          uf: string
          unidade_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bairro?: string
          cep?: string
          cidade?: string
          cpf?: string
          created_at?: string
          data_nascimento?: string
          documento_cpf_path?: string | null
          documento_identidade_path?: string | null
          email?: string
          estado_civil?: string
          id?: string
          logradouro?: string
          nacionalidade?: string
          nome_completo?: string
          numero_casa?: string
          numero_unidade?: string
          profissao?: string | null
          rg?: string
          rg_orgao?: string
          telefone?: string
          tipo?: Database["public"]["Enums"]["tipo_socio"]
          uf?: string
          unidade_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "socios_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_channel_secrets: {
        Row: {
          access_token: string
          channel_id: string
          ig_user_id: string | null
          ig_username: string | null
          page_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          channel_id: string
          ig_user_id?: string | null
          ig_username?: string | null
          page_id?: string | null
          updated_at?: string
        }
        Update: {
          access_token?: string
          channel_id?: string
          ig_user_id?: string | null
          ig_username?: string | null
          page_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ss_channel_secrets_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: true
            referencedRelation: "ss_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_channels: {
        Row: {
          avatar_url: string | null
          created_at: string
          external_id: string
          id: string
          kind: string
          name: string | null
          status: string
          timezone: string
          token_expires_at: string | null
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          external_id: string
          id?: string
          kind?: string
          name?: string | null
          status?: string
          timezone?: string
          token_expires_at?: string | null
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          external_id?: string
          id?: string
          kind?: string
          name?: string | null
          status?: string
          timezone?: string
          token_expires_at?: string | null
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      ss_consultor: {
        Row: {
          ativo: boolean
          id: boolean
          igsid: string | null
          status: string
          ultima_mensagem_em: string | null
          ultimo_envio_em: string | null
          ultimo_erro: string | null
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          id?: boolean
          igsid?: string | null
          status?: string
          ultima_mensagem_em?: string | null
          ultimo_envio_em?: string | null
          ultimo_erro?: string | null
          updated_at?: string
          username?: string | null
        }
        Update: {
          ativo?: boolean
          id?: boolean
          igsid?: string | null
          status?: string
          ultima_mensagem_em?: string | null
          ultimo_envio_em?: string | null
          ultimo_erro?: string | null
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      ss_consultor_fila: {
        Row: {
          created_at: string
          enviada_em: string | null
          id: string
          status: string
          tentativas: number
          texto: string
          ultimo_erro: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enviada_em?: string | null
          id?: string
          status?: string
          tentativas?: number
          texto: string
          ultimo_erro?: string | null
        }
        Update: {
          created_at?: string
          enviada_em?: string | null
          id?: string
          status?: string
          tentativas?: number
          texto?: string
          ultimo_erro?: string | null
        }
        Relationships: []
      }
      ss_contact_tags: {
        Row: {
          contact_id: string
          created_at: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string
          tag_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ss_contact_tags_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "ss_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ss_contact_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "ss_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_contacts: {
        Row: {
          automation_paused_until: string | null
          avatar_url: string | null
          blocked: boolean
          channel_id: string
          created_at: string
          email: string | null
          external_id: string
          fields: NonNullable<Json>
          follows_business: boolean | null
          id: string
          last_inbound_at: string | null
          last_interaction_at: string | null
          name: string | null
          score: number
          updated_at: string
          username: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          automation_paused_until?: string | null
          avatar_url?: string | null
          blocked?: boolean
          channel_id: string
          created_at?: string
          email?: string | null
          external_id: string
          fields?: NonNullable<Json>
          follows_business?: boolean | null
          id?: string
          last_inbound_at?: string | null
          last_interaction_at?: string | null
          name?: string | null
          score?: number
          updated_at?: string
          username?: string | null
          whatsapp?: string | null
        }
        Update: {
          automation_paused_until?: string | null
          avatar_url?: string | null
          blocked?: boolean
          channel_id?: string
          created_at?: string
          email?: string | null
          external_id?: string
          fields?: NonNullable<Json>
          follows_business?: boolean | null
          id?: string
          last_inbound_at?: string | null
          last_interaction_at?: string | null
          name?: string | null
          score?: number
          updated_at?: string
          username?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ss_contacts_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "ss_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_conversations: {
        Row: {
          channel_id: string
          column_id: string | null
          contact_id: string
          created_at: string
          id: string
          last_message_at: string | null
          last_message_preview: string | null
          starred: boolean
          status: string
          unread: number
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          column_id?: string | null
          contact_id: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          last_message_preview?: string | null
          starred?: boolean
          status?: string
          unread?: number
        }
        Update: {
          channel_id?: string
          column_id?: string | null
          contact_id?: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          last_message_preview?: string | null
          starred?: boolean
          status?: string
          unread?: number
        }
        Relationships: [
          {
            foreignKeyName: "ss_conversations_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "ss_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ss_conversations_column_id_fkey"
            columns: ["column_id"]
            isOneToOne: false
            referencedRelation: "ss_inbox_columns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ss_conversations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "ss_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_custom_fields: {
        Row: {
          created_at: string
          id: string
          key: string
          label: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          label: string
          type?: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          label?: string
          type?: string
        }
        Relationships: []
      }
      ss_events: {
        Row: {
          channel_id: string
          contact_id: string | null
          created_at: string
          external_id: string
          id: string
          kind: string
          media_id: string | null
          payload: NonNullable<Json>
          sentiment: string | null
          text: string | null
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          contact_id?: string | null
          created_at?: string
          external_id: string
          id?: string
          kind: string
          media_id?: string | null
          payload?: NonNullable<Json>
          sentiment?: string | null
          text?: string | null
        }
        Update: {
          channel_id?: string
          contact_id?: string | null
          created_at?: string
          external_id?: string
          id?: string
          kind?: string
          media_id?: string | null
          payload?: NonNullable<Json>
          sentiment?: string | null
          text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ss_events_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "ss_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ss_events_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "ss_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_folders: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      ss_ice_breakers: {
        Row: {
          created_at: string
          id: string
          position: number
          question: string
          workflow_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          position?: number
          question: string
          workflow_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          question?: string
          workflow_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ss_ice_breakers_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "ss_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_inbox_columns: {
        Row: {
          color: string
          created_at: string
          criteria: string
          id: string
          name: string
          position: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          criteria?: string
          id?: string
          name: string
          position?: number
        }
        Update: {
          color?: string
          created_at?: string
          criteria?: string
          id?: string
          name?: string
          position?: number
        }
        Relationships: []
      }
      ss_link_clicks: {
        Row: {
          created_at: string
          id: string
          link_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          link_id: string
        }
        Update: {
          created_at?: string
          id?: string
          link_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ss_link_clicks_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "ss_links"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_links: {
        Row: {
          code: string
          contact_id: string | null
          created_at: string
          id: string
          run_id: string | null
          url: string
          workflow_id: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string
          contact_id?: string | null
          created_at?: string
          id?: string
          run_id?: string | null
          url: string
          workflow_id?: string | null
        }
        Update: {
          code?: string
          contact_id?: string | null
          created_at?: string
          id?: string
          run_id?: string | null
          url?: string
          workflow_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ss_links_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "ss_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ss_links_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "ss_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_messages: {
        Row: {
          content: NonNullable<Json>
          conversation_id: string
          created_at: string
          direction: string
          error: string | null
          external_id: string | null
          id: string
          sent_by: string
          workflow_id: string | null
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          conversation_id: string
          created_at?: string
          direction: string
          error?: string | null
          external_id?: string | null
          id?: string
          sent_by?: string
          workflow_id?: string | null
        }
        Update: {
          content?: NonNullable<Json>
          conversation_id?: string
          created_at?: string
          direction?: string
          error?: string | null
          external_id?: string | null
          id?: string
          sent_by?: string
          workflow_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ss_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ss_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ss_messages_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "ss_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_reply_lists: {
        Row: {
          created_at: string
          id: string
          name: string
          replies: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          replies?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          replies?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      ss_runs: {
        Row: {
          contact_id: string
          context: NonNullable<Json>
          created_at: string
          current_node: string | null
          error: string | null
          event_id: string | null
          id: string
          resume_at: string | null
          status: string
          steps: number
          updated_at: string
          workflow_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          context?: NonNullable<Json>
          created_at?: string
          current_node?: string | null
          error?: string | null
          event_id?: string | null
          id?: string
          resume_at?: string | null
          status?: string
          steps?: number
          updated_at?: string
          workflow_id: string
        }
        Update: {
          contact_id?: string
          context?: NonNullable<Json>
          created_at?: string
          current_node?: string | null
          error?: string | null
          event_id?: string | null
          id?: string
          resume_at?: string | null
          status?: string
          steps?: number
          updated_at?: string
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ss_runs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "ss_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ss_runs_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "ss_workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      ss_settings: {
        Row: {
          ai_tone: string
          blocked_words: string[]
          id: boolean
          minutes_saved_per_reply: number
          score_points: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_tone?: string
          blocked_words?: string[]
          id?: boolean
          minutes_saved_per_reply?: number
          score_points?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          ai_tone?: string
          blocked_words?: string[]
          id?: boolean
          minutes_saved_per_reply?: number
          score_points?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      ss_shortcuts: {
        Row: {
          created_at: string
          id: string
          shortcut: string
          text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          shortcut: string
          text: string
        }
        Update: {
          created_at?: string
          id?: string
          shortcut?: string
          text?: string
        }
        Relationships: []
      }
      ss_tags: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      ss_templates: {
        Row: {
          category: string
          created_at: string
          description: string | null
          graph: NonNullable<Json>
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          graph: NonNullable<Json>
          id?: string
          name: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          graph?: NonNullable<Json>
          id?: string
          name?: string
        }
        Relationships: []
      }
      ss_variables: {
        Row: {
          created_at: string
          id: string
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          value?: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          value?: string
        }
        Relationships: []
      }
      ss_workflows: {
        Row: {
          created_at: string
          folder_id: string | null
          graph: NonNullable<Json>
          id: string
          name: string
          published_at: string | null
          runs_count: number
          status: string
          trigger_types: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          folder_id?: string | null
          graph?: NonNullable<Json>
          id?: string
          name?: string
          published_at?: string | null
          runs_count?: number
          status?: string
          trigger_types?: string[]
          updated_at?: string
        }
        Update: {
          created_at?: string
          folder_id?: string | null
          graph?: NonNullable<Json>
          id?: string
          name?: string
          published_at?: string | null
          runs_count?: number
          status?: string
          trigger_types?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ss_workflows_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "ss_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      unidade_documentos: {
        Row: {
          arquivado: boolean
          created_at: string
          data_vencimento: string | null
          id: string
          mime_type: string | null
          nome: string
          storage_path: string
          substituido_por: string | null
          tamanho_bytes: number | null
          tipo: string
          unidade_id: string
          updated_at: string
          versao: number
        }
        ComputedFields: never
        Insert: {
          arquivado?: boolean
          created_at?: string
          data_vencimento?: string | null
          id?: string
          mime_type?: string | null
          nome: string
          storage_path: string
          substituido_por?: string | null
          tamanho_bytes?: number | null
          tipo: string
          unidade_id: string
          updated_at?: string
          versao?: number
        }
        Update: {
          arquivado?: boolean
          created_at?: string
          data_vencimento?: string | null
          id?: string
          mime_type?: string | null
          nome?: string
          storage_path?: string
          substituido_por?: string | null
          tamanho_bytes?: number | null
          tipo?: string
          unidade_id?: string
          updated_at?: string
          versao?: number
        }
        Relationships: [
          {
            foreignKeyName: "unidade_documentos_substituido_por_fkey"
            columns: ["substituido_por"]
            isOneToOne: false
            referencedRelation: "unidade_documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unidade_documentos_unidade_id_fkey"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      unidades: {
        Row: {
          codigo: string | null
          bairro: string | null
          cidade: string | null
          uf: string | null
          jornada_inicio: string
          etapa_atual: number
          etapa_desde: string
          inaugurada_em: string | null
          delivery_ativo: boolean
          crm_lead_id: string | null
          ativo: boolean
          cnpj: string | null
          created_at: string
          endereco: string | null
          id: string
          link_projeto_3d: string | null
          fase: string
          nome: string | null
          numero: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          codigo?: string | null
          bairro?: string | null
          cidade?: string | null
          uf?: string | null
          jornada_inicio?: string
          etapa_atual?: number
          etapa_desde?: string
          inaugurada_em?: string | null
          delivery_ativo?: boolean
          crm_lead_id?: string | null
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          endereco?: string | null
          id?: string
          link_projeto_3d?: string | null
          fase?: string
          nome?: string | null
          numero: string
          updated_at?: string
        }
        Update: {
          codigo?: string | null
          bairro?: string | null
          cidade?: string | null
          uf?: string | null
          jornada_inicio?: string
          etapa_atual?: number
          etapa_desde?: string
          inaugurada_em?: string | null
          delivery_ativo?: boolean
          crm_lead_id?: string | null
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          endereco?: string | null
          id?: string
          link_projeto_3d?: string | null
          fase?: string
          nome?: string | null
          numero?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      instagram_da_unidade: {
        Args: { p_unidade: string }
        Returns: { conta_id: string; username: string | null; foto_url: string | null; conectado_em: string | null }[]
      }
      programar_post_unidade: {
        Args: {
          p_unidade: string
          p_tipo: string
          p_legenda: string
          p_quando: string | null
          p_urls: string[]
          p_titulo?: string | null
        }
        Returns: string
      }
      posts_instagram_unidade: {
        Args: { p_unidade: string }
        Returns: {
          id: string
          tipo: string
          titulo: string | null
          legenda: string | null
          agendado_para: string | null
          status: string
          permalink: string | null
          erro: string | null
          publicado_em: string | null
          capa: string | null
          imagens: number
        }[]
      }
      cancelar_post_unidade: { Args: { p_post: string }; Returns: undefined }
      desconectar_instagram_unidade: { Args: { p_unidade: string }; Returns: undefined }
      pode_instagram_unidade: { Args: { p_unidade: string }; Returns: boolean }
      socio_adicionar_unidade: { Args: { p_socio: string; p_unidade: string }; Returns: undefined }
      socio_transferir_unidade: {
        Args: { p_socio: string; p_de: string; p_para: string }
        Returns: undefined
      }
      socio_remover_unidade: { Args: { p_socio: string; p_unidade: string }; Returns: undefined }
      minhas_unidades: {
        Args: Record<PropertyKey, never>
        Returns: { id: string; numero: string; nome: string | null; codigo: string | null; ativa: boolean }[]
      }
      trocar_minha_unidade: { Args: { p_unidade: string }; Returns: undefined }
      jornada_mover: {
        Args: { _unidade: string; _para: number; _origem?: string }
        Returns: undefined
      }
      delivery_alternar: { Args: { _unidade: string; _ligar: boolean }; Returns: string }
      link_publico: { Args: { _codigo: string }; Returns: Json }
      sou_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      criar_unidade_do_lead: {
        Args: { _lead: string; _bairro: string; _cidade: string; _uf: string }
        Returns: Json
      }
      criar_pedido_camisa_publico: {
        Args: { p_itens: Json; p_unidade_id: string }
        Returns: number
      }
      get_my_unidade_id: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      popular_gastos_padrao: {
        Args: { p_unidade_id: string }
        Returns: undefined
      }
      ss_dashboard: { Args: { _from: string; _to: string }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "franqueado"
      tipo_socio: "administrador" | "cotista"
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
      app_role: ["admin", "franqueado"],
      tipo_socio: ["administrador", "cotista"],
    },
  },
} as const
