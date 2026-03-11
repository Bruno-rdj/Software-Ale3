const API_URL = '/api';

// Função auxiliar para fazer requisições
async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Erro na requisição:', error);
        throw error;
    }
}

// Função para mostrar notificações
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = type;
    notification.textContent = message;
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '9999';
    notification.style.minWidth = '300px';
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.5s ease';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Página: Lista de Posts (index.html)
if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
    loadPosts();
}

async function loadPosts() {
    const postsContainer = document.getElementById('posts-list');
    try {
        const posts = await fetchAPI('/posts');
        
        if (posts.length === 0) {
            postsContainer.innerHTML = `
                <div style="text-align: center; padding: 3rem; grid-column: 1/-1;">
                    <p style="font-size: 1.2rem; color: #7f8c8d; margin-bottom: 1rem;">
                        💭 Nenhum post encontrado
                    </p>
                    <a href="/novo-post.html" class="btn btn-primary">
                        ➕ Criar Primeiro Post
                    </a>
                </div>
            `;
            return;
        }

        postsContainer.innerHTML = posts.map((post, index) => `
            <div class="post-card" onclick="window.location.href='/post.html?id=${post.id}'" style="animation-delay: ${index * 0.1}s">
                <h3>${escapeHtml(post.title)}</h3>
                <div class="post-meta">
                    👤 ${escapeHtml(post.author)} • 📅 ${formatDate(post.created_at)}
                </div>
                <p class="post-excerpt">${escapeHtml(truncate(post.content, 150))}</p>
            </div>
        `).join('');
    } catch (error) {
        postsContainer.innerHTML = `
            <div class="error" style="grid-column: 1/-1;">
                ⚠️ Erro ao carregar posts. Por favor, tente novamente.
            </div>
        `;
    }
}

// Página: Visualizar Post (post.html)
if (window.location.pathname === '/post.html') {
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');
    if (postId) {
        loadPost(postId);
    }
}

async function loadPost(id) {
    const postContainer = document.getElementById('post-detail');
    try {
        const post = await fetchAPI(`/posts/${id}`);
        
        postContainer.innerHTML = `
            <div class="post-detail">
                <h3>${escapeHtml(post.title)}</h3>
                <div class="post-meta">
                    👤 Por ${escapeHtml(post.author)} • 📅 ${formatDate(post.created_at)}
                    ${post.updated_at !== post.created_at ? `<br>✏️ Atualizado em ${formatDate(post.updated_at)}` : ''}
                </div>
                <div class="post-content">${escapeHtml(post.content)}</div>
            </div>
        `;

        // Botão Editar
        document.getElementById('btn-edit').onclick = () => {
            window.location.href = `/novo-post.html?id=${id}`;
        };

        // Botão Deletar
        document.getElementById('btn-delete').onclick = async () => {
            if (confirm('⚠️ Tem certeza que deseja deletar este post? Esta ação não pode ser desfeita.')) {
                try {
                    await fetchAPI(`/posts/${id}`, { method: 'DELETE' });
                    showNotification('✅ Post deletado com sucesso!', 'success');
                    setTimeout(() => window.location.href = '/', 1500);
                } catch (error) {
                    showNotification('❌ Erro ao deletar post. Tente novamente.', 'error');
                }
            }
        };
    } catch (error) {
        postContainer.innerHTML = '<div class="error">⚠️ Erro ao carregar post. <a href="/">Voltar para home</a></div>';
    }
}

// Página: Criar/Editar Post (novo-post.html)
if (window.location.pathname === '/novo-post.html') {
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');
    
    if (postId) {
        document.getElementById('form-title').innerHTML = '✏️ Editar Post';
        loadPostForEdit(postId);
    }

    const form = document.getElementById('post-form');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;

    form.onsubmit = async (e) => {
        e.preventDefault();
        
        // Desabilitar botão durante envio
        submitBtn.disabled = true;
        submitBtn.innerHTML = '⏳ Salvando...';
        
        const formData = {
            title: document.getElementById('title').value.trim(),
            author: document.getElementById('author').value.trim(),
            content: document.getElementById('content').value.trim()
        };

        // Validação adicional
        if (formData.title.length < 3) {
            showNotification('⚠️ O título deve ter pelo menos 3 caracteres', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
            return;
        }

        if (formData.content.length < 10) {
            showNotification('⚠️ O conteúdo deve ter pelo menos 10 caracteres', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
            return;
        }

        try {
            if (postId) {
                await fetchAPI(`/posts/${postId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                showNotification('✅ Post atualizado com sucesso!', 'success');
            } else {
                await fetchAPI('/posts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                showNotification('✅ Post criado com sucesso!', 'success');
            }
            setTimeout(() => window.location.href = '/', 1500);
        } catch (error) {
            showNotification('❌ Erro ao salvar post. Tente novamente.', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    };
}

async function loadPostForEdit(id) {
    try {
        const post = await fetchAPI(`/posts/${id}`);
        document.getElementById('title').value = post.title;
        document.getElementById('author').value = post.author;
        document.getElementById('content').value = post.content;
        
        // Adicionar contador de caracteres
        const titleInput = document.getElementById('title');
        const contentTextarea = document.getElementById('content');
        
        titleInput.addEventListener('input', () => {
            const remaining = 255 - titleInput.value.length;
            titleInput.setAttribute('placeholder', `${remaining} caracteres restantes`);
        });
    } catch (error) {
        showNotification('❌ Erro ao carregar post para edição', 'error');
        setTimeout(() => window.location.href = '/', 2000);
    }
}

// Funções auxiliares
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function truncate(text, length) {
    return text.length > length ? text.substring(0, length) + '...' : text;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}
