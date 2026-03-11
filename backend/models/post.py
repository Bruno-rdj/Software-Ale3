"""
Modelo de dados para Posts
"""

class Post:
    """Representa um post do blog"""
    
    def __init__(self, id=None, title=None, content=None, author=None, created_at=None, updated_at=None):
        self.id = id
        self.title = title
        self.content = content
        self.author = author
        self.created_at = created_at
        self.updated_at = updated_at
    
    def to_dict(self):
        """Converte o post para dicionário"""
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'author': self.author,
            'created_at': str(self.created_at) if self.created_at else None,
            'updated_at': str(self.updated_at) if self.updated_at else None
        }
    
    @staticmethod
    def from_dict(data):
        """Cria um post a partir de um dicionário"""
        return Post(
            id=data.get('id'),
            title=data.get('title'),
            content=data.get('content'),
            author=data.get('author'),
            created_at=data.get('created_at'),
            updated_at=data.get('updated_at')
        )
    
    def validate(self):
        """Valida os dados do post"""
        errors = []
        
        if not self.title or len(self.title.strip()) == 0:
            errors.append('Título é obrigatório')
        elif len(self.title) > 255:
            errors.append('Título deve ter no máximo 255 caracteres')
        
        if not self.content or len(self.content.strip()) == 0:
            errors.append('Conteúdo é obrigatório')
        
        if not self.author or len(self.author.strip()) == 0:
            errors.append('Autor é obrigatório')
        elif len(self.author) > 100:
            errors.append('Nome do autor deve ter no máximo 100 caracteres')
        
        return errors
    
    def __repr__(self):
        return f"<Post id={self.id} title='{self.title}' author='{self.author}'>"
