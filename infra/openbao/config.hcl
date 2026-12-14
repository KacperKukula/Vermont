storage "postgresql" { ha_enabled = "false" }

listener "tcp" {
  address     = "0.0.0.0:8200"
  tls_disable = true   # tylko dev
}

api_addr = "http://127.0.0.1:8200"
ui       = true