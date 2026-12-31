<div align="center">

# RASHEDUL ALAM !
### DevOps Engineer · Linux Systems Administrator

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
```

### Infrastructure & Reliability Highlights

* **Zero-Downtime Fail-Fast Pipeline:** Jenkins builds a standalone Next.js container image via `Containerfile`. If `npm run build` fails, the pipeline aborts immediately while keeping the active production container untouched.
* **Rootless Container Security:** Runs unprivileged via **Rootless Podman** bound strictly to `127.0.0.1:3001` with `loginctl enable-linger` configured for persistent service recovery across host reboots.
* **Hardened Nginx Edge Routing:** Nginx handles public HTTP traffic on **Port 80** under enforcing **SELinux** (`httpd_can_network_connect=1`), applying Gzip compression and immutable caching headers for `/_next/static/` assets.

---

## ✨ Core Engineering & Visual Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🖥️ Theme-Aware SRE Boot Loader</h3>
      <p>Custom <code>Loader.jsx</code> modeled after Linux <code>systemd</code> service initialization:</p>
      <ul>
        <li><b>Live Theme Synchronization:</b> Uses <code>MutationObserver</code> to match Light and Dark modes automatically.</li>
        <li><b>Real-Time CLI Telemetry:</b> Displays command typing, Braille spinners (<code>⠋ ⠙ ⠹</code>), latency metrics, and <code>[  OK  ]</code> unit checks.</li>
        <li><b>60fps GPU Motion:</b> Driven by <code>requestAnimationFrame</code>, rotating border beams, and 3D mouse perspective tilt.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🤖 Streaming AI Assistant ("Let's Talk")</h3>
      <p>Server-isolated LLM integration via <code>app/api/ai/route.js</code>:</p>
      <ul>
        <li><b>Token-by-Token Streaming:</b> Powered by <b>OpenRouter</b> (<code>openai/gpt-4o-mini</code>) grounded in structured portfolio data.</li>
        <li><b>Graceful Offline Fallback:</b> Automatically switches to local keyword matching (<code>data/aiResponses.js</code>) if unconfigured.</li>
        <li><b>API Security:</b> Enforces per-IP rate limiting (12 req/min) with API secrets strictly isolated on the server.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📊 Live GitHub & Visitor Telemetry</h3>
      <p>Real-time metrics synchronized with the active UI theme:</p>
      <ul>
        <li><b>Upstash Redis Counter:</b> Native <code>fetch</code> REST API (<code>INCR</code>/<code>GET</code>) counting one unique view per browser session.</li>
        <li><b>Dynamic GitHub Cards:</b> Contribution graphs and streak stats adapt automatically between Light and Dark palettes.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>⚡ Performance & Motion System</h3>
      <p>Engineered for smooth 60fps rendering across desktop and mobile:</p>
      <ul>
        <li><b>GSAP & Lenis:</b> Masked typography reveals, magnetic buttons, and inertia-based smooth scrolling.</li>
        <li><b>Asset Optimization:</b> Self-hosted <code>next/font</code>, <code>next/image</code> lazy loading, and <code>next/dynamic</code> code splitting.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🧰 Technology Stack

| Domain | Stack & Tools |
| :--- | :--- |
| **DevOps & CI/CD** | Jenkins Declarative Pipeline (`Jenkinsfile`), Git SCM Polling, Atomic Rollback Protection |
| **Containers & OS** | Rootless Podman, Multi-stage `Containerfile` (`node:20-alpine` standalone), Rocky Linux 10.2 |
| **Web Server & Security** | Nginx Reverse Proxy (Gzip + Static Asset Caching), SELinux, Firewalld |
| **Frontend & Motion** | Next.js 15 (App Router), React 19, GSAP ScrollTrigger, Lenis Smooth Scroll, Custom CSS System |
| **Backend & Analytics** | Next.js Route Handlers, OpenRouter Streaming API, Upstash Redis REST, Nodemailer SMTP |

---

## 🚀 Local Development Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/rashedmojammel/Portfolio.me.git
cd Portfolio.me
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

Populate `.env.local` with your server-side credentials:

```env
# ── OpenRouter AI Chat (Server-Only) ─────────────────────
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=openai/gpt-4o-mini
SITE_URL=http://localhost:3000

# ── Upstash Redis Visitor Counter (Server-Only) ──────────
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

# ── Contact Form SMTP ────────────────────────────────────
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
CONTACT_TO=your_email@gmail.com
```

> **Note:** External API keys are optional for local development. When omitted, the AI chat falls back to local responses (`data/aiResponses.js`) and the visitor counter badge stays hidden.

### 3. Add Static Media & Documents

Copy your photos, certificates, and downloadable PDFs into `public/img/`:

```text
public/img/
├── formal photo.png
├── Rashed_Mojammel_CV.pdf
├── AIUB_Certificate.jpg
└── ...
```

### 4. Start Development Server

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** to preview the portfolio locally.

---

## 📂 Repository Structure

<details open>
<summary><b>Click to expand / collapse directory tree</b></summary>

```text
Portfolio.me/
├── app/
│   ├── api/
│   │   ├── ai/route.js             # Rate-limited OpenRouter streaming proxy
│   │   ├── contact/route.js        # SMTP contact form endpoint
│   │   └── visitors/route.js       # Upstash Redis REST visitor counter
│   ├── globals.css                 # Base stylesheet & mobile responsive overrides
│   ├── layout.js                   # Root HTML shell, self-hosted fonts, theme bootstrap
│   ├── page.js                     # Main page assembling all sections
│   └── style2.css                  # Design tokens, dark/light themes, animations
├── components/
│   ├── ai-chat/
│   │   ├── AIAssistant.jsx         # Minimal editorial side-drawer portfolio assistant
│   │   └── AIChatWidgetLoader.jsx  # Client-only dynamic loader
│   ├── home/
│   │   ├── Hero.jsx                # Masked typography hero section
│   │   ├── ImageSlider.jsx         # Blur-fade portrait carousel
│   │   ├── ParticleBackground.jsx  # Interactive ambient particle canvas
│   │   └── SkillsOrbit.jsx         # Orbital tech stack ring animation
│   ├── layout/
│   │   ├── Loader.jsx              # Theme-aware systemd telemetry boot loader
│   │   ├── Header.jsx              # Fixed glass header with live theme toggle
│   │   ├── Footer.jsx              # Footer with Upstash visitor counter pill
│   │   ├── SmoothScroll.jsx        # Lenis inertia scroll provider
│   │   ├── CustomCursor.jsx        # Magnetic pointer-fine custom cursor
│   │   └── BackToTop.jsx           # Smooth scroll-to-top trigger
│   ├── modals/
│   │   ├── ProjectModal.jsx        # Video/live demo project preview modal
│   │   └── EduModal.jsx            # Academic document PDF viewer modal
│   └── sections/                   # About, Experience, Academic, Portfolio, Skills,
│                                   # Certificates, GitHub, Hobbies, Contact, VideoCV
├── data/
│   ├── siteConfig.js               # Navigation, social links, contact info, CV paths
│   ├── projects.js                 # Portfolio project cards & modal metadata
│   ├── education.js                # Academic timeline & core competencies
│   ├── skillsData.js             # Categorized technical skills
│   ├── certificates.js             # Certifications & achievements
│   └── aiResponses.js              # Offline AI fallback knowledge base
├── hooks/
│   └── useTypingRoles.js           # Hero role typewriter effect
├── Containerfile                   # Multi-stage Next.js standalone image build
└── Jenkinsfile                   # Automated CI/CD pipeline with atomic swap
```

</details>

---

## 🐳 Production Server Commands (Rocky Linux)

```bash
# Enable user lingering so rootless containers persist after logout/reboot
sudo loginctl enable-linger jenkins

# Configure Firewall & SELinux for Nginx Reverse Proxy
sudo firewall-cmd --permanent --add-service=http --add-service=https
sudo firewall-cmd --reload
sudo setsebool -P httpd_can_network_connect 1
```

---

## ✏️ Quick Content Customization

| Target | File to Edit |
| :--- | :--- |
| **Nav links, socials, email, CV/Resume PDFs** | `data/siteConfig.js` |
| **Portfolio projects & demo links** | `data/projects.js` |
| **Work experience & education timeline** | `components/sections/Experience.jsx`, `data/education.js` |
| **AI offline fallback answers** | `data/aiResponses.js` |
| **Theme colors, fonts & responsive rules** | `app/style2.css`, `app/globals.css` |

---

<div align="center">

Engineered & Maintained by **[Md. Rashedul Alam Mojammel](https://github.com/rashedmojammel)** · Dhaka, Bangladesh

</div>
