-- Sistema de Matrícula: crea la base de datos, las tablas y datos de ejemplo
CREATE DATABASE IF NOT EXISTS matricula_bd
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE matricula_bd;

CREATE TABLE IF NOT EXISTS estudiantes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombres VARCHAR(80) NOT NULL,
  apellidos VARCHAR(80) NOT NULL,
  codigo VARCHAR(15) NOT NULL UNIQUE,
  correo VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cursos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  codigo VARCHAR(15) NOT NULL UNIQUE,
  creditos INT NOT NULL CHECK (creditos >= 1)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS matriculas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  estudiante_id INT NOT NULL,
  curso_id INT NOT NULL,
  semestre VARCHAR(15) NOT NULL,
  fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado VARCHAR(20) NOT NULL DEFAULT 'Matriculado',
  CONSTRAINT uq_matricula_semestre UNIQUE (estudiante_id, curso_id, semestre),
  CONSTRAINT chk_estado CHECK (estado IN ('Matriculado', 'Retirado', 'Aprobado', 'Desaprobado')),
  CONSTRAINT fk_mat_est FOREIGN KEY (estudiante_id) REFERENCES estudiantes (id),
  CONSTRAINT fk_mat_cur FOREIGN KEY (curso_id) REFERENCES cursos (id)
) ENGINE=InnoDB;

INSERT IGNORE INTO estudiantes (nombres, apellidos, codigo, correo) VALUES
  ('Ana', 'Quispe Mamani', '100001', 'ana.quispe@ejemplo.edu.pe'),
  ('Luis', 'Condori Apaza', '100002', 'luis.condori@ejemplo.edu.pe');

INSERT IGNORE INTO cursos (nombre, codigo, creditos) VALUES
  ('Base de Datos', 'SIS-201', 3),
  ('Desarrollo Basado en Plataformas', 'SIS-302', 3),
  ('Algoritmos y Estructura de Datos', 'SIS-105', 5);
