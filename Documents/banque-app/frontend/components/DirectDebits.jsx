import { Receipt, Calendar, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function DirectDebits({ directDebits, accounts }) {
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
      month: "long",
      year: "numeric",
    });
  };

  const getAccountName = (accountId) => {
    const account = accounts.find((a) => a.id === accountId);
    return account ? account.numero_compte : "—";
  };

  const getFrequencyLabel = (freq) => {
    const labels = {
      mensuel: "Mensuel",
      trimestriel: "Trimestriel",
      annuel: "Annuel",
    };
    return labels[freq] || freq;
  };

  const activeDebits = directDebits.filter((d) => d.statut === "actif");
  const totalMonthly = activeDebits
    .filter((d) => d.frequence === "mensuel")
    .reduce((sum, d) => sum + d.montant, 0);

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="direct-debits-page">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Prélèvements & Domiciliations</h2>
        <p className="text-gray-500">Gérez vos prélèvements automatiques</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-gray-200 rounded-sm shadow-none">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#E60028]/10 rounded-sm flex items-center justify-center">
                <Receipt className="w-6 h-6 text-[#E60028]" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Prélèvements actifs</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="active-debits-count">
                  {activeDebits.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 rounded-sm shadow-none">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-sm flex items-center justify-center">
                <Calendar className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total mensuel</p>
                <p className="text-2xl font-bold text-gray-900" data-testid="monthly-total">
                  {formatAmount(totalMonthly)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 rounded-sm shadow-none">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-sm flex items-center justify-center">
                <Building2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Créanciers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {new Set(directDebits.map((d) => d.creancier)).size}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Debits list */}
      <Card className="border-gray-200 rounded-sm shadow-none">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#E60028]" />
            Liste des prélèvements
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {directDebits.length === 0 ? (
            <div className="p-8 text-center">
              <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucun prélèvement enregistré</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#1F2937] text-white">
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                      Créancier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                      Référence mandat
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                      Compte
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                      Fréquence
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                      Prochaine échéance
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider">
                      Montant
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-wider">
                      Statut
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {directDebits.map((debit) => (
                    <tr
                      key={debit.id}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                      data-testid={`debit-row-${debit.id}`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-sm flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-gray-600" />
                          </div>
                          <span className="font-medium text-gray-900">{debit.creancier}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-sm text-gray-600">{debit.reference_mandat}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {getAccountName(debit.compte_id)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="outline" className="rounded-sm">
                          {getFrequencyLabel(debit.frequence)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {formatDate(debit.prochaine_echeance)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className="font-bold text-gray-900">{formatAmount(debit.montant)}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-medium ${
                            debit.statut === "actif"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {debit.statut === "actif" ? "Actif" : "Annulé"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


