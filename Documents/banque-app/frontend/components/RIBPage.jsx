import { useParams, useNavigate } from "react-router-dom";
import { FileText, Download, ArrowLeft, Printer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function RIBPage({ accounts, user }) {
  const { accountId } = useParams();
  const navigate = useNavigate();

  const account = accounts.find((a) => a.id === accountId);

  if (!account || !account.iban) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <FileText className="w-16 h-16 text-gray-300 mb-4" />
        <p className="text-gray-500">RIB non disponible pour ce compte</p>
        <Button
          variant="outline"
          className="mt-4 rounded-sm"
          onClick={() => navigate("/dashboard/accounts")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour aux comptes
        </Button>
      </div>
    );
  }

  const handleDownloadPDF = () => {
    const url = `${BACKEND_URL}/api/rib/${accountId}/pdf`;
    window.open(url, "_blank");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="rib-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            className="rounded-sm no-print"
            onClick={() => navigate("/dashboard/accounts")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Relevé d'Identité Bancaire (RIB)</h2>
            <p className="text-gray-500">{account.type_compte}</p>
          </div>
        </div>
        <div className="flex gap-2 no-print">
          <Button
            variant="outline"
            className="rounded-sm"
            onClick={handlePrint}
            data-testid="print-rib-btn"
          >
            <Printer className="w-4 h-4 mr-2" />
            Imprimer
          </Button>
          <Button
            className="rounded-sm bg-[#E60028] hover:bg-[#B3001F] text-white"
            onClick={handleDownloadPDF}
            data-testid="download-rib-pdf-btn"
          >
            <Download className="w-4 h-4 mr-2" />
            Télécharger PDF
          </Button>
        </div>
      </div>

      {/* RIB Card */}
      <Card className="border-gray-200 rounded-sm shadow-none max-w-3xl">
        <CardHeader className="border-b border-gray-200 bg-[#E60028]">
          <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6" />
            RELEVÉ D'IDENTITÉ BANCAIRE (RIB)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          {/* Titulaire info */}
          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">
              Titulaire
            </h3>
            <p className="text-lg font-semibold text-gray-900">
              {user.prenom} {user.nom}
            </p>
            <p className="text-gray-600">{user.adresse}</p>
            <p className="text-gray-600">
              {user.code_postal} {user.ville}, France
            </p>
          </div>

          {/* Agency info */}
          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">
              Agence Société Générale: Marvejols
            </h3>
            <p className="text-gray-600">Adresse: 24 B Boulevard de Chambrun, 48100</p>
            <p className="text-gray-600">Marvejols, France</p>
          </div>

          {/* RIB Table */}
          <div className="mb-8 overflow-x-auto">
            <table className="rib-table w-full" data-testid="rib-table">
              <thead>
                <tr>
                  <th>Code Banque</th>
                  <th>Code Guichet</th>
                  <th>Numéro de Compte</th>
                  <th>Clé RIB</th>
                  <th>BIC</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td data-testid="rib-code-banque">{account.code_banque}</td>
                  <td data-testid="rib-code-guichet">{account.code_guichet}</td>
                  <td data-testid="rib-numero-compte">{account.numero_compte}</td>
                  <td data-testid="rib-cle">{account.cle_rib}</td>
                  <td data-testid="rib-bic">{account.bic}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* IBAN */}
          <div className="bg-gray-50 p-6 rounded-sm border border-gray-200">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">
              IBAN
            </h3>
            <p
              className="text-xl font-bold text-[#E60028] font-mono tracking-wider"
              data-testid="rib-iban"
            >
              {account.iban}
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-500">
              Document généré le {new Date().toLocaleDateString("fr-FR")}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Société Générale - Banque & Assurances
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


