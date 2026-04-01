import { useState } from "react";
import { Send, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Transfers({ accounts, userId, onTransferComplete }) {
  const [formData, setFormData] = useState({
    compte_source_id: "",
    beneficiaire_nom: "",
    beneficiaire_iban: "",
    montant: "",
    motif: "",
    email_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [transferResult, setTransferResult] = useState(null);

  const bankAccounts = accounts.filter(
    (acc) => acc.type_compte !== "Carte Bleue Visa" && acc.solde > 0
  );

  const selectedAccount = accounts.find((acc) => acc.id === formData.compte_source_id);

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.compte_source_id) {
      toast.error("Veuillez sélectionner un compte source");
      return false;
    }
    if (!formData.beneficiaire_nom.trim()) {
      toast.error("Veuillez saisir le nom du bénéficiaire");
      return false;
    }
    if (!formData.beneficiaire_iban.trim()) {
      toast.error("Veuillez saisir l'IBAN du bénéficiaire");
      return false;
    }
    if (!formData.montant || parseFloat(formData.montant) <= 0) {
      toast.error("Veuillez saisir un montant valide");
      return false;
    }
    if (parseFloat(formData.montant) > selectedAccount?.solde) {
      toast.error("Solde insuffisant pour ce virement");
      return false;
    }
    if (!formData.email_confirmation.trim()) {
      toast.error("Veuillez saisir votre email de confirmation");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await axios.post(`${API}/transfers?user_id=${userId}`, {
        ...formData,
        montant: parseFloat(formData.montant),
      });

      if (response.data.success) {
        setTransferResult({
          ...response.data.transfer,
          new_balance: response.data.new_balance,
        });
        setShowConfirmation(true);
        toast.success("Virement effectué avec succès!", {
          description: "Un email de confirmation vous a été envoyé.",
        });
        onTransferComplete();
        
        // Reset form
        setFormData({
          compte_source_id: "",
          beneficiaire_nom: "",
          beneficiaire_iban: "",
          montant: "",
          motif: "",
          email_confirmation: "",
        });
      }
    } catch (error) {
      toast.error("Erreur lors du virement", {
        description: error.response?.data?.detail || "Une erreur est survenue",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="transfers-page">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Effectuer un virement</h2>
        <p className="text-gray-500">Transférez de l'argent vers un autre compte bancaire</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Transfer form */}
        <Card className="md:col-span-2 border-gray-200 rounded-sm shadow-none">
          <CardHeader className="border-b border-gray-200">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Send className="w-5 h-5 text-[#E60028]" />
              Nouveau virement
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Source account */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Compte à débiter</Label>
                <Select
                  value={formData.compte_source_id}
                  onValueChange={(value) => handleChange("compte_source_id", value)}
                >
                  <SelectTrigger 
                    className="h-11 rounded-sm border-gray-300"
                    data-testid="source-account-select"
                  >
                    <SelectValue placeholder="Sélectionnez un compte" />
                  </SelectTrigger>
                  <SelectContent>
                    {bankAccounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.type_compte} - {account.numero_compte} ({formatAmount(account.solde)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Beneficiary name */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Nom du bénéficiaire</Label>
                <Input
                  value={formData.beneficiaire_nom}
                  onChange={(e) => handleChange("beneficiaire_nom", e.target.value)}
                  placeholder="Ex: Jean Dupont"
                  className="h-11 rounded-sm border-gray-300"
                  data-testid="beneficiary-name-input"
                />
              </div>

              {/* Beneficiary IBAN */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">IBAN du bénéficiaire</Label>
                <Input
                  value={formData.beneficiaire_iban}
                  onChange={(e) => handleChange("beneficiaire_iban", e.target.value)}
                  placeholder="FR76 XXXX XXXX XXXX XXXX XXXX XXX"
                  className="h-11 rounded-sm border-gray-300 font-mono"
                  data-testid="beneficiary-iban-input"
                />
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Montant (EUR)</Label>
                <div className="relative">
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={formData.montant}
                    onChange={(e) => handleChange("montant", e.target.value)}
                    placeholder="0.00"
                    className="h-11 rounded-sm border-gray-300 pr-12"
                    data-testid="transfer-amount-input"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">€</span>
                </div>
              </div>

              {/* Motif */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Motif du virement</Label>
                <Textarea
                  value={formData.motif}
                  onChange={(e) => handleChange("motif", e.target.value)}
                  placeholder="Ex: Paiement facture"
                  className="rounded-sm border-gray-300 resize-none"
                  rows={3}
                  data-testid="transfer-motif-input"
                />
              </div>

              {/* Confirmation email */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Email de confirmation</Label>
                <Input
                  type="email"
                  value={formData.email_confirmation}
                  onChange={(e) => handleChange("email_confirmation", e.target.value)}
                  placeholder="votre@email.fr"
                  className="h-11 rounded-sm border-gray-300"
                  data-testid="confirmation-email-input"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-[#E60028] hover:bg-[#B3001F] text-white font-semibold rounded-sm"
                data-testid="submit-transfer-btn"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    Traitement en cours...
                  </span>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Valider le virement
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Account summary */}
        <Card className="border-gray-200 rounded-sm shadow-none h-fit">
          <CardHeader className="border-b border-gray-200">
            <CardTitle className="text-lg font-semibold text-gray-900">
              Récapitulatif
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {selectedAccount ? (
              <>
                <div>
                  <p className="text-sm text-gray-500">Compte sélectionné</p>
                  <p className="font-medium text-gray-900">{selectedAccount.type_compte}</p>
                  <p className="text-sm text-gray-600 font-mono">{selectedAccount.numero_compte}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Solde disponible</p>
                  <p className="text-2xl font-bold text-gray-900">{formatAmount(selectedAccount.solde)}</p>
                </div>
                {formData.montant && (
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-500">Nouveau solde après virement</p>
                    <p className="text-xl font-bold text-gray-900">
                      {formatAmount(selectedAccount.solde - parseFloat(formData.montant || 0))}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-gray-500 text-center py-4">
                Sélectionnez un compte pour voir le récapitulatif
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Confirmation modal / Bordereau */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="sm:max-w-lg" data-testid="transfer-confirmation-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-6 h-6" />
              Virement effectué avec succès
            </DialogTitle>
          </DialogHeader>

          {transferResult && (
            <div className="bordereau mt-4">
              <div className="bordereau-header flex justify-between items-center">
                <span>BORDEREAU DE VIREMENT</span>
                <span className="text-sm">Réf: {transferResult.reference}</span>
              </div>
              <div className="p-4 space-y-3">
                <div className="bordereau-row">
                  <span className="text-gray-500">Date d'exécution</span>
                  <span className="font-medium">
                    {new Date(transferResult.date).toLocaleString("fr-FR")}
                  </span>
                </div>
                <div className="bordereau-row">
                  <span className="text-gray-500">Bénéficiaire</span>
                  <span className="font-medium">{transferResult.beneficiaire_nom}</span>
                </div>
                <div className="bordereau-row">
                  <span className="text-gray-500">IBAN</span>
                  <span className="font-medium font-mono text-sm">{transferResult.beneficiaire_iban}</span>
                </div>
                <div className="bordereau-row">
                  <span className="text-gray-500">Motif</span>
                  <span className="font-medium">{transferResult.motif}</span>
                </div>
                <div className="bordereau-row bg-red-50 p-3 rounded-sm">
                  <span className="text-gray-700 font-medium">Montant</span>
                  <span className="text-xl font-bold text-[#E60028]">
                    {formatAmount(transferResult.montant)}
                  </span>
                </div>
                <div className="bordereau-row">
                  <span className="text-gray-500">Nouveau solde</span>
                  <span className="font-bold">{formatAmount(transferResult.new_balance)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-4 p-4 bg-green-50 rounded-sm">
            <p className="text-sm text-green-800 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Un email de confirmation a été envoyé à votre adresse.
            </p>
          </div>

          <Button
            onClick={() => setShowConfirmation(false)}
            className="w-full mt-4 bg-[#1F2937] hover:bg-gray-800 text-white rounded-sm"
            data-testid="close-confirmation-btn"
          >
            Fermer
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}


