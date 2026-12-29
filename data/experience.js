import { FaServer } from 'react-icons/fa';

export const experiences = [
  {
    id: 'divine-it-intern',
    role: 'System Engineer Intern',
    company: 'Divine IT Limited',
    companyUrl: 'https://www.divineit.net',
    department: 'System Administration & PrismERP Support',
    type: 'Internship',
    location: 'Dhaka, Bangladesh',
    duration: 'Oct 2026 – Dec 2026',
    iconComponent: FaServer,
    isCurrent: true,
    verified: true,

    // 1. Quantifiable Impact Strip inside the card
    metrics: [
      { label: 'Container Migration', value: 'Zero Data Loss' },
      { label: 'Core Stack', value: 'Rocky Linux • Podman' },
      { label: 'Databases Managed', value: 'PostgreSQL & MariaDB' },
    ],

    // 2. Concrete Production Highlights
    highlights: [
      'Administered Rocky Linux & Ubuntu production servers, configuring Nginx reverse proxies, firewalld rules, and systemd services.',
      'Executed end-to-end migration from containerized ownCloud to Nextcloud using rootless Podman, OCC CLI tools, and automated volume backups.',
      'Diagnosed and resolved MySQL/MariaDB and PostgreSQL database bottlenecks, schema issues, and pg_dump backup/recovery workflows.',
      'Built and monitored CI/CD pipelines with Jenkins (Portfolio-CICD jobs), tracking build history and executor status.',
      'Performed web application security crawl and vulnerability audit scans using Burp Suite Professional.',
      'Provided PrismERP support and hardware diagnostics, authoring internal technical SOPs, RCA reports, and inventory logs.',
    ],

    // 3. Verifiable Proof Artifacts (Sanitized / Public Links)
    proofs: [
      {
        label: 'CI/CD & Podman Architecture',
        url: 'https://github.com/rashedmojammel/Portfolio.me',
        type: 'code',
      },
      {
        label: 'Company Profile',
        url: 'https://www.divineit.net',
        type: 'company',
      },
    ],

    tags: [
      'Rocky Linux',
      'Rootless Podman',
      'Nginx',
      'PostgreSQL',
      'MySQL / MariaDB',
      'Jenkins CI/CD',
      'Burp Suite',
      'PrismERP',
      'Hardware Support',
      'Technical SOP / RCA',
    ],
  },
  
];