"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { AlertTriangle, Clock, RefreshCw } from "lucide-react";

export default function RenewalsPage() {
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpcomingRenewals();
  }, []);

  const fetchUpcomingRenewals = async () => {
    try {
      const response = await api.get("/renewals/upcoming");
      setUpcoming(response.data);
    } catch (error) {
      console.error("Erro ao buscar renovações:", error);
    } finally {
      setLoading(false);
    }
  };

  const getAlertStatus = (endDate: string) => {
    const daysLeft = Math.ceil((new Date(endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
    if (daysLeft <= 7) return { color: "bg-red-50 border-red-200", iconColor: "text-red-500", text: `${daysLeft} dias`, alert: "Crítico" };
    if (daysLeft <= 15) return { color: "bg-orange-50 border-orange-200", iconColor: "text-orange-500", text: `${daysLeft} dias`, alert: "Atenção" };
    return { color: "bg-amber-50 border-amber-200", iconColor: "text-amber-500", text: `${daysLeft} dias`, alert: "Acompanhar" };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Renovações</h1>
          <p className="text-slate-500 text-sm mt-1">Acompanhe as apólices que estão próximas do vencimento (30 dias).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-8 text-center text-slate-500">Buscando renovações...</div>
        ) : upcoming.length === 0 ? (
          <div className="col-span-full bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
            Nenhuma apólice vencendo nos próximos 30 dias.
          </div>
        ) : (
          upcoming.map((policy) => {
            const status = getAlertStatus(policy.endDate);
            return (
              <div key={policy.id} className={`rounded-xl border p-5 shadow-sm ${status.color}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-lg bg-white ${status.iconColor} shadow-sm`}>
                    {status.alert === "Crítico" ? <AlertTriangle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full bg-white ${status.iconColor} border`}>
                    Vence em {status.text}
                  </span>
                </div>
                
                <h3 className="font-bold text-slate-900 mb-1">{policy.policyNumber || "Sem Nº Apólice"}</h3>
                <p className="text-sm text-slate-600 mb-4">{policy.insuranceCompany} - {policy.insuranceType}</p>
                
                <div className="flex items-center text-xs text-slate-500 bg-white bg-opacity-60 p-2 rounded border">
                  Vencimento: <strong className="ml-1 text-slate-800">{new Date(policy.endDate).toLocaleDateString()}</strong>
                </div>

                <div className="mt-4 pt-4 border-t border-black border-opacity-5 flex justify-end">
                  <button className="flex items-center text-sm font-medium text-slate-700 hover:text-slate-900 bg-white px-3 py-1.5 rounded shadow-sm hover:shadow transition-all">
                    <RefreshCw className="w-4 h-4 mr-2" /> Iniciar Renovação
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
