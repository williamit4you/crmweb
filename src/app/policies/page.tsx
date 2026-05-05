"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Plus, MoreVertical, FileText } from "lucide-react";

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({ 
    customerId: "", 
    policyNumber: "", 
    insuranceType: "Auto", 
    insuranceCompany: "", 
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
    premiumAmount: 0 
  });

  useEffect(() => {
    fetchPolicies();
    fetchCustomers();
  }, []);

  const fetchPolicies = async () => {
    try {
      const response = await api.get("/policies");
      setPolicies(response.data);
    } catch (error) {
      console.error("Erro ao buscar apólices:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await api.get("/customers");
      setCustomers(response.data);
    } catch (error) {
      console.error("Erro ao buscar clientes:", error);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(`/policies/${editingItem.id}`, editingItem);
      setEditingItem(null);
      fetchPolicies();
    } catch (error) {
      alert("Erro ao atualizar.");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.customerId) return alert("Selecione um cliente.");
    try {
      await api.post("/policies", { ...newItem, status: 0 });
      setIsCreateModalOpen(false);
      setNewItem({ 
        customerId: "", policyNumber: "", insuranceType: "Auto", insuranceCompany: "", 
        startDate: new Date().toISOString().split('T')[0], endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0], premiumAmount: 0 
      });
      fetchPolicies();
    } catch (error) {
      alert("Erro ao criar apólice.");
    }
  };

  const statusMap = {
    0: { label: "Ativa", color: "bg-emerald-100 text-emerald-800" },
    1: { label: "Vencida", color: "bg-red-100 text-red-800" },
    2: { label: "Cancelada", color: "bg-slate-100 text-slate-800" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Apólices</h1>
          <p className="text-slate-500 text-sm mt-1">Gerencie os seguros ativos dos seus clientes.</p>
        </div>
        <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4 mr-2" />
          Emitir Apólice
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Carregando apólices...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">Nº da Apólice</th>
                <th className="px-6 py-4">Seguradora</th>
                <th className="px-6 py-4">Vigência</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {policies.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900 flex items-center">
                    <FileText className="w-4 h-4 mr-2 text-slate-400" />
                    {p.policyNumber || "S/N"}
                  </td>
                  <td className="px-6 py-4 text-slate-500">{p.insuranceCompany} - {p.insuranceType}</td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(p.startDate).toLocaleDateString()} a {new Date(p.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${(statusMap as any)[p.status]?.color}`}>
                      {(statusMap as any)[p.status]?.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => setEditingItem(p)} className="text-blue-600 font-medium hover:text-blue-800 text-sm">Editar</button>
                  </td>
                </tr>
              ))}
              
              {policies.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Nenhuma apólice emitida. Converta uma Proposta para começar!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden max-h-screen overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white">
              <h2 className="text-lg font-bold text-slate-800">Nova Apólice</h2>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cliente</label>
                <select required value={newItem.customerId} onChange={e => setNewItem({...newItem, customerId: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none">
                  <option value="">Selecione um cliente</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nº Apólice</label>
                  <input required type="text" value={newItem.policyNumber} onChange={e => setNewItem({...newItem, policyNumber: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tipo Seguro</label>
                  <select value={newItem.insuranceType} onChange={e => setNewItem({...newItem, insuranceType: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none">
                    <option value="Auto">Auto</option>
                    <option value="Vida">Vida</option>
                    <option value="Empresarial">Empresarial</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Seguradora</label>
                <input required type="text" value={newItem.insuranceCompany} onChange={e => setNewItem({...newItem, insuranceCompany: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Início Vigência</label>
                  <input required type="date" value={newItem.startDate} onChange={e => setNewItem({...newItem, startDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Fim Vigência</label>
                  <input required type="date" value={newItem.endDate} onChange={e => setNewItem({...newItem, endDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Prêmio Total (R$)</label>
                <input required type="number" step="0.01" value={newItem.premiumAmount} onChange={e => setNewItem({...newItem, premiumAmount: parseFloat(e.target.value)})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg">Emitir Apólice</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800">Editar Apólice</h2>
              <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select value={editingItem.status} onChange={e => setEditingItem({...editingItem, status: parseInt(e.target.value)})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none">
                  <option value={0}>Ativa</option>
                  <option value={1}>Vencida</option>
                  <option value={2}>Cancelada</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg">Salvar Apólice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
