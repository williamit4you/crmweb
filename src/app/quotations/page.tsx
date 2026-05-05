"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Plus, MoreVertical } from "lucide-react";

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({ customerId: "", insuranceType: "Auto", insuranceCompany: "", premiumAmount: 0 });

  useEffect(() => {
    fetchQuotations();
    fetchCustomers();
  }, []);

  const fetchQuotations = async () => {
    try {
      const response = await api.get("/quotations");
      setQuotations(response.data);
    } catch (error) {
      console.error("Erro ao buscar cotações:", error);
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
      await api.put(`/quotations/${editingItem.id}`, editingItem);
      setEditingItem(null);
      fetchQuotations();
    } catch (error) {
      alert("Erro ao atualizar.");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.customerId) return alert("Selecione um cliente.");
    try {
      await api.post("/quotations", { ...newItem, status: 0 });
      setIsCreateModalOpen(false);
      setNewItem({ customerId: "", insuranceType: "Auto", insuranceCompany: "", premiumAmount: 0 });
      fetchQuotations();
    } catch (error) {
      alert("Erro ao criar cotação.");
    }
  };

  const statusMap = {
    0: { label: "Rascunho", color: "bg-slate-100 text-slate-800" },
    1: { label: "Enviada", color: "bg-blue-100 text-blue-800" },
    2: { label: "Aprovada", color: "bg-emerald-100 text-emerald-800" },
    3: { label: "Rejeitada", color: "bg-red-100 text-red-800" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cotações</h1>
          <p className="text-slate-500 text-sm mt-1">Gerencie as cotações enviadas para os clientes.</p>
        </div>
        <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4 mr-2" />
          Nova Cotação
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Carregando cotações...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">Seguradora</th>
                <th className="px-6 py-4">Tipo</th>
                <th className="px-6 py-4">Prêmio</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {quotations.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{q.insuranceCompany || "-"}</td>
                  <td className="px-6 py-4 text-slate-500">{q.insuranceType || "-"}</td>
                  <td className="px-6 py-4 text-slate-500">R$ {q.premiumAmount?.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${(statusMap as any)[q.status]?.color}`}>
                      {(statusMap as any)[q.status]?.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => setEditingItem(q)} className="text-blue-600 font-medium hover:text-blue-800 text-sm">Editar</button>
                  </td>
                </tr>
              ))}
              
              {quotations.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Nenhuma cotação encontrada. Crie a primeira a partir de um Lead!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800">Nova Cotação</h2>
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
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Seguro</label>
                  <select value={newItem.insuranceType} onChange={e => setNewItem({...newItem, insuranceType: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none">
                    <option value="Auto">Auto</option>
                    <option value="Vida">Vida</option>
                    <option value="Saude">Saúde</option>
                    <option value="Residencial">Residencial</option>
                    <option value="Empresarial">Empresarial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Seguradora</label>
                  <input required type="text" value={newItem.insuranceCompany} onChange={e => setNewItem({...newItem, insuranceCompany: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Prêmio (R$)</label>
                <input required type="number" step="0.01" value={newItem.premiumAmount} onChange={e => setNewItem({...newItem, premiumAmount: parseFloat(e.target.value)})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg">Criar Cotação</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800">Editar Cotação</h2>
              <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select value={editingItem.status} onChange={e => setEditingItem({...editingItem, status: parseInt(e.target.value)})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none">
                  <option value={0}>Rascunho</option>
                  <option value={1}>Enviada</option>
                  <option value={2}>Aprovada</option>
                  <option value={3}>Rejeitada</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Prêmio (R$)</label>
                <input required type="number" step="0.01" value={editingItem.premiumAmount} onChange={e => setEditingItem({...editingItem, premiumAmount: parseFloat(e.target.value)})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg">Salvar Cotação</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
