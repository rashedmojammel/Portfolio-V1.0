<div align="center">

# RASHEDUL ALAM
### DevOps, System & Full-Stack Engineer Portfolio

[![Next.js](https://img.shields.io/badge/Next.js_15-App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-UI_Engine-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Podman](https://img.shields.io/badge/Rootless_Podman-Containerized-892CA0?style=for-the-badge&logo=podman&logoColor=white)](https://podman.io/)
[![Jenkins](https://img.shields.io/badge/Jenkins-Automated_CI/CD-D24939?style=for-the-badge&logo=jenkins&logoColor=white)](https://www.jenkins.io/)
[![Nginx](https://img.shields.io/badge/Nginx-Reverse_Proxy-009639?style=for-the-badge&logo=nginx&logoColor=white)](https://nginx.org/)
[![Rocky Linux](https://img.shields.io/badge/Rocky_Linux_10.2-Host_OS-10B981?style=for-the-badge&logo=rockylinux&logoColor=white)](https://rockylinux.org/)

*A high-performance, theme-aware developer portfolio engineered with Next.js 15, streaming OpenRouter AI telemetry, Upstash Redis analytics, and a zero-downtime automated CI/CD deployment pipeline.*

[Explore Architecture](#-production-cicd--infrastructure-architecture) · [Key Highlights](#-visual--engineering-highlights) · [Local Setup](#-local-development-setup) · [Project Structure](#-project-architecture)

</div>

---

## 🏗️ Production CI/CD & Infrastructure Architecture

This portfolio is self-hosted on **Rocky Linux 10.2** using an automated **Fail-Fast CI/CD Pipeline**. Pushing changes to `main` triggers an atomic container swap behind an SELinux-hardened Nginx Reverse Proxy—guaranteeing **zero downtime** even if a build fails.

```mermaid
flowchart LR
    A["GitHub (main)"] -->|Poll SCM| B["Jenkins Pipeline"]
    B -->|Containerfile| C{"Podman Build"}
    C -->|Failed| D["Abort & Keep Live"]
    C -->|Passed| E["Rootless Podman :3001"]
    G["SELinux Policy"] -.->|httpd_can_network_connect| F["Nginx Proxy :80"]
    E <-->|127.0.0.1:3001| F
    F <-->|HTTP/2 + Gzip| H(("End User"))
