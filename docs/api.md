# API Documentation

## Base URL
```
http://localhost/api
```

## Endpoints

### Health Check
Verifica o status da API e conexão com o banco de dados.

**Endpoint:** `GET /health`

**Response:**
```json
{
  "status": "healthy"
}
```

---

### Listar Todos os Posts
Retorna todos os posts ordenados por data de criação (mais recentes primeiro).

**Endpoint:** `GET /api/posts`

**Response:**
```json
[
  {
    "id": 1,
    "title": "Título do Post",
    "content": "Conteúdo completo do post...",
    "author": "Nome do Autor",
    "created_at": "2024-01-15 10:30:00",
    "updated_at": "2024-01-15 10:30:00"
  }
]
```

**Status Codes:**
- `200 OK` - Sucesso
- `500 Internal Server Error` - Erro no servidor

---

### Obter Post Específico
Retorna os detalhes de um post específico.

**Endpoint:** `GET /api/posts/:id`

**Parameters:**
- `id` (path parameter) - ID do post

**Response:**
```json
{
  "id": 1,
  "title": "Título do Post",
  "content": "Conteúdo completo do post...",
  "author": "Nome do Autor",
  "created_at": "2024-01-15 10:30:00",
  "updated_at": "2024-01-15 10:30:00"
}
```

**Status Codes:**
- `200 OK` - Sucesso
- `404 Not Found` - Post não encontrado
- `500 Internal Server Error` - Erro no servidor

---

### Criar Novo Post
Cria um novo post no blog.

**Endpoint:** `POST /api/posts`

**Request Body:**
```json
{
  "title": "Título do Post",
  "content": "Conteúdo completo do post...",
  "author": "Nome do Autor"
}
```

**Response:**
```json
{
  "id": 4,
  "message": "Post criado com sucesso"
}
```

**Status Codes:**
- `201 Created` - Post criado com sucesso
- `400 Bad Request` - Dados inválidos ou incompletos
- `500 Internal Server Error` - Erro no servidor

---

### Atualizar Post
Atualiza um post existente.

**Endpoint:** `PUT /api/posts/:id`

**Parameters:**
- `id` (path parameter) - ID do post

**Request Body:**
```json
{
  "title": "Novo Título",
  "content": "Novo conteúdo...",
  "author": "Novo Autor"
}
```

**Note:** Todos os campos são opcionais. Apenas os campos fornecidos serão atualizados.

**Response:**
```json
{
  "message": "Post atualizado com sucesso"
}
```

**Status Codes:**
- `200 OK` - Post atualizado com sucesso
- `400 Bad Request` - Dados inválidos
- `404 Not Found` - Post não encontrado
- `500 Internal Server Error` - Erro no servidor

---

### Deletar Post
Remove um post do blog.

**Endpoint:** `DELETE /api/posts/:id`

**Parameters:**
- `id` (path parameter) - ID do post

**Response:**
```json
{
  "message": "Post deletado com sucesso"
}
```

**Status Codes:**
- `200 OK` - Post deletado com sucesso
- `404 Not Found` - Post não encontrado
- `500 Internal Server Error` - Erro no servidor

---

## Error Responses

Todos os endpoints podem retornar erros no seguinte formato:

```json
{
  "error": "Descrição do erro"
}
```

## Exemplos de Uso

### Usando cURL

**Listar posts:**
```bash
curl http://localhost/api/posts
```

**Criar post:**
```bash
curl -X POST http://localhost/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Meu Post","content":"Conteúdo aqui","author":"João"}'
```

**Atualizar post:**
```bash
curl -X PUT http://localhost/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Título Atualizado"}'
```

**Deletar post:**
```bash
curl -X DELETE http://localhost/api/posts/1
```

### Usando JavaScript (Fetch API)

**Listar posts:**
```javascript
fetch('/api/posts')
  .then(response => response.json())
  .then(data => console.log(data));
```

**Criar post:**
```javascript
fetch('/api/posts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Meu Post',
    content: 'Conteúdo aqui',
    author: 'João'
  })
})
.then(response => response.json())
.then(data => console.log(data));
```
