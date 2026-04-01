import { CreditCard, TrendingUp, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AccountsOverview({ accounts, transfers, onViewDetails }) {
  // Calculate totals
  const totalBalance = accounts
    .filter((acc) => acc.type_compte !== "Carte Bleue Visa")
    .reduce((sum, acc) => sum + acc.solde, 0);

  const recentTransfers = transfers.slice(0, 5);

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="accounts-overview">
      {/* Welcome banner */}
      <div className="bg-[#1F2937] text-white p-6 rounded-sm">
        <h2 className="text-2xl font-bold mb-2">Bienvenue sur votre espace</h2>
        <p className="text-gray-300">Consultez vos comptes et gérez vos opérations en toute sécurité.</p>
      </div>

      {/* Balance summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-gray-200 rounded-sm shadow-none hover:shadow-sm transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Solde total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900" data-testid="total-balance">
              {formatAmount(totalBalance)}
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-200 rounded-sm shadow-none hover:shadow-sm transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Comptes actifs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900" data-testid="active-accounts">
              {accounts.filter((a) => a.statut === "actif").length}
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-200 rounded-sm shadow-none hover:shadow-sm transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <ArrowUpRight className="w-4 h-4" />
              Virements ce mois
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900" data-testid="monthly-transfers">
              {transfers.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Accounts list */}
      <Card className="border-gray-200 rounded-sm shadow-none">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-lg font-semibold text-gray-900">
            Liste des comptes
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#1F2937] text-white">
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                    Type de compte
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                    Numéro de Compte
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                    Libellé
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider">
                    Solde
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-wider">
                    Relevé
                  </th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr
                    key={account.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    data-testid={`account-row-${account.id}`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-sm flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-gray-600" />
                        </div>
                        <span className="font-medium text-gray-900">{account.type_compte}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 font-mono">
                      {account.numero_compte}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {account.libelle}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={`font-bold ${account.solde >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
                        {account.type_compte !== "Carte Bleue Visa" ? formatAmount(account.solde) : "—"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-medium bg-blue-100 text-blue-800">
                        Compte {account.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Recent transfers */}
      <Card className="border-gray-200 rounded-sm shadow-none">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-lg font-semibold text-gray-900">
            Dernières opérations
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-200">
            {recentTransfers.length === 0 ? (
              <p className="p-6 text-gray-500 text-center">Aucune opération récente</p>
            ) : (
              recentTransfers.map((transfer) => (
                <div
                  key={transfer.id}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  data-testid={`transfer-item-${transfer.id}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
                      <ArrowDownLeft className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{transfer.beneficiaire_nom}</p>
                      <p className="text-sm text-gray-500">{transfer.motif}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-red-600">-{formatAmount(transfer.montant)}</p>
                    <p className="text-sm text-gray-500">{formatDate(transfer.date)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


