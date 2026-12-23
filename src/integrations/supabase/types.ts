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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      agent_tasks: {
        Row: {
          created_at: string
          finished_at: string | null
          http_status: number | null
          id: string
          owner: string | null
          payload: Json | null
          requested_by: string | null
          result: string | null
          result_json: Json | null
          started_at: string | null
          status: string
          task: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finished_at?: string | null
          http_status?: number | null
          id?: string
          owner?: string | null
          payload?: Json | null
          requested_by?: string | null
          result?: string | null
          result_json?: Json | null
          started_at?: string | null
          status?: string
          task: string
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          http_status?: number | null
          id?: string
          owner?: string | null
          payload?: Json | null
          requested_by?: string | null
          result?: string | null
          result_json?: Json | null
          started_at?: string | null
          status?: string
          task?: string
        }
        Relationships: []
      }
      alertas: {
        Row: {
          created_at: string
          data: string
          id: string
          lido: boolean
          mensagem: string | null
          notificado_em: string | null
          ref_id: string | null
          ref_tipo: string | null
          ref_url: string | null
          severidade: Database["public"]["Enums"]["severidade_alerta"]
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: string
          id?: string
          lido?: boolean
          mensagem?: string | null
          notificado_em?: string | null
          ref_id?: string | null
          ref_tipo?: string | null
          ref_url?: string | null
          severidade?: Database["public"]["Enums"]["severidade_alerta"]
          tipo: string
          titulo: string
        }
        Update: {
          created_at?: string
          data?: string
          id?: string
          lido?: boolean
          mensagem?: string | null
          notificado_em?: string | null
          ref_id?: string | null
          ref_tipo?: string | null
          ref_url?: string | null
          severidade?: Database["public"]["Enums"]["severidade_alerta"]
          tipo?: string
          titulo?: string
        }
        Relationships: []
      }
      aplicacao_chat_mensagens: {
        Row: {
          aplicacao_id: string
          autor: string | null
          created_at: string
          id: string
          message: NonNullable<Json>
          msg_id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          aplicacao_id: string
          autor?: string | null
          created_at?: string
          id?: string
          message: NonNullable<Json>
          msg_id: string
          role: string
        }
        Update: {
          aplicacao_id?: string
          autor?: string | null
          created_at?: string
          id?: string
          message?: NonNullable<Json>
          msg_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "aplicacao_chat_mensagens_aplicacao_id_fkey"
            columns: ["aplicacao_id"]
            isOneToOne: false
            referencedRelation: "aplicacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      aplicacao_connectors: {
        Row: {
          aplicacao_id: string
          config: NonNullable<Json>
          created_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aplicacao_id: string
          config?: NonNullable<Json>
          created_at?: string
          updated_at?: string
        }
        Update: {
          aplicacao_id?: string
          config?: NonNullable<Json>
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "aplicacao_connectors_aplicacao_id_fkey"
            columns: ["aplicacao_id"]
            isOneToOne: true
            referencedRelation: "aplicacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      aplicacao_perfis_internos: {
        Row: {
          aplicacao_id: string
          ativo: boolean
          created_at: string
          descricao: string | null
          external_id: string | null
          id: string
          nome_externo: string
        }
        ComputedFields: never
        Insert: {
          aplicacao_id: string
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          external_id?: string | null
          id?: string
          nome_externo: string
        }
        Update: {
          aplicacao_id?: string
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          external_id?: string | null
          id?: string
          nome_externo?: string
        }
        Relationships: [
          {
            foreignKeyName: "aplicacao_perfis_internos_aplicacao_id_fkey"
            columns: ["aplicacao_id"]
            isOneToOne: false
            referencedRelation: "aplicacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      aplicacoes: {
        Row: {
          aprovacao_necessaria: boolean
          connector_type: string
          created_at: string
          criticidade: Database["public"]["Enums"]["criticidade"]
          default_app_role_id: string
          demo_conectado: boolean
          descricao: string | null
          entra_id: string | null
          grupo_id: string | null
          id: string
          instrucoes_acesso: string | null
          instrucoes_revogacao: string | null
          integracao_ativa: boolean
          modo_acesso: string
          nome: string
          origem: string
          owner: string | null
          owner_colaborador_id: string | null
          revisor_colaborador_id: string | null
          teste_detalhe: string | null
          teste_em: string | null
          teste_status: string | null
          tipo_auth: string | null
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          aprovacao_necessaria?: boolean
          connector_type?: string
          created_at?: string
          criticidade?: Database["public"]["Enums"]["criticidade"]
          default_app_role_id?: string
          demo_conectado?: boolean
          descricao?: string | null
          entra_id?: string | null
          grupo_id?: string | null
          id?: string
          instrucoes_acesso?: string | null
          instrucoes_revogacao?: string | null
          integracao_ativa?: boolean
          modo_acesso?: string
          nome: string
          origem?: string
          owner?: string | null
          owner_colaborador_id?: string | null
          revisor_colaborador_id?: string | null
          teste_detalhe?: string | null
          teste_em?: string | null
          teste_status?: string | null
          tipo_auth?: string | null
          updated_at?: string
          url?: string | null
        }
        Update: {
          aprovacao_necessaria?: boolean
          connector_type?: string
          created_at?: string
          criticidade?: Database["public"]["Enums"]["criticidade"]
          default_app_role_id?: string
          demo_conectado?: boolean
          descricao?: string | null
          entra_id?: string | null
          grupo_id?: string | null
          id?: string
          instrucoes_acesso?: string | null
          instrucoes_revogacao?: string | null
          integracao_ativa?: boolean
          modo_acesso?: string
          nome?: string
          origem?: string
          owner?: string | null
          owner_colaborador_id?: string | null
          revisor_colaborador_id?: string | null
          teste_detalhe?: string | null
          teste_em?: string | null
          teste_status?: string | null
          tipo_auth?: string | null
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aplicacoes_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "entra_grupos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aplicacoes_owner_colaborador_id_fkey"
            columns: ["owner_colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aplicacoes_revisor_colaborador_id_fkey"
            columns: ["revisor_colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      areas: {
        Row: {
          ativo: boolean
          created_at: string
          empresa_id: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          empresa_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          empresa_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "areas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria: {
        Row: {
          acao: string
          created_at: string
          detalhes: Json | null
          entidade: string
          entidade_id: string | null
          id: string
          ip: string | null
          operador: string | null
          resumo: string | null
          timestamp: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          detalhes?: Json | null
          entidade: string
          entidade_id?: string | null
          id?: string
          ip?: string | null
          operador?: string | null
          resumo?: string | null
          timestamp?: string
        }
        Update: {
          acao?: string
          created_at?: string
          detalhes?: Json | null
          entidade?: string
          entidade_id?: string | null
          id?: string
          ip?: string | null
          operador?: string | null
          resumo?: string | null
          timestamp?: string
        }
        Relationships: []
      }
      backup_cargo_perfis_20260708: {
        Row: {
          backup_created_at: string | null
          cargo_id: string | null
          created_at: string | null
          id: string | null
          perfil_id: string | null
        }
        ComputedFields: never
        Insert: {
          backup_created_at?: string | null
          cargo_id?: string | null
          created_at?: string | null
          id?: string | null
          perfil_id?: string | null
        }
        Update: {
          backup_created_at?: string | null
          cargo_id?: string | null
          created_at?: string | null
          id?: string | null
          perfil_id?: string | null
        }
        Relationships: []
      }
      backup_cargo_perfis_regex_fix_20260708: {
        Row: {
          backup_created_at: string | null
          cargo_id: string | null
          created_at: string | null
          id: string | null
          perfil_id: string | null
        }
        ComputedFields: never
        Insert: {
          backup_created_at?: string | null
          cargo_id?: string | null
          created_at?: string | null
          id?: string | null
          perfil_id?: string | null
        }
        Update: {
          backup_created_at?: string | null
          cargo_id?: string | null
          created_at?: string | null
          id?: string | null
          perfil_id?: string | null
        }
        Relationships: []
      }
      backup_colaboradores_restore_20260707: {
        Row: {
          area_id: string | null
          cargo_id: string | null
          cpf: string | null
          created_at: string | null
          data_admissao: string | null
          data_desligamento: string | null
          desligado_manual: boolean | null
          desligado_manual_em: string | null
          desligado_manual_por: string | null
          email: string | null
          empresa_id: string | null
          entra_id: string | null
          gestor_id: string | null
          id: string | null
          import_hash: string | null
          localidade_id: string | null
          matricula: string | null
          nome: string | null
          origem: string | null
          sam_account_name: string | null
          status: Database["public"]["Enums"]["status_colaborador"] | null
          suspenso_em: string | null
          suspenso_motivo: string | null
          suspenso_por: string | null
          suspenso_preventivo: boolean | null
          ultima_importacao_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          cargo_id?: string | null
          cpf?: string | null
          created_at?: string | null
          data_admissao?: string | null
          data_desligamento?: string | null
          desligado_manual?: boolean | null
          desligado_manual_em?: string | null
          desligado_manual_por?: string | null
          email?: string | null
          empresa_id?: string | null
          entra_id?: string | null
          gestor_id?: string | null
          id?: string | null
          import_hash?: string | null
          localidade_id?: string | null
          matricula?: string | null
          nome?: string | null
          origem?: string | null
          sam_account_name?: string | null
          status?: Database["public"]["Enums"]["status_colaborador"] | null
          suspenso_em?: string | null
          suspenso_motivo?: string | null
          suspenso_por?: string | null
          suspenso_preventivo?: boolean | null
          ultima_importacao_id?: string | null
          updated_at?: string | null
        }
        Update: {
          area_id?: string | null
          cargo_id?: string | null
          cpf?: string | null
          created_at?: string | null
          data_admissao?: string | null
          data_desligamento?: string | null
          desligado_manual?: boolean | null
          desligado_manual_em?: string | null
          desligado_manual_por?: string | null
          email?: string | null
          empresa_id?: string | null
          entra_id?: string | null
          gestor_id?: string | null
          id?: string | null
          import_hash?: string | null
          localidade_id?: string | null
          matricula?: string | null
          nome?: string | null
          origem?: string | null
          sam_account_name?: string | null
          status?: Database["public"]["Enums"]["status_colaborador"] | null
          suspenso_em?: string | null
          suspenso_motivo?: string | null
          suspenso_por?: string | null
          suspenso_preventivo?: boolean | null
          ultima_importacao_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_perfil_atribuicoes_20260708: {
        Row: {
          ativo: boolean | null
          backup_created_at: string | null
          colaborador_id: string | null
          created_at: string | null
          data_concessao: string | null
          data_revogacao: string | null
          excecao_id: string | null
          id: string | null
          origem: string | null
          perfil_id: string | null
          terceiro_id: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          backup_created_at?: string | null
          colaborador_id?: string | null
          created_at?: string | null
          data_concessao?: string | null
          data_revogacao?: string | null
          excecao_id?: string | null
          id?: string | null
          origem?: string | null
          perfil_id?: string | null
          terceiro_id?: string | null
        }
        Update: {
          ativo?: boolean | null
          backup_created_at?: string | null
          colaborador_id?: string | null
          created_at?: string | null
          data_concessao?: string | null
          data_revogacao?: string | null
          excecao_id?: string | null
          id?: string | null
          origem?: string | null
          perfil_id?: string | null
          terceiro_id?: string | null
        }
        Relationships: []
      }
      backup_perfil_licencas_20260708: {
        Row: {
          backup_created_at: string | null
          id: string | null
          licenca_id: string | null
          perfil_id: string | null
        }
        ComputedFields: never
        Insert: {
          backup_created_at?: string | null
          id?: string | null
          licenca_id?: string | null
          perfil_id?: string | null
        }
        Update: {
          backup_created_at?: string | null
          id?: string | null
          licenca_id?: string | null
          perfil_id?: string | null
        }
        Relationships: []
      }
      cargo_perfis: {
        Row: {
          cargo_id: string
          created_at: string
          id: string
          perfil_id: string
        }
        ComputedFields: never
        Insert: {
          cargo_id: string
          created_at?: string
          id?: string
          perfil_id: string
        }
        Update: {
          cargo_id?: string
          created_at?: string
          id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cargo_perfis_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargo_perfis_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
        ]
      }
      cargos: {
        Row: {
          area_id: string | null
          ativo: boolean
          created_at: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          area_id?: string | null
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cargos_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
        ]
      }
      colab_quarentena: {
        Row: {
          colaborador_id: string | null
          created_at: string
          dados: Json | null
          decidido_em: string | null
          decidido_por: string | null
          detalhe: string | null
          email: string | null
          id: string
          import_job_id: string
          matricula: string | null
          motivo: string
          nome: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          colaborador_id?: string | null
          created_at?: string
          dados?: Json | null
          decidido_em?: string | null
          decidido_por?: string | null
          detalhe?: string | null
          email?: string | null
          id?: string
          import_job_id: string
          matricula?: string | null
          motivo?: string
          nome?: string | null
          status?: string
        }
        Update: {
          colaborador_id?: string | null
          created_at?: string
          dados?: Json | null
          decidido_em?: string | null
          decidido_por?: string | null
          detalhe?: string | null
          email?: string | null
          id?: string
          import_job_id?: string
          matricula?: string | null
          motivo?: string
          nome?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "colab_quarentena_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colab_quarentena_import_job_id_fkey"
            columns: ["import_job_id"]
            isOneToOne: false
            referencedRelation: "sync_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      colaboradores: {
        Row: {
          area_id: string | null
          cargo_id: string | null
          cpf: string | null
          created_at: string
          data_admissao: string | null
          data_desligamento: string | null
          desligado_manual: boolean
          desligado_manual_em: string | null
          desligado_manual_por: string | null
          email: string | null
          empresa_id: string | null
          entra_id: string | null
          gestor_id: string | null
          id: string
          import_hash: string | null
          localidade_id: string | null
          matricula: string | null
          nome: string
          origem: string | null
          sam_account_name: string | null
          status: Database["public"]["Enums"]["status_colaborador"]
          suspenso_em: string | null
          suspenso_motivo: string | null
          suspenso_por: string | null
          suspenso_preventivo: boolean
          ultima_importacao_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          cargo_id?: string | null
          cpf?: string | null
          created_at?: string
          data_admissao?: string | null
          data_desligamento?: string | null
          desligado_manual?: boolean
          desligado_manual_em?: string | null
          desligado_manual_por?: string | null
          email?: string | null
          empresa_id?: string | null
          entra_id?: string | null
          gestor_id?: string | null
          id?: string
          import_hash?: string | null
          localidade_id?: string | null
          matricula?: string | null
          nome: string
          origem?: string | null
          sam_account_name?: string | null
          status?: Database["public"]["Enums"]["status_colaborador"]
          suspenso_em?: string | null
          suspenso_motivo?: string | null
          suspenso_por?: string | null
          suspenso_preventivo?: boolean
          ultima_importacao_id?: string | null
          updated_at?: string
        }
        Update: {
          area_id?: string | null
          cargo_id?: string | null
          cpf?: string | null
          created_at?: string
          data_admissao?: string | null
          data_desligamento?: string | null
          desligado_manual?: boolean
          desligado_manual_em?: string | null
          desligado_manual_por?: string | null
          email?: string | null
          empresa_id?: string | null
          entra_id?: string | null
          gestor_id?: string | null
          id?: string
          import_hash?: string | null
          localidade_id?: string | null
          matricula?: string | null
          nome?: string
          origem?: string | null
          sam_account_name?: string | null
          status?: Database["public"]["Enums"]["status_colaborador"]
          suspenso_em?: string | null
          suspenso_motivo?: string | null
          suspenso_por?: string | null
          suspenso_preventivo?: boolean
          ultima_importacao_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "colaboradores_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaboradores_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaboradores_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaboradores_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "colaboradores_localidade_id_fkey"
            columns: ["localidade_id"]
            isOneToOne: false
            referencedRelation: "localidades"
            referencedColumns: ["id"]
          },
        ]
      }
      contas_admin_conhecidas: {
        Row: {
          created_at: string
          created_by: string | null
          display_name: string | null
          dono_responsavel: string | null
          email: string | null
          entra_id: string
          id: string
          motivo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          display_name?: string | null
          dono_responsavel?: string | null
          email?: string | null
          entra_id: string
          id?: string
          motivo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          display_name?: string | null
          dono_responsavel?: string | null
          email?: string | null
          entra_id?: string
          id?: string
          motivo?: string
          updated_at?: string
        }
        Relationships: []
      }
      contas_servico: {
        Row: {
          ativo: boolean
          created_at: string
          criticidade: Database["public"]["Enums"]["criticidade"]
          dono_colaborador_id: string | null
          email: string | null
          entra_ativo: boolean | null
          entra_id: string | null
          finalidade: string | null
          id: string
          nome: string
          sam_account_name: string | null
          sistemas: string | null
          terceiro_id: string | null
          ultima_revalidacao: string | null
          ultimo_login: string | null
          updated_at: string
          verificacao_detalhe: string | null
          verificado_em: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          criticidade?: Database["public"]["Enums"]["criticidade"]
          dono_colaborador_id?: string | null
          email?: string | null
          entra_ativo?: boolean | null
          entra_id?: string | null
          finalidade?: string | null
          id?: string
          nome: string
          sam_account_name?: string | null
          sistemas?: string | null
          terceiro_id?: string | null
          ultima_revalidacao?: string | null
          ultimo_login?: string | null
          updated_at?: string
          verificacao_detalhe?: string | null
          verificado_em?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          criticidade?: Database["public"]["Enums"]["criticidade"]
          dono_colaborador_id?: string | null
          email?: string | null
          entra_ativo?: boolean | null
          entra_id?: string | null
          finalidade?: string | null
          id?: string
          nome?: string
          sam_account_name?: string | null
          sistemas?: string | null
          terceiro_id?: string | null
          ultima_revalidacao?: string | null
          ultimo_login?: string | null
          updated_at?: string
          verificacao_detalhe?: string | null
          verificado_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contas_servico_dono_colaborador_id_fkey"
            columns: ["dono_colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_servico_terceiro_id_fkey"
            columns: ["terceiro_id"]
            isOneToOne: true
            referencedRelation: "terceiros"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          ativo: boolean
          cnpj: string | null
          created_at: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      entra_grupos: {
        Row: {
          descricao: string | null
          entra_id: string
          id: string
          nome: string
          on_premises_sync: boolean
          owner: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          descricao?: string | null
          entra_id: string
          id?: string
          nome: string
          on_premises_sync?: boolean
          owner?: string | null
          updated_at?: string
        }
        Update: {
          descricao?: string | null
          entra_id?: string
          id?: string
          nome?: string
          on_premises_sync?: boolean
          owner?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      entra_licencas: {
        Row: {
          capability_status: string | null
          em_uso: number
          friendly_name: string | null
          id: string
          is_trial: boolean
          nome: string
          sku_id: string
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capability_status?: string | null
          em_uso?: number
          friendly_name?: string | null
          id?: string
          is_trial?: boolean
          nome: string
          sku_id: string
          total?: number
          updated_at?: string
        }
        Update: {
          capability_status?: string | null
          em_uso?: number
          friendly_name?: string | null
          id?: string
          is_trial?: boolean
          nome?: string
          sku_id?: string
          total?: number
          updated_at?: string
        }
        Relationships: []
      }
      entra_role_members: {
        Row: {
          assignment_type: string
          colaborador_id: string | null
          directory_scope_id: string | null
          end_at: string | null
          id: string
          role_id: string
          start_at: string | null
          updated_at: string
          user_display_name: string | null
          user_email: string | null
          user_entra_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_type?: string
          colaborador_id?: string | null
          directory_scope_id?: string | null
          end_at?: string | null
          id?: string
          role_id: string
          start_at?: string | null
          updated_at?: string
          user_display_name?: string | null
          user_email?: string | null
          user_entra_id: string
        }
        Update: {
          assignment_type?: string
          colaborador_id?: string | null
          directory_scope_id?: string | null
          end_at?: string | null
          id?: string
          role_id?: string
          start_at?: string | null
          updated_at?: string
          user_display_name?: string | null
          user_email?: string | null
          user_entra_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entra_role_members_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entra_role_members_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "entra_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      entra_roles: {
        Row: {
          descricao: string | null
          id: string
          is_built_in: boolean
          is_privileged: boolean
          nome: string
          role_id: string
          template_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          descricao?: string | null
          id?: string
          is_built_in?: boolean
          is_privileged?: boolean
          nome: string
          role_id: string
          template_id?: string | null
          updated_at?: string
        }
        Update: {
          descricao?: string | null
          id?: string
          is_built_in?: boolean
          is_privileged?: boolean
          nome?: string
          role_id?: string
          template_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      eventos_jml: {
        Row: {
          colaborador_id: string | null
          colaborador_nome: string | null
          created_at: string
          dados_antes: Json | null
          dados_depois: Json | null
          erro_mensagem: string | null
          id: string
          max_tentativas: number
          origem: string | null
          status: Database["public"]["Enums"]["status_evento_jml"]
          tentativas: number
          terceiro_id: string | null
          tipo: Database["public"]["Enums"]["tipo_evento_jml"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string
          dados_antes?: Json | null
          dados_depois?: Json | null
          erro_mensagem?: string | null
          id?: string
          max_tentativas?: number
          origem?: string | null
          status?: Database["public"]["Enums"]["status_evento_jml"]
          tentativas?: number
          terceiro_id?: string | null
          tipo: Database["public"]["Enums"]["tipo_evento_jml"]
          updated_at?: string
        }
        Update: {
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string
          dados_antes?: Json | null
          dados_depois?: Json | null
          erro_mensagem?: string | null
          id?: string
          max_tentativas?: number
          origem?: string | null
          status?: Database["public"]["Enums"]["status_evento_jml"]
          tentativas?: number
          terceiro_id?: string | null
          tipo?: Database["public"]["Enums"]["tipo_evento_jml"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_jml_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_jml_terceiro_id_fkey"
            columns: ["terceiro_id"]
            isOneToOne: false
            referencedRelation: "terceiros"
            referencedColumns: ["id"]
          },
        ]
      }
      excecoes: {
        Row: {
          aprovador: string | null
          colaborador_id: string | null
          colaborador_nome: string | null
          created_at: string
          data_decisao: string | null
          id: string
          justificativa: string
          perfil_id: string | null
          perfil_solicitado: string | null
          solicitante: string
          status: Database["public"]["Enums"]["status_excecao"]
          tipo_excecao: string
          updated_at: string
          validade: string | null
        }
        ComputedFields: never
        Insert: {
          aprovador?: string | null
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string
          data_decisao?: string | null
          id?: string
          justificativa: string
          perfil_id?: string | null
          perfil_solicitado?: string | null
          solicitante: string
          status?: Database["public"]["Enums"]["status_excecao"]
          tipo_excecao?: string
          updated_at?: string
          validade?: string | null
        }
        Update: {
          aprovador?: string | null
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string
          data_decisao?: string | null
          id?: string
          justificativa?: string
          perfil_id?: string | null
          perfil_solicitado?: string | null
          solicitante?: string
          status?: Database["public"]["Enums"]["status_excecao"]
          tipo_excecao?: string
          updated_at?: string
          validade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "excecoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "excecoes_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
        ]
      }
      iam_access_evidence: {
        Row: {
          action_type: string
          actor_attribution: string
          approved_at: string | null
          approved_by: string | null
          authenticated_actor_id: string | null
          colaborador_id: string | null
          correlation_id: string | null
          event_at: string
          id: string
          operation: string
          outcome_scope: string
          processed_at: string | null
          processed_by: string | null
          queue_created_at: string
          queue_id: string
          requested_by: string | null
          resource_key: string | null
          source_kind: string
          status: string
          terceiro_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          actor_attribution: string
          approved_at?: string | null
          approved_by?: string | null
          authenticated_actor_id?: string | null
          colaborador_id?: string | null
          correlation_id?: string | null
          event_at?: string
          id?: string
          operation: string
          outcome_scope: string
          processed_at?: string | null
          processed_by?: string | null
          queue_created_at: string
          queue_id: string
          requested_by?: string | null
          resource_key?: string | null
          source_kind: string
          status: string
          terceiro_id?: string | null
        }
        Update: {
          action_type?: string
          actor_attribution?: string
          approved_at?: string | null
          approved_by?: string | null
          authenticated_actor_id?: string | null
          colaborador_id?: string | null
          correlation_id?: string | null
          event_at?: string
          id?: string
          operation?: string
          outcome_scope?: string
          processed_at?: string | null
          processed_by?: string | null
          queue_created_at?: string
          queue_id?: string
          requested_by?: string | null
          resource_key?: string | null
          source_kind?: string
          status?: string
          terceiro_id?: string | null
        }
        Relationships: []
      }
      iam_agent_status: {
        Row: {
          details: NonNullable<Json>
          execute_mode: boolean | null
          host: string | null
          last_claim_at: string | null
          last_result: string | null
          last_result_at: string | null
          last_seen_at: string
          owner: string
          version: string | null
        }
        ComputedFields: never
        Insert: {
          details?: NonNullable<Json>
          execute_mode?: boolean | null
          host?: string | null
          last_claim_at?: string | null
          last_result?: string | null
          last_result_at?: string | null
          last_seen_at?: string
          owner: string
          version?: string | null
        }
        Update: {
          details?: NonNullable<Json>
          execute_mode?: boolean | null
          host?: string | null
          last_claim_at?: string | null
          last_result?: string | null
          last_result_at?: string | null
          last_seen_at?: string
          owner?: string
          version?: string | null
        }
        Relationships: []
      }
      iam_change_backups: {
        Row: {
          actor: string | null
          correlation_id: string | null
          created_at: string
          expires_at: string
          id: string
          new_data: Json | null
          old_data: Json | null
          operation: string
          reason: string | null
          record_id: string | null
          source: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          correlation_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          operation: string
          reason?: string | null
          record_id?: string | null
          source?: string
          table_name: string
        }
        Update: {
          actor?: string | null
          correlation_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          operation?: string
          reason?: string | null
          record_id?: string | null
          source?: string
          table_name?: string
        }
        Relationships: []
      }
      iam_incident_backup_20261110_eventos: {
        Row: {
          backup_created_at: string | null
          colaborador_id: string | null
          colaborador_nome: string | null
          created_at: string | null
          dados_antes: Json | null
          dados_depois: Json | null
          erro_mensagem: string | null
          id: string | null
          max_tentativas: number | null
          origem: string | null
          status: Database["public"]["Enums"]["status_evento_jml"] | null
          tentativas: number | null
          terceiro_id: string | null
          tipo: Database["public"]["Enums"]["tipo_evento_jml"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backup_created_at?: string | null
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string | null
          dados_antes?: Json | null
          dados_depois?: Json | null
          erro_mensagem?: string | null
          id?: string | null
          max_tentativas?: number | null
          origem?: string | null
          status?: Database["public"]["Enums"]["status_evento_jml"] | null
          tentativas?: number | null
          terceiro_id?: string | null
          tipo?: Database["public"]["Enums"]["tipo_evento_jml"] | null
          updated_at?: string | null
        }
        Update: {
          backup_created_at?: string | null
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string | null
          dados_antes?: Json | null
          dados_depois?: Json | null
          erro_mensagem?: string | null
          id?: string | null
          max_tentativas?: number | null
          origem?: string | null
          status?: Database["public"]["Enums"]["status_evento_jml"] | null
          tentativas?: number | null
          terceiro_id?: string | null
          tipo?: Database["public"]["Enums"]["tipo_evento_jml"] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      iam_incident_backup_20261110_eventos_preexec: {
        Row: {
          backup_created_at: string | null
          colaborador_id: string | null
          colaborador_nome: string | null
          created_at: string | null
          dados_antes: Json | null
          dados_depois: Json | null
          erro_mensagem: string | null
          id: string | null
          max_tentativas: number | null
          origem: string | null
          status: Database["public"]["Enums"]["status_evento_jml"] | null
          tentativas: number | null
          terceiro_id: string | null
          tipo: Database["public"]["Enums"]["tipo_evento_jml"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backup_created_at?: string | null
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string | null
          dados_antes?: Json | null
          dados_depois?: Json | null
          erro_mensagem?: string | null
          id?: string | null
          max_tentativas?: number | null
          origem?: string | null
          status?: Database["public"]["Enums"]["status_evento_jml"] | null
          tentativas?: number | null
          terceiro_id?: string | null
          tipo?: Database["public"]["Enums"]["tipo_evento_jml"] | null
          updated_at?: string | null
        }
        Update: {
          backup_created_at?: string | null
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string | null
          dados_antes?: Json | null
          dados_depois?: Json | null
          erro_mensagem?: string | null
          id?: string | null
          max_tentativas?: number | null
          origem?: string | null
          status?: Database["public"]["Enums"]["status_evento_jml"] | null
          tentativas?: number | null
          terceiro_id?: string | null
          tipo?: Database["public"]["Enums"]["tipo_evento_jml"] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      iam_incident_backup_20261110_queue: {
        Row: {
          action_type: string | null
          approved_at: string | null
          approved_by: string | null
          backup_created_at: string | null
          claim_attempts: number | null
          claim_owner: string | null
          claim_token: string | null
          claimed_at: string | null
          colaborador_id: string | null
          correlation_id: string | null
          created_at: string | null
          error_code: string | null
          id: string | null
          lease_expires_at: string | null
          max_retries: number | null
          next_retry_at: string | null
          payload_json: Json | null
          processed_at: string | null
          processed_by: string | null
          rejection_reason: string | null
          requested_by: string | null
          resource_key: string | null
          result_message: string | null
          retry_count: number | null
          status: string | null
          target_identity: string | null
          terceiro_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          approved_at?: string | null
          approved_by?: string | null
          backup_created_at?: string | null
          claim_attempts?: number | null
          claim_owner?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          colaborador_id?: string | null
          correlation_id?: string | null
          created_at?: string | null
          error_code?: string | null
          id?: string | null
          lease_expires_at?: string | null
          max_retries?: number | null
          next_retry_at?: string | null
          payload_json?: Json | null
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_by?: string | null
          resource_key?: string | null
          result_message?: string | null
          retry_count?: number | null
          status?: string | null
          target_identity?: string | null
          terceiro_id?: string | null
          updated_at?: string | null
        }
        Update: {
          action_type?: string | null
          approved_at?: string | null
          approved_by?: string | null
          backup_created_at?: string | null
          claim_attempts?: number | null
          claim_owner?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          colaborador_id?: string | null
          correlation_id?: string | null
          created_at?: string | null
          error_code?: string | null
          id?: string | null
          lease_expires_at?: string | null
          max_retries?: number | null
          next_retry_at?: string | null
          payload_json?: Json | null
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_by?: string | null
          resource_key?: string | null
          result_message?: string | null
          retry_count?: number | null
          status?: string | null
          target_identity?: string | null
          terceiro_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      iam_incident_backup_20261110_queue_preexec: {
        Row: {
          action_type: string | null
          approved_at: string | null
          approved_by: string | null
          backup_created_at: string | null
          claim_attempts: number | null
          claim_owner: string | null
          claim_token: string | null
          claimed_at: string | null
          colaborador_id: string | null
          correlation_id: string | null
          created_at: string | null
          error_code: string | null
          id: string | null
          lease_expires_at: string | null
          max_retries: number | null
          next_retry_at: string | null
          payload_json: Json | null
          processed_at: string | null
          processed_by: string | null
          rejection_reason: string | null
          requested_by: string | null
          resource_key: string | null
          result_message: string | null
          retry_count: number | null
          status: string | null
          target_identity: string | null
          terceiro_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          approved_at?: string | null
          approved_by?: string | null
          backup_created_at?: string | null
          claim_attempts?: number | null
          claim_owner?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          colaborador_id?: string | null
          correlation_id?: string | null
          created_at?: string | null
          error_code?: string | null
          id?: string | null
          lease_expires_at?: string | null
          max_retries?: number | null
          next_retry_at?: string | null
          payload_json?: Json | null
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_by?: string | null
          resource_key?: string | null
          result_message?: string | null
          retry_count?: number | null
          status?: string | null
          target_identity?: string | null
          terceiro_id?: string | null
          updated_at?: string | null
        }
        Update: {
          action_type?: string | null
          approved_at?: string | null
          approved_by?: string | null
          backup_created_at?: string | null
          claim_attempts?: number | null
          claim_owner?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          colaborador_id?: string | null
          correlation_id?: string | null
          created_at?: string | null
          error_code?: string | null
          id?: string | null
          lease_expires_at?: string | null
          max_retries?: number | null
          next_retry_at?: string | null
          payload_json?: Json | null
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_by?: string | null
          resource_key?: string | null
          result_message?: string | null
          retry_count?: number | null
          status?: string | null
          target_identity?: string | null
          terceiro_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      iam_queue: {
        Row: {
          action_type: string
          approved_at: string | null
          approved_by: string | null
          claim_attempts: number
          claim_owner: string | null
          claim_token: string | null
          claimed_at: string | null
          colaborador_id: string | null
          correlation_id: string
          created_at: string
          error_code: string | null
          id: string
          lease_expires_at: string | null
          max_retries: number
          next_retry_at: string | null
          payload_json: NonNullable<Json>
          processed_at: string | null
          processed_by: string | null
          rejection_reason: string | null
          requested_by: string | null
          resource_key: string | null
          result_message: string | null
          retry_count: number
          status: string
          step_order: number | null
          target_identity: string | null
          terceiro_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          approved_at?: string | null
          approved_by?: string | null
          claim_attempts?: number
          claim_owner?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          colaborador_id?: string | null
          correlation_id?: string
          created_at?: string
          error_code?: string | null
          id?: string
          lease_expires_at?: string | null
          max_retries?: number
          next_retry_at?: string | null
          payload_json: NonNullable<Json>
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_by?: string | null
          resource_key?: string | null
          result_message?: string | null
          retry_count?: number
          status?: string
          step_order?: number | null
          target_identity?: string | null
          terceiro_id?: string | null
          updated_at?: string | null
        }
        Update: {
          action_type?: string
          approved_at?: string | null
          approved_by?: string | null
          claim_attempts?: number
          claim_owner?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          colaborador_id?: string | null
          correlation_id?: string
          created_at?: string
          error_code?: string | null
          id?: string
          lease_expires_at?: string | null
          max_retries?: number
          next_retry_at?: string | null
          payload_json?: NonNullable<Json>
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_by?: string | null
          resource_key?: string | null
          result_message?: string | null
          retry_count?: number
          status?: string
          step_order?: number | null
          target_identity?: string | null
          terceiro_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "iam_queue_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "iam_queue_terceiro_id_fkey"
            columns: ["terceiro_id"]
            isOneToOne: false
            referencedRelation: "terceiros"
            referencedColumns: ["id"]
          },
        ]
      }
      iam_recovery_backup_20261110: {
        Row: {
          action_type: string | null
          approved_at: string | null
          approved_by: string | null
          backup_created_at: string | null
          claim_attempts: number | null
          claim_owner: string | null
          claim_token: string | null
          claimed_at: string | null
          colaborador_id: string | null
          correlation_id: string | null
          created_at: string | null
          error_code: string | null
          id: string | null
          lease_expires_at: string | null
          max_retries: number | null
          next_retry_at: string | null
          payload_json: Json | null
          processed_at: string | null
          processed_by: string | null
          rejection_reason: string | null
          requested_by: string | null
          resource_key: string | null
          result_message: string | null
          retry_count: number | null
          status: string | null
          target_identity: string | null
          terceiro_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          approved_at?: string | null
          approved_by?: string | null
          backup_created_at?: string | null
          claim_attempts?: number | null
          claim_owner?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          colaborador_id?: string | null
          correlation_id?: string | null
          created_at?: string | null
          error_code?: string | null
          id?: string | null
          lease_expires_at?: string | null
          max_retries?: number | null
          next_retry_at?: string | null
          payload_json?: Json | null
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_by?: string | null
          resource_key?: string | null
          result_message?: string | null
          retry_count?: number | null
          status?: string | null
          target_identity?: string | null
          terceiro_id?: string | null
          updated_at?: string | null
        }
        Update: {
          action_type?: string | null
          approved_at?: string | null
          approved_by?: string | null
          backup_created_at?: string | null
          claim_attempts?: number | null
          claim_owner?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          colaborador_id?: string | null
          correlation_id?: string | null
          created_at?: string | null
          error_code?: string | null
          id?: string | null
          lease_expires_at?: string | null
          max_retries?: number | null
          next_retry_at?: string | null
          payload_json?: Json | null
          processed_at?: string | null
          processed_by?: string | null
          rejection_reason?: string | null
          requested_by?: string | null
          resource_key?: string | null
          result_message?: string | null
          retry_count?: number | null
          status?: string | null
          target_identity?: string | null
          terceiro_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      licencas: {
        Row: {
          aplicacao_id: string | null
          created_at: string
          custo_unitario: number | null
          em_uso: number
          id: string
          nome: string
          owner: string | null
          renovacao: string | null
          tipo: string | null
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aplicacao_id?: string | null
          created_at?: string
          custo_unitario?: number | null
          em_uso?: number
          id?: string
          nome: string
          owner?: string | null
          renovacao?: string | null
          tipo?: string | null
          total?: number
          updated_at?: string
        }
        Update: {
          aplicacao_id?: string | null
          created_at?: string
          custo_unitario?: number | null
          em_uso?: number
          id?: string
          nome?: string
          owner?: string | null
          renovacao?: string | null
          tipo?: string | null
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "licencas_aplicacao_id_fkey"
            columns: ["aplicacao_id"]
            isOneToOne: false
            referencedRelation: "aplicacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      localidades: {
        Row: {
          ativo: boolean
          created_at: string
          empresa_id: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          empresa_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          empresa_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "localidades_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      matriz_mapeamentos: {
        Row: {
          acc_id: string
          cargo_id: string | null
          created_at: string
          evidence_ref: string | null
          id: string
          perfil_id: string | null
          resource_id: string | null
          resource_type: string
          technical_status: string
          version_sha256: string
        }
        ComputedFields: never
        Insert: {
          acc_id: string
          cargo_id?: string | null
          created_at?: string
          evidence_ref?: string | null
          id?: string
          perfil_id?: string | null
          resource_id?: string | null
          resource_type: string
          technical_status?: string
          version_sha256: string
        }
        Update: {
          acc_id?: string
          cargo_id?: string | null
          created_at?: string
          evidence_ref?: string | null
          id?: string
          perfil_id?: string | null
          resource_id?: string | null
          resource_type?: string
          technical_status?: string
          version_sha256?: string
        }
        Relationships: [
          {
            foreignKeyName: "matriz_mapeamentos_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriz_mapeamentos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriz_mapeamentos_version_sha256_acc_id_fkey"
            columns: ["version_sha256", "acc_id"]
            isOneToOne: false
            referencedRelation: "matriz_requisitos"
            referencedColumns: ["version_sha256", "acc_id"]
          },
        ]
      }
      matriz_requisitos: {
        Row: {
          acc_id: string
          access_type: string
          area_id: string | null
          area_name: string
          cargo_id: string | null
          cargo_name: string
          created_at: string
          individual_or_shared: string
          macro_area_name: string
          required_for_role: string
          sod_flag: string
          source_data: NonNullable<Json>
          source_row: number
          system_name: string
          technical_status: string
          version_sha256: string
        }
        ComputedFields: never
        Insert: {
          acc_id: string
          access_type?: string
          area_id?: string | null
          area_name: string
          cargo_id?: string | null
          cargo_name: string
          created_at?: string
          individual_or_shared?: string
          macro_area_name: string
          required_for_role?: string
          sod_flag?: string
          source_data: NonNullable<Json>
          source_row: number
          system_name: string
          technical_status?: string
          version_sha256: string
        }
        Update: {
          acc_id?: string
          access_type?: string
          area_id?: string | null
          area_name?: string
          cargo_id?: string | null
          cargo_name?: string
          created_at?: string
          individual_or_shared?: string
          macro_area_name?: string
          required_for_role?: string
          sod_flag?: string
          source_data?: NonNullable<Json>
          source_row?: number
          system_name?: string
          technical_status?: string
          version_sha256?: string
        }
        Relationships: [
          {
            foreignKeyName: "matriz_requisitos_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriz_requisitos_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriz_requisitos_version_sha256_fkey"
            columns: ["version_sha256"]
            isOneToOne: false
            referencedRelation: "matriz_versoes"
            referencedColumns: ["sha256"]
          },
        ]
      }
      matriz_versoes: {
        Row: {
          approved: boolean
          expected_count: number
          imported_at: string
          sha256: string
          source_name: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          expected_count: number
          imported_at?: string
          sha256: string
          source_name: string
        }
        Update: {
          approved?: boolean
          expected_count?: number
          imported_at?: string
          sha256?: string
          source_name?: string
        }
        Relationships: []
      }
      movimentacoes_usuarios: {
        Row: {
          created_at: string
          id: string
          ocorrido_em: string
          origem: string | null
          pessoa_id: string
          pessoa_tipo: string
          registrado_por: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ocorrido_em?: string
          origem?: string | null
          pessoa_id: string
          pessoa_tipo: string
          registrado_por?: string | null
          tipo: string
        }
        Update: {
          created_at?: string
          id?: string
          ocorrido_em?: string
          origem?: string | null
          pessoa_id?: string
          pessoa_tipo?: string
          registrado_por?: string | null
          tipo?: string
        }
        Relationships: []
      }
      parametros: {
        Row: {
          chave: string
          descricao: string | null
          id: string
          updated_at: string
          valor: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          descricao?: string | null
          id?: string
          updated_at?: string
          valor: string
        }
        Update: {
          chave?: string
          descricao?: string | null
          id?: string
          updated_at?: string
          valor?: string
        }
        Relationships: []
      }
      perfil_aplicacoes: {
        Row: {
          aplicacao_id: string
          created_at: string
          id: string
          perfil_id: string
        }
        ComputedFields: never
        Insert: {
          aplicacao_id: string
          created_at?: string
          id?: string
          perfil_id: string
        }
        Update: {
          aplicacao_id?: string
          created_at?: string
          id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfil_aplicacoes_aplicacao_id_fkey"
            columns: ["aplicacao_id"]
            isOneToOne: false
            referencedRelation: "aplicacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_aplicacoes_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
        ]
      }
      perfil_apps_internos: {
        Row: {
          aplicacao_id: string
          created_at: string
          id: string
          perfil_id: string
          perfil_interno_id: string
        }
        ComputedFields: never
        Insert: {
          aplicacao_id: string
          created_at?: string
          id?: string
          perfil_id: string
          perfil_interno_id: string
        }
        Update: {
          aplicacao_id?: string
          created_at?: string
          id?: string
          perfil_id?: string
          perfil_interno_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfil_apps_internos_aplicacao_id_fkey"
            columns: ["aplicacao_id"]
            isOneToOne: false
            referencedRelation: "aplicacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_apps_internos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_apps_internos_perfil_interno_id_fkey"
            columns: ["perfil_interno_id"]
            isOneToOne: false
            referencedRelation: "aplicacao_perfis_internos"
            referencedColumns: ["id"]
          },
        ]
      }
      perfil_atribuicoes: {
        Row: {
          ativo: boolean
          colaborador_id: string | null
          created_at: string
          data_concessao: string
          data_revogacao: string | null
          excecao_id: string | null
          id: string
          origem: string | null
          perfil_id: string
          terceiro_id: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          colaborador_id?: string | null
          created_at?: string
          data_concessao?: string
          data_revogacao?: string | null
          excecao_id?: string | null
          id?: string
          origem?: string | null
          perfil_id: string
          terceiro_id?: string | null
        }
        Update: {
          ativo?: boolean
          colaborador_id?: string | null
          created_at?: string
          data_concessao?: string
          data_revogacao?: string | null
          excecao_id?: string | null
          id?: string
          origem?: string | null
          perfil_id?: string
          terceiro_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "perfil_atribuicoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_atribuicoes_excecao_id_fkey"
            columns: ["excecao_id"]
            isOneToOne: false
            referencedRelation: "excecoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_atribuicoes_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_atribuicoes_terceiro_id_fkey"
            columns: ["terceiro_id"]
            isOneToOne: false
            referencedRelation: "terceiros"
            referencedColumns: ["id"]
          },
        ]
      }
      perfil_grupos: {
        Row: {
          grupo_id: string
          id: string
          perfil_id: string
        }
        ComputedFields: never
        Insert: {
          grupo_id: string
          id?: string
          perfil_id: string
        }
        Update: {
          grupo_id?: string
          id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfil_grupos_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "entra_grupos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_grupos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
        ]
      }
      perfil_licencas: {
        Row: {
          id: string
          licenca_id: string
          perfil_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          licenca_id: string
          perfil_id: string
        }
        Update: {
          id?: string
          licenca_id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfil_licencas_licenca_id_fkey"
            columns: ["licenca_id"]
            isOneToOne: false
            referencedRelation: "entra_licencas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_licencas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
        ]
      }
      perfil_sharepoint: {
        Row: {
          created_at: string
          id: string
          pasta_nivel1_id: string | null
          pasta_nivel2_id: string | null
          perfil_id: string
          permissao: string
          site_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          pasta_nivel1_id?: string | null
          pasta_nivel2_id?: string | null
          perfil_id: string
          permissao?: string
          site_id: string
        }
        Update: {
          created_at?: string
          id?: string
          pasta_nivel1_id?: string | null
          pasta_nivel2_id?: string | null
          perfil_id?: string
          permissao?: string
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "perfil_sharepoint_pasta_nivel1_id_fkey"
            columns: ["pasta_nivel1_id"]
            isOneToOne: false
            referencedRelation: "sharepoint_pastas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_sharepoint_pasta_nivel2_id_fkey"
            columns: ["pasta_nivel2_id"]
            isOneToOne: false
            referencedRelation: "sharepoint_pastas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_sharepoint_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_sharepoint_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sharepoint_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      perfis_acesso: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          id: string
          nome: string
          tipo: Database["public"]["Enums"]["tipo_perfil"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          tipo?: Database["public"]["Enums"]["tipo_perfil"]
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          tipo?: Database["public"]["Enums"]["tipo_perfil"]
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          ativo: boolean
          avatar_url: string | null
          created_at: string | null
          email: string
          id: string
          must_change_password: boolean
          nome: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          avatar_url?: string | null
          created_at?: string | null
          email: string
          id: string
          must_change_password?: boolean
          nome: string
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean
          avatar_url?: string | null
          created_at?: string | null
          email?: string
          id?: string
          must_change_password?: boolean
          nome?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      revisao_itens: {
        Row: {
          area_nome: string | null
          cargo_nome: string | null
          colaborador_id: string | null
          colaborador_nome: string | null
          created_at: string
          decidido_em: string | null
          decidido_por: string | null
          decisao: string | null
          executado_em: string | null
          id: string
          justificativa: string | null
          origem: string | null
          perfil_id: string | null
          perfil_nome: string | null
          recurso_nome: string | null
          resource_key: string | null
          revisao_id: string
          terceiro_id: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          area_nome?: string | null
          cargo_nome?: string | null
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          decisao?: string | null
          executado_em?: string | null
          id?: string
          justificativa?: string | null
          origem?: string | null
          perfil_id?: string | null
          perfil_nome?: string | null
          recurso_nome?: string | null
          resource_key?: string | null
          revisao_id: string
          terceiro_id?: string | null
          tipo?: string
        }
        Update: {
          area_nome?: string | null
          cargo_nome?: string | null
          colaborador_id?: string | null
          colaborador_nome?: string | null
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          decisao?: string | null
          executado_em?: string | null
          id?: string
          justificativa?: string | null
          origem?: string | null
          perfil_id?: string | null
          perfil_nome?: string | null
          recurso_nome?: string | null
          resource_key?: string | null
          revisao_id?: string
          terceiro_id?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "revisao_itens_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revisao_itens_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revisao_itens_revisao_id_fkey"
            columns: ["revisao_id"]
            isOneToOne: false
            referencedRelation: "revisoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revisao_itens_terceiro_id_fkey"
            columns: ["terceiro_id"]
            isOneToOne: false
            referencedRelation: "terceiros"
            referencedColumns: ["id"]
          },
        ]
      }
      revisoes: {
        Row: {
          aplicacao_id: string | null
          concluida_em: string | null
          concluida_por: string | null
          created_at: string
          criada_por: string | null
          data_fim: string | null
          data_inicio: string | null
          descricao: string | null
          gestor_id: string | null
          id: string
          itens_revisados: number
          lembrete_enviado_em: string | null
          nome: string
          owner_email: string | null
          responsavel: string | null
          resultado: Json | null
          status: Database["public"]["Enums"]["status_revisao"]
          tipo: string | null
          token: string | null
          token_expires_at: string | null
          total_itens: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aplicacao_id?: string | null
          concluida_em?: string | null
          concluida_por?: string | null
          created_at?: string
          criada_por?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          itens_revisados?: number
          lembrete_enviado_em?: string | null
          nome: string
          owner_email?: string | null
          responsavel?: string | null
          resultado?: Json | null
          status?: Database["public"]["Enums"]["status_revisao"]
          tipo?: string | null
          token?: string | null
          token_expires_at?: string | null
          total_itens?: number
          updated_at?: string
        }
        Update: {
          aplicacao_id?: string | null
          concluida_em?: string | null
          concluida_por?: string | null
          created_at?: string
          criada_por?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          itens_revisados?: number
          lembrete_enviado_em?: string | null
          nome?: string
          owner_email?: string | null
          responsavel?: string | null
          resultado?: Json | null
          status?: Database["public"]["Enums"]["status_revisao"]
          tipo?: string | null
          token?: string | null
          token_expires_at?: string | null
          total_itens?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "revisoes_aplicacao_id_fkey"
            columns: ["aplicacao_id"]
            isOneToOne: false
            referencedRelation: "aplicacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revisoes_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      rh_audit_person_snapshots: {
        Row: {
          audit_id: string
          captured_at: string
          pessoa: string
          pessoa_id: string
        }
        ComputedFields: never
        Insert: {
          audit_id: string
          captured_at?: string
          pessoa: string
          pessoa_id: string
        }
        Update: {
          audit_id?: string
          captured_at?: string
          pessoa?: string
          pessoa_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rh_audit_person_snapshots_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: true
            referencedRelation: "auditoria"
            referencedColumns: ["id"]
          },
        ]
      }
      rh_collection_runs: {
        Row: {
          canonical_rows: number
          collected_at: string
          created_at: string
          cycle_status: string
          id: string
          identity_writes: number
          import_status: string
          previous_filename: string
          raw_rows: number
          source_filename: string
          source_modified_at: string
          source_sha256: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          canonical_rows: number
          collected_at: string
          created_at?: string
          cycle_status?: string
          id: string
          identity_writes?: number
          import_status?: string
          previous_filename: string
          raw_rows: number
          source_filename: string
          source_modified_at: string
          source_sha256: string
          summary: NonNullable<Json>
        }
        Update: {
          canonical_rows?: number
          collected_at?: string
          created_at?: string
          cycle_status?: string
          id?: string
          identity_writes?: number
          import_status?: string
          previous_filename?: string
          raw_rows?: number
          source_filename?: string
          source_modified_at?: string
          source_sha256?: string
          summary?: NonNullable<Json>
        }
        Relationships: []
      }
      sharepoint_ownership_batches: {
        Row: {
          batch_no: number
          payload: NonNullable<Json>
          run_id: string
        }
        ComputedFields: never
        Insert: {
          batch_no: number
          payload: NonNullable<Json>
          run_id: string
        }
        Update: {
          batch_no?: number
          payload?: NonNullable<Json>
          run_id?: string
        }
        Relationships: []
      }
      sharepoint_ownership_sync_runs: {
        Row: {
          applied_at: string
          collected_at: string
          group_count: number
          id: string
          link_count: number
          owner_count: number
          site_count: number
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          collected_at: string
          group_count: number
          id: string
          link_count: number
          owner_count: number
          site_count: number
        }
        Update: {
          applied_at?: string
          collected_at?: string
          group_count?: number
          id?: string
          link_count?: number
          owner_count?: number
          site_count?: number
        }
        Relationships: []
      }
      sharepoint_pastas: {
        Row: {
          caminho: string | null
          created_at: string
          drive_item_id: string | null
          id: string
          nome: string
          parent_id: string | null
          site_db_id: string
        }
        ComputedFields: never
        Insert: {
          caminho?: string | null
          created_at?: string
          drive_item_id?: string | null
          id?: string
          nome: string
          parent_id?: string | null
          site_db_id: string
        }
        Update: {
          caminho?: string | null
          created_at?: string
          drive_item_id?: string | null
          id?: string
          nome?: string
          parent_id?: string | null
          site_db_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sharepoint_pastas_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "sharepoint_pastas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sharepoint_pastas_site_db_id_fkey"
            columns: ["site_db_id"]
            isOneToOne: false
            referencedRelation: "sharepoint_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      sharepoint_site_group_links: {
        Row: {
          active: boolean
          created_at: string
          entra_group_id: string
          owner_count: number
          owners_checked_at: string
          site_db_id: string
          source: string
          sync_status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          entra_group_id: string
          owner_count?: number
          owners_checked_at: string
          site_db_id: string
          source?: string
          sync_status?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          entra_group_id?: string
          owner_count?: number
          owners_checked_at?: string
          site_db_id?: string
          source?: string
          sync_status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sharepoint_site_group_links_site_db_id_fkey"
            columns: ["site_db_id"]
            isOneToOne: true
            referencedRelation: "sharepoint_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      sharepoint_site_group_owners: {
        Row: {
          active: boolean
          first_seen_at: string
          last_seen_at: string
          owner_display_name: string | null
          owner_mail: string | null
          owner_object_id: string
          owner_type: string
          owner_upn: string | null
          site_db_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          first_seen_at?: string
          last_seen_at: string
          owner_display_name?: string | null
          owner_mail?: string | null
          owner_object_id: string
          owner_type?: string
          owner_upn?: string | null
          site_db_id: string
          source?: string
        }
        Update: {
          active?: boolean
          first_seen_at?: string
          last_seen_at?: string
          owner_display_name?: string | null
          owner_mail?: string | null
          owner_object_id?: string
          owner_type?: string
          owner_upn?: string | null
          site_db_id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "sharepoint_site_group_owners_site_db_id_fkey"
            columns: ["site_db_id"]
            isOneToOne: false
            referencedRelation: "sharepoint_site_group_links"
            referencedColumns: ["site_db_id"]
          },
        ]
      }
      sharepoint_site_ownership_coverage: {
        Row: {
          direct_permission_status: string
          site_admin_status: string
          site_db_id: string
          source: string
          status: string
          updated_at: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          direct_permission_status?: string
          site_admin_status?: string
          site_db_id: string
          source?: string
          status: string
          updated_at?: string
          verified_at: string
        }
        Update: {
          direct_permission_status?: string
          site_admin_status?: string
          site_db_id?: string
          source?: string
          status?: string
          updated_at?: string
          verified_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sharepoint_site_ownership_coverage_site_db_id_fkey"
            columns: ["site_db_id"]
            isOneToOne: true
            referencedRelation: "sharepoint_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      sharepoint_sites: {
        Row: {
          created_at: string
          id: string
          nome: string
          site_id: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome: string
          site_id: string
          url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          site_id?: string
          url?: string | null
        }
        Relationships: []
      }
      sod_conflitos: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          id: string
          perfil_a_id: string
          perfil_b_id: string
          severidade: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          perfil_a_id: string
          perfil_b_id: string
          severidade?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          perfil_a_id?: string
          perfil_b_id?: string
          severidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "sod_conflitos_perfil_a_fkey"
            columns: ["perfil_a_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sod_conflitos_perfil_b_fkey"
            columns: ["perfil_b_id"]
            isOneToOne: false
            referencedRelation: "perfis_acesso"
            referencedColumns: ["id"]
          },
        ]
      }
      sync_jobs: {
        Row: {
          apps_created: number | null
          apps_percent: number | null
          apps_total: number | null
          apps_updated: number | null
          colab_created: number | null
          colab_inativos: number | null
          colab_percent: number | null
          colab_quarentena: number | null
          colab_total: number | null
          colab_updated: number | null
          created_at: string | null
          error: string | null
          filename: string | null
          id: string
          message: string | null
          phase: string | null
          source_item_id: string | null
          source_modified_at: string | null
          source_sha256: string | null
          status: string
          tipo: string
          updated_at: string | null
          users_created: number | null
          users_percent: number | null
          users_total: number | null
          users_updated: number | null
        }
        ComputedFields: never
        Insert: {
          apps_created?: number | null
          apps_percent?: number | null
          apps_total?: number | null
          apps_updated?: number | null
          colab_created?: number | null
          colab_inativos?: number | null
          colab_percent?: number | null
          colab_quarentena?: number | null
          colab_total?: number | null
          colab_updated?: number | null
          created_at?: string | null
          error?: string | null
          filename?: string | null
          id?: string
          message?: string | null
          phase?: string | null
          source_item_id?: string | null
          source_modified_at?: string | null
          source_sha256?: string | null
          status?: string
          tipo?: string
          updated_at?: string | null
          users_created?: number | null
          users_percent?: number | null
          users_total?: number | null
          users_updated?: number | null
        }
        Update: {
          apps_created?: number | null
          apps_percent?: number | null
          apps_total?: number | null
          apps_updated?: number | null
          colab_created?: number | null
          colab_inativos?: number | null
          colab_percent?: number | null
          colab_quarentena?: number | null
          colab_total?: number | null
          colab_updated?: number | null
          created_at?: string | null
          error?: string | null
          filename?: string | null
          id?: string
          message?: string | null
          phase?: string | null
          source_item_id?: string | null
          source_modified_at?: string | null
          source_sha256?: string | null
          status?: string
          tipo?: string
          updated_at?: string | null
          users_created?: number | null
          users_percent?: number | null
          users_total?: number | null
          users_updated?: number | null
        }
        Relationships: []
      }
      terceiros: {
        Row: {
          ativo: boolean
          conta_servico: boolean
          contrato_fim: string | null
          contrato_inicio: string | null
          created_at: string
          criticidade: Database["public"]["Enums"]["criticidade"]
          email: string | null
          empresa_terceira: string | null
          id: string
          nome: string
          responsavel: string | null
          responsavel_colaborador_id: string | null
          sam_account_name: string | null
          ultima_revalidacao: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          conta_servico?: boolean
          contrato_fim?: string | null
          contrato_inicio?: string | null
          created_at?: string
          criticidade?: Database["public"]["Enums"]["criticidade"]
          email?: string | null
          empresa_terceira?: string | null
          id?: string
          nome: string
          responsavel?: string | null
          responsavel_colaborador_id?: string | null
          sam_account_name?: string | null
          ultima_revalidacao?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          conta_servico?: boolean
          contrato_fim?: string | null
          contrato_inicio?: string | null
          created_at?: string
          criticidade?: Database["public"]["Enums"]["criticidade"]
          email?: string | null
          empresa_terceira?: string | null
          id?: string
          nome?: string
          responsavel?: string | null
          responsavel_colaborador_id?: string | null
          sam_account_name?: string | null
          ultima_revalidacao?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "terceiros_responsavel_colaborador_id_fkey"
            columns: ["responsavel_colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
        ]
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
    }
    Views: {
      licencas_externas_uso: {
        Row: {
          em_uso_calc: number | null
          licenca_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      activity_name_references: {
        Args: { p_names: string[] }
        Returns: {
          corrupted_name: string
          reference_name: string
        }[]
      }
      admin_exec_ddl: {
        Args: { p_description?: string; p_sql: string }
        Returns: string
      }
      admin_exec_sql: { Args: { p_sql: string }; Returns: Json }
      admin_purge_colaboradores: {
        Args: { p_ids: string[]; p_motivo: string }
        Returns: number
      }
      admin_usuarios_resumo: { Args: Record<PropertyKey, never>; Returns: Json }
      agent_offline_check: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      agent_refresh_request: {
        Args: { p_min_interval_min?: number; p_task: string }
        Returns: Json
      }
      agent_task_claim: {
        Args: { p_limit?: number; p_owner: string }
        Returns: Json
      }
      agent_task_finish: {
        Args: {
          p_http_status: number
          p_id: string
          p_result: string
          p_status: string
        }
        Returns: boolean
      }
      agent_task_solicitar: { Args: { p_task: string }; Returns: string }
      alertas_envio_status: { Args: Record<PropertyKey, never>; Returns: Json }
      alertas_marcar_lidos: { Args: { p_ids?: string[] }; Returns: number }
      alertas_marcar_notificados: { Args: { p_ids: string[] }; Returns: number }
      aplicacao_responsavel_revisao: {
        Args: { p_aplicacao_id: string }
        Returns: string
      }
      app_analise_concluir: {
        Args: { p_diagnostico: Json; p_erro?: string; p_id: string }
        Returns: boolean
      }
      app_analise_solicitar: {
        Args: {
          p_aplicacao_id: string
          p_arquivo_nome?: string
          p_arquivo_path?: string
          p_observacao?: string
          p_url?: string
        }
        Returns: string
      }
      apply_reconcile_updates: {
        Args: { colab_updates?: Json; queue_updates?: Json }
        Returns: Json
      }
      apply_sharepoint_ownership_snapshot: {
        Args: {
          p_collected_at: string
          p_group_count: number
          p_links: number
          p_owners: number
          p_run: string
          p_sites: number
        }
        Returns: Json
      }
      audit_operador: { Args: Record<PropertyKey, never>; Returns: string }
      auditoria_filter_options: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      auditoria_search_page: {
        Args: {
          p_acao?: string
          p_entidade?: string
          p_from?: string
          p_operador?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
          p_to?: string
        }
        Returns: Json
      }
      cargo_pessoas_ativas: {
        Args: Record<PropertyKey, never>
        Returns: {
          cargo_id: string
          pessoas: number
        }[]
      }
      claim_iam_queue_items: {
        Args: {
          p_action_types?: string[]
          p_lease_seconds?: number
          p_limit?: number
          p_owner: string
        }
        Returns: {
          action_type: string
          approved_at: string | null
          approved_by: string | null
          claim_attempts: number
          claim_owner: string | null
          claim_token: string | null
          claimed_at: string | null
          colaborador_id: string | null
          correlation_id: string
          created_at: string
          error_code: string | null
          id: string
          lease_expires_at: string | null
          max_retries: number
          next_retry_at: string | null
          payload_json: NonNullable<Json>
          processed_at: string | null
          processed_by: string | null
          rejection_reason: string | null
          requested_by: string | null
          resource_key: string | null
          result_message: string | null
          retry_count: number
          status: string
          step_order: number | null
          target_identity: string | null
          terceiro_id: string | null
          updated_at: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "iam_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      cleanup_expired_iam_change_backups: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      colaborador_salvar: {
        Args: { p_dados: Json; p_id: string; p_operador?: string }
        Returns: Json
      }
      complete_iam_queue_item: {
        Args: {
          p_claim_token: string
          p_error_code?: string
          p_id: string
          p_processed_by?: string
          p_result_message?: string
          p_status: string
        }
        Returns: {
          action_type: string
          approved_at: string | null
          approved_by: string | null
          claim_attempts: number
          claim_owner: string | null
          claim_token: string | null
          claimed_at: string | null
          colaborador_id: string | null
          correlation_id: string
          created_at: string
          error_code: string | null
          id: string
          lease_expires_at: string | null
          max_retries: number
          next_retry_at: string | null
          payload_json: NonNullable<Json>
          processed_at: string | null
          processed_by: string | null
          rejection_reason: string | null
          requested_by: string | null
          resource_key: string | null
          result_message: string | null
          retry_count: number
          status: string
          step_order: number | null
          target_identity: string | null
          terceiro_id: string | null
          updated_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "iam_queue"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      conta_servico_alterar_status: {
        Args: {
          p_ativo: boolean
          p_id: string
          p_motivo?: string
          p_operador?: string
        }
        Returns: Json
      }
      conta_servico_definir_dono_lote: {
        Args: { p_dono: string; p_ids: string[]; p_operador?: string }
        Returns: Json
      }
      conta_servico_mover_de_terceiro: {
        Args: { p_operador?: string; p_terceiro_id: string }
        Returns: Json
      }
      conta_servico_revalidar: {
        Args: { p_id: string; p_operador?: string }
        Returns: Json
      }
      conta_servico_salvar: {
        Args: { p_dados: Json; p_id: string; p_operador?: string }
        Returns: Json
      }
      dashboard_activity: {
        Args: {
          p_categoria?: string
          p_colaborador_id?: string
          p_limit?: number
          p_terceiro_id?: string
        }
        Returns: Json
      }
      dashboard_kpis: { Args: { p_days?: number }; Returns: Json }
      dashboard_metrics: { Args: Record<PropertyKey, never>; Returns: Json }
      dashboard_people_series: { Args: { p_days?: number }; Returns: Json }
      dashboard_series: { Args: { p_days?: number }; Returns: Json }
      eventos_jml_search_page: {
        Args: {
          p_origem?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
          p_since?: string
          p_tipo?: string
        }
        Returns: Json
      }
      excecao_decidir: {
        Args: { p_comentario?: string; p_decisao: string; p_id: string }
        Returns: Json
      }
      get_revisao_by_token: { Args: { p_token: string }; Returns: Json }
      get_revisao_itens_by_token: { Args: { p_token: string }; Returns: Json }
      governance_gaps: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hermes_inbox: { Args: Record<PropertyKey, never>; Returns: Json }
      iam_active_perfil_ids: {
        Args: {
          p_colaborador_id: string
          p_exclude?: string[]
          p_terceiro_id: string
        }
        Returns: string[]
      }
      iam_agent_heartbeat: {
        Args: { p_details?: Json; p_kind: string; p_owner: string }
        Returns: undefined
      }
      iam_assert_operator: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      iam_backup_actor: { Args: Record<PropertyKey, never>; Returns: string }
      iam_effective_access: {
        Args: { p_colaborador_id?: string; p_terceiro_id?: string }
        Returns: {
          origem: string
          payload: Json
          perfil_id: string
          resource_key: string
          tipo: string
        }[]
      }
      iam_enqueue_individual_removals: {
        Args: {
          p_colaborador_id: string
          p_requested_by: string
          p_status?: string
          p_terceiro_id: string
        }
        Returns: Json
      }
      iam_enqueue_profile_actions: {
        Args: {
          p_colaborador_id: string
          p_mode: string
          p_motivo?: string
          p_perfil_ids: string[]
          p_requested_by: string
          p_status?: string
          p_terceiro_id: string
        }
        Returns: number
      }
      iam_enqueue_reset_password: {
        Args: {
          p_colaborador_id?: string
          p_motivo?: string
          p_terceiro_id?: string
        }
        Returns: Json
      }
      iam_enqueue_resource_diff: {
        Args: {
          p_added?: Json
          p_check_individual?: boolean
          p_colaborador_id: string
          p_exclude_perfil_ids?: string[]
          p_motivo?: string
          p_removed?: Json
          p_requested_by?: string
          p_status?: string
          p_terceiro_id: string
        }
        Returns: number
      }
      iam_identity: {
        Args: { p_colaborador_id: string; p_terceiro_id: string }
        Returns: Json
      }
      iam_individual_resources: {
        Args: { p_colaborador_id: string; p_terceiro_id: string }
        Returns: {
          action_assign: string
          action_remove: string
          payload: Json
          requested_by: string
          resource_key: string
          target_identity: string
        }[]
      }
      iam_manual_task_concluir: {
        Args: { p_id: string; p_observacao?: string }
        Returns: Json
      }
      iam_param: {
        Args: { p_chave: string; p_default?: string }
        Returns: string
      }
      iam_profile_resources: {
        Args: { p_perfil_ids: string[] }
        Returns: {
          action_assign: string
          action_remove: string
          payload: Json
          perfil_id: string
          resource_key: string
          tipo: string
        }[]
      }
      iam_queue_decidir: {
        Args: { p_decisao: string; p_ids: string[]; p_motivo?: string }
        Returns: Json
      }
      iam_queue_distinct_actions_origins: {
        Args: { status_filter: string[] }
        Returns: {
          action_type: string
          requested_by: string
        }[]
      }
      iam_queue_insert: {
        Args: {
          p_action: string
          p_extra?: Json
          p_identity: Json
          p_payload: Json
          p_requested_by: string
          p_resource_key: string
          p_status?: string
        }
        Returns: boolean
      }
      iam_queue_observation_kind: {
        Args: {
          p_action_type: string
          p_processed_by: string
          p_requested_by: string
          p_result_message: string
          p_status: string
        }
        Returns: string
      }
      iam_queue_parados: {
        Args: Record<PropertyKey, never>
        Returns: {
          action_type: string
          bloqueador_acao: string
          bloqueador_id: string
          bloqueador_status: string
          created_at: string
          id: string
          motivo: string
          target_identity: string
        }[]
      }
      iam_queue_pre_claim_guards: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      iam_queue_reprocessar: { Args: { p_ids: string[] }; Returns: number }
      iam_queue_reprocessar_falhas: {
        Args: { p_action_types?: string[] }
        Returns: number
      }
      iam_queue_resource_key: {
        Args: { p_action: string; p_payload: Json; p_resource_key: string }
        Returns: string
      }
      iam_queue_search_page: {
        Args: {
          p_action_type?: string
          p_colaborador_id?: string
          p_only_critical?: boolean
          p_page?: number
          p_page_size?: number
          p_processed_from?: string
          p_requested_by?: string
          p_search?: string
          p_status?: string[]
          p_terceiro_id?: string
        }
        Returns: Json
      }
      iam_queue_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      iam_resolve_email: { Args: { p_text: string }; Returns: string }
      iam_resource_template: {
        Args: {
          p_pasta_id?: string
          p_perfil_interno_id?: string
          p_permissao?: string
          p_ref_id: string
          p_tipo: string
        }
        Returns: {
          action_assign: string
          action_remove: string
          payload: Json
          resource_key: string
          tipo: string
        }[]
      }
      iam_revogar_individual: {
        Args: {
          p_colaborador_id: string
          p_motivo?: string
          p_resource_key: string
          p_terceiro_id: string
        }
        Returns: Json
      }
      iam_search_normalize: { Args: { value: string }; Returns: string }
      iam_step_order: { Args: { p_action: string }; Returns: number }
      is_platform_admin: { Args: { _user_id: string }; Returns: boolean }
      jml_alterar_cargo: {
        Args: {
          p_atualizar_colaborador?: boolean
          p_cargo_anterior_id?: string
          p_colaborador_id: string
          p_novo_cargo_id: string
          p_operador: string
          p_origem?: string
        }
        Returns: Json
      }
      jml_alterar_status: {
        Args: {
          p_colaborador_id: string
          p_motivo?: string
          p_novo_status: string
          p_operador: string
          p_origem?: string
          p_skip_status_update?: boolean
        }
        Returns: Json
      }
      jml_pre_leaver: {
        Args: { p_colaborador_id: string; p_motivo: string; p_operador: string }
        Returns: Json
      }
      jml_pre_leaver_reverter: {
        Args: { p_colaborador_id: string; p_motivo: string; p_operador: string }
        Returns: Json
      }
      jml_provisionar_cargo: {
        Args: {
          p_cargo_id: string
          p_colaborador_id: string
          p_requested_by: string
          p_status?: string
        }
        Returns: Json
      }
      movimentacao_registrar: {
        Args: {
          p_id: string
          p_origem: string
          p_tipo: string
          p_tipo_pessoa: string
        }
        Returns: undefined
      }
      precisa_de_voce: { Args: Record<PropertyKey, never>; Returns: Json }
      quarentena_decidir: {
        Args: { p_id: string; p_observacao?: string; p_status: string }
        Returns: Json
      }
      quarentena_triagem: { Args: Record<PropertyKey, never>; Returns: Json }
      request_privileged_access: {
        Args: {
          p_action: string
          p_directory_scope_id?: string
          p_duration_hours?: number
          p_justification: string
          p_linked_eligible_role_assignment_id?: string
          p_principal_id: string
          p_role_definition_id: string
          p_target_schedule_id?: string
        }
        Returns: Json
      }
      revisao_cancelar: {
        Args: { p_motivo?: string; p_revisao_id: string }
        Returns: Json
      }
      revisao_concluir: {
        Args: {
          p_decidido_por?: string
          p_revisao_id: string
          p_sem_decisao?: string
        }
        Returns: Json
      }
      revisao_criar: {
        Args: {
          p_aplicacao_id?: string
          p_data_fim?: string
          p_gestor_id?: string
          p_nome?: string
          p_operador?: string
          p_responsavel?: string
          p_tipo: string
        }
        Returns: Json
      }
      revisao_criar_por_gestores: {
        Args: { p_data_fim?: string; p_operador?: string }
        Returns: Json
      }
      revisao_criar_por_responsaveis: {
        Args: {
          p_data_fim?: string
          p_operador?: string
          p_somente_vencidos?: boolean
        }
        Returns: Json
      }
      revisao_decidir_itens: {
        Args: {
          p_decidido_por?: string
          p_decisoes: Json
          p_justificativas?: Json
          p_revisao_id: string
        }
        Returns: Json
      }
      rh_dashboard_events: {
        Args: Record<PropertyKey, never>
        Returns: {
          ad_ts: string
          ad_verified: boolean
          correlation_id: string
          evidence: Json
          id: string
          kind: string
          pessoa: string
          pessoa_id: string
          status: string
          ts: string
        }[]
      }
      terceiro_alterar_status: {
        Args: {
          p_ativo: boolean
          p_motivo?: string
          p_operador: string
          p_origem?: string
          p_terceiro_id: string
        }
        Returns: Json
      }
      terceiro_revalidar: {
        Args: {
          p_motivo?: string
          p_novo_contrato_fim?: string
          p_terceiro_id: string
        }
        Returns: Json
      }
      terceiro_salvar: {
        Args: { p_dados: Json; p_id: string; p_operador?: string }
        Returns: Json
      }
      unaccent: { Args: { "": string }; Returns: string }
    }
    Enums: {
      app_role: "admin" | "operador" | "viewer" | "platform_admin"
      criticidade: "baixa" | "media" | "alta" | "critica"
      sensibilidade_perfil: "baixa" | "media" | "alta" | "critica"
      severidade_alerta: "info" | "aviso" | "critico"
      status_colaborador:
        | "ativo"
        | "inativo"
        | "ferias"
        | "afastado"
        | "desligado"
      status_evento_jml:
        | "pendente"
        | "quarentena"
        | "executando"
        | "executado"
        | "erro"
        | "cancelado"
      status_excecao: "pendente" | "aprovada" | "rejeitada" | "expirada"
      status_regra: "ativa" | "inativa" | "rascunho"
      status_revisao: "em_andamento" | "concluida" | "cancelada"
      tipo_evento_jml:
        | "joiner"
        | "mover"
        | "leaver"
        | "pre_leaver"
        | "pre_leaver_revertido"
      tipo_perfil: "funcional" | "tecnico" | "privilegiado"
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
      app_role: ["admin", "operador", "viewer", "platform_admin"],
      criticidade: ["baixa", "media", "alta", "critica"],
      sensibilidade_perfil: ["baixa", "media", "alta", "critica"],
      severidade_alerta: ["info", "aviso", "critico"],
      status_colaborador: [
        "ativo",
        "inativo",
        "ferias",
        "afastado",
        "desligado",
      ],
      status_evento_jml: [
        "pendente",
        "quarentena",
        "executando",
        "executado",
        "erro",
        "cancelado",
      ],
      status_excecao: ["pendente", "aprovada", "rejeitada", "expirada"],
      status_regra: ["ativa", "inativa", "rascunho"],
      status_revisao: ["em_andamento", "concluida", "cancelada"],
      tipo_evento_jml: [
        "joiner",
        "mover",
        "leaver",
        "pre_leaver",
        "pre_leaver_revertido",
      ],
      tipo_perfil: ["funcional", "tecnico", "privilegiado"],
    },
  },
} as const
