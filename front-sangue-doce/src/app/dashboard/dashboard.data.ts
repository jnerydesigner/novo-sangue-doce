import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  ChartNoAxesCombined,
  CircleUserRound,
  CookingPot,
  Droplet,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Moon,
  Newspaper,
  PenTool,
  Share2,
  Tags,
  Users,
  Mail,
  Utensils,
  Link2,
} from "lucide-react";

export type DashboardTone = "blue" | "green" | "tomato";

export type SidebarItem = {
  href: string;
  icon: LucideIcon;
  label: string;
};

export type SidebarGroup = {
  items: SidebarItem[];
  label: string;
};

export const adminSidebarItems: SidebarItem[] = [
  { href: "/admin", icon: LayoutDashboard, label: "Visao geral" },
  { href: "/admin/posts", icon: Newspaper, label: "Materias" },
  { href: "/admin/recipes", icon: CookingPot, label: "Receitas" },
  { href: "/admin/social-publications", icon: Share2, label: "Publicacoes sociais" },
  { href: "/admin/institutional-publications", icon: Landmark, label: "Institucional" },
  { href: "/admin/links", icon: Link2, label: "Links curtos" },
  { href: "/admin/taxonomy", icon: Tags, label: "Tags e Categorias" },
  { href: "/admin/users", icon: Users, label: "Usuarios" },
  { href: "/admin/invites", icon: Mail, label: "Convites" },
  { href: "/admin/authors", icon: PenTool, label: "Autores" },
];

export const dashboardSidebarItems: SidebarItem[] = [
  { href: "/dashboard", icon: CalendarDays, label: "Hoje" },
  { href: "/dashboard/glucose", icon: Droplet, label: "Glicemia" },
  { href: "/dashboard/sleep", icon: Moon, label: "Sono" },
  { href: "/dashboard/meals", icon: Utensils, label: "Refeicoes" },
  { href: "/dashboard/reports", icon: ChartNoAxesCombined, label: "Relatorios" },
  { href: "/dashboard/account", icon: CircleUserRound, label: "Minha conta" },
  { href: "/dashboard/account/password", icon: KeyRound, label: "Senha" },
];

export const adminSidebarGroups: SidebarGroup[] = [
  {
    label: "Painel",
    items: [adminSidebarItems[0]],
  },
  {
    label: "Conteudo",
    items: adminSidebarItems.slice(1, 6),
  },
  {
    label: "Organizacao",
    items: adminSidebarItems.slice(6, 10),
  },
];

export const dashboardSidebarGroups: SidebarGroup[] = [
  {
    label: "Rotina",
    items: dashboardSidebarItems.slice(0, 4),
  },
  {
    label: "Analises",
    items: [dashboardSidebarItems[4]],
  },
  {
    label: "Conta",
    items: dashboardSidebarItems.slice(5, 7),
  },
];

export type SummaryTile = {
  label: string;
  value: string;
  unit: string;
  detail: string;
  tone: DashboardTone;
};
