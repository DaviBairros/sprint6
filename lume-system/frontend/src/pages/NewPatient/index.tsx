import React, { useState } from "react";
import { UserPlus, X } from "lucide-react";
import { motion } from "motion/react";
import { ThemeColor, THEME_MAP } from "../../types";
import { formatCPF, formatTelefone } from "../../utils";
import { patientService } from "../../services/api";

interface NewPatientProps {
  themeColor: ThemeColor;
  onClose: () => void;
  onSuccess: (newPatient: any) => void;
}

export default function NewPatient({ themeColor, onClose, onSuccess }: NewPatientProps) {
  const [formData, setFormData] = useState({
    nome: "",
    dataNascimento: "",
    telefone: "",
    email: "",
    cpf: "",
    endereco: "",
    profissao: "",
    origem: "Indicação direta"
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitLoading, setSubmitLoading] = useState(false);

  const theme = THEME_MAP[themeColor];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Apply masks
    if (name === "cpf") {
      setFormData(prev => ({ ...prev, cpf: formatCPF(value) }));
    } else if (name === "telefone") {
      setFormData(prev => ({ ...prev, telefone: formatTelefone(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    // Clear error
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
    if (!formData.nome.trim()) {
      newErrors.nome = "O nome completo do paciente é obrigatório.";
    }
    if (!formData.dataNascimento) {
      newErrors.dataNascimento = "A data de nascimento é obrigatória.";
    } else {
      const bDate = new Date(formData.dataNascimento);
      if (bDate > new Date()) {
        newErrors.dataNascimento = "A data de nascimento não pode ser no futuro.";
      }
    }
    
    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Insira um endereço de e-mail válido.";
    }

    if (formData.cpf.trim() && formData.cpf.replace(/\D/g, "").length !== 11) {
      newErrors.cpf = "O CPF deve conter 11 dígitos.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitLoading(true);
      const newPatient = await patientService.createPatient(formData);
      onSuccess(newPatient);
    } catch (err: any) {
      console.error(err);
      setErrors({ general: err.message || "Erro ao salvar paciente." });
    } finally {
      setSubmitLoading(false);
    }
  };

  const uniqueOrigins = [
    "Indicação direta",
    "Instagram",
    "Pesquisa Google",
    "Indicação Médica",
    "Facebook",
    "Doctoralia",
    "Outros"
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl w-full max-w-2xl shadow-xl border border-slate-100 overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-md ${theme.lightBg} ${theme.lightText}`}>
              <UserPlus className="w-4 h-4" />
            </div>
            <h3 className="font-display font-semibold text-slate-800 text-base">
              Cadastrar Novo Paciente
            </h3>
          </div>
          <button 
            id="btn-close-add-modal"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:bg-gray-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleAddPatient} className="p-6 space-y-4">
          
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
                id="input-add-name"
                value={formData.nome}
                onChange={handleInputChange}
                placeholder="Ex: Ana Beatriz Silva"
                required
                className={`w-full text-sm text-slate-700 bg-white border ${errors.nome ? 'border-red-400 focus:border-red-400' : 'border-slate-200 focus:border-slate-300'} px-3 py-2 rounded-lg focus:outline-hidden transition`}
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
                id="input-add-bdate"
                value={formData.dataNascimento}
                onChange={handleInputChange}
                required
                className={`w-full text-slate-700 bg-white border ${errors.dataNascimento ? 'border-red-400 focus:border-red-400' : 'border-slate-200 focus:border-slate-300'} px-3 py-1.5 rounded-lg text-sm focus:outline-hidden transition`}
              />
              {errors.dataNascimento && <p className="text-red-500 text-[10px]">{errors.dataNascimento}</p>}
            </div>

            {/* Telefone */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Telefone / Celular</label>
              <input 
                name="telefone"
                id="input-add-phone"
                value={formData.telefone}
                onChange={handleInputChange}
                placeholder="(11) 99999-9999"
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              />
            </div>

            {/* E-mail */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">E-mail</label>
              <input 
                type="email"
                name="email"
                id="input-add-email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="user@example.com"
                className={`w-full text-slate-700 bg-white border ${errors.email ? 'border-red-400' : 'border-slate-200'} px-3 py-2 rounded-lg text-sm focus:outline-hidden transition`}
              />
              {errors.email && <p className="text-red-500 text-[10px]">{errors.email}</p>}
            </div>

            {/* CPF */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">CPF</label>
              <input 
                name="cpf"
                id="input-add-cpf"
                value={formData.cpf}
                onChange={handleInputChange}
                placeholder="000.000.000-00"
                maxLength={14}
                className={`w-full text-slate-700 bg-white border ${errors.cpf ? 'border-red-400' : 'border-slate-200'} px-3 py-2 rounded-lg text-sm focus:outline-hidden transition`}
              />
              {errors.cpf && <p className="text-red-500 text-[10px]">{errors.cpf}</p>}
            </div>

            {/* Profissão */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Profissão</label>
              <input 
                name="profissao"
                id="input-add-profession"
                value={formData.profissao}
                onChange={handleInputChange}
                placeholder="Ex: Arquiteto, Professor"
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              />
            </div>

            {/* Origem */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Origem / Canal</label>
              <select 
                name="origem"
                id="input-add-origin"
                value={formData.origem}
                onChange={handleInputChange}
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              >
                {uniqueOrigins.map(org => (
                  <option key={org} value={org}>{org}</option>
                ))}
              </select>
            </div>

            {/* Endereço */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-medium text-slate-600">Endereço Completo</label>
              <input 
                name="endereco"
                id="input-add-addr"
                value={formData.endereco}
                onChange={handleInputChange}
                placeholder="Rua, número, complemento, cidade e estado"
                className="w-full text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm focus:outline-hidden transition"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
            <button 
              type="button"
              id="btn-add-modal-cancel"
              onClick={onClose}
              className="cursor-pointer px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-lg"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              id="btn-add-modal-submit"
              disabled={submitLoading}
              className={`cursor-pointer px-5 py-2 text-sm font-semibold text-white ${theme.bg} ${theme.hover} rounded-lg transition-all shadow-xs disabled:opacity-50`}
            >
              {submitLoading ? "Salvando..." : "Cadastrar Paciente"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
