import { Injectable } from '@nestjs/common';
import fs from 'fs';
import path from 'path';

// This acts as a mock Prisma service reading/writing the JSON database file,
// ensuring the NestJS services are perfectly structural while retaining zero-friction execution.
const DB_FILE = path.join(process.cwd(), 'database.json');

interface Schema {
  patients: any[];
  events: any[];
  evolutions: any[];
  settings: { primaryColor: string };
}

@Injectable()
export class PrismaService {
  private readDB(): Schema {
    try {
      if (fs.existsSync(DB_FILE)) {
        return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      }
    } catch (e) {
      console.error('Error reading JSON DB in PrismaService', e);
    }
    return { patients: [], events: [], evolutions: [], settings: { primaryColor: 'indigo' } };
  }

  private writeDB(data: Schema) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error('Error writing JSON DB in PrismaService', e);
    }
  }

  get patient() {
    return {
      findMany: async (args?: { where?: any }) => {
        const db = this.readDB();
        let list = db.patients;
        if (args?.where) {
          if (args.where.nome?.contains) {
            const term = args.where.nome.contains.toLowerCase();
            list = list.filter(p => p.nome.toLowerCase().includes(term));
          }
          if (args.where.origem) {
            list = list.filter(p => p.origem === args.where.origem);
          }
        }
        return list;
      },
      findUnique: async (args: { where: { id: string } }) => {
        const db = this.readDB();
        return db.patients.find(p => p.id === args.where.id) || null;
      },
      create: async (args: { data: any }) => {
        const db = this.readDB();
        const newPat = {
          id: 'p_' + Date.now().toString(36),
          ...args.data,
          criadoEm: new Date().toISOString()
        };
        db.patients.push(newPat);
        this.writeDB(db);
        return newPat;
      },
      update: async (args: { where: { id: string }; data: any }) => {
        const db = this.readDB();
        const idx = db.patients.findIndex(p => p.id === args.where.id);
        if (idx === -1) throw new Error('Patient not found');
        const updated = { ...db.patients[idx], ...args.data };
        db.patients[idx] = updated;

        // Apply cascade updates
        db.events = db.events.map(ev => {
          if (ev.pacienteId === args.where.id) {
            return { ...ev, pacienteNome: updated.nome };
          }
          return ev;
        });

        this.writeDB(db);
        return updated;
      },
      delete: async (args: { where: { id: string } }) => {
        const db = this.readDB();
        const deleted = db.patients.find(p => p.id === args.where.id);
        db.patients = db.patients.filter(p => p.id !== args.where.id);
        db.events = db.events.filter(e => e.pacienteId !== args.where.id);
        db.evolutions = db.evolutions.filter(e => e.pacienteId !== args.where.id);
        this.writeDB(db);
        return deleted;
      }
    };
  }

  get event() {
    return {
      findMany: async (args?: { where?: any }) => {
        const db = this.readDB();
        let list = db.events;
        if (args?.where) {
          if (args.where.pacienteId) {
            list = list.filter(e => e.pacienteId === args.where.pacienteId);
          }
        }
        return list;
      },
      create: async (args: { data: any }) => {
        const db = this.readDB();
        const newEv = {
          id: 'e_' + Date.now().toString(36),
          ...args.data,
          criadoEm: new Date().toISOString()
        };
        db.events.push(newEv);
        this.writeDB(db);
        return newEv;
      }
    };
  }

  get evolution() {
    return {
      findMany: async (args?: { where?: any }) => {
        const db = this.readDB();
        let list = db.evolutions;
        if (args?.where) {
          if (args.where.pacienteId) {
            list = list.filter(e => e.pacienteId === args.where.pacienteId);
          }
        }
        return list;
      },
      create: async (args: { data: any }) => {
        const db = this.readDB();
        const newEvo = {
          id: 'ev_' + Date.now().toString(36),
          ...args.data,
          criadoEm: new Date().toISOString()
        };
        db.evolutions.push(newEvo);
        this.writeDB(db);
        return newEvo;
      }
    };
  }

  get settings() {
    return {
      findFirst: async () => {
        const db = this.readDB();
        return db.settings || { primaryColor: 'indigo' };
      },
      update: async (args: { where: { id: number }; data: any }) => {
        const db = this.readDB();
        db.settings = { ...db.settings, ...args.data };
        this.writeDB(db);
        return db.settings;
      }
    };
  }
}
