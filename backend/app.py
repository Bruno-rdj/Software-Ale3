from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
import os
import time

app = Flask(__name__)
CORS(app)

# Configuração do banco de dados
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'database'),
    'user': os.getenv('DB_USER', 'bloguser'),
    'password': os.getenv('DB_PASSWORD', 'blogpass'),
    'database': os.getenv('DB_NAME', 'blogdb')
}

def get_db_connection():
    """Cria conexão com o banco de dados com retry"""
    max_retries = 5
    for i in range(max_retries):
        try:
            conn = mysql.connector.connect(**DB_CONFIG)
            return conn
        except mysql.connector.Error as e:
            if i < max_retries - 1:
                time.sleep(2)
            else:
                raise e

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    try:
        conn = get_db_connection()
        conn.close()
        return jsonify({'status': 'healthy'}), 200
    except Exception as e:
        return jsonify({'status': 'unhealthy', 'error': str(e)}), 500

@app.route('/api/posts', methods=['GET'])
def get_posts():
    """Listar todos os posts"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute('SELECT * FROM posts ORDER BY created_at DESC')
        posts = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify(posts), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/posts/<int:post_id>', methods=['GET'])
def get_post(post_id):
    """Obter post específico"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute('SELECT * FROM posts WHERE id = %s', (post_id,))
        post = cursor.fetchone()
        cursor.close()
        conn.close()
        
        if post:
            return jsonify(post), 200
        else:
            return jsonify({'error': 'Post não encontrado'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/posts', methods=['POST'])
def create_post():
    """Criar novo post"""
    try:
        data = request.get_json()
        
        if not data or not data.get('title') or not data.get('content') or not data.get('author'):
            return jsonify({'error': 'Campos obrigatórios: title, content, author'}), 400
        
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO posts (title, content, author) VALUES (%s, %s, %s)',
            (data['title'], data['content'], data['author'])
        )
        conn.commit()
        post_id = cursor.lastrowid
        cursor.close()
        conn.close()
        
        return jsonify({'id': post_id, 'message': 'Post criado com sucesso'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/posts/<int:post_id>', methods=['PUT'])
def update_post(post_id):
    """Atualizar post"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'Dados não fornecidos'}), 400
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Verificar se o post existe
        cursor.execute('SELECT id FROM posts WHERE id = %s', (post_id,))
        if not cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({'error': 'Post não encontrado'}), 404
        
        # Atualizar campos fornecidos
        updates = []
        values = []
        
        if 'title' in data:
            updates.append('title = %s')
            values.append(data['title'])
        if 'content' in data:
            updates.append('content = %s')
            values.append(data['content'])
        if 'author' in data:
            updates.append('author = %s')
            values.append(data['author'])
        
        if not updates:
            return jsonify({'error': 'Nenhum campo para atualizar'}), 400
        
        values.append(post_id)
        query = f"UPDATE posts SET {', '.join(updates)} WHERE id = %s"
        cursor.execute(query, values)
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify({'message': 'Post atualizado com sucesso'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/posts/<int:post_id>', methods=['DELETE'])
def delete_post(post_id):
    """Deletar post"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Verificar se o post existe
        cursor.execute('SELECT id FROM posts WHERE id = %s', (post_id,))
        if not cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({'error': 'Post não encontrado'}), 404
        
        cursor.execute('DELETE FROM posts WHERE id = %s', (post_id,))
        conn.commit()
        cursor.close()
        conn.close()
        
        return jsonify({'message': 'Post deletado com sucesso'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
