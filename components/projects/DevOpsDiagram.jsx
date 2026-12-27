import {
  FaArrowRight,
  FaArrowDown,
  FaCheck,
  FaCheckCircle,
  FaShieldAlt,
  FaGithub,
} from 'react-icons/fa';
import {
  SiJenkins,
  SiPodman,
  SiNginx,
  SiOwncloud,
  SiNextcloud,
  SiGithubactions,
  SiDocker,
  SiBurpsuite,
  SiNestjs,
  SiNextdotjs,
  SiPostgresql,
} from 'react-icons/si';

export const DIAGRAM_BY_ID = {
  'portfolio-cicd': 'cicd',
  'nextcloud-migration': 'migrate',
  'kanban-cicd': 'kanban',
  'remote-vapt-desktop': 'vapt',
};

function Dots() {
  return (
    <span className="pdiag-dots" aria-hidden="true">
      <i className="pdiag-dot r" />
      <i className="pdiag-dot y" />
      <i className="pdiag-dot g" />
    </span>
  );
}

function CicdDiagram({ layout, large }) {
  const wide = layout === 'wide';
  return (
    <div className={`pdiag pdiag--cicd ${wide ? 'pdiag--wide' : 'pdiag--stack'} ${large ? 'pdiag--large' : ''}`.trim()}>
      <div className="pdiag-flow">
        <div className="pdiag-node pdiag-node--gh">
          <span className="pdiag-gh-badge"><FaGithub /></span>
          <strong className="pdiag-t">GitHub</strong>
          <span className="pdiag-mono">git push main</span>
        </div>

        <span className="pdiag-arr" aria-hidden="true"><FaArrowRight /></span>

        <div className="pdiag-node pdiag-node--box pdiag-node--jenkins">
          <div className="pdiag-node-hd"><SiJenkins /><span>Jenkins CI</span></div>
          <div className="pdiag-node-bd">
            <div className="pdiag-li"><i className="pdiag-status-dot" />Lint &amp; Test</div>
            <div className="pdiag-li"><i className="pdiag-status-dot" />Build image</div>
            <div className="pdiag-pass"><FaCheck /><span>Passed</span></div>
          </div>
        </div>

        <span className="pdiag-arr" aria-hidden="true"><FaArrowRight /></span>

        <div className="pdiag-node pdiag-node--podman">
          <span className="pdiag-podman-badge"><SiPodman /></span>
          <strong className="pdiag-t">Podman</strong>
          <span className="pdiag-mono pdiag-mono--light">rootless</span>
        </div>

        <span className="pdiag-arr" aria-hidden="true"><FaArrowRight /></span>

        <div className="pdiag-node pdiag-node--box pdiag-node--nginx">
          <div className="pdiag-node-hd pdiag-node-hd--green"><SiNginx /><span>Nginx</span></div>
          <div className="pdiag-node-bd pdiag-node-bd--center">
            <strong className="pdiag-rp">Reverse Proxy</strong>
            <span className="pdiag-port">:80 → :3001</span>
          </div>
        </div>
      </div>

      <div className="pdiag-foot">
        <div className="pdiag-banner pdiag-banner--green">
          <FaCheckCircle />
          <span>{wide ? 'Atomic container swap · Zero-downtime' : 'Zero-downtime swap'}</span>
        </div>
        <div className="pdiag-banner pdiag-banner--light">
          <FaShieldAlt />
          <span>Rocky Linux · SELinux</span>
        </div>
      </div>
    </div>
  );
}

function MigrateDiagram({ layout, large }) {
  const wide = layout === 'wide';
  if (wide) {
    return (
      <div className={`pdiag pdiag--migrate pdiag--wide ${large ? 'pdiag--large' : ''}`.trim()}>
        <div className="pdiag-mig-flow">
          <div className="pdiag-cloud-box pdiag-cloud-box--own">
            <SiOwncloud />
            <span>ownCloud</span>
          </div>
          <div className="pdiag-mig-mid">
            <FaArrowRight className="pdiag-mig-arrow" />
            <span className="pdiag-mig-badge">OCC migrate</span>
          </div>
          <div className="pdiag-cloud-box pdiag-cloud-box--next">
            <SiNextcloud />
            <span>Nextcloud</span>
          </div>
        </div>
        <div className="pdiag-chips3">
          <span className="pdiag-svc"><SiPodman style={{ color: '#892CA0' }} /><b>Podman</b></span>
          <span className="pdiag-svc"><SiPostgresql style={{ color: '#4169E1' }} /><b>Postgres</b></span>
          <span className="pdiag-svc"><SiNginx style={{ color: '#009639' }} /><b>Nginx</b></span>
        </div>
      </div>
    );
  }

  return (
    <div className={`pdiag pdiag--migrate pdiag--stack ${large ? 'pdiag--large' : ''}`.trim()}>
      <div className="pdiag-cloud-pill pdiag-cloud-pill--own">
        <SiOwncloud />
        <span>ownCloud</span>
      </div>
      <div className="pdiag-occ-link">
        <FaArrowDown />
        <span className="pdiag-occ-badge">OCC</span>
      </div>
      <div className="pdiag-cloud-pill pdiag-cloud-pill--next">
        <SiNextcloud />
        <span>Nextcloud</span>
      </div>
      <div className="pdiag-mini-list">
        <div className="pdiag-mini-li"><i style={{ background: '#892CA0' }} /><span>Podman</span></div>
        <div className="pdiag-mini-li"><i style={{ background: '#4169E1' }} /><span>Postgres</span></div>
        <div className="pdiag-mini-li"><i style={{ background: '#009639' }} /><span>Nginx</span></div>
      </div>
    </div>
  );
}

function KanbanDiagram({ layout, large }) {
  const wide = layout === 'wide';
  if (wide) {
    return (
      <div className={`pdiag pdiag--kanban pdiag--wide ${large ? 'pdiag--large' : ''}`.trim()}>
        <div className="pdiag-kb-flow">
          <div className="pdiag-kb-card">
            <span className="pdiag-ic" style={{ background: '#2088FF' }}><SiGithubactions /></span>
            <div className="pdiag-col">
              <strong className="pdiag-st">GitHub Actions</strong>
              <span className="pdiag-ss">Lint · Prisma · Tests</span>
            </div>
          </div>
          <span className="pdiag-arr" style={{ color: '#2088FF' }}><FaArrowRight /></span>
          <div className="pdiag-kb-card">
            <span className="pdiag-ic" style={{ background: '#2496ED' }}><SiDocker /></span>
            <div className="pdiag-col">
              <strong className="pdiag-st">Docker build</strong>
              <span className="pdiag-ss">Multi-stage images</span>
            </div>
          </div>
          <span className="pdiag-arr" style={{ color: '#10B981' }}><FaArrowRight /></span>
          <div className="pdiag-kb-card pdiag-kb-card--ok">
            <span className="pdiag-ic" style={{ background: '#10B981' }}><FaCheck /></span>
            <div className="pdiag-col">
              <strong className="pdiag-st" style={{ color: '#065F46' }}>Compose up</strong>
              <span className="pdiag-ss">Services healthy</span>
            </div>
          </div>
        </div>
        <div className="pdiag-chips3">
          <span className="pdiag-brand-pill" style={{ background: '#E0234E' }}><SiNestjs /><span>NestJS</span></span>
          <span className="pdiag-brand-pill" style={{ background: '#111111' }}><SiNextdotjs /><span>Next.js</span></span>
          <span className="pdiag-brand-pill" style={{ background: '#4169E1' }}><SiPostgresql /><span>Postgres</span></span>
        </div>
      </div>
    );
  }

  return (
    <div className={`pdiag pdiag--kanban pdiag--stack ${large ? 'pdiag--large' : ''}`.trim()}>
      <div className="pdiag-kb-step">
        <span className="pdiag-ic pdiag-ic--sm" style={{ background: '#2088FF' }}><SiGithubactions /></span>
        <div className="pdiag-col">
          <strong className="pdiag-st">Actions CI</strong>
          <span className="pdiag-ss">Lint &amp; tests</span>
        </div>
      </div>
      <span className="pdiag-vconn" style={{ color: '#2088FF' }}><FaArrowDown /></span>
      <div className="pdiag-kb-step">
        <span className="pdiag-ic pdiag-ic--sm" style={{ background: '#2496ED' }}><SiDocker /></span>
        <div className="pdiag-col">
          <strong className="pdiag-st">Docker build</strong>
          <span className="pdiag-ss">Multi-stage</span>
        </div>
      </div>
      <span className="pdiag-vconn" style={{ color: '#10B981' }}><FaArrowDown /></span>
      <div className="pdiag-ok-pill">
        <FaCheck />
        <span>Compose up</span>
      </div>
    </div>
  );
}

function VaptDiagram({ layout, large }) {
  const wide = layout === 'wide';
  if (wide) {
    return (
      <div className={`pdiag pdiag--vapt pdiag--wide ${large ? 'pdiag--large' : ''}`.trim()}>
        <div className="pdiag-term pdiag-term--wide">
          <div className="pdiag-term-col">
            <div className="pdiag-term-bar">
              <Dots />
              <span className="pdiag-term-url">vapt.lab / novnc</span>
            </div>
            <div className="pdiag-burp-btn pdiag-burp-btn--lg">
              <SiBurpsuite />
              <span>Burp Suite Proxy</span>
            </div>
            <span className="pdiag-term-line" style={{ color: '#FCD34D' }}>Proxy :8080 ACTIVE</span>
            <span className="pdiag-term-sub" style={{ color: '#FCD34D' }}>Intercept → Repeater</span>
          </div>
          <div className="pdiag-term-col pdiag-term-col--right">
            <span style={{ color: '#38BDF8' }}>XFCE desktop</span>
            <span style={{ color: '#34D399' }}>TigerVNC :5901</span>
            <span style={{ color: '#34D399' }}>noVNC websockify</span>
            <span style={{ color: '#FBBF24' }}>Nginx WebSockets</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`pdiag pdiag--vapt pdiag--stack ${large ? 'pdiag--large' : ''}`.trim()}>
      <div className="pdiag-term">
        <div className="pdiag-term-bar">
          <Dots />
          <span className="pdiag-term-url">noVNC</span>
        </div>
        <div className="pdiag-burp-btn">
          <SiBurpsuite />
          <span>Burp Suite</span>
        </div>
        <div className="pdiag-term-logs">
          <span style={{ color: '#FCD34D' }}>:8080 ACTIVE</span>
          <span style={{ color: '#38BDF8' }}>XFCE + VNC</span>
          <span style={{ color: '#34D399' }}>noVNC ws</span>
          <span style={{ color: '#A7F3D0' }}>Nginx SSL</span>
        </div>
      </div>
    </div>
  );
}

const SCENES = {
  cicd: CicdDiagram,
  migrate: MigrateDiagram,
  kanban: KanbanDiagram,
  vapt: VaptDiagram,
};

export default function DevOpsDiagram({ variant = 'cicd', layout = 'wide', large = false }) {
  const Scene = SCENES[variant] || CicdDiagram;
  return (
    <div className={`pdiag-wrap pdiag-wrap--${variant}`} aria-hidden="true">
      <Scene layout={layout} large={large} />
    </div>
  );
}
