# 🧠 Habit Tracker API

> **"Disciplina não nasce. Ela se versiona."**

Uma API REST completa em Node.js + TypeScript para criação e acompanhamento de hábitos, com sistema de streaks, relatórios detalhados e um elegante sistema de perdão limitado.

## 🌟 Funcionalidades

### ✅ Autenticação e Usuários
- Cadastro de usuários com senha criptografada (bcrypt)
- Login com JWT (JSON Web Tokens)
- Autenticação via Bearer Token
- Perfil do usuário autenticado

### 📝 Gestão de Hábitos
- **Criar hábitos** com frequência diária ou semanal
- **Editar hábitos** (título, descrição, frequência, dias da semana)
- **Listar hábitos** do usuário
- **Desativar/ativar hábitos**
- **Deletar hábitos**

### ✔️ Check-ins
- Fazer check-in em hábitos (data atual ou retroativa)
- Visualizar histórico de check-ins
- Ver check-ins de hoje (todos os hábitos)
- Validação automática de dias válidos para hábitos semanais

### 🔥 Sistema de Streaks
- **Streak atual**: Contagem de dias consecutivos
- **Melhor streak**: Maior sequência já alcançada
- Atualização automática ao fazer check-ins
- Suporte para hábitos diários e semanais

### 🎁 Sistema de Perdão
- **3 perdões por hábito** (configurável)
- Perdoar falhas de até 7 dias atrás
- Mantém o streak ativo ao usar perdão
- Contador de perdões usados e restantes
- Recálculo automático de streaks

### 📊 Relatórios e Estatísticas
- **Resumo geral**: Visão geral de todos os hábitos
- **Relatório detalhado**: Estatísticas completas de um hábito
- **Análise de consistência**: Por semana, mês ou ano
- Taxa de conclusão e dias perdidos
- Dados diários para visualizações

## 🚀 Tecnologias

- **Runtime**: Node.js 22.x
- **Linguagem**: TypeScript 5.x
- **Framework**: Express.js
- **Banco de Dados**: SQLite (desenvolvimento) / PostgreSQL (produção)
- **ORM**: Prisma 5.x
- **Autenticação**: JWT (jsonwebtoken)
- **Validação**: Zod
- **Criptografia**: bcryptjs

## 📦 Instalação

### Pré-requisitos
- Node.js 18+ ou 22+
- pnpm (recomendado) ou npm

### Passo a passo

```bash
# 1. Clone o repositório (ou copie os arquivos)
cd habit-tracker-api

# 2. Instale as dependências
pnpm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações

# 4. Execute as migrations do banco de dados
pnpm prisma:migrate

# 5. Inicie o servidor em modo desenvolvimento
pnpm dev
```

O servidor estará rodando em `http://localhost:3000`

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento (com hot reload)
pnpm dev

# Compilar TypeScript
pnpm build

# Executar em produção
pnpm start

# Gerar Prisma Client
pnpm prisma:generate

# Criar nova migration
pnpm prisma:migrate

# Abrir Prisma Studio (interface visual do banco)
pnpm prisma:studio
```

## 📚 Documentação da API

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### 🔐 Autenticação

**POST /auth/register**
```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "senha123"
}
```

**POST /auth/login**
```json
{
  "email": "joao@example.com",
  "password": "senha123"
}
```

**GET /auth/me**
- Requer autenticação
- Retorna dados do usuário autenticado

---

#### 📝 Hábitos

**POST /habits**
```json
{
  "title": "Meditar 10 minutos",
  "description": "Meditação matinal",
  "frequency": "DAILY"
}
```

Para hábitos semanais:
```json
{
  "title": "Treinar na academia",
  "description": "Treino de força",
  "frequency": "WEEKLY",
  "weekDays": [1, 3, 5]  // 0=Domingo, 6=Sábado
}
```

**GET /habits**
- Lista todos os hábitos do usuário

**GET /habits/:id**
- Detalhes de um hábito específico

**PUT /habits/:id**
```json
{
  "title": "Novo título",
  "isActive": false
}
```

**DELETE /habits/:id**
- Deleta um hábito

---

#### ✔️ Check-ins

**POST /checkins/habits/:id/checkin**
```json
{
  "date": "2026-01-08T10:00:00Z"  // Opcional, padrão: hoje
}
```

**GET /checkins/habits/:id/checkins**
- Histórico de check-ins de um hábito

**GET /checkins/today**
- Check-ins de hoje (todos os hábitos)

**GET /checkins/habits/:id/streak**
- Status do streak atual

---

#### 🎁 Perdão

**POST /forgiveness/habits/:id/forgive**
```json
{
  "missedDate": "2026-01-05T10:00:00Z"
}
```

**GET /forgiveness/habits/:id/forgiveness**
- Status de perdões (usados e restantes)

---

#### 📊 Relatórios

**GET /reports/summary**
- Resumo geral de todos os hábitos

**GET /reports/habit/:id**
- Relatório detalhado de um hábito

**GET /reports/habit/:id/consistency/:period**
- Períodos: `week`, `month`, `year`
- Análise de consistência com dados diários

---

### 🔑 Autenticação

Todas as rotas (exceto `/auth/register` e `/auth/login`) requerem autenticação via Bearer Token:

```bash
Authorization: Bearer SEU_TOKEN_JWT_AQUI
```

## 🗄️ Modelo de Dados

### User (Usuário)
- `id`: UUID
- `name`: string
- `email`: string (único)
- `password`: string (hash bcrypt)
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Habit (Hábito)
- `id`: UUID
- `userId`: UUID (FK)
- `title`: string
- `description`: string?
- `frequency`: "DAILY" | "WEEKLY"
- `weekDays`: JSON array (para semanais)
- `isActive`: boolean
- `createdAt`: DateTime
- `updatedAt`: DateTime

### CheckIn
- `id`: UUID
- `habitId`: UUID (FK)
- `date`: DateTime
- `completed`: boolean
- `createdAt`: DateTime

### Streak
- `id`: UUID
- `habitId`: UUID (FK, único)
- `currentStreak`: int
- `longestStreak`: int
- `lastCheckInDate`: DateTime?
- `forgivenessUsed`: int
- `forgivenessLimit`: int (padrão: 3)
- `updatedAt`: DateTime

## 🧪 Testando a API

Execute o script de testes incluído:

```bash
./test-api.sh
```

Ou use ferramentas como:
- **Postman**: Importe a coleção de endpoints
- **Insomnia**: Teste os endpoints manualmente
- **curl**: Exemplos no script de teste

## 🎯 Regras de Negócio

### Streaks
1. **Hábitos diários**: Todos os dias contam para o streak
2. **Hábitos semanais**: Apenas os dias selecionados contam
3. **Quebra de streak**: Ocorre ao pular um dia obrigatório sem perdão
4. **Atualização**: Automática ao fazer check-in

### Sistema de Perdão
1. **Limite padrão**: 3 perdões por hábito
2. **Janela**: Até 7 dias atrás
3. **Efeito**: Mantém o streak, mas incrementa contador
4. **Permanente**: Perdões usados não são resetados
5. **Validação**: Apenas em dias válidos do hábito

### Validações
- Email único por usuário
- Senha mínima de 6 caracteres
- Hábitos semanais devem ter pelo menos 1 dia selecionado
- Check-in único por dia por hábito
- Perdão apenas em datas passadas (não futuras)

## 🔒 Segurança

- Senhas criptografadas com bcrypt (10 rounds)
- JWT com expiração de 7 dias
- Validação de ownership (usuário só acessa seus recursos)
- Sanitização de inputs com Zod
- Headers CORS configurados

## 🚀 Deploy

### Variáveis de Ambiente (Produção)

```env
DATABASE_URL="postgresql://user:password@host:5432/database"
JWT_SECRET="seu-secret-super-seguro-aqui"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="production"
```

### Passos para Deploy

1. Configure o banco de dados PostgreSQL
2. Atualize as variáveis de ambiente
3. Execute as migrations: `pnpm prisma:migrate`
4. Compile o projeto: `pnpm build`
5. Inicie o servidor: `pnpm start`

## 📁 Estrutura do Projeto

```
habit-tracker-api/
├── src/
│   ├── config/           # Configurações (DB, env)
│   ├── controllers/      # Controladores das rotas
│   ├── middlewares/      # Auth, validation, error handling
│   ├── routes/           # Definição de rotas
│   ├── services/         # Lógica de negócio
│   ├── types/            # Tipos TypeScript
│   ├── utils/            # Funções utilitárias
│   ├── validators/       # Schemas Zod
│   └── server.ts         # Entrada da aplicação
├── prisma/
│   ├── schema.prisma     # Schema do banco
│   └── migrations/       # Migrations
├── dist/                 # Build TypeScript
├── .env                  # Variáveis de ambiente
├── package.json
├── tsconfig.json
└── README.md
```

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:
- Reportar bugs
- Sugerir novas funcionalidades
- Enviar pull requests
- Melhorar a documentação

## 📄 Licença

ISC License

---

**Desenvolvido com ❤️ e disciplina**

*"Disciplina não nasce. Ela se versiona."*
