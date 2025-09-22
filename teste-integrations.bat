@echo off
echo ==========================================
echo Teste de Integracao NexShop - Windows
echo ==========================================

REM 1. Compilar o SDK
echo.
echo Compilando o SDK...
cd sdk
call npm install
call npm run build
cd ..

REM 2. Copiar o SDK para o e-commerce
echo.
echo Copiando SDK para o e-commerce...
if not exist "ecommerce\public\js" mkdir "ecommerce\public\js"
copy /Y sdk\dist\nexshop-security-sdk.js ecommerce\public\js\

REM 3. Iniciar o backend
echo.
echo Iniciando o backend...
start cmd /k "cd backend && npm install && npm start"

REM 4. Iniciar o e-commerce
echo.
echo Iniciando o e-commerce...
start cmd /k "cd ecommerce && npm install && npm start"

REM 5. Iniciar o dashboard
echo.
echo Iniciando o dashboard...
start cmd /k "cd dashboard && npm install && npm start"

echo.
echo ==========================================
echo Todos os serviços foram iniciados!
echo Acesse:
echo - E-commerce: http://localhost:3000
echo - Backend:    http://localhost:5000
echo - Dashboard:  http://localhost:3001
echo ==========================================
pause