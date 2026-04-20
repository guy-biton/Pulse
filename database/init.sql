-- Pulse Cloud Resource Monitor — Database Schema
CREATE DATABASE IF NOT EXISTS pulse_db;
USE pulse_db;

-- Virtual servers representing cloud instances
CREATE TABLE servers (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    region        VARCHAR(50)  NOT NULL,
    instance_type VARCHAR(50)  NOT NULL,
    status        ENUM('running', 'stopped', 'terminated') DEFAULT 'running',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Timeseries metrics for CPU, RAM, and cost
CREATE TABLE metrics (
    id          BIGINT AUTO_INCREMENT,
    server_id   INT NOT NULL,
    cpu_percent DECIMAL(5,2) NOT NULL,
    ram_percent DECIMAL(5,2) NOT NULL,
    hourly_cost DECIMAL(10,4) NOT NULL,
    recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, recorded_at),
    INDEX idx_server_time (server_id, recorded_at),
    FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
