// Phosphor icons used across the site, imported one by one so only these
// end up in the bundle. Data files refer to them by name.
import {
  ArrowRightIcon,
  PlugsIcon,
  SparkleIcon,
  MedalIcon,
  BookOpenIcon,
  CaretDownIcon,
  LightningIcon,
  IdentificationBadgeIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  BrowsersIcon,
  BriefcaseIcon,
  ChatCircleDotsIcon,
  CheckCircleIcon,
  CopyIcon,
  DatabaseIcon,
  DesktopIcon,
  EnvelopeSimpleIcon,
  FlowArrowIcon,
  GithubLogoIcon,
  GraduationCapIcon,
  HeadsetIcon,
  HouseIcon,
  LayoutIcon,
  LinkedinLogoIcon,
  ListIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  PauseIcon,
  PaperPlaneRightIcon,
  PlayIcon,
  RobotIcon,
  SpeakerHighIcon,
  TelegramLogoIcon,
  TerminalWindowIcon,
  UserCircleIcon,
  WalletIcon,
  WrenchIcon,
  XIcon,
} from "@phosphor-icons/react";

const ICONS = {
  Plugs: PlugsIcon,
  Sparkle: SparkleIcon,
  Medal: MedalIcon,
  BookOpen: BookOpenIcon,
  CaretDown: CaretDownIcon,
  Lightning: LightningIcon,
  IdentificationBadge: IdentificationBadgeIcon,
  ArrowRight: ArrowRightIcon,
  ArrowUp: ArrowUpIcon,
  ArrowUpRight: ArrowUpRightIcon,
  Browsers: BrowsersIcon,
  Briefcase: BriefcaseIcon,
  ChatCircleDots: ChatCircleDotsIcon,
  CheckCircle: CheckCircleIcon,
  Copy: CopyIcon,
  Database: DatabaseIcon,
  Desktop: DesktopIcon,
  EnvelopeSimple: EnvelopeSimpleIcon,
  FlowArrow: FlowArrowIcon,
  GithubLogo: GithubLogoIcon,
  GraduationCap: GraduationCapIcon,
  Headset: HeadsetIcon,
  House: HouseIcon,
  Layout: LayoutIcon,
  LinkedinLogo: LinkedinLogoIcon,
  List: ListIcon,
  MagnifyingGlass: MagnifyingGlassIcon,
  MapPin: MapPinIcon,
  Pause: PauseIcon,
  PaperPlaneRight: PaperPlaneRightIcon,
  Play: PlayIcon,
  Robot: RobotIcon,
  SpeakerHigh: SpeakerHighIcon,
  TelegramLogo: TelegramLogoIcon,
  TerminalWindow: TerminalWindowIcon,
  UserCircle: UserCircleIcon,
  Wallet: WalletIcon,
  Wrench: WrenchIcon,
  X: XIcon,
};

// Decorative by default (aria-hidden); pass a `title` to make it meaningful.
export function Icon({ name, size = 24, weight = "regular", title, ...rest }) {
  const Cmp = ICONS[name];
  if (!Cmp) return null;
  return (
    <Cmp
      size={size}
      weight={weight}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...(title ? { "aria-label": title, role: "img" } : {})}
      {...rest}
    />
  );
}

export const NAV_ICONS = {
  home: "House",
  projects: "Briefcase",
  services: "Wrench",
  about: "UserCircle",
  contact: "EnvelopeSimple",
};

export const SOCIAL_ICONS = {
  email: "EnvelopeSimple",
  linkedin: "LinkedinLogo",
  github: "GithubLogo",
  telegram: "TelegramLogo",
};
