DROP DATABASE IF EXISTS clinic_db;
CREATE DATABASE clinic_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE clinic_db;

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE patients (
  patient_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL
);

CREATE TABLE doctors (
  doctor_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  specialization VARCHAR(150) NOT NULL
);

CREATE TABLE appointments (
  appointment_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  appointment_date DATETIME NOT NULL,
  FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE,
  UNIQUE KEY doctor_booking (doctor_id, appointment_date)
);

CREATE TABLE medical_records (
  record_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  diagnosis TEXT NOT NULL,
  treatment TEXT NOT NULL,
  date DATE NOT NULL,
  FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
);

INSERT INTO users (username, password) VALUES
('admin', '$2b$10$ZewVZbI4HqykoVPkruyisennODsBY5lF7wcJzw2R43WxASkJUcPcW');

INSERT INTO patients (name, phone) VALUES
('Alice Mukamana', '+250788123456'),
('John Habimana', '+250788654321'),
('Grace Uwizeyimana', '+250788987654');

INSERT INTO doctors (name, specialization) VALUES
('Dr. Eric Nkurunziza', 'General Practice'),
('Dr. Aline Uwimana', 'Pediatrics'),
('Dr. Samuel Kamali', 'Dentistry');

INSERT INTO appointments (patient_id, doctor_id, appointment_date) VALUES
(1, 1, '2026-04-16 09:00:00'),
(2, 2, '2026-04-16 10:30:00'),
(3, 3, '2026-04-16 11:15:00');

INSERT INTO medical_records (patient_id, diagnosis, treatment, date) VALUES
(1, 'Seasonal flu', 'Rest, fluids, paracetamol', '2026-04-10'),
(2, 'Dental cavity', 'Filling and oral hygiene advice', '2026-04-12');
