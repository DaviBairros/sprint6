import React, { useState, useEffect } from "react";
import { 
  Users, 
  Search, 
  Phone, 
  Mail, 
  Calendar,
  Briefcase,
  ChevronRight,
  Trash2,
  FileBadge,
  UserPlus
} from "lucide-react";
import { motion } from "motion/react";
import { Patient, ThemeColor, THEME_MAP } from "../../types";
import { formatCPF, formatTelefone, formatDateBR, calculateAge } from "../../utils";
import { patientService } from "../../services/api";
import NewPatient from "../NewPatient";

interface PatientsProps {
  themeColor: ThemeColor;
  onNavigate: (page: string, params?: any) => void;
  showAddModalInitially?: boolean;
}

export default function Patients({ themeColor, onNavigate, showAddModalInitially = false }: PatientsProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [originFilter, setOriginFilter] = useState("Todos");
  
  // Modal State
  const [isAddOpen, setIsAddOpen] = useState(showAddModalInitially);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const theme = THEME_MAP[themeColor];

  useEffect(() => {
    fetchPatients();
  }, [search, originFilter]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const data = await patientService.getPatients(search, originFilter);
      setPatients(data);
    } catch (err) {
      console.error("Erro ao listar pacientes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePatient = async (id: string) => {
    try {
      await patientService.deletePatient(id);
      setDeleteId(null);
      fetchPatients();
    } catch (err) {
      console.error("Erro ao deletar paciente:", err);
    }
  };

  const uniqueOrigins = [
    "Todos",
    "Indicação direta",
    "Instagram",
    "Pesquisa Google",
    "Indicação Médica",
    "Facebook",
    "Doctoralia",
    "Outros"
  ];

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-semibold text-slate-800 flex items-center gap-2">
            <Users className={`w-6 h-6 ${theme.text}`} />
            Pacientes
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Pesquise, filtre e gerencie seus prontuários cadastrados.
          </p>
        </div>

        <button 
          id="btn-open-add-patient-modal"
          onClick={() => setIsAddOpen(true)}
          className={`cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-display font-medium text-sm text-white ${theme.bg} ${theme.hover} transition-all shadow-xs shrink-0`}
        >
          <UserPlus className="w-4 h-4" />
          Novo Paciente
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            id="patient-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, CPF ou e-mail..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder-slate-400 focus:outline-hidden focus:border-slate-300 focus:bg-white transition"
          />
        </div>

        {/* Origin Filter */}
        <div className="flex items-center gap-2 md:w-64">
          <label className="text-xs font-medium text-slate-500 whitespace-nowrap">Origem:</label>
          <select 
            id="patient-origin-filter"
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-1.5 px-3 rounded-lg text-sm focus:outline-hidden focus:bg-white focus:border-slate-300"
          >
            {uniqueOrigins.map((org) => (
              <option key={org} value={org}>{org}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Patients Grid / Table */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[250px]">
          <div className="text-center">
            <div className={`animate-spin rounded-full h-8 w-8 border-b-2 ${theme.border} mx-auto mb-2`}></div>
            <p className="text-slate-400 text-xs">Carregando pacientes...</p>
          </div>
        </div>
      ) : patients.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-200 p-12 text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display font-medium text-slate-700 text-base">Nenhum paciente cadastrado</h3>
          <p className="text-slate-400 text-xs mt-1 max-w-sm mx-auto">
            {search || originFilter !== "Todos" 
              ? "Experimente mudar os filtros ou limpar a pesquisa para encontrar o paciente desejado."
              : "Comece cadastrando pacientes de forma simples clicando no botão para criar novos registros!"}
          </p>
          {(search || originFilter !== "Todos") && (
            <button 
              id="btn-clear-filters"
              onClick={() => { setSearch(""); setOriginFilter("Todos"); }}
              className={`cursor-pointer mt-4 text-xs font-semibold ${theme.text} hover:underline`}
            >
              Limpar Filtros de Busca
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {patients.map((patient) => {
            const age = calculateAge(patient.dataNascimento);
            
            return (
              <motion.div 
                layoutId={`card-${patient.id}`}
                key={patient.id}
                className="bg-white rounded-xl border border-slate-100 p-5 hover:border-slate-200 shadow-3xs hover:shadow-2xs transition group"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="space-y-1">
                    <h3 className="font-display font-semibold text-slate-800 text-base group-hover:text-slate-950 transition flex items-center gap-1.5">
                      {patient.nome}
                      {age && (
                        <span className="text-xs font-normal text-slate-400">
                          ({age} anos)
                        </span>
                      )}
                    </h3>
                    
                    {patient.profissao && (
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5" />
                        {patient.profissao}
                      </p>
                    )}
                  </div>

                  <span className={`text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full ${theme.lightBg} ${theme.lightText} border border-slate-100`}>
                    {patient.origem || "Indicação"}
                  </span>
                </div>

                <hr className="my-3 border-slate-100" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 min-w-[14px]" />
                    <span>Nasc: {formatDateBR(patient.dataNascimento)}</span>
                  </div>

                  {patient.telefone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 min-w-[14px]" />
                      <span>{patient.telefone}</span>
                    </div>
                  )}

                  {patient.email && (
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400 min-w-[14px] truncate" />
                      <span className="truncate">{patient.email}</span>
                    </div>
                  )}

                  {patient.cpf && (
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <FileBadge className="w-3.5 h-3.5 text-slate-400 min-w-[14px]" />
                      <span>CPF: {patient.cpf}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-50">
                  <button 
                    id={`btn-del-p-${patient.id}`}
                    onClick={() => setDeleteId(patient.id)}
                    className="cursor-pointer p-1.5 rounded-md text-red-400 hover:bg-red-50 hover:text-red-600 transition"
                    title="Excluir paciente"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button 
                    id={`btn-details-${patient.id}`}
                    onClick={() => onNavigate("patient-details", { id: patient.id })}
                    className={`cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold ${theme.text} hover:opacity-85`}
                  >
                    Prontuário & Agenda
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <h3 className="font-display font-semibold text-lg text-slate-800">
              Tem certeza?
            </h3>
            <p className="text-slate-500 text-sm">
              Esta ação excluirá permanentemente o paciente e todos os seus <strong>agendamentos de consultas</strong> e <strong>evoluções clínicas</strong>. Esta operação é irreversível.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button 
                id="btn-cancel-delete"
                onClick={() => setDeleteId(null)}
                className="cursor-pointer px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 hover:bg-slate-100 rounded-lg"
              >
                Cancelar
              </button>
              <button 
                id="btn-confirm-delete"
                onClick={() => handleDeletePatient(deleteId)}
                className="cursor-pointer px-4 py-2 text-xs font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create New Patient Modal Component */}
      {isAddOpen && (
        <NewPatient 
          themeColor={themeColor}
          onClose={() => setIsAddOpen(false)}
          onSuccess={(newPatient) => {
            setIsAddOpen(false);
            fetchPatients();
            onNavigate("patient-details", { id: newPatient.id });
          }}
        />
      )}
    </div>
  );
}
