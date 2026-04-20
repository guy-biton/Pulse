# Output definitions for Pulse infrastructure

output "frontend_url" {
  description = "URL for the Pulse dashboard"
  value       = "http://localhost:${var.client_port}"
}

output "api_url" {
  description = "URL for the Pulse API"
  value       = "http://localhost:${var.server_port}/api"
}

output "mysql_connection" {
  description = "MySQL connection string"
  value       = "mysql://root@localhost:${var.mysql_port}/${var.mysql_database}"
  sensitive   = true
}

output "container_ids" {
  description = "Docker container IDs"
  value = {
    mysql  = docker_container.mysql.id
    server = docker_container.server.id
    client = docker_container.client.id
  }
}
