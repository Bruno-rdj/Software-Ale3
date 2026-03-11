# Arquitetura do Sistema

## Visão Geral

O sistema de blog é composto por 4 containers Docker orquestrados via Docker Compose:

```
┌─────────────────────────────────────────────────────────┐
│                    Cliente (Browser)                     │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP (porta 80)
                         ▼
┌─────────────────────────────────────────────────────────┐
│                   Nginx Proxy (Alpine)                   │
│                  - Load Balancer                         │
│                  - Proxy Reverso                         │
└──────────────┬──────────────────────┬───────────────────┘
               │                      │
               │ proxy_pass           │ proxy_pass
               │ (porta 3000)         │ (porta 5000)
               ▼                      ▼
┌──────────────────────┐    ┌────────────────────────────┐
│   Frontend (Nginx)   │    │   Backend (Flask/Python)   │
│   - HTML/CSS/JS      │    │   - API REST               │
│   - Interface Web    │    │   - Lógica de Negócio      │
└──────────────────────┘    └────────────┬───────────────┘
                                         │
                                         │ MySQL Connection
                                         │ (porta 3306)
                                         ▼
                            ┌────────────────────────────┐
                            │   Database (MySQL 8.0)     │
                            │   - Persistência de Dados  │
                            │   - Volume Persistente     │
                            └────────────────────────────┘
```

## Componentes

### 1. Nginx Proxy (nginx-proxy)
- **Imagem:** nginx:alpine
- **Porta Externa:** 80
- **Função:** 
  - Recebe todas as requisições HTTP
  - Roteia `/api/*` para o backend
  - Roteia `/` para o frontend
  - Load balancing (preparado para escalar)
- **Volumes:**
  - `./nginx/nginx.conf` → Configuração customizada
  - `nginx-logs` → Logs persistentes

### 2. Frontend (frontend)
- **Base:** nginx:alpine
- **Porta Interna:** 3000
- **Tecnologias:** HTML5, CSS3, JavaScript (Vanilla)
- **Função:**
  - Interface web responsiva e moderna
  - Consumo da API REST
  - Páginas: lista de posts, visualização, criação/edição
  - Sistema de notificações visuais
  - Animações CSS (fadeIn, slideIn, pulse, shake)
  - Design com gradientes e efeitos modernos
  - Validação de formulários em tempo real
- **Healthcheck:** Verifica disponibilidade via wget
- **Recursos Visuais:**
  - Background com gradiente roxo/azul
  - Cards com hover effects e animações
  - Botões com gradientes e sombras
  - Notificações flutuantes
  - Ícones emoji para melhor UX

### 3. Backend (backend)
- **Base:** python:3.11-slim
- **Porta Interna:** 5000
- **Framework:** Flask
- **Função:**
  - API REST completa (CRUD)
  - Validação de dados
  - Comunicação com banco de dados
- **Variáveis de Ambiente:**
  - `DB_HOST=database`
  - `DB_USER=bloguser`
  - `DB_PASSWORD=blogpass`
  - `DB_NAME=blogdb`
- **Healthcheck:** Endpoint `/health`

### 4. Database (database)
- **Imagem:** mysql:8.0
- **Porta Interna:** 3306
- **Função:**
  - Armazenamento persistente de posts
  - Inicialização automática com dados de exemplo
- **Volumes:**
  - `blog-data` → Dados do MySQL (persistente)
  - `./database/init.sql` → Script de inicialização
- **Healthcheck:** mysqladmin ping

## Rede

### blog-network (Bridge)
- Rede isolada para comunicação inter-container
- Resolução de nomes automática (DNS interno)
- Containers se comunicam pelos nomes dos serviços

**Comunicação:**
- `frontend` → `backend:5000`
- `backend` → `database:3306`
- `nginx-proxy` → `frontend:3000` e `backend:5000`

## Volumes

### blog-data (Named Volume)
- **Tipo:** Local driver
- **Montagem:** `/var/lib/mysql` no container database
- **Função:** Persistir dados do MySQL
- **Persistência:** Sobrevive a `docker-compose down`

### nginx-logs (Named Volume)
- **Tipo:** Local driver
- **Montagem:** `/var/log/nginx` no container nginx-proxy
- **Função:** Armazenar logs de acesso e erro
- **Persistência:** Sobrevive a `docker-compose down`

## Fluxo de Dados

### Listar Posts
1. Browser → `GET http://localhost/`
2. Nginx Proxy → Frontend (HTML/CSS/JS)
3. JavaScript → `GET http://localhost/api/posts`
4. Nginx Proxy → Backend
5. Backend → Database (SELECT)
6. Database → Backend (JSON)
7. Backend → Frontend (JSON)
8. Frontend → Browser (Renderização)

### Criar Post
1. Browser → Formulário preenchido
2. JavaScript → `POST http://localhost/api/posts` (JSON)
3. Nginx Proxy → Backend
4. Backend → Validação de dados
5. Backend → Database (INSERT)
6. Database → Backend (ID do novo post)
7. Backend → Frontend (Confirmação)
8. Frontend → Redirect para lista

## Dependências

```yaml
nginx-proxy:
  depends_on: [frontend, backend]

frontend:
  depends_on: [backend]

backend:
  depends_on:
    database:
      condition: service_healthy
```

**Ordem de Inicialização:**
1. Database (aguarda healthcheck)
2. Backend (aguarda database healthy)
3. Frontend (aguarda backend)
4. Nginx Proxy (aguarda frontend e backend)

## Healthchecks

### Frontend
- **Comando:** `wget --quiet --tries=1 --spider http://localhost:3000`
- **Intervalo:** 30s
- **Timeout:** 10s
- **Retries:** 3

### Backend
- **Comando:** `wget --quiet --tries=1 --spider http://localhost:5000/health`
- **Intervalo:** 30s
- **Timeout:** 10s
- **Retries:** 3

### Database
- **Comando:** `mysqladmin ping -h localhost`
- **Intervalo:** 10s
- **Timeout:** 5s
- **Retries:** 5

## Segurança

### Isolamento
- Containers isolados em rede privada
- Apenas Nginx expõe porta externa (80)
- Backend e Database não acessíveis externamente

### Credenciais
- Senhas configuradas via variáveis de ambiente
- Usuário MySQL com privilégios limitados ao banco blogdb

### Restart Policy
- `unless-stopped` em todos os serviços
- Containers reiniciam automaticamente em caso de falha

## Escalabilidade

O sistema está preparado para escalar:

```bash
# Escalar backend para 3 instâncias
docker-compose up -d --scale backend=3

# Nginx fará load balancing automaticamente
```

## Persistência de Dados

### Teste de Persistência
```bash
# 1. Criar posts
# 2. Parar containers
docker-compose down

# 3. Reiniciar
docker-compose up -d

# 4. Posts continuam disponíveis (dados persistidos)
```

### Remover Dados
```bash
# Remove containers E volumes
docker-compose down -v
```

## Monitoramento

### Logs
```bash
# Todos os serviços
docker-compose logs -f

# Serviço específico
docker-compose logs -f backend

# Últimas 100 linhas
docker-compose logs --tail=100 backend
```

### Status
```bash
# Ver status de todos os containers
docker-compose ps

# Ver recursos utilizados
docker stats
```

## Troubleshooting

### Backend não conecta no Database
- Verificar healthcheck do database: `docker-compose ps`
- Ver logs: `docker-compose logs database`
- Aguardar inicialização completa do MySQL

### Frontend não carrega posts
- Verificar se backend está rodando: `curl http://localhost/api/posts`
- Ver logs do backend: `docker-compose logs backend`
- Verificar console do browser (F12)

### Nginx retorna 502 Bad Gateway
- Verificar se frontend/backend estão healthy
- Ver logs: `docker-compose logs nginx-proxy`
- Verificar configuração: `cat nginx/nginx.conf`
