"use client";

import { useAuth } from "@/context/AuthContext";
import { Users, FileText, CheckCircle, Clock } from "lucide-react";

export default function TenantDashboard() {
  const { user } = useAuth();

  const metrics = [
    { title: "Total de Leads", value: "148", icon: Users, color: "bg-blue-500" },
    { title: "Apólices Ativas", value: "32", icon: CheckCircle, color: "bg-emerald-500" },
    { title: "Renovações Próximas", value: "7", icon: Clock, color: "bg-amber-500" },
    { title: "Propostas Pendentes", value: "12", icon: FileText, color: "bg-purple-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard da Corretora</h1>
          <p className="text-slate-500 text-sm mt-1">Bem-vindo de volta, {user?.name}!</p>
        </div>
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
    </div>
  );
}
