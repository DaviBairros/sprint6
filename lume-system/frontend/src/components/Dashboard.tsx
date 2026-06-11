import { useState, useEffect } from "react";
import { 
  Users, 
  CalendarDays, 
  FileText, 
  ArrowRight, 
  TrendingUp, 
  Clock, 
  User, 
  Plus,
  Compass,
  Sparkles
} from "lucide-react";
import { motion } from "motion/react";
import { DashboardStats, ThemeColor, THEME_MAP } from "../types";
import { formatDateBR } from "../utils";

interface DashboardProps {
  themeColor: ThemeColor;
  onNavigate: (page: string, params?: any) => void;
  onAddPatientClick: () => void;
}

export default function Dashboard({ themeColor, onNavigate, onAddPatientClick }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const theme = THEME_MAP[themeColor];

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Erro ao carregar estatísticas do dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className={`animate-spin rounded-full h-10 w-10 border-b-2 ${theme.border} mx-auto mb-3`}></div>
          <p className="text-gray-500 font-display">Carregando painel...</p>
        </div>
      </div>
    );
  }

  const defaultStats = stats || {
    totalPatients: 0,
    totalEvents: 0,
    totalEvolutions: 0,
    eventsTodayCount: 0,
    upcomingEvents: [],
    originsBreakdown: [],
    patientGrowth: []
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden relative">
        <div className="absolute right-0 top-0 w-32 h-32 bg-radial from-slate-100 to-transparent -mr-6 -mt-6 opacity-60 rounded-full" />
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-50 text-gray-500 border border-gray-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
            Lume System Ativo
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-semibold tracking-tight text-slate-800">
            Olá, terapeuta! 🩺
          </h2>
          <p className="text-slate-500 text-sm md:text-base max-w-xl">
            Bem-vindo de volta. Acompanhe a evolução de seus pacientes, consultas agendadas e prontuários a partir deste painel.
          </p>
        </div>
        
        <div className="flex flex-wrap gap-3 relative z-10 shrink-0">
          <button 
            id="btn-add-patient-dash"
            onClick={onAddPatientClick}
            className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-medium text-sm text-white ${theme.bg} ${theme.hover} transition-all shadow-xs`}
          >
            <Plus className="w-4 h-4" />
            Cadastrar Paciente
          </button>
          
          <button 
            id="btn-global-agenda-dash"
            onClick={() => onNavigate("agenda")}
            className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-medium text-sm text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all"
          >
            <CalendarDays className="w-4 h-4 text-slate-400" />
            Ver Agenda Completa
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className={`p-3 rounded-lg ${theme.lightBg} ${theme.lightText}`}>
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total de Pacientes</p>
            <h3 className="text-2xl font-display font-semibold text-slate-800 mt-1">{defaultStats.totalPatients}</h3>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-lg bg-teal-50 text-teal-600">
            <CalendarDays className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Eventos Futuros</p>
            <h3 className="text-2xl font-display font-semibold text-slate-800 mt-1">{defaultStats.totalEvents}</h3>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-lg bg-violet-50 text-violet-605">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-405 uppercase tracking-wider">Evoluções Gravadas</p>
            <h3 className="text-2xl font-display font-semibold text-slate-800 mt-1">{defaultStats.totalEvolutions}</h3>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className="p-3 rounded-lg bg-rose-50 text-rose-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Atendimentos Hoje</p>
            <h3 className="text-2xl font-display font-semibold text-slate-800 mt-1">{defaultStats.eventsTodayCount}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Consultations */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-slate-800 text-lg">Próximas Consultas</h3>
            <button 
              id="btn-view-all-agenda"
              onClick={() => onNavigate("agenda")}
              className="group inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-700 transition"
            >
              Agenda global
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
            </button>
          </div>

          <div className="space-y-3">
            {defaultStats.upcomingEvents.length === 0 ? (
              <div className="text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">Nenhum atendimento agendado para os próximos dias.</p>
              </div>
            ) : (
              defaultStats.upcomingEvents.map((ev) => {
                const todayStr = new Date().toISOString().substring(0, 10);
                const isToday = ev.data === todayStr;
                return (
                  <div 
                    key={ev.id} 
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      isToday 
                        ? "border-emerald-100 bg-emerald-[2px]/20 bg-emerald-50" 
                        : "border-slate-100 bg-white hover:border-slate-200"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          isToday 
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200" 
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}>
                          {isToday ? "Hoje" : formatDateBR(ev.data)}
                        </span>
                        <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {ev.horarioInicio} - {ev.horarioTermino}
                        </span>
                      </div>
                      <h4 className="font-display font-medium text-slate-800 text-sm mt-1">{ev.titulo}</h4>
                      <p className="text-slate-500 text-xs flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400" />
                        Paciente: <strong 
                          className="hover:underline cursor-pointer font-medium text-slate-600"
                          onClick={() => onNavigate("patient-details", { id: ev.pacienteId })}
                        >
                          {ev.pacienteNome}
                        </strong>
                      </p>
                    </div>

                    <button 
                      id={`btn-view-${ev.id}`}
                      onClick={() => onNavigate("patient-details", { id: ev.pacienteId })}
                      className={`cursor-pointer p-2 rounded-lg bg-gray-50 border border-gray-100 text-gray-700 hover:bg-gray-100 hover:border-gray-200 transition`}
                    >
                      Ver Paciente
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Analytics Breakdown & Side Widget */}
        <div className="space-y-6">
          {/* Origins Distribution */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-4">
            <h3 className="font-display font-semibold text-slate-800 text-lg">Canais de Origem</h3>
            
            {defaultStats.originsBreakdown.length === 0 ? (
              <div className="text-center p-6 text-slate-405 text-sm">
                Nenhum dado de origem cadastrado nos pacientes.
              </div>
            ) : (
              <div className="space-y-3">
                {defaultStats.originsBreakdown.map((item, idx) => {
                  const maxVal = Math.max(...defaultStats.originsBreakdown.map(o => o.value)) || 1;
                  const percentage = Math.round((item.value / defaultStats.originsBreakdown.reduce((sum, current) => sum + current.value, 0)) * 105);
                  
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-600">
                        <span className="flex items-center gap-1.5 font-display">
                          <Compass className="w-3.5 h-3.5 text-slate-405" />
                          {item.name}
                        </span>
                        <span className="font-mono text-slate-500">
                          {item.value} ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            idx % 3 === 0 
                              ? theme.bg 
                              : idx % 3 === 1 
                                ? "bg-teal-500" 
                                : "bg-violet-500"
                          }`}
                          style={{ width: `${(item.value / maxVal) * 105}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Info Box */}
          <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 shadow-xs space-y-3 relative overflow-hidden">
            <div className="absolute right-0 bottom-0 w-24 h-24 bg-teal-500/10 rounded-full blur-xl -mr-6 -mb-6" />
            <h4 className="font-display font-semibold text-sm tracking-wider uppercase text-teal-400 flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-teal-400" />
              Evoluindo sua prática
            </h4>
            <p className="text-slate-300 text-xs leading-relaxed">
              Manter prontuários atualizados a cada sessão garante segurança jurídica e continuidade exemplar nos tratamentos. No Lume System, sua dedicação científica de evolução técnica fica registrada para sempre!
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
