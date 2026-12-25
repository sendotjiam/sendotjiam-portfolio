export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  track: 'company' | 'personal';
  companyName?: string;
  badge?: string;
  badgeType?: 'default' | 'accent' | 'highlight';
  desc: string;
  tech: string[];
  logo?: string;
  link?: string;
  detailUrl?: string;
  /** App Store screenshot shown in the home page work stage (9:16). */
  screenshot?: string;
  stars?: string;
  /** 2:1 picture at the top of the card. Without one, the card shows the logo there. */
  image?: { src: string; alt: string };
  /** Shown as a row in "More personal projects" instead of a card. */
  compact?: boolean;
  /** Short plain label for a compact row. */
  status?: string;
}

export const projects: ProjectItem[] = [
  {
    id: 'grab-driver',
    title: 'Grab Driver iOS',
    category: 'Ride Hailing',
    track: 'company',
    companyName: 'Grab',
    badge: 'Core Mobility',
    badgeType: 'accent',
    desc: 'The app millions of driver-partners across Southeast Asia use for work. I own the In Transit flow, from job acceptance until after completion, and updated its screens with the new design library.',
    tech: ['Swift', 'UIKit', 'RxSwift', 'VIPER', 'TCP Socket', 'Modularization', 'Unit Testing', 'UI Testing', 'Agentic Development', 'Oncall Investigation'],
    logo: '/assets/company-logo/grab-logo.jpeg',
    link: 'https://apps.apple.com/us/app/grab-driver-app-for-partners/id1257641454',
    screenshot: '/assets/work/grab-driver.jpg',
  },
  {
    id: 'tokopedia-ios',
    title: 'Tokopedia & TikTok Seller',
    category: 'Marketplace',
    track: 'company',
    companyName: 'ByteDance (Tokopedia)',
    badge: 'E-Commerce',
    badgeType: 'default',
    desc: 'Built the service that links TikTok accounts to Tokopedia, and rebuilt login and sign-up with a senior engineer. Designed Server-Driven UI for the Account page and moved several shared components from Texture to UIKit and SwiftUI.',
    tech: ['Swift', 'UIKit', 'The Composable Architecture (TCA)', 'Combine', 'RxSwift', 'GraphQL'],
    logo: '/assets/project-logo/tokopedia-logo.jpeg',
    link: 'https://apps.apple.com/id/app/tokopedia/id1001394201',
    screenshot: '/assets/work/tokopedia.jpg',
  },
  {
    id: 'ovo-fintech',
    title: 'OVO Digital Wallet',
    category: 'Fintech',
    track: 'company',
    companyName: 'Grab (OVO)',
    badge: 'Payments',
    badgeType: 'default',
    desc: 'Indonesian app for cashless transactions and bill payments. As an intern, I built payment features, wrote their technical documentation and added a feature flag system.',
    tech: ['Swift', 'UIKit', 'ReactiveKit', 'MVVM', 'REST API'],
    logo: '/assets/project-logo/ovo-logo.jpeg',
    link: 'https://apps.apple.com/id/app/ovo/id1142114207',
    screenshot: '/assets/work/ovo.jpg',
  },
  {
    id: 'tiny-crew',
    title: 'Tiny Crew',
    category: 'Developer Utility',
    track: 'personal',
    desc: 'Shows the AI coding agents running on your Mac around the notch, each as a small creature that types, waves or naps.',
    tech: ['Swift 6', 'SwiftUI', 'AppKit', 'Core Animation'],
    logo: '/assets/project-logo/tiny-crew-logo.png',
    image: {
      src: '/assets/work/tiny-crew.png',
      alt: 'Tiny Crew open under the notch, listing agent sessions with their state',
    },
    link: 'https://github.com/sendotjiam/tiny-crew',
    detailUrl: '/tiny-crew',
  },
  {
    id: 'zest',
    title: 'Zest for macOS',
    category: 'Developer Utility',
    track: 'personal',
    badge: 'Open Source',
    badgeType: 'highlight',
    desc: '1-tap clipboard HUD for macOS developers. Built with Swift 6, no telemetry, and number keys for pasting recent items.',
    tech: ['Swift 6', 'macOS', 'SwiftUI', 'AppKit', 'SPM'],
    logo: '/assets/project-logo/zest-logo.png',
    image: {
      src: '/assets/work/zest.jpg',
      alt: 'Zest showing three copied items next to a note, ready to paste with keys 1 to 3',
    },
    link: 'https://github.com/sendotjiam/zest',
    detailUrl: '/zest',
  },
  {
    id: 'ios-agent-skills',
    title: 'iOS Agent Skills',
    category: 'Applied AI & Tooling',
    track: 'personal',
    badge: 'Open Source',
    badgeType: 'highlight',
    desc: 'Curated suite of 10 production-grade agentic AI skills and zero-dependency auditor CLI for iOS, iPadOS, macOS, and watchOS engineering across Antigravity, Claude Code, and Codex.',
    tech: ['Swift 6', 'Python 3', 'Xcode', 'MetricKit', 'SARIF', 'CI/CD', 'Agentic Workflows'],
    logo: '/assets/project-logo/ios-agent-skills-logo.svg',
    link: 'https://github.com/sendotjiam/ios-agent-skills',
    detailUrl: '/ios-agent-skills',
    stars: '10 Audits',
  },
  {
    id: 'wikibus',
    title: 'WikiBus Singapore',
    category: 'Commuter App',
    track: 'personal',
    badge: 'Indie Project',
    badgeType: 'default',
    desc: 'Comprehensive public transit navigator for Singapore bus networks. Delivers real-time bus arrivals, dynamic route mapping, and stop inspection built with reactive architectural patterns.',
    tech: ['Swift', 'SwiftUI', 'UIKit', 'Coordinator Pattern', 'MVVM', 'Combine', 'Modular SPM'],
    logo: '/assets/project-logo/wikibus-logo.png',
    link: 'https://id.linkedin.com/posts/sendo-tjiamis-a03a73192_wiki-bus-activity-7071854626613952512-VNfx',
  },
  {
    id: 'watchout',
    title: 'Watchout',
    category: 'Developer Utility',
    track: 'personal',
    desc: 'Local dashboard that reads the logs of Claude Code, Codex and Antigravity, and shows token use, context size and tool calls.',
    tech: ['Python', 'JavaScript'],
    image: {
      src: '/assets/work/watchout.png',
      alt: 'Watchout chart of weekly output and cache-read tokens',
    },
    link: 'https://github.com/sendotjiam/watchout',
  },
  {
    id: 'friday',
    title: 'Friday',
    category: 'Applied AI & Tooling',
    track: 'personal',
    compact: true,
    desc: 'Local advisor for AI coding agents. It asks before destructive commands, checks plans and finds related notes from past work.',
    tech: ['Python', 'MCP', 'Swift'],
  },
  {
    id: 'eduai',
    title: 'EduAI Tutor',
    category: 'Education',
    track: 'personal',
    compact: true,
    desc: 'AI tutor for primary school English in Singapore. I built the Flutter frontend.',
    tech: ['Flutter', 'Dart'],
    logo: '/assets/project-logo/eduai-logo.jpeg',
    status: 'Team project',
  },
  {
    id: 'baik-digital',
    title: 'Baik Digital',
    category: 'Web Dashboard',
    track: 'personal',
    compact: true,
    desc: 'Marketing dashboard for a digital agency, connected to Meta Ads, TikTok Ads and TikTok Shop.',
    tech: ['TypeScript', 'Next.js', 'Express', 'PostgreSQL', 'Prisma'],
  },
];
