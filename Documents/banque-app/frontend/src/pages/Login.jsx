import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Lock, User, Building2 } from "lucide-react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Login({ onLogin }) {
  const [identifiant, setIdentifiant] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, {
        identifiant,
        password,
      });

      if (response.data.success) {
        toast.success("Connexion réussie", {
          description: `Bienvenue ${response.data.user.prenom}`,
        });
        onLogin(response.data.user);
      }
    } catch (error) {
      toast.error("Erreur de connexion", {
        description: error.response?.data?.detail || "Identifiant ou mot de passe incorrect",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white" data-testid="login-page">
      <div className="w-full max-w-md px-6">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#E60028] rounded-sm flex items-center justify-center">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-black text-[#E60028] tracking-tight">
                SOCIÉTÉ
              </h1>
              <h1 className="text-2xl font-black text-[#E60028] tracking-tight -mt-1">
                GÉNÉRALE
              </h1>
            </div>
          </div>
          <p className="text-gray-500 text-sm">Banque & Assurances</p>
        </div>

        {/* Login Form */}
        <div className="bg-gray-50 border border-gray-200 rounded-sm p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">
            Accès à vos comptes
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="identifiant" className="text-gray-700 font-medium">
                Identifiant
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="identifiant"
                  type="text"
                  value={identifiant}
                  onChange={(e) => setIdentifiant(e.target.value)}
                  placeholder="Entrez votre identifiant"
                  className="pl-10 h-11 border-gray-300 rounded-sm focus:ring-2 focus:ring-[#E60028]/20 focus:border-[#E60028]"
                  required
                  data-testid="login-identifiant-input"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700 font-medium">
                Mot de passe
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Entrez votre mot de passe"
                  className="pl-10 h-11 border-gray-300 rounded-sm focus:ring-2 focus:ring-[#E60028]/20 focus:border-[#E60028]"
                  required
                  data-testid="login-password-input"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#E60028] hover:bg-[#B3001F] text-white font-semibold rounded-sm transition-colors"
              data-testid="login-submit-button"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                  Connexion...
                </span>
              ) : (
                "CLIQUEZ ICI"
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex justify-between text-sm">
              <button className="text-[#E60028] hover:underline" data-testid="forgot-codes-link">
                Obtenir vos codes
              </button>
              <button className="text-[#E60028] hover:underline" data-testid="security-info-link">
                Informations sécurité
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-400 text-xs mt-6">
          © 2026 Société Générale - Tous droits réservés
        </p>
      </div>
    </div>
  );
}


