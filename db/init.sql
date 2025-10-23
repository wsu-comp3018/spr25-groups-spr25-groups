CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL,
    is_subscribed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample users
INSERT INTO users (username, email, password, is_subscribed) VALUES
('john', 'john@example.com', '$2a$10$xyz...', FALSE),
('jane_', 'jane@example.com', '$2a$10$xyz...', TRUE),
('mike', 'mike@example.com', '$2a$10$xyz...', FALSE);


