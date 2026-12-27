-- SÓ no projeto NOVO, se você já rodou o schema.sql anterior. APAGA TUDO. Nunca rode no projeto antigo.
drop table if exists public."PERFIS_ACESSO", public."NATUREZAS", public."ARTIGOS", public."TOPICOS_COPOM",
  public."ALINHAMENTOS_GERAIS", public."FICHAS_PREENCHIDAS", public."MONITORIA_MODELOS",
  public."MONITORIAS", public."MONITORIA_ANEXOS", public."SYNC_VERSAO" cascade;
drop function if exists public.mon_eu, public.mon_gestao, public.garantir_perfil, public.comentar_alinhamento,
  public.sana_toca_linha, public.sana_nova_versao, public.mon_protege, public.ficha_protege, public.anexos_de, public.abrir_anexo cascade;
drop policy if exists mon_arq_ler on storage.objects;
drop policy if exists mon_arq_por on storage.objects;
drop policy if exists sana_arquivos on storage.objects;
