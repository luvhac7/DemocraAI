import {
  BarChart3,
  MessageSquare,
  PlayCircle,
  ShieldAlert,
  Clock,
  UserCircle,
  Home,
  Vote,
  Trophy,
  ShieldCheck,
  Zap,
  BookOpen,
  BrainCircuit,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { name: "Home", href: "/", icon: Home },
  { name: "Live Intelligence", href: "/live-news", icon: Zap },
  { name: "Fairness Monitor", href: "/fairness", icon: ShieldCheck },
  { name: "Civic Guidelines", href: "/guidelines", icon: BookOpen },
  { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { name: "Civic Assistant", href: "/chat", icon: MessageSquare },
  { name: "Election Simulator", href: "/simulator", icon: PlayCircle },
  { name: "Fake News Detector", href: "/detector", icon: ShieldAlert },
  { name: "Stability Audit", href: "/audit", icon: BrainCircuit },
  { name: "Election Timeline", href: "/timeline", icon: Clock },
  { name: "Voter Assistant", href: "/voter-assistant", icon: Vote },
  { name: "Civic Quiz", href: "/quiz", icon: Trophy },
  { name: "Me", href: "/profile", icon: UserCircle },
];
