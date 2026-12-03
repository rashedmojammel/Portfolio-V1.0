#!/usr/bin/env bash
set -e

echo "=== 1. Installing Podman, Nginx, Java 17 & Jenkins ==="
sudo dnf update -y
sudo dnf install -y git curl policycoreutils-python-utils podman nginx java-17-openjdk

sudo wget -O /etc/yum.repos.d/jenkins.repo https://pkg.jenkins.io/redhat-stable/jenkins.repo
sudo rpm --import https://pkg.jenkins.io/redhat-stable/jenkins.io-2023.key
sudo dnf install -y jenkins

echo "=== 2. Configuring Firewall, SELinux & Rootless Podman ==="
sudo systemctl enable --now firewalld nginx jenkins
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload

sudo setsebool -P httpd_can_network_connect 1
sudo loginctl enable-linger jenkins

echo "=== 3. Restoring Nginx Reverse Proxy Config ==="
sudo cp "$(dirname "$0")/../nginx/portfolio.conf" /etc/nginx/conf.d/portfolio.conf
sudo nginx -t
sudo systemctl reload nginx

echo "=== Done! Remember to place .env.portfolio in /var/lib/jenkins/ ==="
