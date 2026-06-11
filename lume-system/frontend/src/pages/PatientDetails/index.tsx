import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Briefcase, 
  FileBadge, 
  Edit, 
  Trash2, 
  Plus, 
  FileText, 
  Clock, 
  ChevronRight, 
  X, 
  CalendarDays,
  CheckCircle2,
  Stethoscope
} from "lucide-react";
import { motion } from "motion/react";
import { Patient, MedicalEvent, Evolution, ThemeColor, THEME_MAP } from "../../types";
import { formatDateBR, calculateAge } from "../../utils";
import { patientService } from "../../services/api";
import EditPatient from "../EditPatient";

interface PatientDetailsProps {
  patientId: string;
  themeColor: ThemeColor;
  onBack: () => void;
  onNavigate: (page: string, params?: any) => void;
}

export default function PatientDetails({ patientId, themeColor, onBack, onNavigate }: PatientDetailsProps) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [events, setEvents] = useState<MedicalEvent[]>([]);
  const [evolutions, setEvolutions] = useState<Evolution[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Tabs
  const [activeTab, setActiveTab] = useState<"evolutions" | "events" | "info">("evolutions");

  // Modern Forms states
  const [showEvolutionForm, setShowEvolutionForm] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // New Evolution Data
  const [evoData, setEvoData] = useState({
    titulo: "",
    data: new Date().toISOString().substring(0, 10),
    horaInicio: "14:00",
    horaFim: "15:00",
    descricao: ""
  });
  const [evoErrors, setEvoErrors] = useState<Record<string, string>>({});

  // New Event Data
  const [eventData, setEventData] = useState({
    titulo: "",
    data: new Date().toISOString().substring(0, 10),
    horarioInicio: "14:00",
    horarioTermino: "15:00"
  });
  const [eventErrors, setEventErrors] = useState<Record<string, string>>({});

  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const theme = THEME_MAP[themeColor];

  // Load patient, evolutions and events
  useEffect(() => {
    fetchPatientData();
  }, [patientId]);

  const fetchPatientData = async () => {
    try {
      setLoading(true);
      // Fetch Patient Info
      const dataPat = await patientService.getPatient(patientId);
      setPatient(dataPat);

      // Fetch patient evolutions
      const dataEv = await patientService.getPatientEvolutions(patientId);
      setEvolutions(dataEv);

      // Fetch patient events
      const dataEvt = await patientService.getPatientEvents(patientId);
      setEvents(dataEvt);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePatient = async () => {
    try {
      await patientService.deletePatient(patientId);
      onBack();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddEvolution = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!evoData.titulo.trim()) errors.titulo = "O título é obrigatório.";
    if (!evoData.data) errors.data = "A data é obrigatória.";
    if (!evoData.descricao.trim()) errors.descricao = "A descrição é obrigatória.";

    if (Object.keys(errors).length > 0) {
      setEvoErrors(errors);
      return;
    }

    try {
      setFormLoading(true);
      const newEvo = await patientService.createPatientEvolution(patientId, evoData);
      setEvolutions(prev => [newEvo, ...prev]);
      setShowEvolutionForm(false);
      setEvoData({
        titulo: "",
        data: new Date().toISOString().substring(0, 10),
        horaInicio: "14:00",
        horaFim: "15:00",
        descricao: ""
      });
      setEvoErrors({});
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!eventData.titulo.trim()) errors.titulo = "O título é obrigatório.";
    if (!eventData.data) errors.data = "A data é obrigatória.";
    if (!eventData.horarioInicio || !eventData.horarioTermino) {
      errors.horario = "Os horários de início e fim são obrigatórios.";
    }

    if (Object.keys(errors).length > 0) {
      setEventErrors(errors);
      return;
    }

    try {
      setFormLoading(true);
      const newEvt = await patientService.createPatientEvent(patientId, eventData);
      setEvents(prev => [newEvt, ...prev]);
      setShowEventForm(false);
      setEventData({
        titulo: "",
        data: new Date().toISOString().substring(0, 10),
        horarioInicio: "14:00",
        horarioTermino: "15:00"
      });
      setEventErrors({});
    } catch (err) {
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className={`animate-spin rounded-full h-10 w-10 border-b-2 ${theme.border} mx-auto mb-3`}></div>
          <p className="text-gray-500 text-xs font-display">Carregando prontuário...</p>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl space-y-4 max-w-lg mx-auto text-center">
        <p className="font-display font-medium">Paciente não foi localizado no banco de dados.</p>
        <button 
          onClick={onBack}
          className="cursor-pointer bg-red-600 hover:bg-red-700 text-white font-semibold text-xs px-4 py-2 rounded-lg"
        >
          Voltar para Lista
        </button>
      </div>
    );
  }

  const age = calculateAge(patient.dataNascimento);

  return (
    <div className="space-y-6">
      
      {/* Top action and back buttons */}
      <div className="flex items-center justify-between">
        <button 
          id="btn-back-to-patients"
          onClick={onBack}
          className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Pacientes
        </button>

        <div className="flex gap-2">
          <button 
            id="btn-edit-patient"
            onClick={() => setShowEditModal(true)}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium transition"
          >
            <Edit className="w-3.5 h-3.5" />
            Editar Cadastro
          </button>
          
          <button 
            id="btn-del-patient-detail"
            onClick={() => setDeleteConfirm(true)}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Excluir Registro
          </button>
        </div>
      </div>

      {/* Patient Main Profile Block */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-3xs flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden relative">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-full ${theme.bg} text-white font-display text-xl font-bold flex items-center justify-center shadow-xs shrink-0`}>
            {patient.nome.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()}
          </div>
          <div className="space-y-1">
            <h2 className="text-xl md:text-2xl font-display font-semibold text-slate-800">{patient.nome}</h2>
            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="font-medium bg-slate-100 px-2.5 py-0.5 rounded-full text-slate-605">
                Idade: {age ? `${age} anos` : "ND"}
              </span>
              <span className="bg-slate-100 px-2.5 py-0.5 rounded-full text-slate-605">
                Nasc: {formatDateBR(patient.dataNascimento)}
              </span>
              <span className="bg-indigo-50 text-indigo-700 font-semibold px-2.5 py-0.5 rounded-full text-[10px] tracking-wider uppercase">
                Origem: {patient.origem || "Indicação"}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Contacts Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 border-t md:border-t-0 md:border-l border-slate-105 pt-4 md:pt-0 md:pl-6 text-xs text-slate-500">
          {patient.telefone && (
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{patient.telefone}</span>
            </div>
          )}
          {patient.email && (
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{patient.email}</span>
            </div>
          )}
          {patient.cpf && (
            <div className="flex items-center gap-2">
              <FileBadge className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>CPF: {patient.cpf}</span>
            </div>
          )}
          {patient.profissao && (
            <div className="flex items-center gap-2">
              <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{patient.profissao}</span>
            </div>
          )}
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-slate-200 flex gap-6">
        <button 
          id="tab-btn-evolutions"
          onClick={() => setActiveTab("evolutions")}
          className={`cursor-pointer pb-3 text-sm font-display font-semibold relative transition ${
            activeTab === "evolutions" ? `${theme.text}` : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Evoluções & Prontuário ({evolutions.length})
          {activeTab === "evolutions" && (
            <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${theme.bg} rounded-full`} />
          )}
        </button>

        <button 
          id="tab-btn-events"
          onClick={() => setActiveTab("events")}
          className={`cursor-pointer pb-3 text-sm font-display font-semibold relative transition ${
            activeTab === "events" ? `${theme.text}` : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Consultas & Agenda ({events.length})
          {activeTab === "events" && (
            <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${theme.bg} rounded-full`} />
          )}
        </button>

        <button 
          id="tab-btn-info"
          onClick={() => setActiveTab("info")}
          className={`cursor-pointer pb-3 text-sm font-display font-semibold relative transition ${
            activeTab === "info" ? `${theme.text}` : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Ficha Cadastral Completa
          {activeTab === "info" && (
            <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${theme.bg} rounded-full`} />
          )}
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "evolutions" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-slate-800 text-lg flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-indigo-500" />
              Histórico de Evoluções Clínicas
            </h3>

            {!showEvolutionForm && (
              <button 
                id="btn-open-evolution-form"
                onClick={() => setShowEvolutionForm(true)}
                className={`cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white ${theme.bg} ${theme.hover} transition`}
              >
                <Plus className="w-4 h-4" />
                Registrar Evolução
              </button>
            )}
          </div>

          {/* New Evolution Form */}
          {showEvolutionForm && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-50 rounded-xl border border-slate-205 p-5 space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-205/60">
                <h4 className="font-display font-bold text-slate-705 text-sm flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-slate-400" />
                  Nova Evolução / Registro Técnico
                </h4>
                <button 
                  id="btn-close-evolution-form"
                  onClick={() => setShowEvolutionForm(false)}
                  className="p-1 rounded-md text-slate-400 hover:bg-slate-200/60 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddEvolution} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  
                  {/* Título */}
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-medium text-slate-500">Título / Queixa Principal</label>
                    <input 
                      id="evo-input-title"
                      value={evoData.titulo}
                      onChange={(e) => setEvoData(p => ({ ...p, titulo: e.target.value }))}
                      placeholder="Ex: Sessão 4: Regulação emocional e estresse"
                      className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
                    />
                    {evoErrors.titulo && <p className="text-red-500 text-[10px]">{evoErrors.titulo}</p>}
                  </div>

                  {/* Data */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Data do Atendimento</label>
                    <input 
                      type="date"
                      id="evo-input-date"
                      value={evoData.data}
                      onChange={(e) => setEvoData(p => ({ ...p, data: e.target.value }))}
                      className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-sm focus:outline-hidden transition"
                    />
                    {evoErrors.data && <p className="text-red-500 text-[10px]">{evoErrors.data}</p>}
                  </div>

                  {/* Horários */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-medium text-slate-400 uppercase">Início</label>
                      <input 
                        type="time"
                        id="evo-input-time-start"
                        value={evoData.horaInicio}
                        onChange={(e) => setEvoData(p => ({ ...p, horaInicio: e.target.value }))}
                        className="w-full text-slate-700 bg-white border border-slate-200 px-2 py-1 rounded-lg text-xs focus:outline-hidden"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-medium text-slate-400 uppercase">Fim</label>
                      <input 
                        type="time"
                        id="evo-input-time-end"
                        value={evoData.horaFim}
                        onChange={(e) => setEvoData(p => ({ ...p, horaFim: e.target.value }))}
                        className="w-full text-slate-700 bg-white border border-slate-200 px-2 py-1 rounded-lg text-xs focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                {/* Descrição */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">Relato Clínico da Sessão / Evolução</label>
                  <textarea 
                    id="evo-input-desc"
                    value={evoData.descricao}
                    onChange={(e) => setEvoData(p => ({ ...p, descricao: e.target.value }))}
                    placeholder="Descreva as percepções clínicas, respostas comportamentais, exercícios desenvolvidos ou ajustes técnicos efetuados..."
                    rows={4}
                    className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition font-sans"
                  />
                  {evoErrors.descricao && <p className="text-red-500 text-[10px]">{evoErrors.descricao}</p>}
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button 
                    type="button"
                    onClick={() => setShowEvolutionForm(false)}
                    className="cursor-pointer px-4 py-2 text-xs font-semibold text-slate-505 hover:bg-slate-200 rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    id="evo-btn-submit"
                    disabled={formLoading}
                    className={`cursor-pointer px-4 py-2 text-xs font-semibold text-white ${theme.bg} ${theme.hover} rounded-lg transition-all`}
                  >
                    {formLoading ? "Gravando..." : "Gravar Prontuário"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* List historical evolutions */}
          <div className="space-y-3">
            {evolutions.length === 0 ? (
              <div className="bg-white rounded-xl border border-dashed border-slate-200 p-12 text-center">
                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h4 className="font-display font-medium text-slate-700 text-sm">Sem evoluções registradas</h4>
                <p className="text-slate-400 text-xs mt-1 max-w-xs mx-auto">
                  Este paciente ainda não possui evoluções ou notas de prontuário. Clique em "Registrar Evolução" para inaugurar o prontuário clínico.
                </p>
              </div>
            ) : (
              evolutions.map((evo) => (
                <div key={evo.id} className="bg-white rounded-xl border border-slate-100 p-5 shadow-3xs hover:border-slate-200 transition space-y-3">
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div className="space-y-1">
                      <h4 className="font-display font-bold text-slate-800 text-sm md:text-base">
                        {evo.titulo}
                      </h4>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDateBR(evo.data)}
                        {(evo.horaInicio && evo.horaFim) && (
                          <span className="flex items-center gap-1 text-slate-400 bg-slate-55 px-2 py-0.5 rounded border border-slate-100">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {evo.horaInicio} - {evo.horaFim}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-slate-650 text-sm leading-relaxed whitespace-pre-wrap pl-3 border-l-2 border-slate-100">
                    {evo.descricao}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "events" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-slate-800 text-lg flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-teal-500" />
              Agenda de Consultas (Eventos)
            </h3>

            {!showEventForm && (
              <button 
                id="btn-open-event-form"
                onClick={() => setShowEventForm(true)}
                className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-xs font-semibold text-white rounded-lg transition"
              >
                <Plus className="w-4 h-4" />
                Agendar Nova Consulta
              </button>
            )}
          </div>

          {/* New Event Form */}
          {showEventForm && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-teal-[1px]/10 bg-teal-50 rounded-xl border border-teal-100 p-5 space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-teal-100">
                <h4 className="font-display font-bold text-teal-800 text-sm flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-teal-600" />
                  Agendar Evento de Atendimento
                </h4>
                <button 
                  id="btn-close-event-form"
                  onClick={() => setShowEventForm(false)}
                  className="p-1 rounded-md text-teal-400 hover:bg-teal-100 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddEvent} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  
                  {/* Título */}
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-medium text-teal-800">Título / Tipo de Consulta <span className="text-red-500">*</span></label>
                    <input 
                      id="event-input-title"
                      value={eventData.titulo}
                      onChange={(e) => setEventData(p => ({ ...p, titulo: e.target.value }))}
                      placeholder="Ex: Primeira Consulta de Anamnese"
                      required
                      className="w-full text-slate-700 bg-white border border-teal-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden focus:border-teal-400 transition"
                    />
                    {eventErrors.titulo && <p className="text-red-500 text-[10px]">{eventErrors.titulo}</p>}
                  </div>

                  {/* Data */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-teal-805">Data do Evento <span className="text-red-500">*</span></label>
                    <input 
                      type="date"
                      id="event-input-date"
                      value={eventData.data}
                      onChange={(e) => setEventData(p => ({ ...p, data: e.target.value }))}
                      required
                      className="w-full text-slate-700 bg-white border border-teal-200 px-3 py-1.5 rounded-lg text-sm focus:outline-hidden focus:border-teal-400 transition"
                    />
                    {eventErrors.data && <p className="text-red-500 text-[10px]">{eventErrors.data}</p>}
                  </div>

                  {/* Horários */}
                  <div className="grid grid-cols-2 gap-2 col-span-1">
                    <div className="space-y-1">
                      <label className="text-[10px] font-medium text-teal-700 uppercase">A partir de</label>
                      <input 
                        type="time"
                        id="event-input-time-start"
                        value={eventData.horarioInicio}
                        onChange={(e) => setEventData(p => ({ ...p, horarioInicio: e.target.value }))}
                        className="w-full text-slate-700 bg-white border border-teal-200 px-2 py-1 rounded-lg text-xs focus:outline-hidden focus:border-teal-400"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-medium text-teal-700 uppercase">Até às</label>
                      <input 
                        type="time"
                        id="event-input-time-end"
                        value={eventData.horarioTermino}
                        onChange={(e) => setEventData(p => ({ ...p, horarioTermino: e.target.value }))}
                        className="w-full text-slate-700 bg-white border border-teal-200 px-2 py-1 rounded-lg text-xs focus:outline-hidden focus:border-teal-400"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button 
                    type="button"
                    onClick={() => setShowEventForm(false)}
                    className="cursor-pointer px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-teal-100 rounded-lg"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    id="event-btn-submit"
                    disabled={formLoading}
                    className="cursor-pointer px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-all"
                  >
                    {formLoading ? "Agendando..." : "Confirmar Agendamento"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* List Events / Consultas */}
          <div className="space-y-3">
            {events.length === 0 ? (
              <div className="bg-white rounded-xl border border-dashed border-slate-200 p-12 text-center">
                <CalendarDays className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h4 className="font-display font-medium text-slate-700 text-sm">Sem consultas registradas</h4>
                <p className="text-slate-400 text-xs mt-1 max-w-xs mx-auto">
                  Não há compromissos na agenda para este paciente. Clique em "Agendar Nova Consulta" para estruturar a próxima data de atendimento.
                </p>
              </div>
            ) : (
              events.map((evt) => {
                const todayStr = new Date().toISOString().substring(0, 10);
                const isPast = evt.data < todayStr;
                const isToday = evt.data === todayStr;

                return (
                  <div 
                    key={evt.id} 
                    className={`flex items-center justify-between p-4 bg-white rounded-xl border transition-all ${
                      isToday 
                        ? "border-emerald-200 bg-emerald-[1px]/10" 
                        : isPast 
                          ? "border-slate-100 opacity-75" 
                          : "border-slate-150"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isToday 
                            ? "bg-emerald-100 text-emerald-800" 
                            : isPast 
                              ? "bg-gray-100 text-gray-500" 
                              : "bg-teal-50 text-teal-705 border border-teal-100"
                        }`}>
                          {isToday ? "Hoje" : isPast ? "Realizada" : "Agendada"}
                        </span>
                        
                        <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-405" />
                          {formatDateBR(evt.data)}
                        </span>

                        <span className="text-xs text-slate-505 font-mono flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                          <Clock className="w-3 h-3 text-slate-405" />
                          {evt.horarioInicio} - {evt.horarioTermino}
                        </span>
                      </div>

                      <h4 className="font-display font-bold text-slate-700 text-sm md:text-base">
                        {evt.titulo}
                      </h4>
                    </div>

                    {isPast && (
                      <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-slate-300" />
                        Histórico
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {activeTab === "info" && (
        <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-6">
          <h3 className="font-display font-bold text-slate-800 text-lg flex items-center gap-2 pb-3 border-b border-slate-150">
            Ficha Eletrônica do Paciente
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-700">
            <div className="space-y-4">
              <div>
                <dt className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Nome completo</dt>
                <dd className="text-base font-medium text-slate-800 mt-1">{patient.nome}</dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Data de nascimento</dt>
                <dd className="text-base font-medium text-slate-800 mt-1">{formatDateBR(patient.dataNascimento)} {age ? `(${age} anos)` : ""}</dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Cadastro de CPF</dt>
                <dd className="text-base font-medium text-slate-800 mt-1 font-mono">{patient.cpf || "Não cadastrado"}</dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Canal de Origem</dt>
                <dd className="text-base font-medium text-slate-800 mt-1">{patient.origem || "Indicação direta"}</dd>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <dt className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Celular / Telefone</dt>
                <dd className="text-base font-medium text-slate-800 mt-1 font-mono">{patient.telefone || "Não cadastrado"}</dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-slate-400 uppercase tracking-widest">E-mail de contato</dt>
                <dd className="text-base font-medium text-slate-800 mt-1">{patient.email || "Não cadastrado"}</dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Profissão / Ocupação</dt>
                <dd className="text-base font-medium text-slate-850 mt-1">{patient.profissao || "Não especificado"}</dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Endereço residencial</dt>
                <dd className="text-base font-medium text-slate-850 mt-1">{patient.endereco || "Não cadastrado"}</dd>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-3xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-800">
              Confirmar Exclusão Total
            </h3>
            <p className="text-slate-500 text-sm">
              Esta ação excluirá permanentemente o prontuário eletrônico de <strong>{patient.nome}</strong>, com todos os seus <strong>agendamentos na agenda</strong> e <strong>histórico de evoluções técnicas</strong>.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button 
                id="btn-confirm-del-cancel"
                onClick={() => setDeleteConfirm(false)}
                className="cursor-pointer px-4 py-2 text-xs font-semibold text-slate-500 bg-slate-50 hover:bg-slate-100 rounded-lg"
              >
                Manter Prontuário
              </button>
              <button 
                id="btn-confirm-del-submit"
                onClick={handleDeletePatient}
                className="cursor-pointer px-4 py-2 text-xs font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg"
              >
                Remover Definitivamente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Patient Modal */}
      {showEditModal && (
        <EditPatient 
          patient={patient}
          themeColor={themeColor}
          onClose={() => setShowEditModal(false)}
          onSuccess={(updated) => {
            setPatient(updated);
            setShowEditModal(false);
          }}
        />
      )}
    </div>
  );
}
