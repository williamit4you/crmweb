"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Plus, MoreVertical } from "lucide-react";

interface Tenant {
  id: string;
  name: string;
  document: string;
  email: string;
  status: number; // 0 = Active, 1 = Inactive
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      const response = await api.get("/tenants");
      setTenants(response.data);
    } catch (error) {
      console.error("Erro ao buscar tenants:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTenant = async () => {
    const name = prompt("Nome da Corretora:");
    if (!name) return;
    
    try {
      await api.post("/tenants", {
        name,
        document: "00.000.000/0001-00",
        email: `contato@${name.toLowerCase().replace(/\s+/g, '')}.com`,
        phone: "11999999999",
        status: 0
      });
      fetchTenants();
    } catch (error) {
      alert("Erro ao criar empresa.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestão de Empresas</h1>
          <p className="text-slate-500 text-sm mt-1">Gerencie as contas das corretoras do seu SaaS.</p>
        </div>
        <button 
          onClick={handleCreateTenant}
          className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Empresa
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Carregando empresas...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">Nome da Empresa</th>
                <th className="px-6 py-4">Documento</th>
                <th className="px-6 py-4">E-mail de Contato</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {tenants.map((tenant) => (
                <tr key={tenant.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{tenant.name}</td>
                  <td className="px-6 py-4 text-slate-500">{tenant.document}</td>
                  <td className="px-6 py-4 text-slate-500">{tenant.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      tenant.status === 0 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                    }`}>
                      {tenant.status === 0 ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-slate-400 hover:text-slate-600 cursor-pointer">
                    <MoreVertical className="w-5 h-5 inline" />
                  </td>
                </tr>
              ))}
              
              {tenants.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Nenhuma empresa encontrada. Crie a primeira!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
