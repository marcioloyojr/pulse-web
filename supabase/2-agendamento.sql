-- Pulse — lembretes no celular (rode DEPOIS de criar a função "push")
-- Troque SEU-PROJETO pelo identificador do seu projeto (o trecho antes de .supabase.co na Project URL).
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('pulse-lembretes') where exists (select 1 from cron.job where jobname = 'pulse-lembretes');
select cron.schedule(
  'pulse-lembretes',
  '2 * * * *',
  $$ select net.http_post(
       url := 'https://SEU-PROJETO.supabase.co/functions/v1/push?action=tick',
       headers := '{"Content-Type": "application/json"}'::jsonb,
       body := '{}'::jsonb
     ); $$
);
