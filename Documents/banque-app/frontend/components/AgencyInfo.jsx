import { useState, useEffect } from "react";
import { MapPin, Phone, Mail, Clock, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AgencyInfo() {
  const [agency, setAgency] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgency = async () => {
      try {
        const response = await axios.get(`${API}/agency`);
        setAgency(response.data);
      } catch (error) {
        console.error("Error fetching agency info:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAgency();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#E60028] border-t-transparent"></div>
      </div>
    );
  }

  if (!agency) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Information agence non disponible</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="agency-info-page">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Mon agence</h2>
        <p className="text-gray-500">Informations et horaires de votre agence</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Agency details */}
        <Card className="border-gray-200 rounded-sm shadow-none">
          <CardHeader className="border-b border-gray-200">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#E60028]" />
              {agency.nom}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {/* Address */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gray-100 rounded-sm flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Adresse</p>
                <p className="text-gray-600">{agency.adresse}</p>
                <p className="text-gray-600">
                  {agency.code_postal} {agency.ville}, {agency.pays}
                </p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gray-100 rounded-sm flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">E-mail</p>
                <a href={`mailto:${agency.email}`} className="text-[#E60028] hover:underline">
                  {agency.email}
                </a>
              </div>
            </div>

            {/* Phone */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gray-100 rounded-sm flex items-center justify-center flex-shrink-0">
                <Phone className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Téléphone</p>
                <a href={`tel:${agency.telephone}`} className="text-[#E60028] hover:underline">
                  {agency.telephone}
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Opening hours */}
        <Card className="border-gray-200 rounded-sm shadow-none">
          <CardHeader className="border-b border-gray-200">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#E60028]" />
              Horaires d'ouverture
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500 mb-4">Jours d'ouverture: Du mardi au samedi</p>
            <div className="space-y-3">
              {Object.entries(agency.horaires).map(([day, hours]) => (
                <div
                  key={day}
                  className="flex justify-between py-2 border-b border-gray-100 last:border-0"
                  data-testid={`agency-hours-${day}`}
                >
                  <span className="font-medium text-gray-900 capitalize">{day}</span>
                  <span className="text-gray-600">{hours}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Agency image */}
      <Card className="border-gray-200 rounded-sm shadow-none overflow-hidden">
        <div className="relative h-64 md:h-80">
          <img
            src={agency.image_url}
            alt={agency.nom}
            className="w-full h-full object-cover"
            data-testid="agency-image"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          <div className="absolute bottom-6 left-6 text-white">
            <h3 className="text-xl font-bold">{agency.nom}</h3>
            <p className="text-sm opacity-90">{agency.adresse}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}


