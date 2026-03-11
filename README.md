# TF03 - Sistema de Blog Multi-Container

## Aluno

- **Nome:** Bruno Rocha Rozadas de Jesus
- **RA:** 6324038
- **Curso:** Análise e Desenvolvimento de Sistemas

## Arquitetura

O sistema utiliza uma arquitetura de microserviços com 4 containers:

- **Nginx Proxy:** Load balancer e proxy reverso (porta 80)
- **Frontend:** Interface web responsiva (HTML/CSS/JS)
- **Backend:** API REST em Python/Flask (porta 5000 interna)
- **Database:** MySQL 8.0 com persistência de dados

## Como Executar

### Pré-requisitos

- Docker instalado (versão 20.10 ou superior)
- Docker Compose instalado (versão 2.0 ou superior)

### Execução

```bash
# Navegar até a pasta do projeto
cd TF03

# Subir todos os serviços
docker-compose up -d --build

# Verificar status dos containers
docker-compose ps

# Acessar aplicação
# Frontend: http://localhost
# API: http://localhost/api/posts
```

### Primeira Execução

O sistema já vem com 3 posts de exemplo criados automaticamente. Aguarde cerca de 30 segundos para que todos os serviços inicializem completamente.

### Interface do Sistema

**Página Principal:**
- Grid responsivo de posts
- Animações suaves ao carregar
- Cards interativos com hover effects
- Design moderno com gradientes

**Visualização de Post:**
- Layout limpo e focado na leitura
- Informações do autor e data
- Botões de ação (Editar/Deletar)
- Confirmação antes de deletar

**Formulário de Post:**
- Campos com placeholders informativos
- Validação em tempo real
- Feedback visual de sucesso/erro
- Contador de caracteres
- Ícones intuitivos

## Funcionalidades

✅ **Listar posts existentes** - Visualização em grid responsivo com animações  
✅ **Visualizar post individual** - Página dedicada com informações completas  
✅ **Criar novo post** - Formulário com validação e feedback visual  
✅ **Editar post existente** - Atualização de posts com pré-preenchimento  
✅ **Deletar post** - Remoção com confirmação de segurança  
✅ **Persistência de dados** - Dados mantidos em volume Docker  
✅ **Healthchecks em todos os serviços** - Monitoramento automático  
✅ **Comunicação inter-container** - Rede isolada e segura  
✅ **Proxy reverso com Nginx** - Roteamento inteligente de requisições  
✅ **Interface moderna e responsiva** - Design com gradientes e animações  
✅ **Notificações visuais** - Feedback em tempo real para ações do usuário  
✅ **Validação de formulários** - Validação client-side e server-side  

## Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/health` | Health check da API |
| GET | `/api/posts` | Lista todos os posts |
| GET | `/api/posts/:id` | Obtém post específico |
| POST | `/api/posts` | Cria novo post |
| PUT | `/api/posts/:id` | Atualiza post |
| DELETE | `/api/posts/:id` | Remove post |

### Exemplo de Requisição

**Criar Post:**
```bash
curl -X POST http://localhost/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Meu Novo Post",
    "content": "Conteúdo do post aqui...",
    "author": "Bruno Rocha"
  }'
```

**Listar Posts:**
```bash
curl http://localhost/api/posts
```

## Comandos Úteis

```bash
# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs de serviço específico
docker-compose logs -f backend

# Parar todos os serviços
docker-compose down

# Parar e remover volumes (apaga dados)
docker-compose down -v

# Reiniciar um serviço específico
docker-compose restart backend

# Ver status e saúde dos containers
docker-compose ps

# Acessar shell de um container
docker-compose exec backend sh
```

## Persistência

### Volumes Configurados

- **blog-data:** Armazena dados do MySQL
- **nginx-logs:** Armazena logs do Nginx

### Teste de Persistência

```bash
# 1. Criar alguns posts pela interface
# 2. Parar os containers
docker-compose down

# 3. Reiniciar
docker-compose up -d

# 4. Os posts continuam disponíveis!
```

**Nota:** Para remover os dados permanentemente, use `docker-compose down -v`

## Estrutura do Projeto

```
TF03/
├── README.md                    # Este arquivo
├── docker-compose.yml           # Orquestração dos serviços
├── nginx/
│   └── nginx.conf              # Configuração do proxy reverso
├── frontend/
│   ├── Dockerfile              # Build do frontend
│   ├── index.html              # Página principal
│   ├── post.html               # Visualização de post
│   ├── novo-post.html          # Formulário de post
│   ├── css/
│   │   └── style.css           # Estilos
│   └── js/
│       └── app.js              # Lógica do frontend
├── backend/
│   ├── Dockerfile              # Build do backend
│   ├── app.py                  # API Flask
│   ├── requirements.txt        # Dependências Python
│   └── models/                 # (Reservado para modelos)
├── database/
│   ├── init.sql                # Script de inicialização
│   └── schema.sql              # Schema do banco
└── docs/
    ├── api.md                  # Documentação da API
    └── architecture.md         # Documentação da arquitetura
```

## Tecnologias Utilizadas

### Frontend
- HTML5 (Semântico)
- CSS3 (Gradientes, Animações, Flexbox, Grid)
- JavaScript ES6+ (Async/Await, Fetch API, DOM Manipulation)
- Nginx Alpine (Servidor Web)

### Backend
- Python 3.11
- Flask 3.0 (Framework Web)
- Flask-CORS (Cross-Origin Resource Sharing)
- MySQL Connector (Driver de Banco de Dados)

### Infraestrutura
- Docker (Containerização)
- Docker Compose (Orquestração)
- Nginx (Proxy Reverso e Load Balancer)
- MySQL 8.0 (Banco de Dados Relacional)

### Recursos Avançados
- **Animações CSS:** fadeIn, slideIn, pulse, shake
- **Gradientes:** Background e botões com gradientes modernos
- **Responsividade:** Mobile-first design
- **Notificações:** Sistema de feedback visual em tempo real
- **Validação:** Client-side e server-side
- **Healthchecks:** Monitoramento automático de saúde dos serviços

## Comunicação Inter-Container

Os containers se comunicam através de uma rede Docker personalizada (`blog-network`):

- **Frontend → Backend:** Requisições HTTP para `http://backend:5000`
- **Backend → Database:** Conexão MySQL para `database:3306`
- **Nginx → Frontend/Backend:** Proxy reverso para ambos os serviços

## Healthchecks

Todos os serviços possuem healthchecks configurados:

- **Frontend:** Verifica disponibilidade na porta 3000
- **Backend:** Endpoint `/health` verifica API e conexão com DB
- **Database:** `mysqladmin ping` verifica disponibilidade do MySQL

## Validação do Sistema

### Checklist de Testes

```bash
# 1. Verificar se todos os containers estão rodando
docker-compose ps
# Todos devem estar "Up" e "healthy"

# 2. Testar API diretamente
curl http://localhost/api/posts
# Deve retornar JSON com posts

# 3. Testar frontend
# Abrir http://localhost no browser
# Deve mostrar lista de posts

# 4. Criar novo post
# Usar formulário em http://localhost/novo-post.html

# 5. Testar persistência
docker-compose down
docker-compose up -d
# Posts devem continuar disponíveis
```

## Troubleshooting

### Problema: Containers não sobem

```bash
# Verificar logs
docker-compose logs

# Verificar portas em uso
netstat -ano | findstr :80

# Limpar e reconstruir
docker-compose down -v
docker-compose up -d --build
```

### Problema: Backend não conecta no Database

```bash
# Verificar se database está healthy
docker-compose ps

# Ver logs do database
docker-compose logs database

# Aguardar inicialização completa (pode levar 30s)
```

### Problema: Erro 502 Bad Gateway

```bash
# Verificar se backend está rodando
docker-compose ps backend

# Ver logs do nginx
docker-compose logs nginx-proxy

# Reiniciar nginx
docker-compose restart nginx-proxy
```

## Documentação Adicional

- [Documentação da API](docs/api.md) - Detalhes de todos os endpoints
- [Arquitetura do Sistema](docs/architecture.md) - Diagrama e explicação detalhada

## Critérios de Avaliação Atendidos

### Orquestração
- ✅ Docker Compose funcional
- ✅ 4 serviços rodando corretamente
- ✅ Rede personalizada configurada (blog-network)
- ✅ Dependências entre serviços (depends_on)
- ✅ Healthchecks implementados em todos os serviços

### Funcionalidade
- ✅ Frontend acessível via Nginx
- ✅ API REST funcionando
- ✅ CRUD de posts completo (Create, Read, Update, Delete)
- ✅ Persistência de dados (volume blog-data)

### Qualidade Técnica
- ✅ Comunicação inter-container via rede Docker
- ✅ Volumes configurados corretamente
- ✅ Documentação completa da API
- ✅ Código limpo e organizado
- ✅ Tratamento de erros

## Licença

Projeto acadêmico - TF03 Implantação de Sistemas 2026

---

**Desenvolvido por Bruno Rocha Rozadas de Jesus (RA: 6324038)**
