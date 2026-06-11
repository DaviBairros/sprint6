import React, { useState } from "react";
import { X } from "lucide-react";
import { motion } from "motion/react";
import { ThemeColor, THEME_MAP, Patient } from "../../types";
import { formatCPF, formatTelefone } from "../../utils";
import { patientService } from "../../services/api";

interface EditPatientProps {
  patient: Patient;
  themeColor: ThemeColor;
  onClose: () => void;
  onSuccess: (updatedPatient: Patient) => void;
}

export default function EditPatient({ patient, themeColor, onClose, onSuccess }: EditPatientProps) {
  const [editData, setEditData] = useState({
    nome: patient.nome,
    dataNascimento: patient.dataNascimento,
    telefone: patient.telefone || "",
    email: patient.email || "",
    cpf: patient.cpf || "",
    endereco: patient.endereco || "",
    profissao: patient.profissao || "",
    origem: patient.origem || "Indicação direta"
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitLoading, setSubmitLoading] = useState(false);

  const theme = THEME_MAP[themeColor];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Apply masks
    if (name === "cpf") {
      setEditData(prev => ({ ...prev, cpf: formatCPF(value) }));
    } else if (name === "telefone") {
      setEditData(prev => ({ ...prev, telefone: formatTelefone(value) }));
    } else {
      setEditData(prev => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!editData.nome.trim()) {
      newErrors.nome = "O nome é obrigatório.";
    }
    if (!editData.dataNascimento) {
      newErrors.dataNascimento = "A data de nascimento é obrigatória.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEditPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitLoading(true);
      const updated = await patientService.updatePatient(patient.id, editData);
      onSuccess(updated);
    } catch (err: any) {
      console.error(err);
      setErrors({ general: err.message || "Erro ao editar paciente." });
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-3xs overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl w-full max-w-2xl shadow-xl border border-slate-100 overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-display font-semibold text-slate-800 text-base">
            Editar Prontuário Cadastral
          </h3>
          <button 
            id="btn-close-edit-modal"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:bg-slate-200 transition font-semibold"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleEditPatient} className="p-6 space-y-4">
          {errors.general && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs font-medium">
              {errors.general}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Nome */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-medium text-slate-600">
                Nome Completo <span className="text-red-500">*</span>
              </label>
              <input 
                name="nome"
                id="edit-input-nome"
                value={editData.nome}
                onChange={handleInputChange}
                required
                className="w-full text-sm text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg focus:outline-hidden transition"
              />
              {errors.nome && <p className="text-red-500 text-[10px]">{errors.nome}</p>}
            </div>

            {/* Data de Nascimento */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">
                Data de Nascimento <span className="text-red-500">*</span>
              </label>
              <input 
                type="date"
                name="dataNascimento"
                id="edit-input-bdate"
                value={editData.dataNascimento}
                onChange={handleInputChange}
                required
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-sm focus:outline-hidden transition"
              />
              {errors.dataNascimento && <p className="text-red-500 text-[10px]">{errors.dataNascimento}</p>}
            </div>

            {/* Telefone */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Telefone / Celular</label>
              <input 
                name="telefone"
                id="edit-input-phone"
                value={editData.telefone}
                onChange={handleInputChange}
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              />
            </div>

            {/* E-mail */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">E-mail</label>
              <input 
                type="email"
                name="email"
                id="edit-input-email"
                value={editData.email}
                onChange={handleInputChange}
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              />
            </div>

            {/* CPF */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">CPF</label>
              <input 
                name="cpf"
                id="edit-input-cpf"
                value={editData.cpf}
                onChange={handleInputChange}
                maxLength={14}
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              />
            </div>

            {/* Profissão */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Profissão</label>
              <input 
                name="profissao"
                id="edit-input-profession"
                value={editData.profissao}
                onChange={handleInputChange}
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              />
            </div>

            {/* Origem */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Origem / Canal</label>
              <select 
                name="origem"
                id="edit-input-origin"
                value={editData.origem}
                onChange={handleInputChange}
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              >
                {[
                  "Indicação direta",
                  "Instagram",
                  "Pesquisa Google",
                  "Indicação Médica",
                  "Facebook",
                  "Doctoralia",
                  "Outros"
                ].map(org => (
                  <option key={org} value={org}>{org}</option>
                ))}
              </select>
            </div>

            {/* Endereço */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-medium text-slate-600">Endereço Completo</label>
              <input 
                name="endereco"
                id="edit-input-addr"
                value={editData.endereco}
                onChange={handleInputChange}
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
            <button 
              type="button"
              onClick={onClose}
              className="cursor-pointer px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-lg"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              disabled={submitLoading}
              className={`cursor-pointer px-5 py-2 text-sm font-semibold text-white ${theme.bg} ${theme.hover} rounded-lg transition-all shadow-xs disabled:opacity-50`}
            >
              {submitLoading ? "Salvando..." : "Salvar Edições"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
