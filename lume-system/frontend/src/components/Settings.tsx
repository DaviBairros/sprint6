import { useState } from "react";
import { 
  Sliders, 
  Palette, 
  Database, 
  RefreshCw, 
  Info, 
  HeartPulse
} from "lucide-react";
import { motion } from "motion/react";
import { ThemeColor, THEME_MAP } from "../types";

interface SettingsProps {
  themeColor: ThemeColor;
  onChangeColor: (color: ThemeColor) => void;
  onRefreshAllData: () => void;
}

export default function Settings({ themeColor, onChangeColor, onRefreshAllData }: SettingsProps) {
  const [resetLoading, setResetLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const theme = THEME_MAP[themeColor];

  const handleResetData = async () => {
    try {
      setResetLoading(true);
      setMessage(null);
      
      const res = await fetch("/api/seed/reset", {
        method: "POST"
      });

      if (res.ok) {
        setMessage({ 
          text: "Sucesso! O banco de dados local SQLite/JSON foi redefinido para os dados clínicos originais.", 
          type: "success" 
        });
        // Call parent reload callback to fetch updated structures
        onRefreshAllData();
      } else {
        setMessage({ text: "Ocorreu um erro ao redefinir os dados.", type: "error" });
      }
    } catch {
      setMessage({ text: "Falha de conexão com o servidor local.", type: "error" });
    } finally {
      setResetLoading(false);
    }
  };

  const colorsList: { id: ThemeColor; name: string; hex: string }[] = [
    { id: "indigo", name: "Índigo Real", hex: "bg-indigo-600" },
    { id: "emerald", name: "Verde Esmeralda (Saúde)", hex: "bg-emerald-600" },
    { id: "cyan", name: "Ciano Clínico", hex: "bg-cyan-600" },
    { id: "violet", name: "Violeta Místico", hex: "bg-violet-600" },
    { id: "rose", name: "Rosa Terapeutas", hex: "bg-rose-600" },
    { id: "amber", name: "Âmbar Equilíbrio", hex: "bg-amber-600" }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-3xl"
    >
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display font-semibold text-slate-800 flex items-center gap-2">
          <Sliders className={`w-6 h-6 ${theme.text}`} />
          Configurações do Sistema
        </h2>
        <p className="text-slate-500 text-sm mt-1">
          Ajuste as preferências visuais de sua plataforma clínica Lume System Lite.
        </p>
      </div>

      {/* Primary Brand Color Selection */}
      <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-3xs space-y-4">
        <h3 className="font-display font-semibold text-slate-800 text-base flex items-center gap-2">
          <Palette className={`w-4 h-4 text-slate-400`} />
          Customização da Cor Principal (Identidade)
        </h3>
        <p className="text-slate-500 text-xs">
          Modifique instantaneamente a tonalidade de destaque dos botões, tags, menus e estados para combinar com o logotipo da sua clínica ou identidade profissional.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
          {colorsList.map((col) => {
            const isSelected = themeColor === col.id;
            return (
              <button 
                id={`btn-color-${col.id}`}
                key={col.id}
                onClick={() => onChangeColor(col.id)}
                className={`cursor-pointer flex items-center gap-2.5 p-3 rounded-lg border text-left transition-all ${
                  isSelected 
                    ? "border-slate-800 bg-slate-50 ring-2 ring-slate-800/10" 
                    : "border-slate-150 bg-white hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                <div className={`w-4 h-4 rounded-full ${col.hex} shrink-0 shadow-xs`} />
                <span className="text-xs font-semibold text-slate-705 font-display">{col.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Database control & seed resetting */}
      <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-3xs space-y-4">
        <h3 className="font-display font-semibold text-slate-800 text-base flex items-center gap-2">
          <Database className={`w-4 h-4 text-slate-400`} />
          Manutenção de Dados de Teste
        </h3>
        <p className="text-slate-500 text-xs">
          Para fins de apresentação, avaliação docente ou sprints universitárias, restabeleça ou preencha o Lume System Lite com novos dados fictícios completos de pacientes de psicologia e fisioterapia com evoluções de sessões e consultas futuras agendadas.
        </p>

        {message && (
          <div className={`p-4 rounded-lg text-xs leading-relaxed font-semibold flex items-start gap-2 border ${
            message.type === "success" 
              ? "bg-emerald-50 border-emerald-100 text-emerald-800" 
              : "bg-red-50 border-red-100 text-red-850"
          }`}>
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{message.text}</span>
          </div>
        )}

        <div className="pt-2">
          <button 
            id="btn-seed-reset-command"
            onClick={handleResetData}
            disabled={resetLoading}
            className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white ${theme.bg} ${theme.hover} transition-all disabled:opacity-50 shadow-xs`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${resetLoading ? "animate-spin" : ""}`} />
            {resetLoading ? "Reiniciando Banco..." : "Resetar Banco para Dados Clínicos Fictícios"}
          </button>
        </div>
      </div>

      {/* System info */}
      <div className="bg-slate-50 rounded-xl p-5 border border-slate-205 flex gap-3">
        <HeartPulse className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1.5 leading-none">
            Projeto Lume System v1.0.0
            <span className="bg-indigo-150 text-indigo-800 text-[9px] px-1.5 py-0.5 rounded-full lowercase tracking-normal">mvp</span>
          </h4>
          <p className="text-slate-500 text-xs leading-relaxed">
            Desenvolvido como atividade prática de Engenharia de Software e Desenvolvimento Fullstack. Em conformidade com os requisitos de cadastro de prontuários eletrônicos de múltiplos profissionais terapeutas e clínicos gerais de saúde.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
