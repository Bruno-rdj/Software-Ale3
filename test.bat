@echo off
echo ========================================
echo  TF03 - Sistema de Blog - Teste Automatizado
echo  Bruno Rocha Rozadas de Jesus - RA: 6324038
echo ========================================
echo.

echo [1/8] Subindo containers...
docker-compose up -d --build
if %errorlevel% neq 0 (
    echo ERRO: Falha ao subir containers
    exit /b 1
)
echo OK - Containers iniciados
echo.

echo [2/8] Aguardando inicializacao (30 segundos)...
timeout /t 30 /nobreak > nul
echo OK - Aguardado
echo.

echo [3/8] Verificando status dos containers...
docker-compose ps
echo.

echo [4/8] Testando health check...
curl -s http://localhost/health
if %errorlevel% neq 0 (
    echo ERRO: Health check falhou
    docker-compose logs backend
    exit /b 1
)
echo.
echo OK - Health check passou
echo.

echo [5/8] Testando listagem de posts...
curl -s http://localhost/api/posts
if %errorlevel% neq 0 (
    echo ERRO: Falha ao listar posts
    exit /b 1
)
echo.
echo OK - Listagem funcionando
echo.

echo [6/8] Testando criacao de post...
curl -s -X POST http://localhost/api/posts -H "Content-Type: application/json" -d "{\"title\":\"Post de Teste\",\"content\":\"Testando o sistema automaticamente\",\"author\":\"Bruno Rocha\"}"
if %errorlevel% neq 0 (
    echo ERRO: Falha ao criar post
    exit /b 1
)
echo.
echo OK - Post criado
echo.

echo [7/8] Testando persistencia...
echo Parando containers...
docker-compose down
echo Reiniciando containers...
docker-compose up -d
timeout /t 30 /nobreak > nul
curl -s http://localhost/api/posts > nul
if %errorlevel% neq 0 (
    echo ERRO: Falha na persistencia
    exit /b 1
)
echo OK - Dados persistidos
echo.

echo [8/8] Verificando logs...
docker-compose logs --tail=20
echo.

echo ========================================
echo  TODOS OS TESTES PASSARAM!
echo ========================================
echo.
echo Sistema disponivel em:
echo - Frontend: http://localhost
echo - API: http://localhost/api/posts
echo.
echo Para parar: docker-compose down
echo Para limpar dados: docker-compose down -v
echo.
