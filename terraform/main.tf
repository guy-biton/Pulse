# Pulse Infrastructure — Docker Provider
# Manages containerized deployment as infrastructure-as-code

terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
  required_version = ">= 1.0"
}

provider "docker" {
  host = var.docker_host
}

# ── Network ──────────────────────────────────────────
resource "docker_network" "pulse" {
  name   = "pulse-network"
  driver = "bridge"
}

# ── MySQL ────────────────────────────────────────────
resource "docker_image" "mysql" {
  name = "mysql:8.0"
}

resource "docker_volume" "mysql_data" {
  name = "pulse_mysql_data"
}

resource "docker_container" "mysql" {
  name  = "pulse-mysql"
  image = docker_image.mysql.image_id

  env = [
    "MYSQL_ROOT_PASSWORD=${var.mysql_root_password}",
    "MYSQL_DATABASE=${var.mysql_database}"
  ]

  ports {
    internal = 3306
    external = var.mysql_port
  }

  volumes {
    volume_name    = docker_volume.mysql_data.name
    container_path = "/var/lib/mysql"
  }

  volumes {
    host_path      = abspath("${path.module}/../database/init.sql")
    container_path = "/docker-entrypoint-initdb.d/init.sql"
    read_only      = true
  }

  networks_advanced {
    name = docker_network.pulse.name
  }

  healthcheck {
    test     = ["CMD", "mysqladmin", "ping", "-h", "localhost"]
    interval = "10s"
    timeout  = "5s"
    retries  = 10
  }

  restart = "unless-stopped"
}

# ── Backend Server ───────────────────────────────────
resource "docker_image" "server" {
  name = "pulse-server:${var.image_tag}"
  build {
    context    = "${path.module}/../server"
    dockerfile = "Dockerfile"
    tag        = ["pulse-server:${var.image_tag}"]
  }
}

resource "docker_container" "server" {
  name  = "pulse-server"
  image = docker_image.server.image_id

  env = [
    "DB_HOST=pulse-mysql",
    "DB_PORT=3306",
    "DB_USER=root",
    "DB_PASSWORD=${var.mysql_root_password}",
    "DB_NAME=${var.mysql_database}",
    "PORT=5000"
  ]

  ports {
    internal = 5000
    external = var.server_port
  }

  networks_advanced {
    name = docker_network.pulse.name
  }

  depends_on = [docker_container.mysql]
  restart    = "unless-stopped"
}

# ── Frontend Client ──────────────────────────────────
resource "docker_image" "client" {
  name = "pulse-client:${var.image_tag}"
  build {
    context    = "${path.module}/../client"
    dockerfile = "Dockerfile"
    tag        = ["pulse-client:${var.image_tag}"]
  }
}

resource "docker_container" "client" {
  name  = "pulse-client"
  image = docker_image.client.image_id

  ports {
    internal = 80
    external = var.client_port
  }

  networks_advanced {
    name = docker_network.pulse.name
  }

  depends_on = [docker_container.server]
  restart    = "unless-stopped"
}
