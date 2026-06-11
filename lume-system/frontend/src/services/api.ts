import { Patient, MedicalEvent, Evolution, DashboardStats, AppSettings } from "../types";

export const patientService = {
  async getSettings(): Promise<AppSettings> {
    const res = await fetch("/api/settings");
    if (!res.ok) throw new Error("Erro ao obter configurações");
    return res.json();
  },

  async updateSettings(primaryColor: string): Promise<{ success: boolean; settings: AppSettings }> {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ primaryColor })
    });
    if (!res.ok) throw new Error("Erro ao atualizar configurações");
    return res.json();
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const res = await fetch("/api/dashboard");
    if (!res.ok) throw new Error("Erro ao carregar estatísticas");
    return res.json();
  },

  async getPatients(search?: string, origin?: string): Promise<Patient[]> {
    const queryParams = new URLSearchParams();
    if (search) queryParams.append("s", search);
    if (origin && origin !== "Todos") queryParams.append("origin", origin);

    const res = await fetch(`/api/patients?${queryParams.toString()}`);
    if (!res.ok) throw new Error("Erro ao listar pacientes");
    return res.json();
  },

  async getPatient(id: string): Promise<Patient> {
    const res = await fetch(`/api/patients/${id}`);
    if (!res.ok) throw new Error("Paciente não encontrado");
    return res.json();
  },

  async createPatient(data: Omit<Patient, "id" | "criadoEm">): Promise<Patient> {
    const res = await fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Erro ao criar paciente");
    }
    return res.json();
  },

  async updatePatient(id: string, data: Partial<Omit<Patient, "id" | "criadoEm">>): Promise<Patient> {
    const res = await fetch(`/api/patients/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Erro ao editar paciente");
    }
    return res.json();
  },

  async deletePatient(id: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`/api/patients/${id}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error("Erro ao deletar paciente");
    return res.json();
  },

  async getPatientEvents(id: string): Promise<MedicalEvent[]> {
    const res = await fetch(`/api/patients/${id}/events`);
    if (!res.ok) throw new Error("Erro ao listar eventos do paciente");
    return res.json();
  },

  async createPatientEvent(id: string, event: Omit<MedicalEvent, "id" | "pacienteId" | "pacienteNome" | "criadoEm">): Promise<MedicalEvent> {
    const res = await fetch(`/api/patients/${id}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Erro ao agendar consulta");
    }
    return res.json();
  },

  async getPatientEvolutions(id: string): Promise<Evolution[]> {
    const res = await fetch(`/api/patients/${id}/evolutions`);
    if (!res.ok) throw new Error("Erro ao obter evoluções");
    return res.json();
  },

  async createPatientEvolution(id: string, evolution: Omit<Evolution, "id" | "pacienteId" | "criadoEm">): Promise<Evolution> {
    const res = await fetch(`/api/patients/${id}/evolutions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(evolution)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Erro ao criar evolução");
    }
    return res.json();
  },

  async getAllEvents(): Promise<MedicalEvent[]> {
    const res = await fetch("/api/events");
    if (!res.ok) throw new Error("Erro ao obter todos os eventos");
    return res.json();
  },

  async resetDatabase(): Promise<{ success: boolean; message: string }> {
    const res = await fetch("/api/seed/reset", {
      method: "POST"
    });
    if (!res.ok) throw new Error("Erro ao reinicializar o banco de dados");
    return res.json();
  }
};
