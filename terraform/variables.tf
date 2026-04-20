# Input variables for Pulse infrastructure

variable "docker_host" {
  description = "Docker daemon socket"
  type        = string
  default     = "npipe:////.//pipe//docker_engine"
}

variable "mysql_root_password" {
  description = "MySQL root password"
  type        = string
  default     = "pulse_secret"
  sensitive   = true
}

variable "mysql_database" {
  description = "MySQL database name"
  type        = string
  default     = "pulse_db"
}

variable "mysql_port" {
  description = "External port for MySQL"
  type        = number
  default     = 3306
}

variable "server_port" {
  description = "External port for the backend API"
  type        = number
  default     = 5000
}

variable "client_port" {
  description = "External port for the frontend"
  type        = number
  default     = 80
}

variable "image_tag" {
  description = "Docker image tag for builds"
  type        = string
  default     = "latest"
}
