CREATE DATABASE IF NOT EXISTS db_tienda_autos CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE db_tienda_autos;

-- Tabla de Usuarios (con Roles)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100),
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'USER'
);

-- Insertar Admin por defecto
INSERT IGNORE INTO users (nombre, email, password, role)
VALUES ('Super Admin', 'admin@automarket.com', 'admin123', 'ADMIN');

-- Tabla de Autos (Para el CRUD)
CREATE TABLE IF NOT EXISTS autos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    annio INT NOT NULL,
    precio INT NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    imagen VARCHAR(500), -- URL de la imagen
    descripcion TEXT,
    activo TINYINT(1) NOT NULL DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inventario inicial de demostración (no se duplica al ejecutar nuevamente)
INSERT INTO autos (marca, modelo, annio, precio, stock, imagen, descripcion)
SELECT 'Toyota', 'RAV4 Limited', 2023, 24990000, 3, '/suv_familiar.jpg',
       'SUV familiar, amplio y versátil, con equipamiento de seguridad y excelente rendimiento.'
WHERE NOT EXISTS (SELECT 1 FROM autos WHERE marca = 'Toyota' AND modelo = 'RAV4 Limited' AND annio = 2023);

INSERT INTO autos (marca, modelo, annio, precio, stock, imagen, descripcion)
SELECT 'Mazda', '3 Sport', 2022, 18490000, 2, '/sedan_ejecutivo.webp',
       'Sedán ejecutivo de diseño deportivo, interior refinado y conducción ágil para la ciudad.'
WHERE NOT EXISTS (SELECT 1 FROM autos WHERE marca = 'Mazda' AND modelo = '3 Sport' AND annio = 2022);

INSERT INTO autos (marca, modelo, annio, precio, stock, imagen, descripcion)
SELECT 'Toyota', 'Prius Hybrid', 2023, 22900000, 4, '/hibrido_ecologico.webp',
       'Tecnología híbrida de bajo consumo con una experiencia silenciosa y conectada.'
WHERE NOT EXISTS (SELECT 1 FROM autos WHERE marca = 'Toyota' AND modelo = 'Prius Hybrid' AND annio = 2023);

INSERT INTO autos (marca, modelo, annio, precio, stock, imagen, descripcion)
SELECT 'Ferrari', '488 Spider', 2020, 250000000, 1, '/deportivo_ferrari.webp',
       'Convertible de alto desempeño para quienes buscan una experiencia de conducción excepcional.'
WHERE NOT EXISTS (SELECT 1 FROM autos WHERE marca = 'Ferrari' AND modelo = '488 Spider' AND annio = 2020);

INSERT INTO autos (marca, modelo, annio, precio, stock, imagen, descripcion)
SELECT 'Ford', 'Ranger XLT', 2023, 31990000, 2, '/camioneta_4_4.jpg',
       'Camioneta 4x4 robusta y confortable, preparada para el trabajo y las escapadas de fin de semana.'
WHERE NOT EXISTS (SELECT 1 FROM autos WHERE marca = 'Ford' AND modelo = 'Ranger XLT' AND annio = 2023);
