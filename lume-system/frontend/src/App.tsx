import { useState, useEffect } from "react";
import { 
  Users, 
  CalendarDays, 
  Sliders, 
  LayoutDashboard, 
  ChevronLeft, 
  ChevronRight,
  Menu,
  HeartPulse,
  User,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Dashboard from "./components/Dashboard";
import Patients from "./pages/Patients";
import PatientDetails from "./pages/PatientDetails";
import GlobalAgenda from "./components/GlobalAgenda";
import Settings from "./components/Settings";
import { ThemeColor, THEME_MAP } from "./types";
import { patientService } from "./services/api";

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>("dashboard");
  const [pageParams, setPageParams] = useState<any>(null);
  const [themeColor, setThemeColor] = useState<ThemeColor>("indigo");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [patientCount, setPatientCount] = useState(0);

  const theme = THEME_MAP[themeColor];

  // Load configured color settings and patient totals on mount
  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const settings = await patientService.getSettings();
      if (settings.primaryColor) {
        setThemeColor(settings.primaryColor);
      }
      // Quick fetch patient catalog count
      const patients = await patientService.getPatients();
      setPatientCount(patients.length);
    } catch (err) {
      console.error("Erro ao ler configurações:", err);
    }
  };

  const handleColorChange = async (color: ThemeColor) => {
    setThemeColor(color);
    try {
      await patientService.updateSettings(color);
    } catch (err) {
      console.error(err);
    }
  };

  const navigate = (page: string, params: any = null) => {
    setCurrentPage(page);
    setPageParams(params);
    // Auto-scroll to top of page
    window.scrollTo({ top: 0, behavior: "smooth" });
    setMobileMenuOpen(false);
    
    // Refresh global patient catalog count
    fetchConfig();
  };

  const handleOpenAddPatientModal = () => {
    setCurrentPage("patients");
    setPageParams({ openAddModal: true });
    setMobileMenuOpen(false);
  };

  // Nav menu items definition
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "patients", label: "Pacientes", icon: Users, badge: patientCount > 0 ? patientCount : undefined },
    { id: "agenda", label: "Agenda Global", icon: CalendarDays },
    { id: "settings", label: "Configurações", icon: Sliders },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      
      {/* Mobile Top Navigation Header */}
      <header className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800 shrink-0 select-none z-40 sticky top-0 shadow-sm">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("dashboard")}>
          <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center shadow-xs">
            <HeartPulse className="w-5 h-5 text-white stroke-2" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">Lume System</span>
        </div>
        
        <button 
          id="btn-mobile-toggle-menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 hover:bg-slate-800 rounded-lg transition text-slate-400 cursor-pointer"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Mobile Sidebar Navigation Menu Panel (Overlay style) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
            />
            {/* Drawer */}
            <motion.aside 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="fixed top-0 bottom-0 left-0 w-72 z-50 bg-slate-900 text-white flex flex-col p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center shadow-xs">
                    <HeartPulse className="w-5.5 h-5.5 text-white stroke-2 animate-pulse" />
                  </div>
                  <span className="font-display font-bold text-xl tracking-tight">Lume System</span>
                </div>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              </div>

              {/* Navigation Items */}
              <nav className="space-y-1.5 flex-1 select-none">
                {menuItems.map((item) => {
                  const isActive = currentPage === item.id;
                  const Icon = item.icon;
                  return (
                    <button 
                      id={`mobile-nav-${item.id}`}
                      key={item.id}
                      onClick={() => navigate(item.id)}
                      className={`cursor-pointer w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-semibold transition ${
                        isActive 
                          ? `${theme.bg} text-white` 
                          : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-display">{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="ml-auto bg-slate-800 group-hover:bg-slate-700 text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Bottom login profile banner */}
              <div className="pt-4 border-t border-slate-800 flex items-center gap-3">
                <div className={`p-2 rounded-full ${theme.bg} text-white`}>
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate font-display">Clínica Lume</p>
                  <p className="text-[10px] text-slate-400 truncate">davibairros1@gmail.com</p>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Full-Stack Layout Frame */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Desktop Collapsible Left Sidebar */}
        <aside 
          className={`hidden md:flex flex-col bg-slate-900 text-white transition-all duration-300 select-none border-r border-slate-800 max-h-screen sticky top-0 ${
            sidebarOpen ? "w-64 p-6" : "w-20 p-4"
          }`}
        >
          {/* Top Brand Block */}
          <div className="flex items-center gap-3 mb-8 justify-between">
            <div className={`flex items-center gap-2.5 overflow-hidden ${!sidebarOpen && "mx-auto"}`}>
              <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center shrink-0 shadow-lg">
                <HeartPulse className="w-6 h-6 text-white stroke-2" />
              </div>
              {sidebarOpen && (
                <div className="flex flex-col">
                  <span className="font-display font-extrabold text-white text-base tracking-tight leading-none font-sans">Lume System</span>
                  <span className="text-[10px] text-teal-400 font-semibold tracking-widest uppercase mt-1">Prontuários</span>
                </div>
              )}
            </div>

            {sidebarOpen && (
              <button 
                id="btn-sidebar-collapse"
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-md text-slate-500 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                title="Minimizar menu"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
          </div>

          {!sidebarOpen && (
            <button 
              id="btn-sidebar-expand"
              onClick={() => setSidebarOpen(true)}
              className="mx-auto select-none mb-6 p-1.5 rounded-lg text-slate-405 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              title="Expandir menu"
            >
              <ChevronRight className="w-5 h-5 animate-pulse" />
            </button>
          )}

          {/* Desktop Navigation Links */}
          <nav className="space-y-1.5 flex-1">
            {menuItems.map((item) => {
              const isActive = currentPage === item.id;
              const Icon = item.icon;
              return (
                <button 
                  id={`nav-link-${item.id}`}
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`cursor-pointer w-full flex items-center gap-3 py-3 rounded-xl font-display text-xs font-semibold tracking-wider uppercase transition ${
                    sidebarOpen ? "px-4" : "justify-center px-0 h-12"
                  } ${
                    isActive 
                      ? `${theme.bg} text-white shadow-xs` 
                      : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
                  }`}
                  title={!sidebarOpen ? item.label : undefined}
                >
                  <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? "text-white" : "text-slate-500"}`} />
                  {sidebarOpen && <span className="font-sans">{item.label}</span>}
                  
                  {sidebarOpen && item.badge !== undefined && (
                    <span className="ml-auto bg-slate-800 text-slate-305 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom login profile banner */}
          <div className="pt-4 border-t border-slate-800 flex items-center gap-3 shrink-0 overflow-hidden">
            <div className={`p-2 rounded-full ${theme.bg} text-white shrink-0`}>
              <User className="w-4 h-4" />
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate font-display">Clínica Lume</p>
                <p className="text-[10px] text-slate-400 truncate">davibairros1@gmail.com</p>
              </div>
            )}
          </div>
        </aside>

        {/* Content Panel Frame */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Header section (Desktop styled) */}
            <div className="hidden md:flex justify-between items-center pb-4 border-b border-slate-200/50">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-400 font-mono">LUME SYSTEM LITE v1.0</span>
                <span className="text-slate-300">•</span>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  Práticas de Saúde e Consultas
                </div>
              </div>

              {/* Dynamic current local time formatted on Portuguese */}
              <div className="text-xs text-slate-400 bg-white border border-slate-150 px-3 py-1.5 rounded-lg shadow-3xs font-medium">
                📅 26 de Maio, 2026
              </div>
            </div>

            {/* Router Page Views Switching */}
            {currentPage === "dashboard" && (
              <Dashboard 
                themeColor={themeColor} 
                onNavigate={navigate} 
                onAddPatientClick={handleOpenAddPatientModal} 
              />
            )}

            {currentPage === "patients" && (
              <Patients 
                themeColor={themeColor} 
                onNavigate={navigate}
                showAddModalInitially={pageParams?.openAddModal || false}
              />
            )}

            {currentPage === "patient-details" && (
              <PatientDetails 
                patientId={pageParams?.id} 
                themeColor={themeColor} 
                onBack={() => navigate("patients")}
                onNavigate={navigate}
              />
            )}

            {currentPage === "agenda" && (
              <GlobalAgenda 
                themeColor={themeColor} 
                onNavigate={navigate} 
              />
            )}

            {currentPage === "settings" && (
              <Settings 
                themeColor={themeColor} 
                onChangeColor={handleColorChange} 
                onRefreshAllData={fetchConfig} 
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
