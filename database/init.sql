CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    author VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Inserir posts de exemplo
INSERT INTO posts (title, content, author) VALUES
('Bem-vindo ao Blog!', 'Este é o primeiro post do nosso blog multi-container. O sistema foi desenvolvido usando Docker Compose com Nginx, Frontend, Backend e MySQL.', 'Bruno Rocha'),
('Docker Compose', 'Docker Compose é uma ferramenta para definir e executar aplicações Docker multi-container. Com um único comando, você pode criar e iniciar todos os serviços da sua aplicação.', 'Bruno Rocha'),
('Arquitetura de Microserviços', 'A arquitetura de microserviços permite desenvolver aplicações como um conjunto de pequenos serviços, cada um executando em seu próprio processo e se comunicando através de APIs.', 'Bruno Rocha');
