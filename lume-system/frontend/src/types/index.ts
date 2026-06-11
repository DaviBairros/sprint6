export interface Patient {
  id: string;
  nome: string;
  dataNascimento: string;
  telefone?: string;
  email?: string;
  cpf?: string;
  endereco?: string;
  profissao?: string;
  origem?: string;
  criadoEm: string;
}

export interface MedicalEvent {
  id: string;
  pacienteId: string;
  pacienteNome: string;
  titulo: string;
  data: string; // YYYY-MM-DD
  horarioInicio: string; // HH:MM
  horarioTermino: string; // HH:MM
  criadoEm: string;
}

export interface Evolution {
  id: string;
  pacienteId: string;
  titulo: string;
  data: string; // YYYY-MM-DD
  horaInicio: string; // HH:MM
  horaFim: string; // HH:MM
  descricao: string;
  criadoEm: string;
}

export interface DashboardStats {
  totalPatients: number;
  totalEvents: number;
  totalEvolutions: number;
  eventsTodayCount: number;
  upcomingEvents: MedicalEvent[];
  originsBreakdown: { name: string; value: number }[];
  patientGrowth: { name: string; count: number }[];
}

export interface AppSettings {
  primaryColor: 'emerald' | 'cyan' | 'indigo' | 'violet' | 'rose' | 'amber';
}

export type ThemeColor = 'emerald' | 'cyan' | 'indigo' | 'violet' | 'rose' | 'amber';

export const THEME_MAP: Record<ThemeColor, {
  bg: string;
  text: string;
  border: string;
  primary: string;
  hover: string;
  lightBg: string;
  lightText: string;
}> = {
  emerald: {
    bg: "bg-emerald-600",
    text: "text-emerald-600",
    border: "border-emerald-600",
    primary: "emerald",
    hover: "hover:bg-emerald-700",
    lightBg: "bg-emerald-50",
    lightText: "text-emerald-700"
  },
  cyan: {
    bg: "bg-cyan-600",
    text: "text-cyan-600",
    border: "border-cyan-600",
    primary: "cyan",
    hover: "hover:bg-cyan-700",
    lightBg: "bg-cyan-50",
    lightText: "text-cyan-700"
  },
  indigo: {
    bg: "bg-indigo-600",
    text: "text-indigo-600",
    border: "border-indigo-600",
    primary: "indigo",
    hover: "hover:bg-indigo-700",
    lightBg: "bg-indigo-50",
    lightText: "text-indigo-700"
  },
  violet: {
    bg: "bg-violet-600",
    text: "text-violet-600",
    border: "border-violet-600",
    primary: "violet",
    hover: "hover:bg-violet-700",
    lightBg: "bg-violet-50",
    lightText: "text-violet-700"
  },
  rose: {
    bg: "bg-rose-600",
    text: "text-rose-600",
    border: "border-rose-600",
    primary: "rose",
    hover: "hover:bg-rose-700",
    lightBg: "bg-rose-50",
    lightText: "text-rose-700"
  },
  amber: {
    bg: "bg-amber-600",
    text: "text-amber-600",
    border: "border-amber-600",
    primary: "amber",
    hover: "hover:bg-amber-700",
    lightBg: "bg-amber-50",
    lightText: "text-amber-700"
  }
};
