"use client";

import { useAuth } from "@/context/AuthContext";
import { Users, Building, Activity, ShieldCheck } from "lucide-react";

export default function SuperAdminDashboard() {
  const { user } = useAuth();

  const metrics = [
    { title: "Empresas Ativas", value: "24", icon: Building, color: "bg-blue-500" },
    { title: "Usuários Totais", value: "1,204", icon: Users, color: "bg-emerald-500" },
    { title: "Status do Sistema", value: "Online", icon: Activity, color: "bg-indigo-500" },
    { title: "Módulo de Segurança", value: "Ativo", icon: ShieldCheck, color: "bg-purple-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Visão Geral - SuperAdmin</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.title} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center">
              <div className={`p-4 rounded-lg ${metric.color} bg-opacity-10 mr-4`}>
                <Icon className={`w-6 h-6 ${metric.color.replace('bg-', 'text-')}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">{metric.title}</p>
                <p className="text-2xl font-bold text-slate-900">{metric.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mt-8">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Atividade Recente das Corretoras</h2>
        <div className="text-slate-500 text-sm">
          A integração com a API de métricas detalhadas será conectada em breve.
        </div>
      </div>
    </div>
  );
}
