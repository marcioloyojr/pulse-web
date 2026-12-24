# Pulse — guia de instalação do app independente

Este pacote transforma o Pulse num app seu, que funciona **sem conta do Claude**, no **iPhone e no Android**, **de graça e sem loja**.

Você só precisa de um computador com navegador (Windows, Mac ou Linux). Não precisa instalar nenhum programa.

Tempo total: cerca de 30 minutos na primeira vez.

## O que tem na pasta

| Pasta / arquivo | O que é |
|---|---|
| `app/` | O aplicativo. É esta pasta que vai para a internet. |
| `app/config.js` | Onde você cola o endereço e a chave do seu servidor. |
| `supabase/1-banco.sql` | Cria o banco de dados e as regras de segurança. |
| `supabase/2-agendamento.sql` | Liga os lembretes diários no celular. |
| `supabase/funcoes/ai.ts` | Função da IA (foto da refeição, chat, cardápio). |
| `supabase/funcoes/strava.ts` | Função de conexão com o Strava. |
| `supabase/funcoes/push.ts` | Função das notificações no celular. |
| `supabase/funcoes/passos.ts` | Função que recebe os passos do iPhone (Atalhos). |
| `android-nativo/` | App Android de verdade, com contador de passos que funciona com a tela desligada. |
| `.github/workflows/android.yml` | Receita que gera o app Android de graça no GitHub. |

## Parte 1 — Servidor (Supabase, grátis)

1. Crie uma conta em **supabase.com** e clique em **New project**.
   - Nome: `Pulse`.
   - Crie uma senha forte para o banco e guarde.
   - Região: **South America (São Paulo)**.
2. Abra o menu **SQL Editor**, clique em **New query** e cole todo o conteúdo de `supabase/1-banco.sql`. Clique em **Run**.
3. Abra **Authentication → Sign In / Providers → Email** e **desligue "Confirm email"**. Salve.
   - Sem isso, ninguém consegue criar conta, porque o e-mail grátis do Supabase só envia para os donos do projeto.
4. Abra **Edge Functions → Deploy a new function → Via Editor** e crie três funções, colando o conteúdo de cada arquivo:
   - nome `ai`, conteúdo de `supabase/funcoes/ai.ts`;
   - nome `strava`, conteúdo de `supabase/funcoes/strava.ts`;
   - nome `push`, conteúdo de `supabase/funcoes/push.ts`;
   - nome `passos`, conteúdo de `supabase/funcoes/passos.ts`.
5. Nas funções **strava**, **push** e **passos**, entre em cada uma e **desligue "Verify JWT" / "Enforce JWT verification"**.
   - O Strava, o agendamento e o Atalho do iPhone chamam essas funções sem login. Elas fazem a checagem por conta própria.
6. Abra **Project Settings → API** (ou **API Keys**) e copie dois valores:
   - **Project URL** (algo como `https://abcd1234.supabase.co`);
   - a chave **anon** ou **publishable**.
   - **Nunca** use a chave `service_role` / `secret` no app.

## Parte 2 — Publicar o app (Netlify, grátis)

1. Abra `app/config.js` num editor de texto simples (Bloco de Notas no Windows, TextEdit no Mac). Troque os dois valores pelos que você copiou e salve.
2. Entre em **app.netlify.com/drop** e arraste a **pasta `app`** inteira.
3. Clique em **Claim** e crie a conta grátis. Sem isso, o site é apagado em cerca de 1 hora.
4. Copie o endereço do seu app, algo como `https://nome-aleatorio.netlify.app`.
   - Se quiser mudar o nome: **Site configuration → Change site name**.
5. Volte ao Supabase, em **Edge Functions → Secrets** (ou **Manage secrets**), e crie o segredo `APP_URL` com esse endereço.

## Parte 3 — Lembretes no celular

1. No `supabase/2-agendamento.sql`, troque `SEU-PROJETO` pelo trecho do seu Project URL que vem antes de `.supabase.co`.
2. Cole o arquivo no **SQL Editor** e clique em **Run**.
3. Pronto: a cada hora o servidor verifica quem escolheu receber o lembrete naquele horário.

## Parte 4 — Strava (opcional)

1. Entre em **strava.com/settings/api** e crie um aplicativo:
   - **Website:** o endereço do seu app no Netlify;
   - **Authorization Callback Domain:** `SEU-PROJETO.supabase.co` (o mesmo trecho da Parte 3, com `.supabase.co`).
2. Copie o **Client ID** e o **Client Secret** e crie os segredos `STRAVA_CLIENT_ID` e `STRAVA_CLIENT_SECRET` no Supabase.
3. **Limite do Strava:** todo app novo começa liberado só para a sua conta. Para amigos conectarem, peça o aumento do limite de atletas no painel da API do Strava.

## Parte 5 — IA (opcional, paga por uso)

A foto da refeição, o chat de técnica, o cardápio e a lista de alimentos usam o Claude pela API da Anthropic.

1. Crie uma conta em **console.anthropic.com**, adicione crédito e crie uma **API key**.
2. No Supabase, crie o segredo `ANTHROPIC_API_KEY` com essa chave.
3. Opcional: `AI_DAILY_LIMIT` limita os pedidos de IA por pessoa por dia (padrão: 60).
4. Opcional: `AI_MODEL` troca o modelo (padrão: `claude-sonnet-5-5`).

Sem a chave, o app continua funcionando: o cálculo por descrição, a busca de alimentos, o cardápio e as dicas usam o próprio celular.

## Parte 6 — Instalar no celular

**iPhone**
1. Abra o endereço do app no **Safari**.
2. Toque em **Compartilhar → Adicionar à Tela de Início** e abra o Pulse pelo ícone.
3. Crie sua conta em **Início → Já tenho conta** ou em **Perfil → Conta e notificações**.
4. Ative os lembretes em **Perfil → Conta e notificações**. Precisa de iOS 16.4 ou mais novo, com o app aberto pelo ícone.

**Android**
1. Abra o endereço no **Chrome**.
2. Toque em **⋮ → Instalar app** e abra pelo ícone.

Para convidar amigos, mande o endereço do app. Cada um cria a própria conta.


## Parte 7 — App Android com passos na tela desligada (grátis, sem loja)

O app Android usa o sensor de passos do próprio celular. Ele conta o tempo todo, até com a tela desligada e o Pulse fechado, e o Pulse anota o total a cada 15 minutos. O app é gerado de graça no GitHub, sem instalar nada no computador.

1. Antes de tudo, confira se `app/config.js` já está com o endereço e a chave do seu Supabase (Parte 2).
2. Crie uma conta grátis em **github.com**.
3. Clique em **New repository**:
   - nome: `pulse`;
   - marque **Private**;
   - clique em **Create repository**.
4. Clique em **uploading an existing file** e arraste o **conteúdo** da pasta `Pulse-app-independente`: as pastas `app`, `supabase` e `android-nativo` e o arquivo do guia. Clique em **Commit changes**.
5. Crie a receita de montagem: abra a aba **Actions → set up a workflow yourself**, apague o texto que aparece e cole todo o conteúdo de `android-nativo/workflow-android.yml`. Salve com **Commit changes**.
   - Isso substitui a pasta escondida `.github`, que alguns computadores não mostram na hora de arrastar.
6. A montagem começa sozinha (aba **Actions**) e leva uns 10 minutos.
   - Quando ficar verde, abra a execução e baixe **Pulse-android** em **Artifacts**.
   - Na primeira vez, o GitHub também cria e guarda a chave que assina o app. É ela que permite instalar atualizações por cima, sem perder nada.
7. No celular Android:
   1. Baixe o arquivo e descompacte.
   2. Toque em `app-debug.apk` e permita **instalar apps desconhecidos**.
   3. Se o Play Protect avisar que o app não é verificado, toque em **Instalar mesmo assim**.
8. Abra o Pulse e toque em **Ativar contador de passos** (Início). Permita **Atividade física**.
9. **Importante no Samsung e em outros Android:** em Configurações → Apps → Pulse → Bateria, escolha **Sem restrições**. Assim o sistema não bloqueia a contagem em segundo plano.

**Atualizações:** quando eu mandar uma versão nova, envie os arquivos novos para o mesmo repositório no GitHub. A aba Actions gera o APK de novo, e ele instala por cima.

**Strava no app Android:** a autorização do Strava volta para o site, não para o app. Conecte o Strava uma vez pelo site, com a mesma conta, e o app Android passa a usar a conexão.

## Parte 8 — Passos no iPhone (grátis)

No iPhone não existe app fora da loja que fique instalado sem custo. Mas o próprio iPhone já conta seus passos com a tela desligada, no app Saúde. Um Atalho automático manda esse número para o Pulse.

1. No Pulse, entre na sua conta e abra **Perfil → Conta e notificações → Passos do iPhone**.
2. Toque em **Gerar meu link para o Atalho** e depois em **Copiar link**.
3. Siga os 5 passos que aparecem na tela para criar a automação no app **Atalhos**.
   - Ela roda sozinha nos horários escolhidos, com **Executar Imediatamente** marcado.
4. Os passos aparecem no **Início** do Pulse.

## Atualizações do app web

Quando receber uma versão nova, copie o seu `config.js` para a pasta `app` nova. Depois arraste a pasta no Netlify, em **Deploys** do mesmo site.

## Limites que continuam

- **GPS com a tela apagada:** nenhum app instalado pelo navegador consegue gravar o percurso com a tela apagada. O app Android conta os **passos** com a tela desligada, mas não grava o **percurso**. Para o percurso, grave a corrida no Strava e o Pulse importa sozinho.
- **Passos:** o contador do Android começa a contar a partir do momento em que você ativa. Perto da meia-noite, até 15 minutos de passos podem cair no dia seguinte.
- **Supabase grátis:** se ninguém usar o app por 7 dias, o projeto é pausado. Para reativar, entre no painel do Supabase e clique em **Restore**.
- **Esqueci a senha:** sem um serviço de e-mail próprio, o Supabase não envia e-mail de recuperação. Para ativar, configure um SMTP próprio em **Authentication → SMTP Settings**; existem serviços com plano grátis.

## Se algo não funcionar

Abra **Perfil → Diagnóstico do app → Testar agora**, toque em **Copiar relatório** e mande o relatório para mim.

## Corrida com a tela desligada (só no app Android)

No app Android, a corrida é gravada por um serviço do próprio celular, então você pode apagar a tela e guardar o celular no bolso.

1. Na primeira corrida, o Android pede duas permissões: **Localização** (escolha "Durante o uso do app") e **Notificações**.
2. Enquanto a corrida estiver ligada, aparece a notificação fixa "Pulse está gravando sua corrida". Ela é obrigatória no Android para o GPS continuar com a tela apagada.
3. Alguns celulares Samsung fecham apps em segundo plano para economizar bateria. Se o percurso parar no meio, vá em Configurações > Bateria > Limites de uso em segundo plano e coloque o Pulse em "Apps que nunca entram em suspensão".

No navegador e no iPhone, o GPS só grava com a tela ligada e o app aberto. Para correr com a tela apagada nesses casos, grave no relógio ou no Strava e importe o arquivo.
