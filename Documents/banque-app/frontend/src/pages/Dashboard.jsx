import { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import AccountsOverview from "@/components/AccountsOverview";
import AccountsList from "@/components/AccountsList";
import Transfers from "@/components/Transfers";
import TransferHistory from "@/components/TransferHistory";
import DirectDebits from "@/components/DirectDebits";
import RIBPage from "@/components/RIBPage";
import AgencyInfo from "@/components/AgencyInfo";
import Notifications from "@/components/Notifications";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard({ user, onLogout }) {
  const [accounts, setAccounts] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [directDebits, setDirectDebits] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const fetchData = async () => {
    try {
      const [accountsRes, transfersRes, debitsRes, notifsRes, unreadRes] = await Promise.all([
        axios.get(`${API}/accounts/${user.id}`),
        axios.get(`${API}/transfers/${user.id}`),
        axios.get(`${API}/direct-debits/${user.id}`),
        axios.get(`${API}/notifications/${user.id}`),
        axios.get(`${API}/notifications/${user.id}/unread-count`),
      ]);

      setAccounts(accountsRes.data);
      setTransfers(transfersRes.data);
      setDirectDebits(debitsRes.data);
      setNotifications(notifsRes.data);
      setUnreadCount(unreadRes.data.count);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.id]);

  const refreshAccounts = async () => {
    const response = await axios.get(`${API}/accounts/${user.id}`);
    setAccounts(response.data);
  };

  const refreshTransfers = async () => {
    const response = await axios.get(`${API}/transfers/${user.id}`);
    setTransfers(response.data);
  };

  const refreshNotifications = async () => {
    const [notifsRes, unreadRes] = await Promise.all([
      axios.get(`${API}/notifications/${user.id}`),
      axios.get(`${API}/notifications/${user.id}/unread-count`),
    ]);
    setNotifications(notifsRes.data);
    setUnreadCount(unreadRes.data.count);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F5F7]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#E60028] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout" data-testid="dashboard">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentPath={location.pathname}
        onNavigate={(path) => {
          navigate(path);
          setSidebarOpen(false);
        }}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        <Header
          user={user}
          onLogout={onLogout}
          onMenuClick={() => setSidebarOpen(true)}
          unreadCount={unreadCount}
          onNotificationsClick={() => navigate("/dashboard/notifications")}
        />

        <main className="flex-1 p-6 bg-[#F4F5F7] overflow-y-auto">
          <Routes>
            <Route
              path="/"
              element={
                <AccountsOverview
                  accounts={accounts}
                  transfers={transfers}
                  onViewDetails={(id) => navigate(`/dashboard/accounts`)}
                />
              }
            />
            <Route
              path="/accounts"
              element={
                <AccountsList
                  accounts={accounts}
                  onDownloadRIB={(id) => navigate(`/dashboard/rib/${id}`)}
                />
              }
            />
            <Route
              path="/transfers"
              element={
                <Transfers
                  accounts={accounts}
                  userId={user.id}
                  onTransferComplete={() => {
                    refreshAccounts();
                    refreshTransfers();
                    refreshNotifications();
                  }}
                />
              }
            />
            <Route
              path="/transfer-history"
              element={<TransferHistory transfers={transfers} accounts={accounts} />}
            />
            <Route
              path="/direct-debits"
              element={<DirectDebits directDebits={directDebits} accounts={accounts} />}
            />
            <Route
              path="/rib/:accountId"
              element={<RIBPage accounts={accounts} user={user} />}
            />
            <Route path="/agency" element={<AgencyInfo />} />
            <Route
              path="/notifications"
              element={
                <Notifications
                  notifications={notifications}
                  onMarkRead={async (id) => {
                    await axios.put(`${API}/notifications/${id}/read`);
                    refreshNotifications();
                  }}
                />
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}


