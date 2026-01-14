#!/bin/bash

BASE_URL="http://localhost:3000/api"

echo "🧪 Testando Habit Tracker API"
echo "================================"
echo ""

# 1. Registrar usuário
echo "1️⃣  Registrando usuário..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@example.com",
    "password": "senha123"
  }')

echo "$REGISTER_RESPONSE" | python3 -m json.tool
TOKEN=$(echo "$REGISTER_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['token'])" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "❌ Erro ao registrar usuário"
  exit 1
fi

echo "✅ Usuário registrado com sucesso!"
echo "Token: $TOKEN"
echo ""

# 2. Criar hábito diário
echo "2️⃣  Criando hábito diário..."
HABIT_DAILY=$(curl -s -X POST "$BASE_URL/habits" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Meditar 10 minutos",
    "description": "Meditação matinal",
    "frequency": "DAILY"
  }')

echo "$HABIT_DAILY" | python3 -m json.tool
HABIT_DAILY_ID=$(echo "$HABIT_DAILY" | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])" 2>/dev/null)
echo "✅ Hábito diário criado! ID: $HABIT_DAILY_ID"
echo ""

# 3. Criar hábito semanal
echo "3️⃣  Criando hábito semanal..."
HABIT_WEEKLY=$(curl -s -X POST "$BASE_URL/habits" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Treinar na academia",
    "description": "Treino de força",
    "frequency": "WEEKLY",
    "weekDays": [1, 3, 5]
  }')

echo "$HABIT_WEEKLY" | python3 -m json.tool
HABIT_WEEKLY_ID=$(echo "$HABIT_WEEKLY" | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])" 2>/dev/null)
echo "✅ Hábito semanal criado! ID: $HABIT_WEEKLY_ID"
echo ""

# 4. Listar hábitos
echo "4️⃣  Listando hábitos..."
curl -s -X GET "$BASE_URL/habits" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

# 5. Fazer check-in
echo "5️⃣  Fazendo check-in no hábito diário..."
curl -s -X POST "$BASE_URL/checkins/habits/$HABIT_DAILY_ID/checkin" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{}' | python3 -m json.tool
echo "✅ Check-in realizado!"
echo ""

# 6. Ver streak
echo "6️⃣  Verificando streak..."
curl -s -X GET "$BASE_URL/checkins/habits/$HABIT_DAILY_ID/streak" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

# 7. Relatório resumo
echo "7️⃣  Relatório resumo..."
curl -s -X GET "$BASE_URL/reports/summary" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

# 8. Relatório detalhado do hábito
echo "8️⃣  Relatório detalhado do hábito..."
curl -s -X GET "$BASE_URL/reports/habit/$HABIT_DAILY_ID" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
echo ""

echo "✅ Todos os testes concluídos!"
