#!/bin/bash

# Script de teste para verificar a integração entre todos os componentes do sistema
echo "Iniciando testes de integração do sistema completo..."

# Verificar se o MongoDB está instalado
if ! command -v mongod &> /dev/null; then
    echo "MongoDB não encontrado. Instalando..."
    sudo apt-get update
    sudo apt-get install -y mongodb
    sudo systemctl start mongodb
    sudo systemctl enable mongodb
else
    echo "MongoDB já está instalado."
fi

# Diretório base do projeto
BASE_DIR="/home/ubuntu/nexshop-project"
BACKEND_DIR="$BASE_DIR/backend"
ECOMMERCE_DIR="$BASE_DIR/ecommerce"
SDK_DIR="$BASE_DIR/sdk"
DASHBOARD_DIR="$BASE_DIR/dashboard"

# Verificar se todos os diretórios existem
echo "Verificando estrutura de diretórios..."
for dir in "$BACKEND_DIR" "$ECOMMERCE_DIR" "$SDK_DIR" "$DASHBOARD_DIR"; do
    if [ ! -d "$dir" ]; then
        echo "ERRO: Diretório $dir não encontrado!"
        exit 1
    fi
done
echo "Estrutura de diretórios OK."

# Compilar o SDK
echo "Compilando o SDK..."
cd "$SDK_DIR"
npm run build
if [ $? -ne 0 ]; then
    echo "ERRO: Falha ao compilar o SDK!"
    exit 1
fi
echo "SDK compilado com sucesso."

# Copiar o SDK compilado para o e-commerce
echo "Copiando SDK para o e-commerce..."
cp "$SDK_DIR/dist/nexshop-security-sdk.js" "$ECOMMERCE_DIR/public/js/"
if [ $? -ne 0 ]; then
    echo "ERRO: Falha ao copiar o SDK para o e-commerce!"
    exit 1
fi
echo "SDK copiado com sucesso."

# Iniciar o backend em segundo plano
echo "Iniciando o backend..."
cd "$BACKEND_DIR"
node src/server.js > backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend iniciado com PID $BACKEND_PID"

# Aguardar o backend iniciar
echo "Aguardando o backend iniciar..."
sleep 5

# Verificar se o backend está rodando
if ! ps -p $BACKEND_PID > /dev/null; then
    echo "ERRO: Backend não está rodando!"
    cat backend.log
    exit 1
fi
echo "Backend rodando corretamente."

# Iniciar o e-commerce em segundo plano
echo "Iniciando o e-commerce..."
cd "$ECOMMERCE_DIR"
node app.js > ecommerce.log 2>&1 &
ECOMMERCE_PID=$!
echo "E-commerce iniciado com PID $ECOMMERCE_PID"

# Aguardar o e-commerce iniciar
echo "Aguardando o e-commerce iniciar..."
sleep 5

# Verificar se o e-commerce está rodando
if ! ps -p $ECOMMERCE_PID > /dev/null; then
    echo "ERRO: E-commerce não está rodando!"
    cat ecommerce.log
    exit 1
fi
echo "E-commerce rodando corretamente."

# Iniciar o dashboard em segundo plano
echo "Iniciando o dashboard..."
cd "$DASHBOARD_DIR"
npm start > dashboard.log 2>&1 &
DASHBOARD_PID=$!
echo "Dashboard iniciado com PID $DASHBOARD_PID"

# Aguardar o dashboard iniciar
echo "Aguardando o dashboard iniciar..."
sleep 10

# Verificar se o dashboard está rodando
if ! ps -p $DASHBOARD_PID > /dev/null; then
    echo "ERRO: Dashboard não está rodando!"
    cat dashboard.log
    exit 1
fi
echo "Dashboard rodando corretamente."

# Testar a comunicação entre os componentes
echo "Testando comunicação entre componentes..."

# Testar API do backend
echo "Testando API do backend..."
BACKEND_RESPONSE=$(curl -s http://localhost:5000/api/health)
if [[ "$BACKEND_RESPONSE" != *"success"* ]]; then
    echo "ERRO: API do backend não está respondendo corretamente!"
    echo "Resposta: $BACKEND_RESPONSE"
    exit 1
fi
echo "API do backend OK."

# Testar e-commerce
echo "Testando e-commerce..."
ECOMMERCE_RESPONSE=$(curl -s http://localhost:3000)
if [[ "$ECOMMERCE_RESPONSE" == "" ]]; then
    echo "ERRO: E-commerce não está respondendo!"
    exit 1
fi
echo "E-commerce OK."

# Testar dashboard
echo "Testando dashboard..."
DASHBOARD_RESPONSE=$(curl -s http://localhost:3001)
if [[ "$DASHBOARD_RESPONSE" == "" ]]; then
    echo "ERRO: Dashboard não está respondendo!"
    exit 1
fi
echo "Dashboard OK."

# Testes de integração concluídos com sucesso
echo "Todos os testes de integração foram concluídos com sucesso!"
echo "O sistema está funcionando corretamente."

# Encerrar os processos
echo "Encerrando processos..."
kill $BACKEND_PID
kill $ECOMMERCE_PID
kill $DASHBOARD_PID

echo "Testes finalizados."
