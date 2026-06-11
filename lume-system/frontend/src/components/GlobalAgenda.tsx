import { useState, useEffect } from "react";
import { 
  CalendarDays, 
  Search, 
  Clock, 
  User, 
  ChevronRight, 
  X,
  AlertCircle
} from "lucide-react";
import { motion } from "motion/react";
import { MedicalEvent, ThemeColor, THEME_MAP } from "../types";
import { formatDateBR } from "../utils";

interface GlobalAgendaProps {
  themeColor: ThemeColor;
  onNavigate: (page: string, params?: any) => void;
}

export default function GlobalAgenda({ themeColor, onNavigate }: GlobalAgendaProps) {
  const [events, setEvents] = useState<MedicalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState("");
  const [search, setSearch] = useState("");

  const theme = THEME_MAP[themeColor];

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/events");
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (err) {
      console.error("Erro ao carregar eventos:", err);
    } finally {
      setLoading(false);
    }
  };

  const todayStr = new Date().toISOString().substring(0, 10);

  // Apply filters client-side
  const filteredEvents = events.filter(evt => {
    // 1. Date Filter
    if (dateFilter && evt.data !== dateFilter) {
      return false;
    }
    // 2. Search Text Filter
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      const matchPac = evt.pacienteNome.toLowerCase().includes(q);
      const matchTitle = evt.titulo.toLowerCase().includes(q);
      if (!matchPac && !matchTitle) return false;
    }
    return true;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display font-semibold text-slate-800 flex items-center gap-2">
          <CalendarDays className={`w-6 h-6 ${theme.text}`} />
          Agenda Integrada de Consultas
        </h2>
        <p className="text-slate-500 text-sm mt-1">
          Acompanhe o cronograma de atendimentos unificado de todos os terapeutas e pacientes cadastrados.
        </p>
      </div>

      {/* Control Filters Bar */}
      <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-3xs flex flex-wrap md:flex-nowrap gap-4 items-center">
        
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            id="agenda-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por paciente ou título da consulta..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder-slate-400 focus:outline-hidden focus:border-slate-300 focus:bg-white transition"
          />
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">Selecione o Dia:</label>
          <input 
            type="date"
            id="agenda-date-filter"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 py-1.5 px-3 rounded-lg text-xs focus:outline-hidden focus:bg-white transition"
          />
        </div>

        {/* Action Quick Buttons */}
        <div className="flex gap-2 shrink-0">
          <button 
            id="btn-agenda-filter-today"
            onClick={() => setDateFilter(todayStr)}
            className={`cursor-pointer px-3 py-1.5 text-xs font-medium rounded-lg border ${
              dateFilter === todayStr 
                ? `${theme.lightBg} ${theme.lightText} ${theme.border}` 
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            } transition`}
          >
            Filtrar Hoje
          </button>

          {(dateFilter || search) && (
            <button 
              id="btn-clear-agenda-filters"
              onClick={() => { setDateFilter(""); setSearch(""); }}
              className="cursor-pointer p-1.5 bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
              title="Limpar filtro"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Events Listing */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[250px]">
          <div className="text-center">
            <div className={`animate-spin rounded-full h-8 w-8 border-b-2 ${theme.border} mx-auto mb-2`}></div>
            <p className="text-slate-400 text-xs">Carregando compromissos...</p>
          </div>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-200 p-12 text-center">
          <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="font-display font-medium text-slate-700 text-sm">Nenhum evento localizado</h4>
          <p className="text-slate-400 text-xs mt-1 max-w-sm mx-auto">
            {dateFilter || search 
              ? "Experimente redefinir os parâmetros de pesquisa ou limpar os filtros de data."
              : "Não existem consultas cadastradas de forma global. Escolha um paciente e agende sessões."}
          </p>
          <button 
            id="btn-nav-patients-scheduling"
            onClick={() => onNavigate("patients")}
            className={`cursor-pointer mt-4 text-xs font-semibold ${theme.text} hover:underline`}
          >
            Ir para Pacientes e Agendar Atendimento
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs overflow-hidden">
          <div className="divide-y divide-slate-100">
            {filteredEvents.map((evt) => {
              const isPast = evt.data < todayStr;
              const isToday = evt.data === todayStr;

              return (
                <div 
                  key={evt.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 px-6 hover:bg-slate-50/60 transition gap-3 ${
                    isToday ? "bg-emerald-[1px]/10" : ""
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Time indicator box */}
                    <div className="space-y-1 text-center shrink-0 min-w-[70px] border-r border-slate-100 pr-4">
                      <span className="block text-xs font-bold text-slate-700 font-mono">
                        {evt.horarioInicio}
                      </span>
                      <span className="block text-[10px] text-slate-400 font-mono">
                        até {evt.horarioTermino}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                          isToday 
                            ? "bg-emerald-100 text-emerald-800" 
                            : isPast 
                              ? "bg-gray-100 text-gray-400" 
                              : "bg-teal-50 text-teal-700 border border-teal-100"
                        }`}>
                          {isToday ? "Hoje" : isPast ? "Realizada" : "Próxima"}
                        </span>
                        
                        <span className="text-xs text-slate-500 font-medium">
                          {formatDateBR(evt.data)}
                        </span>
                      </div>

                      <h4 className="font-display font-bold text-slate-800 text-sm">
                        {evt.titulo}
                      </h4>

                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400 text-[11px]" />
                        Paciente: <strong className="font-semibold text-slate-700">{evt.pacienteNome}</strong>
                      </p>
                    </div>
                  </div>

                  <button 
                    id={`btn-drilldown-agenda-${evt.id}`}
                    onClick={() => onNavigate("patient-details", { id: evt.pacienteId })}
                    className="cursor-pointer font-display inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition py-1 px-3 bg-slate-50 rounded-lg max-w-fit"
                  >
                    Abrir Prontuário
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
