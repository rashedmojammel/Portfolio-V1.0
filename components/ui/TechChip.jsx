import {
  SiRockylinux,
  SiJenkins,
  SiPodman,
  SiNginx,
  SiDocker,
  SiGithubactions,
  SiGithub,
  SiNextcloud,
  SiPostgresql,
  SiMysql,
  SiMongodb,
  SiMariadb,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiBootstrap,
  SiHtml5,
  SiNestjs,
  SiExpress,
  SiDotnet,
  SiSharp,
  SiPrisma,
  SiTypeorm,
  SiSocketdotio,
  SiJsonwebtokens,
  SiReactquery,
  SiStripe,
  SiCplusplus,
  SiOpengl,
  SiArduino,
  SiPhp,
  SiDaisyui,
  SiBurpsuite,
} from 'react-icons/si';
import {
  FaShieldAlt,
  FaTerminal,
  FaDatabase,
  FaReact,
  FaCss3Alt,
  FaNodeJs,
  FaJava,
  FaKey,
  FaLayerGroup,
  FaCubes,
  FaServer,
  FaDesktop,
  FaGlobe,
  FaMicrochip,
  FaWifi,
  FaBroadcastTower,
  FaDraftingCompass,
  FaCode,
  FaLinux,
} from 'react-icons/fa';
import { BRAND_COLORS } from '../../data/skillsData';

const TECH_ICON_MAP = {
  'Rocky Linux': SiRockylinux,
  'Rocky Linux 9.5': SiRockylinux,
  'Linux Admin': FaLinux,
  Jenkins: SiJenkins,
  'Jenkins CI/CD': SiJenkins,
  Podman: SiPodman,
  'Rootless Podman': SiPodman,
  Nginx: SiNginx,
  'Nginx & WebSockets': SiNginx,
  'SELinux & firewalld': FaShieldAlt,
  Docker: SiDocker,
  'GitHub Actions': SiGithubactions,
  GitHub: SiGithub,
  Nextcloud: SiNextcloud,
  'ownCloud / Nextcloud': SiNextcloud,
  'Nextcloud OCC CLI': FaTerminal,
  PostgreSQL: SiPostgresql,
  'PostgreSQL / MySQL': SiPostgresql,
  MySQL: SiMysql,
  MongoDB: SiMongodb,
  MariaDB: SiMariadb,
  'SQL Server': FaDatabase,
  'Next.js': SiNextdotjs,
  'Next.js 16': SiNextdotjs,
  'React.js': FaReact,
  TypeScript: SiTypescript,
  JavaScript: SiJavascript,
  'Tailwind CSS': SiTailwindcss,
  Bootstrap: SiBootstrap,
  HTML: SiHtml5,
  HTML5: SiHtml5,
  CSS: FaCss3Alt,
  CSS3: FaCss3Alt,
  'Node.js': FaNodeJs,
  'Express.js': SiExpress,
  NestJS: SiNestjs,
  'ASP.NET Core': SiDotnet,
  'ASP.NET Core MVC': SiDotnet,
  CSharp: SiSharp,
  'C#': SiSharp,
  'Entity Framework Core': SiDotnet,
  'Prisma ORM': SiPrisma,
  TypeORM: SiTypeorm,
  'Socket.IO': SiSocketdotio,
  'JWT Authentication': SiJsonwebtokens,
  'TanStack Query': SiReactquery,
  'BetterAuth': FaKey,
  'Better Auth': FaKey,
  Stripe: SiStripe,
  'C++': SiCplusplus,
  OpenGL: SiOpengl,
  Arduino: SiArduino,
  'IoT Sensors': FaWifi,
  PHP: SiPhp,
  DaisyUI: SiDaisyui,
  localStorage: FaDatabase,
  'Burp Suite': SiBurpsuite,
  'XFCE & TigerVNC': FaDesktop,
  'noVNC & Websockify': FaGlobe,
  'OpenJDK 21': FaJava,
  '3-Tier Architecture': FaLayerGroup,
  'Repository Pattern': FaCubes,
  'Embedded Systems': FaMicrochip,
  'RF Module': FaBroadcastTower,
  'Circuit Design': FaDraftingCompass,
};

const FA_FALLBACK_MAP = {
  'fa-linux': FaLinux,
  'fa-jenkins': SiJenkins,
  'fa-docker': SiDocker,
  'fa-react': FaReact,
  'fa-node-js': FaNodeJs,
  'fa-database': FaDatabase,
  'fa-server': FaServer,
  'fa-shield-alt': FaShieldAlt,
  'fa-globe': FaGlobe,
  'fa-terminal': FaTerminal,
  'fa-cloud': SiNextcloud,
  'fa-microchip': FaMicrochip,
  'fa-code': FaCode,
  'fa-github': SiGithub,
};

// On light chips, slightly deeper tones keep bright brand marks legible.
const ICON_COLOR_OVERRIDES = {
  JavaScript: '#EAB308',
  'MongoDB': '#3B9B3A',
};

export function getTechIcon(label, iconName) {
  const IconCmp =
    TECH_ICON_MAP[label] ||
    FA_FALLBACK_MAP[String(iconName || '').split(/\s+/).find((k) => k.startsWith('fa-'))] ||
    FaCode;
  const color =
    ICON_COLOR_OVERRIDES[label] ||
    BRAND_COLORS[label] ||
    (label.startsWith('Rocky Linux') ? BRAND_COLORS['Rocky Linux'] : null) ||
    (label.startsWith('Next.js') ? BRAND_COLORS['Next.js'] : null) ||
    '#1F5C4A';
  return { IconCmp, color };
}

export default function TechChip({ label, iconName, className = '' }) {
  const { IconCmp, color } = getTechIcon(label, iconName);
  return (
    <span className={`tech-chip ${className}`.trim()}>
      <IconCmp style={{ color }} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
