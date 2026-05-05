"use client";

import { useState, useEffect, use } from "react";
import api from "@/lib/api";
import { User, Phone, Mail, MapPin, Calendar, FileText, ShieldCheck, Activity } from "lucide-react";
import Link from "next/link";

export default function CustomerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [history, setHistory] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [resolvedParams.id]);

  const fetchHistory = async () => {
    try {
      const response = await api.get(`/customers/${resolvedParams.id}/history`);
      setHistory(response.data);
    } catch (error) {
      console.error("Erro ao carregar ficha do cliente:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Carregando ficha completa...</div>;
  if (!history) return <div className="p-8 text-center text-red-500">Cliente não encontrado.</div>;

  const { customer, policies, quotations, leads } = history;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center text-sm text-slate-500 mb-2">
            <Link href="/customers" className="hover:text-blue-600 transition-colors">Clientes</Link>
            <span className="mx-2">/</span>
            <span className="text-slate-900">{customer.name}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{customer.name}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Perfil Sidebar */}
        <div className="col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold mb-4 mx-auto border-4 border-white shadow-sm">
              {customer.name.charAt(0)}
            </div>
            <h2 className="text-center font-bold text-lg text-slate-900">{customer.name}</h2>
            <p className="text-center text-sm text-slate-500 mb-6">{customer.document || "Doc não informado"}</p>

            <div className="space-y-4 pt-6 border-t border-slate-100">
              <div className="flex items-start text-sm">
                <Mail className="w-4 h-4 text-slate-400 mr-3 mt-0.5" />
                <span className="text-slate-700">{customer.email || "Sem e-mail"}</span>
              </div>
              <div className="flex items-start text-sm">
                <Phone className="w-4 h-4 text-slate-400 mr-3 mt-0.5" />
                <span className="text-slate-700">{customer.phone || "Sem telefone"}</span>
              </div>
              <div className="flex items-start text-sm">
                <MapPin className="w-4 h-4 text-slate-400 mr-3 mt-0.5" />
                <span className="text-slate-700">{customer.city ? `${customer.city} - ${customer.state}` : "Endereço não informado"}</span>
              </div>
              <div className="flex items-start text-sm">
                <Calendar className="w-4 h-4 text-slate-400 mr-3 mt-0.5" />
                <span className="text-slate-700">Registrado em {new Date(customer.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Histórico Central */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          
          {/* Apólices Ativas */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center">
              <ShieldCheck className="w-5 h-5 text-emerald-500 mr-2" />
              <h3 className="font-bold text-slate-800">Apólices do Cliente ({policies?.length || 0})</h3>
            </div>
            <div className="p-0">
              {policies?.length > 0 ? (
                <ul className="divide-y divide-slate-100">
                  {policies.map((p: any) => (
                    <li key={p.id} className="p-4 hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-slate-900">{p.insuranceCompany} - {p.insuranceType}</p>
                          <p className="text-xs text-slate-500 mt-1">Apólice: {p.policyNumber || "S/N"}</p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          Vigente até {new Date(p.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-6 text-center text-sm text-slate-500">Nenhuma apólice vinculada.</div>
              )}
            </div>
          </div>

          {/* Cotações Recentes */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center">
              <FileText className="w-5 h-5 text-blue-500 mr-2" />
              <h3 className="font-bold text-slate-800">Cotações ({quotations?.length || 0})</h3>
            </div>
            <div className="p-0">
              {quotations?.length > 0 ? (
                <ul className="divide-y divide-slate-100">
                  {quotations.map((q: any) => (
                    <li key={q.id} className="p-4 hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-slate-900">{q.insuranceType} - {q.insuranceCompany}</p>
                          <p className="text-sm text-slate-500 mt-1">Prêmio: R$ {q.premiumAmount?.toFixed(2)}</p>
                        </div>
                        <span className="text-xs text-slate-400">{new Date(q.createdAt).toLocaleDateString()}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-6 text-center text-sm text-slate-500">Nenhuma cotação no histórico.</div>
              )}
            </div>
          </div>

          {/* Timeline de Atividade / Leads */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center">
              <Activity className="w-5 h-5 text-purple-500 mr-2" />
              <h3 className="font-bold text-slate-800">Negócios no Funil ({leads?.length || 0})</h3>
            </div>
            <div className="p-6">
              {leads?.length > 0 ? (
                <div className="space-y-4">
                  {leads.map((l: any) => (
                    <div key={l.id} className="flex flex-col border-l-2 border-slate-200 pl-4 ml-2 py-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-slate-900">Lead para {l.insuranceType}</span>
                        <span className="text-xs text-slate-400">{new Date(l.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-slate-500">Fase atual no funil: 
                        <span className="ml-1 font-medium text-slate-700">
                          {["Novo", "Contato", "Cotação", "Negociação", "Ganho", "Perdido"][l.status]}
                        </span>
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-sm text-slate-500">Nenhum registro de Lead.</div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
