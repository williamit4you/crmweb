"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Plus, GripVertical, Mail, Phone, Calendar } from "lucide-react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  insuranceType: string;
  status: number;
  temperature: number;
  createdAt: string;
}

const COLUMNS = [
  { id: 0, title: "Novo", color: "border-blue-200 bg-blue-50 text-blue-800" },
  { id: 1, title: "Em Contato", color: "border-purple-200 bg-purple-50 text-purple-800" },
  { id: 2, title: "Cotação Enviada", color: "border-amber-200 bg-amber-50 text-amber-800" },
  { id: 3, title: "Negociação", color: "border-orange-200 bg-orange-50 text-orange-800" },
  { id: 4, title: "Fechado (Ganho)", color: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  { id: 5, title: "Perdido", color: "border-red-200 bg-red-50 text-red-800" },
];

export default function LeadsKanban() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLead, setNewLead] = useState({ name: "", email: "", phone: "", insuranceType: "", source: "Site" });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await api.get("/leads");
      setLeads(response.data);
    } catch (error) {
      console.error("Erro ao carregar leads:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = parseInt(destination.droppableId);
    
    // Optimistic update
    setLeads(prevLeads => 
      prevLeads.map(lead => 
        lead.id === draggableId ? { ...lead, status: newStatus } : lead
      )
    );

    try {
      await api.patch(`/leads/${draggableId}/status`, { status: newStatus });
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      // Revert on error
      fetchLeads();
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/leads", newLead);
      setIsModalOpen(false);
      setNewLead({ name: "", email: "", phone: "", insuranceType: "", source: "Site" });
      fetchLeads();
    } catch (error) {
      alert("Erro ao criar lead.");
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Funil de Vendas</h1>
          <p className="text-slate-500 text-sm mt-1">Arraste os cards para atualizar a fase do negócio.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Lead
        </button>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex-1 flex overflow-x-auto pb-4 gap-6 items-start h-[calc(100vh-180px)]">
            {COLUMNS.map((column) => {
              const columnLeads = leads.filter(l => l.status === column.id);
              
              return (
                <div key={column.id} className="w-80 flex-shrink-0 flex flex-col max-h-full">
                  <div className={`px-4 py-3 rounded-t-xl border-t border-x font-semibold text-sm flex justify-between items-center ${column.color}`}>
                    <span>{column.title}</span>
                    <span className="bg-white bg-opacity-50 px-2 py-0.5 rounded-full text-xs">
                      {columnLeads.length}
                    </span>
                  </div>
                  
                  <Droppable droppableId={column.id.toString()}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 min-h-[150px] p-3 rounded-b-xl border-x border-b border-slate-200 overflow-y-auto transition-colors ${
                          snapshot.isDraggingOver ? "bg-slate-100" : "bg-slate-50"
                        }`}
                      >
                        {columnLeads.map((lead, index) => (
                          <Draggable key={lead.id} draggableId={lead.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-white p-4 rounded-lg shadow-sm border border-slate-200 mb-3 group relative ${
                                  snapshot.isDragging ? "shadow-lg rotate-2" : "hover:border-blue-300"
                                }`}
                              >
                                <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
                                  <GripVertical className="w-4 h-4 text-slate-400" />
                                </div>
                                <h4 className="font-semibold text-slate-800 text-sm mb-1 pr-6">{lead.name}</h4>
                                <div className="space-y-1.5 mt-3">
                                  <div className="flex items-center text-xs text-slate-500">
                                    <Phone className="w-3 h-3 mr-1.5" /> {lead.phone || "Sem telefone"}
                                  </div>
                                  <div className="flex items-center text-xs text-slate-500 truncate">
                                    <Mail className="w-3 h-3 mr-1.5" /> {lead.email || "Sem e-mail"}
                                  </div>
                                </div>
                                <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                                    {lead.insuranceType || "Auto"}
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    {new Date(lead.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}

      {/* Modal Novo Lead */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800">Adicionar Novo Lead</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleCreateLead} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                <input required type="text" value={newLead.name} onChange={e => setNewLead({...newLead, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Telefone</label>
                  <input required type="text" value={newLead.phone} onChange={e => setNewLead({...newLead, phone: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                  <input type="email" value={newLead.email} onChange={e => setNewLead({...newLead, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Seguro</label>
                <select value={newLead.insuranceType} onChange={e => setNewLead({...newLead, insuranceType: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 outline-none">
                  <option value="Auto">Automóvel</option>
                  <option value="Vida">Vida</option>
                  <option value="Saude">Saúde</option>
                  <option value="Residencial">Residencial</option>
                  <option value="Empresarial">Empresarial</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded-lg">Salvar Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
