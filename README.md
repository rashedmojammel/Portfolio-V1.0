<div align="center">

# RASHEDUL ALAM
### DevOps Engineer · Linux Systems Administrator · Full-Stack Developer

[![Next.js](https://img.shields.io/badge/Next.js_15-App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-UI_Engine-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Podman](https://img.shields.io/badge/Rootless_Podman-Containerized-892CA0?style=for-the-badge&logo=podman&logoColor=white)](https://podman.io/)
[![Jenkins](https://img.shields.io/badge/Jenkins-Automated_CI/CD-D24939?style=for-the-badge&logo=jenkins&logoColor=white)](https://www.jenkins.io/)
[![Nginx](https://img.shields.io/badge/Nginx-Reverse_Proxy-009639?style=for-the-badge&logo=nginx&logoColor=white)](https://nginx.org/)
[![Rocky Linux](https://img.shields.io/badge/Rocky_Linux_10.2-Host_OS-10B981?style=for-the-badge&logo=rockylinux&logoColor=white)](https://rockylinux.org/)

*Automating Linux infrastructure, rootless container pipelines, and resilient web systems — bridging DevOps reliability with clean full-stack engineering.*

[DevOps & CI/CD Pipeline](#-devops--cicd-deployment-architecture) · [Core Engineering](#-core-engineering--visual-highlights) · [Tech Stack](#-technology-stack) · [Local Setup](#-local-development-setup) · [Project Structure](#-repository-structure)

</div>

---

## ⚙️ DevOps & CI/CD Deployment Architecture

This portfolio is self-hosted on **Rocky Linux 10.2** using an automated, **zero-downtime CI/CD pipeline**. Every push to `main` triggers an atomic container build and swap behind an SELinux-hardened Nginx Reverse Proxy.

```text
  [ GitHub (main) ] ──▶ [ Jenkins (Poll SCM) ] ──▶ [ Multi-Stage Podman Build ]
                                                               │
                        ┌──────────────────────────────────────┴──────────────────────────────────────┐
                        ▼ (Build Failed)                                                              ▼ (Build Passed)
         [ Abort & Preserve Live Container ]                                          [ Atomic Swap on 127.0.0.1:3001 ]
                                                                                                      │
                                                                                                      ▼
                                                                                      [ Nginx Reverse Proxy (:80) ]
                                                                                      (SELinux + Gzip + Static Cache)
                                                                                                      │
                                                                                                      ▼
                                                                                         [ End User / Browser ]
