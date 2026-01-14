# 📖 Exemplos de Uso da API

Este documento contém exemplos práticos de como usar a Habit Tracker API.

## 🔐 Autenticação

### 1. Registrar um novo usuário

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Santos",
    "email": "maria@example.com",
    "password": "senha123"
  }'
```

**Resposta:**
```json
{
  "user": {
    "id": "uuid-aqui",
    "name": "Maria Santos",
    "email": "maria@example.com",
    "createdAt": "2026-01-08T10:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Fazer login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maria@example.com",
    "password": "senha123"
  }'
```

### 3. Ver perfil

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer SEU_TOKEN"
```

---

## 📝 Hábitos

### 1. Criar hábito diário

```bash
curl -X POST http://localhost:3000/api/habits \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "title": "Ler 30 páginas",
    "description": "Leitura diária antes de dormir",
    "frequency": "DAILY"
  }'
```

### 2. Criar hábito semanal

```bash
curl -X POST http://localhost:3000/api/habits \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "title": "Aula de yoga",
    "description": "Yoga às terças e quintas",
    "frequency": "WEEKLY",
    "weekDays": [2, 4]
  }'
```

**Dias da semana:**
- 0 = Domingo
- 1 = Segunda
- 2 = Terça
- 3 = Quarta
- 4 = Quinta
- 5 = Sexta
- 6 = Sábado

### 3. Listar todos os hábitos

```bash
curl -X GET http://localhost:3000/api/habits \
  -H "Authorization: Bearer SEU_TOKEN"
```

### 4. Ver detalhes de um hábito

```bash
curl -X GET http://localhost:3000/api/habits/HABIT_ID \
  -H "Authorization: Bearer SEU_TOKEN"
```

### 5. Atualizar hábito

```bash
curl -X PUT http://localhost:3000/api/habits/HABIT_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "title": "Ler 50 páginas",
    "description": "Aumentei a meta!"
  }'
```

### 6. Desativar hábito

```bash
curl -X PUT http://localhost:3000/api/habits/HABIT_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "isActive": false
  }'
```

### 7. Deletar hábito

```bash
curl -X DELETE http://localhost:3000/api/habits/HABIT_ID \
  -H "Authorization: Bearer SEU_TOKEN"
```

---

## ✔️ Check-ins

### 1. Fazer check-in hoje

```bash
curl -X POST http://localhost:3000/api/checkins/habits/HABIT_ID/checkin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{}'
```

### 2. Fazer check-in em data específica

```bash
curl -X POST http://localhost:3000/api/checkins/habits/HABIT_ID/checkin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "date": "2026-01-07T10:00:00Z"
  }'
```

### 3. Ver histórico de check-ins

```bash
curl -X GET http://localhost:3000/api/checkins/habits/HABIT_ID/checkins \
  -H "Authorization: Bearer SEU_TOKEN"
```

### 4. Ver check-ins de hoje (todos os hábitos)

```bash
curl -X GET http://localhost:3000/api/checkins/today \
  -H "Authorization: Bearer SEU_TOKEN"
```

**Resposta:**
```json
[
  {
    "habitId": "uuid-1",
    "title": "Meditar 10 minutos",
    "frequency": "DAILY",
    "checkedIn": true
  },
  {
    "habitId": "uuid-2",
    "title": "Treinar",
    "frequency": "WEEKLY",
    "checkedIn": false
  }
]
```

### 5. Ver status do streak

```bash
curl -X GET http://localhost:3000/api/checkins/habits/HABIT_ID/streak \
  -H "Authorization: Bearer SEU_TOKEN"
```

**Resposta:**
```json
{
  "currentStreak": 15,
  "longestStreak": 30,
  "lastCheckInDate": "2026-01-08T10:00:00.000Z",
  "forgivenessUsed": 1,
  "forgivenessRemaining": 2
}
```

---

## 🎁 Sistema de Perdão

### 1. Perdoar uma falha

```bash
curl -X POST http://localhost:3000/api/forgiveness/habits/HABIT_ID/forgive \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "missedDate": "2026-01-05T10:00:00Z"
  }'
```

**Resposta:**
```json
{
  "message": "Perdão aplicado com sucesso",
  "checkIn": {
    "id": "uuid",
    "habitId": "habit-uuid",
    "date": "2026-01-05T05:00:00.000Z",
    "completed": true,
    "createdAt": "2026-01-08T10:00:00.000Z"
  },
  "forgivenessUsed": 2,
  "forgivenessRemaining": 1
}
```

### 2. Ver status de perdões

```bash
curl -X GET http://localhost:3000/api/forgiveness/habits/HABIT_ID/forgiveness \
  -H "Authorization: Bearer SEU_TOKEN"
```

**Resposta:**
```json
{
  "forgivenessLimit": 3,
  "forgivenessUsed": 2,
  "forgivenessRemaining": 1
}
```

---

## 📊 Relatórios

### 1. Resumo geral

```bash
curl -X GET http://localhost:3000/api/reports/summary \
  -H "Authorization: Bearer SEU_TOKEN"
```

**Resposta:**
```json
{
  "overview": {
    "totalHabits": 5,
    "activeHabits": 4,
    "totalCheckIns": 120,
    "averageStreak": 12.5
  },
  "habits": [
    {
      "id": "uuid-1",
      "title": "Meditar",
      "frequency": "DAILY",
      "currentStreak": 15,
      "longestStreak": 30,
      "totalCheckIns": 45,
      "completionRate": 90.5,
      "isActive": true
    }
  ]
}
```

### 2. Relatório detalhado de um hábito

```bash
curl -X GET http://localhost:3000/api/reports/habit/HABIT_ID \
  -H "Authorization: Bearer SEU_TOKEN"
```

**Resposta:**
```json
{
  "habit": {
    "id": "uuid",
    "title": "Meditar 10 minutos",
    "description": "Meditação matinal",
    "frequency": "DAILY",
    "weekDays": null,
    "createdAt": "2026-01-01T10:00:00.000Z"
  },
  "stats": {
    "currentStreak": 15,
    "longestStreak": 30,
    "totalCheckIns": 45,
    "expectedDays": 50,
    "missedDays": 5,
    "completionRate": 90,
    "forgivenessUsed": 2,
    "forgivenessRemaining": 1
  },
  "recentCheckIns": [...]
}
```

### 3. Análise de consistência semanal

```bash
curl -X GET http://localhost:3000/api/reports/habit/HABIT_ID/consistency/week \
  -H "Authorization: Bearer SEU_TOKEN"
```

### 4. Análise de consistência mensal

```bash
curl -X GET http://localhost:3000/api/reports/habit/HABIT_ID/consistency/month \
  -H "Authorization: Bearer SEU_TOKEN"
```

### 5. Análise de consistência anual

```bash
curl -X GET http://localhost:3000/api/reports/habit/HABIT_ID/consistency/year \
  -H "Authorization: Bearer SEU_TOKEN"
```

**Resposta:**
```json
{
  "period": "week",
  "startDate": "2026-01-02T05:00:00.000Z",
  "endDate": "2026-01-08T05:00:00.000Z",
  "totalDays": 7,
  "completedDays": 6,
  "missedDays": 1,
  "completionRate": 85.71,
  "dailyData": [
    {
      "date": "2026-01-02T05:00:00.000Z",
      "completed": true
    },
    {
      "date": "2026-01-03T05:00:00.000Z",
      "completed": true
    },
    {
      "date": "2026-01-04T05:00:00.000Z",
      "completed": false
    }
  ]
}
```

---

## 🎯 Cenários de Uso

### Cenário 1: Começar um novo hábito

```bash
# 1. Registrar/Login
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"senha123"}' \
  | jq -r '.token')

# 2. Criar hábito
HABIT_ID=$(curl -s -X POST http://localhost:3000/api/habits \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Correr 5km","frequency":"DAILY"}' \
  | jq -r '.id')

# 3. Fazer primeiro check-in
curl -X POST http://localhost:3000/api/checkins/habits/$HABIT_ID/checkin \
  -H "Authorization: Bearer $TOKEN" \
  -d '{}'
```

### Cenário 2: Recuperar um streak perdido

```bash
# 1. Ver status do streak
curl -X GET http://localhost:3000/api/checkins/habits/HABIT_ID/streak \
  -H "Authorization: Bearer $TOKEN"

# 2. Usar perdão para dia perdido
curl -X POST http://localhost:3000/api/forgiveness/habits/HABIT_ID/forgive \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"missedDate":"2026-01-05T10:00:00Z"}'

# 3. Verificar streak atualizado
curl -X GET http://localhost:3000/api/checkins/habits/HABIT_ID/streak \
  -H "Authorization: Bearer $TOKEN"
```

### Cenário 3: Análise de progresso mensal

```bash
# 1. Ver resumo geral
curl -X GET http://localhost:3000/api/reports/summary \
  -H "Authorization: Bearer $TOKEN"

# 2. Análise detalhada de um hábito
curl -X GET http://localhost:3000/api/reports/habit/HABIT_ID \
  -H "Authorization: Bearer $TOKEN"

# 3. Consistência do último mês
curl -X GET http://localhost:3000/api/reports/habit/HABIT_ID/consistency/month \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🚨 Tratamento de Erros

### Erro de validação

```json
{
  "error": "Erro de validação",
  "details": [
    {
      "field": "email",
      "message": "Email inválido"
    }
  ]
}
```

### Erro de autenticação

```json
{
  "error": "Token não fornecido"
}
```

### Erro de negócio

```json
{
  "error": "Limite de perdões esgotado (3/3)"
}
```

### Erro de recurso não encontrado

```json
{
  "error": "Hábito não encontrado"
}
```

---

## 💡 Dicas

1. **Guarde o token**: Após login, salve o token para usar em todas as requisições
2. **Formato de datas**: Use ISO 8601 (ex: `2026-01-08T10:00:00Z`)
3. **Dias da semana**: Array de 0 (domingo) a 6 (sábado)
4. **Check-ins retroativos**: Útil para registrar hábitos esquecidos
5. **Perdões**: Use com sabedoria, são limitados!
6. **Relatórios**: Use para visualizar progresso e motivação

---

**Boa sorte na jornada de construção de hábitos! 🚀**
