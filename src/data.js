import {
  siClaude,
  siCss,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siMysql,
  siNodedotjs,
  siPostman,
  siPython,
  siReact,
  siTailwindcss,
  siVite,
} from "simple-icons";

/* ------------------------------------------------------------------------ */
/* Site-wide facts. SITE_URL feeds the canonical link, Open Graph tags,      */
/* JSON-LD and sitemap — change it here (or set VITE_SITE_URL) when the      */
/* real domain is live.                                                      */
/* ------------------------------------------------------------------------ */
export const SITE_URL = (
  import.meta.env?.VITE_SITE_URL || "https://jimsonlagare.dev"
).replace(/\/$/, "");

export const person = {
  name: "Jimson Lagare",
  handle: "@jimsonlagare",
  shortName: "Jimson",
  role: "Web Developer & IT Specialist",
  location: "Taguig, Philippines",
  school: "Taguig City University",
  degree: "BS Computer Science",
  email: "jimsonlagare0522@gmail.com",
  // Viber number, local format for display and international for the link.
  phone: "0977 057 7801",
  phoneIntl: "+639770577801",
  avatar: "/assets/jimson.png",
};

/* "Email me" buttons open a Gmail compose window addressed to me, instead
   of a mailto: link (which opens the visitor's default app, e.g. Outlook). */
export const emailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(person.email)}`;

export const socials = [
  {
    id: "email",
    label: "Email",
    value: person.email,
    href: emailHref,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: "linkedin.com/in/lagare-jimson-p-6ab99a421",
    href: "https://linkedin.com/in/lagare-jimson-p-6ab99a421",
  },
  {
    id: "github",
    label: "GitHub",
    value: "github.com/jimson32",
    href: "https://github.com/jimson32",
  },
  {
    id: "viber",
    label: "Viber",
    value: person.phone,
    // Opens a Viber chat with this number (needs the Viber app installed).
    href: `viber://chat?number=${encodeURIComponent(person.phoneIntl)}`,
  },
];

export const navItems = [
  { id: "home", label: "Home", path: "/" },
  { id: "projects", label: "Projects", path: "/projects" },
  { id: "services", label: "Services", path: "/services" },
  { id: "about", label: "About", path: "/about" },
  { id: "contact", label: "Contact", path: "/contact" },
];

/* ------------------------------------------------------------------------ */
/* Tools marquee. `si` = a Simple Icons brand mark, `img` = a logo file in   */
/* /public, `phosphor` = a Phosphor icon name (resolved in ToolsMarquee).    */
/* ------------------------------------------------------------------------ */
export const tools = [
  { name: "Claude", si: siClaude },
  { name: "React", si: siReact },
  { name: "JavaScript", si: siJavascript },
  { name: "Tailwind CSS", si: siTailwindcss },
  { name: "Vite", si: siVite },
  { name: "Node.js", si: siNodedotjs },
  { name: "Python", si: siPython },
  { name: "MySQL", si: siMysql },
  { name: "REST APIs", si: siPostman },
  { name: "HTML5", si: siHtml5 },
  { name: "CSS", si: siCss },
  { name: "Git", si: siGit },
  { name: "GitHub", si: siGithub },
];

/* ------------------------------------------------------------------------ */
/* Services                                                                  */
/* ------------------------------------------------------------------------ */
export const services = [
  {
    icon: "Browsers",
    title: "Website & Web App Development",
    short: "Websites & Web Apps",
    text: "Fast, responsive websites and web applications built with React, Tailwind CSS and Node.js — easy to read on any screen.",
    points: [
      "Business & portfolio websites",
      "Dashboards and web apps",
      "Responsive, accessible design",
    ],
  },
  {
    icon: "Robot",
    title: "AI Integration & Automation",
    short: "AI Automation",
    text: "Practical AI with Claude — assistants, content helpers and scripts that remove repetitive work.",
    points: [
      "AI chat and assistants",
      "Python automation scripts",
      "API integrations",
    ],
  },
  {
    icon: "Database",
    title: "System Development",
    short: "System Development",
    text: "Custom internal tools and database-driven systems that are planned carefully and built to be reliable.",
    points: [
      "Database design (MySQL)",
      "REST APIs",
      "Admin and records systems",
    ],
  },
  {
    icon: "Headset",
    title: "IT Technical Support",
    short: "IT Support",
    text: "Hands-on troubleshooting and maintenance from a Technical Officer who explains things in plain language.",
    points: [
      "Hardware & software fixes",
      "System installation & setup",
      "Basic networking",
    ],
  },
];

/* ------------------------------------------------------------------------ */
/* Projects                                                                  */
/* ------------------------------------------------------------------------ */
export const projects = [
  {
    id: "asset-management",
    icon: "Database",
    type: "Equipment management",
    title: "Company Asset Management System",
    short: "Asset Management",
    tagline: "Track · Manage · Optimize",
    desc: "Equipment management system to register, assign, reserve, maintain and audit company assets — with role-based access and a complete history of every change.",
    features: [
      "QR code scanning",
      "Event reservations",
      "Maintenance tracking",
      "Audit log & PDF reports",
      "Role-based access",
      "Bulk import",
    ],
    tags: ["React", "Vite", "Tailwind CSS", "Express", "Node.js", "MySQL 8"],
    images: [
      "/assets/Projects/Inventory/inventory.png",
      "/assets/Projects/Inventory/dashboard.jpg",
      "/assets/Projects/Inventory/report.jpg",
      "/assets/Projects/Inventory/equipments.jpg",
      "/assets/Projects/Inventory/maintenance.jpg",
      "/assets/Projects/Inventory/assign.jpg",
      "/assets/Projects/Inventory/event.jpg",
    ],
    width: 1600,
    height: 900,
    alt: "Company Asset Management dashboard showing equipment totals, a recent equipment table and a QR check-in card",
  },
  {
    id: "payroll",
    icon: "Wallet",
    type: "HRIS & payroll",
    title: "Payroll and Attendance Management System",
    short: "Payroll & Attendance",
    tagline: "Employees, attendance & payroll",
    desc: "A modern and efficient system for managing employees, attendance and payroll with ease.",
    features: [
      "Employee management",
      "Attendance tracking",
      "Payroll computation",
      "Leave management",
      "Reports & analytics",
      "Compliance monitoring",
    ],
    tags: [
      "React 18",
      "Vite",
      "Ant Design",
      "React Query",
      "Node.js",
      "Express",
      "MySQL",
      "PWA",
    ],

    images: [
      "/assets/Projects/Payroll/payroll.png",
      "/assets/Projects/Payroll/dashboard.jpg",
      "/assets/Projects/Payroll/calendar.jpg",
      "/assets/Projects/Payroll/report.jpg",
      "/assets/Projects/Payroll/ai.jpg",
      "/assets/Projects/Payroll/attendance.jpg",
      "/assets/Projects/Payroll/biometrics.jpg",
      "/assets/Projects/Payroll/payroll.jpg",
      "/assets/Projects/Payroll/account.jpg",
    ],

    width: 1586,
    height: 992,
    alt: "Payroll and attendance dashboard with employee and attendance totals, an attendance trend chart and a payroll table",
  },
  {
    id: "rims",
    icon: "IdentificationBadge",
    type: "Records management",
    title: "Reservist Information Management System (RIMS)",
    short: "RIMS",
    tagline: "Secure records & official documents",
    desc: "One verified reservist record driving secure workflows, reliable reporting and consistent official documents.",
    features: [
      "Reservist master records & career history",
      "Orders, qualifications & derogatory cases",
      "PDF template editor & batch documents",
      "Reports, Excel export & bulk import",
      "Role-based permissions on every route",
      "Signed, append-only audit log",
    ],
    tags: [
      "React 18",
      "Vite",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "MySQL 8",
      "JWT",
      "pdfkit",
    ],

    images: [
      "/assets/Projects/RIMS/rims.png",
      "/assets/Projects/RIMS/dashboard.jpg",
      "/assets/Projects/RIMS/reservists.jpg",
      "/assets/Projects/RIMS/generate.jpg",
      "/assets/Projects/RIMS/template.jpg",
      "/assets/Projects/RIMS/quality.jpg",
      "/assets/Projects/RIMS/report.jpg",
    ],

    width: 1600,
    height: 900,
    alt: "RIMS reservists list with search filters, rank, unit, status and record completeness for each reservist",
  },
];

/* ------------------------------------------------------------------------ */
/* About                                                                     */
/* ------------------------------------------------------------------------ */
/* Short notes under each fact on the Home About card. */
export const factNotes = {
  Education: person.school,
  Experience: "Hands-on IT support & systems",
  Location: "Metro Manila · GMT+8",
};

export const facts = [
  {
    icon: "GraduationCap",
    label: "Education",
    value: `${person.degree}, ${person.school}`,
  },
  { icon: "Desktop", label: "Experience", value: "Technical Officer" },
  { icon: "MapPin", label: "Location", value: person.location },
];

export const skillGroups = [
  {
    title: "Development",
    items: [
      "React.js",
      "JavaScript",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "Node.js",
      "Python",
      "MySQL",
      "REST APIs",
      "Git / GitHub",
    ],
  },
  {
    title: "AI & Automation",
    items: ["Claude", "AI integration", "AI Chatbots", "Workflow automation"],
  },
  {
    title: "IT Support",
    items: [
      "Hardware maintenance",
      "Software troubleshooting",
      "Networking",
      "System installation",
      "Configuration",
      "End-user support",
    ],
  },
];

export const learning = [
  "React and Tailwind CSS for modern interfaces",
  "Node.js, REST APIs and database integration",
  "Local AI models and practical AI integration",
  "System development and workflow automation",
];

/* AI & automation: what I build with Claude and Python. */
export const aiBuilds = [
  { icon: "Robot", label: "AI chat assistants" },
  { icon: "FlowArrow", label: "Workflow automation" },
  { icon: "Lightning", label: "Lead follow-up automation" },
  { icon: "TerminalWindow", label: "Python automation" },
  { icon: "Plugs", label: "API integrations" },
  { icon: "Sparkle", label: "AI content helpers" },
];

/* Credentials card. */
export const credentials = [
  { icon: "GraduationCap", title: person.degree, sub: person.school },
  {
    icon: "IdentificationBadge",
    title: "Technical Officer",
    sub: "Hands-on IT support experience",
  },
];
