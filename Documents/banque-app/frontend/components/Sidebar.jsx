import { 
  Home, 
  CreditCard, 
  FileText, 
  Send, 
  History, 
  Receipt, 
  Building2, 
  MapPin,
  X
} from "lucide-react";

const menuItems = [
  { id: "mon-profil", label: "Mon profil", icon: Home, path: "/dashboard", section: "profile" },
  { id: "comptes", label: "Comptes", icon: null, path: null, section: "header" },
  { id: "consultation", label: "Consultation", icon: CreditCard, path: "/dashboard", section: "comptes" },
  { id: "releves", label: "Relevés en ligne", icon: FileText, path: "/dashboard/accounts", section: "comptes" },
  { id: "rib", label: "Impression RIB", icon: Receipt, path: "/dashboard/accounts", section: "comptes" },
  { id: "virements", label: "Virements / Prélèvements", icon: null, path: null, section: "header" },
  { id: "passer-virement", label: "Passer un virement", icon: Send, path: "/dashboard/transfers", section: "virements" },
  { id: "suivre-virements", label: "Suivre les virements", icon: History, path: "/dashboard/transfer-history", section: "virements" },
  { id: "prelevements", label: "Prélèvements", icon: Receipt, path: "/dashboard/direct-debits", section: "virements" },
  { id: "agence", label: "Mon agence", icon: MapPin, path: "/dashboard/agency", section: "info" },
];

export default function Sidebar({ isOpen, onClose, currentPath, onNavigate }) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside 
        className={`
          sidebar w-64 min-h-screen flex-shrink-0
          fixed md:relative z-40
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
        data-testid="sidebar"
      >
        {/* Close button for mobile */}
        <button
          className="absolute top-4 right-4 md:hidden text-gray-400 hover:text-white"
          onClick={onClose}
          data-testid="sidebar-close-btn"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Logo */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#E60028] rounded-sm flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-black text-white tracking-tight leading-none">SOCIÉTÉ</h1>
              <h1 className="text-lg font-black text-white tracking-tight leading-none">GÉNÉRALE</h1>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="py-4">
          {menuItems.map((item) => {
            if (item.section === "header") {
              return (
                <div
                  key={item.id}
                  className="px-6 py-3 mt-4 first:mt-0"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    {item.label}
                  </span>
                </div>
              );
            }

            const isActive = currentPath === item.path;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.path)}
                className={`
                  sidebar-item w-full flex items-center gap-3 px-6 py-3 text-left
                  ${isActive ? 'active' : 'text-gray-300 hover:text-white'}
                `}
                data-testid={`sidebar-${item.id}`}
              >
                {Icon && <Icon className="w-5 h-5 flex-shrink-0" />}
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-700">
          <p className="text-xs text-gray-500 text-center">
            © 2026 Société Générale
          </p>
        </div>
      </aside>
    </>
  );
}


