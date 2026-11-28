# Documento Técnico do Projeto — Versão 4.0 (MVP)

## Identificação

- **Projeto:** SNCT Flow
- **Versão deste documento:** 4.0
- **Data:** 28 de novembro de 2026
- **Link do Repositório:** https://github.com/hpseven7-00/snct-flow
- **Finalidade:** registrar a versão final do MVP de gestão da ocupação de salas da Semana Nacional de Ciência e Tecnologia, incluindo o mapa real do campus, o cadastro das turmas e temas de cada sala, as fotos dos ambientes e a separação da área de gestão de monitores.

> **Histórico das TEDs anteriores:** este documento dá continuidade ao [Documento Técnico da TED 3](./Documento-Tecnico-TED3.md) (versão 3.2), que permanece no repositório como registro da etapa anterior. O conteúdo da TED 3 que continua válido foi consolidado aqui; as seções indicam o que foi mantido e o que mudou.

## Conteúdo anterior preservado

### Objetivo e escopo

O SNCT Flow apoia a gestão do fluxo de visitantes em eventos científicos por meio de um mapa de salas com indicadores de ocupação. Monitores do evento compartilham o mesmo mapa e registram entradas, saídas e bloqueios, de forma que toda a equipe veja o estado atualizado de cada ambiente.

### Funcionalidades mantidas da TED 3

- dashboard com total de salas e contagem de salas disponíveis, ocupadas e bloqueadas, usado também como filtro do mapa;
- estados simples de sala: Disponível, Ocupada e Bloqueada;
- registro de entrada e de saída e bloqueio ou liberação de salas;
- API REST em Node.js com persistência em PostgreSQL compartilhado;
- contas individuais de coordenador e monitores, com sessão protegida por cookie;
- sincronização periódica entre os navegadores dos monitores;
- especificação OpenAPI dos endpoints.

### Tecnologias

React, TypeScript, Vite e Tailwind CSS na interface; Node.js (servidor HTTP nativo) na API; PostgreSQL acessado pelo driver `pg` para persistência; `node:test` para testes automatizados e `oxlint` para análise estática.

## 1. Arquitetura implementada

A arquitetura cliente-servidor da TED 3 foi mantida em um único repositório:

1. **Interface:** React + TypeScript. Exibe o mapa do campus, o painel da sala selecionada e a tela de gestão de monitores, e se comunica com a API por HTTP/JSON.
2. **API:** servidor HTTP nativo do Node.js, com rotas REST, validações, regras de domínio e respostas de erro padronizadas.
3. **Persistência:** PostgreSQL compartilhado. `server/schema.sql` cria e atualiza as tabelas; a cada inicialização o servidor sincroniza as salas do campus a partir de `server/seed-data.json`, sem alterar o status nem as turmas das salas já cadastradas.
4. **Autenticação:** contas individuais de coordenador e monitores, sessões persistidas no banco e cookie de sessão protegido.
5. **Recursos estáticos da interface:** a planta do campus é descrita em código (`src/campusLayout.ts`) e as fotos das salas ficam em `src/assets/salas/`, incorporadas ao build pelo Vite.
6. **Integração de desenvolvimento:** o proxy do Vite encaminha `/api` para `http://127.0.0.1:3001`. Em produção, o servidor Node.js serve a interface compilada e a API pela mesma origem.

### Diagrama de componentes

```text
Navegadores (coordenador e monitores)
       │ HTTP/JSON + cookie de sessão; consulta a cada 5 s
       ▼
API Node.js ◄── Proxy Vite (desenvolvimento)
       │
       ├── autenticação, autorização e regras de domínio
       │     ├── status da sala (entrada, saída, bloqueio)
       │     └── turmas e temas da sala (limite por sala)
       ├── schema.sql + sincronização das salas do campus
       ▼
PostgreSQL compartilhado
  ├── rooms   (status, classes, max_classes)
  ├── users
  ├── sessions
  └── login_attempts

Interface (build Vite)
  ├── campusLayout.ts   → planta do campus (coordenadas, corredores, blocos)
  └── assets/salas/*    → fotos das salas, localizadas pelo id da sala
```

## 2. Justificativa de alterações em relação à TED 3

- **Mapa real do campus.** A TED 3 usava um mapa ilustrativo inspirado em um protótipo (proporção 1010 × 980) com salas de demonstração A a F. O MVP passa a usar a planta real da escola, fornecida em JSON com coordenadas de cada espaço e corredor (proporção 1315 × 1052). A planta é desenhada pela própria interface, com as cores do sistema, em vez de exibir uma imagem estática; assim o mapa escala com a tela e cada sala pode ser clicável.
- **Salas reais.** As salas de demonstração foram substituídas pelas 12 salas usadas no evento: Salas 01 a 10, Sala de Vídeo e Sala Zoo. Os demais espaços da planta (Bloco ADM, Bloco ADM 2, Lanchonete, Refeitório, Biblioteca, Geoprocessamento, Hall de Entrada e Estacionamento) aparecem como referência de orientação, sem status.
- **Conteúdo das salas.** O campo `presentations` (lista simples de textos) não representava a realidade do evento, em que cada sala recebe turmas e cada turma apresenta um tema próprio. Foi criada a estrutura de turmas, com limite configurável por sala.
- **Fotos das salas.** Para ajudar monitores e visitantes a reconhecer os ambientes, o painel da sala passou a exibir a foto correspondente.
- **Gestão de monitores separada.** O formulário de criação de contas ficava no painel lateral do mapa, misturado às ações operacionais. Ele foi movido para uma tela própria, acessível apenas ao coordenador por um menu de navegação.

## 3. Modelagem dos dados

O banco PostgreSQL mantém as entidades abaixo; a definição executável está em [`../server/schema.sql`](../server/schema.sql):

| Tabela | Campos principais | Finalidade |
|---|---|---|
| `rooms` | `id`, `name`, `local`, `status`, `presentations`, `classes`, `max_classes`, `updated_at` | Salas, com estado limitado a `available`, `occupied` ou `blocked`, turmas cadastradas e limite de turmas |
| `users` | `id`, `username`, `password_hash`, `role`, `created_at` | Contas individuais; papéis `admin` e `monitor` |
| `sessions` | `token_hash`, `user_id`, `expires_at`, `created_at` | Sessões com token armazenado somente como hash e vínculo à conta |
| `login_attempts` | `username`, `failed_count`, `window_started_at` | Controle de tentativas malsucedidas por janela de tempo |

**Novidades da versão 4.0 na tabela `rooms`:**

- `classes` (`jsonb`, padrão `[]`): lista de turmas no formato `{ "turma": "2º A", "tema": "A participação das mulheres na biologia" }`.
- `max_classes` (`integer`, padrão `2`): quantidade máxima de turmas na sala. O valor vem de `maxClasses` em `server/seed-data.json` — 2 para as salas comuns e 4 para a Sala de Vídeo.

As colunas são adicionadas com `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, o que permite atualizar um banco da TED 3 sem perder dados. O campo `presentations` foi mantido no banco por compatibilidade, mas deixou de ser exibido na interface.

**Salas do campus** (`server/seed-data.json`):

| Sala | Identificador | Local | Turmas (máx.) |
|---|---|---|---|
| Sala 01 a Sala 06 | `sala-01` … `sala-06` | Bloco 03 | 2 |
| Sala 07 a Sala 10 | `sala-07` … `sala-10` | Bloco 04 | 2 |
| Sala de Vídeo | `sala-de-video` | Bloco 03 | 4 |
| Sala Zoo | `sala-zoo` | Próximo ao estacionamento | 2 |

Na inicialização, o servidor remove as salas de demonstração antigas (`sala-a` a `sala-f`), insere as salas do campus que ainda não existem e atualiza nome, local e limite de turmas das existentes. Status e turmas já registrados são preservados.

## 4. Funcionalidades e regras de negócio

### Mapa do campus

- O mapa reproduz a planta da escola com blocos, corredores e espaços de referência, a partir de `src/campusLayout.ts`.
- As 12 salas do evento são clicáveis e exibem o status por cor e por texto: verde para Disponível, amarelo para Ocupada e listrado para Bloqueada.
- Os cartões do dashboard filtram o mapa, esmaecendo as salas que não correspondem ao status escolhido.
- Em telas estreitas, o mapa mantém largura mínima legível e permite rolagem horizontal.

### Sala selecionada

Ao clicar em uma sala, o painel lateral mostra, nesta ordem: nome, local e status; foto da sala; ações de movimentação; turmas da sala; e bloqueio ou liberação.

### Movimentação (mantida da TED 3)

- Registrar entrada altera uma sala `available` para `occupied`.
- Registrar saída altera uma sala `occupied` para `available`.
- Bloquear altera uma sala `available` ou `occupied` para `blocked`; desbloquear altera `blocked` para `available`.
- Transições incompatíveis são rejeitadas com `409`. Repetir o status atual é idempotente.

### Turmas e temas

- Cada sala exibe as turmas cadastradas e o contador de ocupação (por exemplo, "1 de 2 turmas").
- Qualquer usuário autenticado pode cadastrar, editar ou remover turmas.
- Cada turma exige nome (até 60 caracteres) e tema (até 200 caracteres); espaços nas extremidades são descartados.
- O nome da turma não pode se repetir na mesma sala (comparação sem diferenciar maiúsculas e minúsculas).
- A quantidade de turmas não pode ultrapassar `max_classes`. A interface desabilita o botão de adicionar ao atingir o limite e a API rejeita listas maiores com `400`.
- A edição envia a lista completa de turmas, que substitui a anterior; enviar uma lista vazia limpa a sala.
- As turmas não alteram o status da sala: o status representa a presença de visitantes, e as turmas representam o conteúdo apresentado.

### Fotos das salas

- A foto é localizada automaticamente pelo nome do arquivo em `src/assets/salas/`, que deve ser igual ao identificador da sala (por exemplo, `sala-01.jpeg` ou `sala-de-video.jpeg`). São aceitos `.jpg`, `.jpeg`, `.png` e `.webp`.
- Salas sem foto exibem um espaço reservado com o nome de arquivo esperado.
- Instruções para a equipe estão em [`../src/assets/salas/LEIA-ME.md`](../src/assets/salas/LEIA-ME.md).

### Gestão de monitores

- O coordenador acessa a tela **Monitores** pelo menu abaixo do cabeçalho; monitores não veem o menu e não acessam a tela, mesmo pelo endereço direto `#monitores`.
- A tela atual é mantida no endereço da página, preservando a navegação ao recarregar e ao usar o botão voltar.

### Erros

A API retorna erros JSON com código e mensagem: `400` para requisições inválidas, `401` sem sessão, `403` sem permissão ou de origem não autorizada, `404` para recursos ausentes, `409` para conflitos de regra e `413` para corpos maiores que 16 KiB. As alterações de sala são executadas em transação PostgreSQL, bloqueando as linhas antes de aplicar as regras.

## 5. Autenticação e autorização

O modelo da TED 3 foi mantido. O coordenador inicial é criado uma única vez com `npm run create-admin`, usando `SNCT_ADMIN_USERNAME` e `SNCT_ADMIN_PASSWORD`. Depois disso, somente o coordenador autenticado cria contas de monitores, agora pela tela **Monitores**. As senhas têm de 12 a 200 caracteres e são armazenadas como derivado `scrypt` com salt.

O login cria uma sessão aleatória com validade de 12 horas, enviada em cookie `HttpOnly`, `SameSite=Strict` e, em produção, `Secure`; apenas o hash do token fica no banco. Após 10 falhas de login em 15 minutos para um nome de usuário, novas tentativas são temporariamente recusadas.

| Ação | Coordenador (`admin`) | Monitor (`monitor`) |
|---|---|---|
| Consultar mapa e salas | Sim | Sim |
| Registrar entrada, saída, bloqueio e liberação | Sim | Sim |
| Cadastrar e editar turmas | Sim | Sim |
| Criar contas de monitores | Sim | Não |

Requisições de alteração verificam a origem. Em desenvolvimento, as origens aceitas são `http://localhost:5173` e `http://127.0.0.1:5173`; outras portas do Vite podem ser liberadas pela variável `SNCT_DEV_ORIGINS` (lista separada por vírgulas). Em produção, apenas a própria origem do servidor é aceita.

## 6. Integração e endpoints

A interface autentica o usuário, consulta `GET /api/rooms` e atualiza o mapa a cada 5 segundos. Após cada alteração de status ou de turmas, a interface consulta novamente o estado persistido; outros navegadores observam a mudança na próxima consulta (até aproximadamente 5 segundos, acrescidos do tempo de rede). Falhas são apresentadas na própria interface e não são tratadas como sucesso.

| Método | Endpoint | Finalidade |
|---|---|---|
| `GET` | `/api/health` | Verificar disponibilidade |
| `POST` | `/api/auth/login` | Autenticar e iniciar sessão |
| `GET` | `/api/auth/me` | Consultar usuário da sessão atual |
| `POST` | `/api/auth/logout` | Encerrar a sessão atual |
| `POST` | `/api/users` | Criar conta de monitor (coordenador) |
| `GET` | `/api/rooms` | Listar salas, incluindo turmas e limite |
| `GET` | `/api/rooms/{roomId}` | Consultar sala |
| `PATCH` | `/api/rooms/{roomId}/status` | Registrar entrada, saída, bloqueio ou liberação; corpo `{"status":"occupied"}` |
| `PUT` | `/api/rooms/{roomId}/classes` | **Novo.** Substituir as turmas da sala; corpo `{"classes":[{"turma":"2º A","tema":"..."}]}` |

Exemplo de sala retornada pela API:

```json
{
  "id": "sala-de-video",
  "name": "Sala de Vídeo",
  "local": "Bloco 03",
  "status": "occupied",
  "presentations": [],
  "classes": [
    { "turma": "2º A", "tema": "A participação das mulheres na biologia" },
    { "turma": "3º B", "tema": "A influência feminina na matemática" }
  ],
  "maxClasses": 4
}
```

A especificação OpenAPI 3, atualizada com o esquema `RoomClass` e o novo endpoint, está em [`openapi.yaml`](./openapi.yaml).

## 7. Instalação e execução

Requisitos: Node.js 20.19+, npm e PostgreSQL 14+.

```bash
npm install
```

Configure `.env` com `DATABASE_URL`, `SNCT_ADMIN_USERNAME` e `SNCT_ADMIN_PASSWORD` (mínimo 12 caracteres). Crie previamente o banco e conceda à aplicação permissão para criar e alterar as tabelas. Não versione `.env`; em produção use secrets do provedor.

Crie o coordenador inicial uma única vez:

```bash
npm run create-admin
```

Em desenvolvimento, inicie a API e a interface em terminais separados, dentro da pasta do projeto:

```bash
npm run api
npm run dev
```

O Vite disponibiliza a aplicação em `http://localhost:5173` e encaminha `/api` à API local. A API precisa estar em execução; caso contrário, o Vite registra `http proxy error ... ECONNREFUSED`. Se o Vite abrir em outra porta (por exemplo, `5174`, quando já existe outra instância aberta), libere a origem em `SNCT_DEV_ORIGINS` ou encerre a instância duplicada.

Para adicionar ou trocar fotos, salve os arquivos em `src/assets/salas/` com o identificador da sala como nome. Para ajustar a posição de um espaço no mapa, edite as coordenadas em `src/campusLayout.ts`. Para alterar o limite de turmas de uma sala, edite `maxClasses` em `server/seed-data.json` e reinicie a API.

Em produção, execute `npm ci`, `npm run build` e `npm start`; o servidor entrega o frontend compilado e a API na mesma origem. Configure `NODE_ENV=production`, `PORT`, `DATABASE_URL` e HTTPS na plataforma de hospedagem. O banco de produção começa sem as turmas cadastradas localmente; elas devem ser cadastradas no ambiente publicado ou migradas do banco local (por exemplo, com `pg_dump`).

## 8. Testes e resultados

Comandos de validação:

```bash
npm test
npm run lint
npm run build
```

Os testes automatizados verificam transições de estado, migração de dados antigos, validação de payload, autenticação e autorização, limitação de tentativas, respostas HTTP e, nesta versão, as regras de turmas: cadastro com normalização de espaços, limpeza da lista, limite por sala (2 nas salas comuns e 4 na Sala de Vídeo), rejeição de turma sem nome, sem tema ou repetida, e exigência de sessão no endpoint `PUT /api/rooms/{roomId}/classes`.

**Resultados desta validação (28/11/2026):** `npm test` — 17 testes aprovados, 0 falhas; `npm run lint` — aprovado sem avisos; `npm run build` — compilação TypeScript e build Vite aprovados, com as 12 fotos das salas incluídas no pacote.

Diferentemente da TED 3, a integração com PostgreSQL foi exercitada em ambiente local: a inicialização da API aplicou o esquema atualizado, removeu as salas de demonstração e criou as 12 salas do campus com os limites de turmas corretos. O mapa, o cadastro de turmas, a tela de monitores e as fotos das salas foram conferidos manualmente pela equipe no navegador, em ambiente local. A implantação em produção ainda não foi validada e depende do provedor escolhido.

## 9. Dificuldades e soluções

- **Mapa ilustrativo não correspondia ao campus:** a planta real foi convertida em dados (`campusLayout.ts`) e desenhada pela interface. Dois pontos da planta original foram ajustados por se sobreporem: a separação entre Sala 03 e Sala 04 e entre Sala Zoo e Estacionamento.
- **Banco existente com salas de demonstração:** como a carga inicial só ocorria em banco vazio, foi criada uma sincronização na inicialização que substitui as salas de demonstração pelas salas reais sem apagar status ou turmas já registrados.
- **Turmas com temas diferentes na mesma sala:** a lista simples de apresentações foi substituída por turmas com nome e tema, com limite por sala validado tanto na interface quanto na API.
- **Formulário de monitores misturado às ações operacionais:** foi criada uma tela própria com menu de navegação restrito ao coordenador.
- **Erro `ECONNREFUSED` no proxy do Vite:** ocorria quando apenas a interface estava em execução; a solução é iniciar também a API (`npm run api`), conforme registrado na seção 7.
- **Erro "Origem não autorizada" no login:** ocorria com duas instâncias do Vite abertas, em que a segunda usava a porta 5174, não autorizada pela verificação de origem. A solução foi encerrar a instância duplicada ou liberar a porta em `SNCT_DEV_ORIGINS`.
- **Erro `ENOENT` ao executar `npm run`:** ocorria ao executar comandos fora da pasta que contém o `package.json` do projeto. Os comandos devem ser executados dentro da pasta `snct-flow`.
- **Fotos não exibidas:** ocorria quando os arquivos ficavam fora de `src/assets/salas/` ou com nome diferente do identificador da sala (por exemplo, `sala04` em vez de `sala-04`). A convenção foi documentada e o espaço reservado passou a indicar o nome esperado.

## 10. Histórico de versões

| Versão | Etapa | Alterações |
|---|---|---|
| 1.0 | TED 1 | Planejamento inicial; documento formal não localizado no repositório recebido. |
| 2.0 | TED 2 | Interface responsiva, dashboard e interações locais com dados simulados. |
| 3.0 | TED 3 | API REST Node.js, regras de domínio, persistência inicial, integração com React, testes e especificação OpenAPI. |
| 3.1 | Ajuste da TED 3 | Mapa interativo do campus e estados simples disponível/ocupado/bloqueado, com migração dos dados existentes. |
| 3.2 | Evolução da TED 3 | PostgreSQL compartilhado, autenticação por sessão, papéis de coordenador/monitor, criação de contas, sincronização periódica e documentação dos endpoints. |
| 4.0 | MVP final | Mapa real do campus com 12 salas clicáveis, cadastro de turmas e temas por sala com limite configurável, fotos das salas, tela separada de gestão de monitores e sincronização das salas reais no banco. |
