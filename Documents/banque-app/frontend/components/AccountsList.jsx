import { CreditCard, Download, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function AccountsList({ accounts, onDownloadRIB }) {
  const navigate = useNavigate();

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="accounts-list">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mes comptes</h2>
          <p className="text-gray-500">Consultez vos comptes et téléchargez vos RIB</p>
        </div>
      </div>

      <div className="grid gap-4">
        {accounts.map((account) => (
          <Card
            key={account.id}
            className="border-gray-200 rounded-sm shadow-none hover:shadow-sm transition-all"
            data-testid={`account-card-${account.id}`}
          >
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                {/* Account info */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#E60028]/10 rounded-sm flex items-center justify-center flex-shrink-0">
                    <CreditCard className="w-6 h-6 text-[#E60028]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{account.type_compte}</h3>
                    <p className="text-sm text-gray-500 font-mono">{account.numero_compte}</p>
                    <p className="text-sm text-gray-600 mt-1">{account.libelle}</p>
                    
                    {/* Status badge */}
                    <span className={`
                      inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-medium mt-2
                      ${account.statut === 'actif' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
                    `}>
                      {account.statut === 'actif' ? 'Compte actif' : 'Compte inactif'}
                    </span>
                  </div>
                </div>

                {/* Balance and actions */}
                <div className="flex flex-col md:items-end gap-3">
                  {account.type_compte !== "Carte Bleue Visa" && (
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Solde disponible</p>
                      <p className="text-2xl font-bold text-gray-900">{formatAmount(account.solde)}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    {account.iban && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-sm border-gray-300 hover:bg-gray-50"
                        onClick={() => navigate(`/dashboard/rib/${account.id}`)}
                        data-testid={`view-rib-btn-${account.id}`}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Voir RIB
                      </Button>
                    )}
                    {account.iban && (
                      <Button
                        size="sm"
                        className="rounded-sm bg-[#E60028] hover:bg-[#B3001F] text-white"
                        onClick={() => {
                          const url = `${process.env.REACT_APP_BACKEND_URL}/api/rib/${account.id}/pdf`;
                          window.open(url, '_blank');
                        }}
                        data-testid={`download-rib-btn-${account.id}`}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Télécharger PDF
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* IBAN display if available */}
              {account.iban && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500 mb-1">IBAN</p>
                  <p className="font-mono text-gray-900 tracking-wider">{account.iban}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

