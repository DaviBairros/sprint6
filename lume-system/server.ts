import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

// Define Database Types
interface Patient {
  id: string;
  nome: string;
  dataNascimento: string;
  telefone: string;
  email: string;
  cpf: string;
  endereco: string;
  profissao: string;
  origem: string;
  criadoEm: string;
}

interface MedicalEvent {
  id: string;
  pacienteId: string;
  pacienteNome: string;
  titulo: string;
  data: string; // YYYY-MM-DD
  horarioInicio: string; // HH:MM
  horarioTermino: string; // HH:MM
  criadoEm: string;
}

interface Evolution {
  id: string;
  pacienteId: string;
  titulo: string;
  data: string; // YYYY-MM-DD
  horaInicio: string; // HH:MM
  horaFim: string; // HH:MM
  descricao: string;
  criadoEm: string;
}

interface AppSettings {
  primaryColor: string; // 'emerald' | 'cyan' | 'indigo' | 'violet' | 'rose' | 'amber'
}

interface DatabaseSchema {
  patients: Patient[];
  events: MedicalEvent[];
  evolutions: Evolution[];
  settings: AppSettings;
}

const DB_FILE = path.join(process.cwd(), "database.json");

// Default initial data for seeding
const getInitialData = (): DatabaseSchema => {
  return {
    patients: [
      {
        id: "p1",
        nome: "Ana Beatriz de Souza",
        dataNascimento: "1994-04-12",
        telefone: "(11) 98765-4321",
        email: "ana.beatriz@email.com",
        cpf: "123.456.789-00",
        endereco: "Av. Paulista, 1000, Bloco B, São Paulo - SP",
        profissao: "Designer de Produto",
        origem: "Indicação direta / Amigo",
        criadoEm: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "p2",
        nome: "Carlos Eduardo Mendes",
        dataNascimento: "1988-08-25",
        telefone: "(21) 99123-4567",
        email: "carlos.mendes@email.com",
        cpf: "987.654.321-11",
        endereco: "Rua Copacabana, 342, Rio de Janeiro - RJ",
        profissao: "Engenheiro de Software",
        origem: "Instagram",
        criadoEm: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "p3",
        nome: "Mariana Costa Pinheiro",
        dataNascimento: "2001-11-03",
        telefone: "(31) 98877-6655",
        email: "mari.pinheiro@email.com",
        cpf: "456.789.123-55",
        endereco: "Rua da Bahia, 55, Belo Horizonte - MG",
        profissao: "Estudante Universitária",
        origem: "Pesquisa Google",
        criadoEm: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "p4",
        nome: "Roberto Alves Fonseca",
        dataNascimento: "1965-01-30",
        telefone: "(11) 97722-3344",
        email: "roberto@fonseca.me",
        cpf: "321.654.987-99",
        endereco: "Alameda Santos, 450, Ap 51, São Paulo - SP",
        profissao: "Empresário aposentado",
        origem: "Indicação Médica",
        criadoEm: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    events: [
      {
        id: "e1",
        pacienteId: "p1",
        pacienteNome: "Ana Beatriz de Souza",
        titulo: "Sessão Semanal de Terapia",
        data: new Date().toISOString().substring(0, 10), // Today
        horarioInicio: "14:00",
        horarioTermino: "15:00",
        criadoEm: new Date().toISOString()
      },
      {
        id: "e2",
        pacienteId: "p2",
        pacienteNome: "Carlos Eduardo Mendes",
        titulo: "Consulta Inicial / Avaliação",
        data: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().substring(0, 10), // Tomorrow
        horarioInicio: "10:30",
        horarioTermino: "11:30",
        criadoEm: new Date().toISOString()
      },
      {
        id: "e3",
        pacienteId: "p3",
        pacienteNome: "Mariana Costa Pinheiro",
        titulo: "Acompanhamento Fisioterápico",
        data: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().substring(0, 10), // In 2 days
        horarioInicio: "16:00",
        horarioTermino: "17:00",
        criadoEm: new Date().toISOString()
      },
      {
        id: "e4",
        pacienteId: "p1",
        pacienteNome: "Ana Beatriz de Souza",
        titulo: "Sessão Continuada",
        data: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10), // 7 days ago
        horarioInicio: "14:00",
        horarioTermino: "15:00",
        criadoEm: new Date().toISOString()
      }
    ],
    evolutions: [
      {
        id: "ev1",
        pacienteId: "p1",
        titulo: "Sessão 3: Ansiedade e Transição de Carreira",
        data: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10),
        horaInicio: "14:00",
        horaFim: "15:00",
        descricao: "A paciente relatou melhora significativa em relação aos episódios de insônia relatados na sessão anterior. Trabalhamos focado na ansiedade provocada pelas novas responsabilidades em seu cargo de designer líder. Identificados pensamentos disfuncionais e traçadas metas comportamentais para a próxima semana.",
        criadoEm: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "ev2",
        pacienteId: "p1",
        titulo: "Sessão 2: Mapeamento de Crenças",
        data: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10),
        horaInicio: "14:00",
        horaFim: "15:00",
        descricao: "Nesta sessão realizamos o mapeamento inicial de crenças nucleares em relação à Autoeficácia. A paciente demonstrou certa autocrítica elevada. Exercício de diário cognitivo proposto.",
        criadoEm: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "ev3",
        pacienteId: "p4",
        titulo: "Reavaliação de Dor Lombar",
        data: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10),
        horaInicio: "09:00",
        horaFim: "10:00",
        descricao: "Paciente apresenta menor queixa álgica na região lombar (escala de dor reduziu de 8 para 3). Realizamos testes de mobilidade articular e alongamento de cadeia posterior. Prescrito exercícios leves para fazer em casa e orientações de postura sentada.",
        criadoEm: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    settings: {
      primaryColor: "indigo"
    }
  };
};

// Database Access Functions
const readDB = (): DatabaseSchema => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const rawData = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(rawData);
    } else {
      const initialData = getInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
      return initialData;
    }
  } catch (error) {
    console.error("Erro ao ler banco de dados JSON:", error);
    return getInitialData();
  }
};

const writeDB = (data: DatabaseSchema) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Erro ao gravar no banco de dados JSON:", error);
  }
};

async function startServer() {
  try {
    const app = express();
    const PORT = 3000;

    app.use(express.json());

    // API: Get App Settings (Cor Principal, etc)
    app.get("/api/settings", (req, res) => {
      const db = readDB();
      res.json(db.settings || { primaryColor: "indigo" });
    });

    // API: Change theme color
    app.post("/api/settings", (req, res) => {
      const { primaryColor } = req.body;
      const db = readDB();
      db.settings = { ...db.settings, primaryColor };
      writeDB(db);
      res.json({ success: true, settings: db.settings });
    });

    // API: Dashboard stats
    app.get("/api/dashboard", (req, res) => {
      const db = readDB();
      const todayStr = new Date().toISOString().substring(0, 10);
      
      const totalPatients = db.patients.length;
      const totalEvents = db.events.length;
      const totalEvolutions = db.evolutions.length;

      // Upcoming events (today and future)
      const upcomingEvents = db.events
        .filter(e => e.data >= todayStr)
        .sort((a, b) => `${a.data} ${a.horarioInicio}`.localeCompare(`${b.data} ${b.horarioInicio}`));

      // Events today
      const eventsTodayCount = db.events.filter(e => e.data === todayStr).length;

      // Origins breakdown
      const origins: Record<string, number> = {};
      db.patients.forEach(p => {
        const orig = p.origem || "Não Informado";
        origins[orig] = (origins[orig] || 0) + 1;
      });

      const originsBreakdown = Object.entries(origins).map(([name, count]) => ({
        name,
        value: count,
      }));

      // Monthly patient additions (simple mock month mapping based on criadoEm list)
      const monthlyAdditions: Record<string, number> = {};
      db.patients.forEach(p => {
        try {
          const month = new Date(p.criadoEm).toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
          monthlyAdditions[month] = (monthlyAdditions[month] || 0) + 1;
        } catch (err) {
          monthlyAdditions["Outros"] = (monthlyAdditions["Outros"] || 0) + 1;
        }
      });

      const patientGrowth = Object.entries(monthlyAdditions).map(([name, count]) => ({
        name,
        count
      }));

      res.json({
        totalPatients,
        totalEvents,
        totalEvolutions,
        eventsTodayCount,
        upcomingEvents: upcomingEvents.slice(0, 5), // Next 5 appointments
        originsBreakdown,
        patientGrowth
      });
    });

    // API: Get all patients with filters
    app.get("/api/patients", (req, res) => {
      const { s, origin } = req.query;
      const db = readDB();
      let results = db.patients;

      if (s && typeof s === "string") {
        const query = s.toLowerCase().trim();
        results = results.filter(p => 
          p.nome.toLowerCase().includes(query) || 
          (p.cpf && p.cpf.includes(query)) ||
          (p.email && p.email.toLowerCase().includes(query))
        );
      }

      if (origin && typeof origin === "string" && origin !== "Todos") {
        results = results.filter(p => p.origem === origin);
      }

      // Return patients sorted by name
      results.sort((a, b) => a.nome.localeCompare(b.nome));

      res.json(results);
    });

    // API: Get single patient details
    app.get("/api/patients/:id", (req, res) => {
      const { id } = req.params;
      const db = readDB();
      const patient = db.patients.find(p => p.id === id);
      if (!patient) {
        return res.status(404).json({ error: "Paciente não encontrado" });
      }
      res.json(patient);
    });

    // API: Create new patient
    app.post("/api/patients", (req, res) => {
      const { nome, dataNascimento, telefone, email, cpf, endereco, profissao, origem } = req.body;
      
      // Validate required fields
      if (!nome || !nome.trim()) {
        return res.status(400).json({ error: "O campo Nome é obrigatório." });
      }
      if (!dataNascimento) {
        return res.status(400).json({ error: "O campo Data de nascimento é obrigatório." });
      }

      const db = readDB();

      const newPatient: Patient = {
        id: "p_" + Date.now().toString(36),
        nome: nome.trim(),
        dataNascimento,
        telefone: telefone ? telefone.trim() : "",
        email: email ? email.trim() : "",
        cpf: cpf ? cpf.trim() : "",
        endereco: endereco ? endereco.trim() : "",
        profissao: profissao ? profissao.trim() : "",
        origem: origem ? origem.trim() : "Indicação",
        criadoEm: new Date().toISOString()
      };

      db.patients.push(newPatient);
      writeDB(db);
      res.status(201).json(newPatient);
    });

    // API: Patch/Update patient
    app.patch("/api/patients/:id", (req, res) => {
      const { id } = req.params;
      const { nome, dataNascimento, telefone, email, cpf, endereco, profissao, origem } = req.body;

      const db = readDB();
      const patientIndex = db.patients.findIndex(p => p.id === id);
      if (patientIndex === -1) {
        return res.status(404).json({ error: "Paciente não encontrado." });
      }

      // Validate required fields if updated
      if (nome !== undefined && (!nome || !nome.trim())) {
        return res.status(400).json({ error: "O campo Nome é obrigatório." });
      }
      if (dataNascimento !== undefined && !dataNascimento) {
        return res.status(400).json({ error: "O campo Data de nascimento é obrigatório." });
      }

      const updatedPatient = {
        ...db.patients[patientIndex],
        ...(nome && { nome: nome.trim() }),
        ...(dataNascimento && { dataNascimento }),
        ...(telefone !== undefined && { telefone: telefone.trim() }),
        ...(email !== undefined && { email: email.trim() }),
        ...(cpf !== undefined && { cpf: cpf.trim() }),
        ...(endereco !== undefined && { endereco: endereco.trim() }),
        ...(profissao !== undefined && { profissao: profissao.trim() }),
        ...(origem !== undefined && { origem: origem.trim() })
      };

      db.patients[patientIndex] = updatedPatient;

      // Update patient name on all associated events for list consistency
      db.events = db.events.map(ev => {
        if (ev.pacienteId === id) {
          return { ...ev, pacienteNome: updatedPatient.nome };
        }
        return ev;
      });

      writeDB(db);
      res.json(updatedPatient);
    });

    // API: Delete patient & cascade delete historical records
    app.delete("/api/patients/:id", (req, res) => {
      const { id } = req.params;
      let db = readDB();
      
      const exists = db.patients.some(p => p.id === id);
      if (!exists) {
        return res.status(404).json({ error: "Paciente não encontrado." });
      }

      db.patients = db.patients.filter(p => p.id !== id);
      db.events = db.events.filter(e => e.pacienteId !== id);
      db.evolutions = db.evolutions.filter(ev => ev.pacienteId !== id);

      writeDB(db);
      res.json({ success: true, message: "Paciente e todos os dados associados deletados com sucesso." });
    });

    // API: Get events for a specific patient
    app.get("/api/patients/:id/events", (req, res) => {
      const { id } = req.params;
      const db = readDB();
      const patientEvents = db.events.filter(e => e.pacienteId === id);
      
      // Sort chronological descending
      patientEvents.sort((a, b) => `${b.data} ${b.horarioInicio}`.localeCompare(`${a.data} ${a.horarioInicio}`));
      res.json(patientEvents);
    });

    // API: Create event for a patient
    app.post("/api/patients/:id/events", (req, res) => {
      const { id } = req.params;
      const { titulo, data, horarioInicio, horarioTermino } = req.body;

      if (!titulo || !titulo.trim()) {
        return res.status(400).json({ error: "O título da consulta é obrigatório." });
      }
      if (!data) {
        return res.status(400).json({ error: "A data da consulta é obrigatória." });
      }
      if (!horarioInicio || !horarioTermino) {
        return res.status(400).json({ error: "Os horários de início e término são obrigatórios." });
      }

      const db = readDB();
      const patient = db.patients.find(p => p.id === id);
      if (!patient) {
        return res.status(404).json({ error: "Paciente não existe." });
      }

      const newEvent: MedicalEvent = {
        id: "e_" + Date.now().toString(36),
        pacienteId: id,
        pacienteNome: patient.nome,
        titulo: titulo.trim(),
        data,
        horarioInicio,
        horarioTermino,
        criadoEm: new Date().toISOString()
      };

      db.events.push(newEvent);
      writeDB(db);
      res.status(201).json(newEvent);
    });

    // API: Get evolutions for a specific patient
    app.get("/api/patients/:id/evolutions", (req, res) => {
      const { id } = req.params;
      const db = readDB();
      
      const results = db.evolutions.filter(ev => ev.pacienteId === id);
      // Sort by chronological descending (most recent first)
      results.sort((a, b) => `${b.data} ${b.horaInicio}`.localeCompare(`${a.data} ${a.horaInicio}`));
      res.json(results);
    });

    // API: Create evolution for a patient
    app.post("/api/patients/:id/evolutions", (req, res) => {
      const { id } = req.params;
      const { titulo, data, horaInicio, horaFim, descricao } = req.body;

      if (!titulo || !titulo.trim()) {
        return res.status(400).json({ error: "O título da evolução/prontuário é obrigatório." });
      }
      if (!data) {
        return res.status(400).json({ error: "A data da evolução é obrigatória." });
      }
      if (!descricao || !descricao.trim()) {
        return res.status(400).json({ error: "A descrição do prontuário é obrigatória." });
      }

      const db = readDB();
      const patient = db.patients.find(p => p.id === id);
      if (!patient) {
        return res.status(404).json({ error: "Paciente não existe." });
      }

      const newEvolution: Evolution = {
        id: "ev_" + Date.now().toString(36),
        pacienteId: id,
        titulo: titulo.trim(),
        data,
        horaInicio: horaInicio || "00:00",
        horaFim: horaFim || "00:00",
        descricao: descricao.trim(),
        criadoEm: new Date().toISOString()
      };

      db.evolutions.push(newEvolution);
      writeDB(db);
      res.status(201).json(newEvolution);
    });

    // API: Get all events (Global calendar lists)
    app.get("/api/events", (req, res) => {
      const db = readDB();
      // Sort chronological ascending
      const events = db.events.sort((a, b) => `${a.data} ${a.horarioInicio}`.localeCompare(`${b.data} ${b.horarioInicio}`));
      res.json(events);
    });

    // API: Seed mock database command
    app.post("/api/seed/reset", (req, res) => {
      const initialData = getInitialData();
      writeDB(initialData);
      res.json({ success: true, message: "Banco de dados reiniciado para dados de teste originais." });
    });

    // Vite middleware for development
    if (process.env.NODE_ENV !== "production") {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), "dist");
      app.use(express.static(distPath));
      app.get("*all", (req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
  } catch (err: any) {
    console.error("CRITICAL STARTUP ERROR:", err);
    fs.writeFileSync(path.join(process.cwd(), "startup-error.txt"), String(err.stack || err));
  }
}

startServer();
