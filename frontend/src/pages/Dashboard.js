import { useEffect, useState } from "react";
import { api, formatBRL } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Package, TrendingUp, Percent, DollarSign } from "lucide-react";
import { useNavigate } from "react-router-dom";

const COLORS = ["#6366f1", "#34d399", "#f43f5e", "#fbbf24", "#3b82f6"];

const tooltipStyle = {
  contentStyle: { backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "8px", color: "#fff", fontSize: "13px" },
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.getStats().then((r) => setStats(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64" data-testid="dashboard-loading">
        <div className="animate-spin h-8 w-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
      </div>
    );
  }
  if (!stats) return null;

  const kpis = [
    { label: "Total Produtos", value: stats.total_products, icon: Package, color: "text-indigo-400", bg: "bg-indigo-500/10" },
    { label: "Markup Medio", value: `${stats.avg_markup}%`, icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Margem Media", value: `${stats.avg_margin}%`, icon: Percent, color: stats.avg_margin >= 0 ? "text-emerald-400" : "text-rose-400", bg: stats.avg_margin >= 0 ? "bg-emerald-500/10" : "bg-rose-500/10" },
    { label: "Lucro Total", value: formatBRL(stats.total_profit), icon: DollarSign, color: stats.total_profit >= 0 ? "text-emerald-400" : "text-rose-400", bg: stats.total_profit >= 0 ? "bg-emerald-500/10" : "bg-rose-500/10" },
  ];

  return (
    <div data-testid="dashboard-page" className="space-y-6">
      <div>
        <h1 className="font-outfit text-2xl md:text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-zinc-500 text-sm mt-1">Visao geral dos seus produtos e markup</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <Card key={i} className="glass-card animate-fade-in-up rounded-xl" style={{ animationDelay: `${i * 0.05}s` }} data-testid={`kpi-${i}`}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-zinc-500 uppercase tracking-widest font-medium">{kpi.label}</p>
                  <p className={`text-2xl font-bold font-mono mt-1.5 ${kpi.color}`}>{kpi.value}</p>
                </div>
                <div className={`h-10 w-10 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                  <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card rounded-xl">
          <CardHeader>
            <CardTitle className="font-outfit text-sm font-semibold text-white">Markup por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.products_by_category.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={stats.products_by_category}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="name" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#a1a1aa", fontSize: 11 }} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="avg_markup" fill="#6366f1" radius={[4, 4, 0, 0]} name="Markup %" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-zinc-600">
                <Package className="h-10 w-10 mb-2" />
                <p className="text-sm">Nenhum produto cadastrado</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card rounded-xl">
          <CardHeader>
            <CardTitle className="font-outfit text-sm font-semibold text-white">Distribuicao por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.products_by_category.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={stats.products_by_category} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={85} label={({ name, count }) => `${name} (${count})`} labelLine={{ stroke: "#52525b" }}>
                    {stats.products_by_category.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-zinc-600">
                <TrendingUp className="h-10 w-10 mb-2" />
                <p className="text-sm">Adicione produtos para ver o grafico</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card rounded-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-outfit text-sm font-semibold text-white">Produtos Recentes</CardTitle>
          <button onClick={() => navigate("/produtos")} className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium" data-testid="view-all-products">
            Ver todos
          </button>
        </CardHeader>
        <CardContent>
          {stats.recent_products.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Produto</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Categoria</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Custo Total</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Venda</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Markup</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Margem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recent_products.map((p) => (
                  <TableRow key={p.id} className="border-white/5 hover:bg-white/[0.03] transition-colors">
                    <TableCell className="text-white font-medium text-sm">{p.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-zinc-800 text-zinc-300 border-zinc-700 text-xs">{p.category_name}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-zinc-400 text-sm">{formatBRL(p.total_cost)}</TableCell>
                    <TableCell className="text-right font-mono text-white text-sm">{formatBRL(p.selling_price)}</TableCell>
                    <TableCell className="text-right font-mono text-indigo-400 text-sm">{p.markup_percentage}%</TableCell>
                    <TableCell className={`text-right font-mono text-sm ${p.profit_margin > 0 ? "text-emerald-400" : "text-rose-400"}`}>{p.profit_margin}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10 text-zinc-600">
              <p className="text-sm">Nenhum produto cadastrado.</p>
              <button onClick={() => navigate("/produtos")} className="text-indigo-400 text-sm hover:underline mt-1" data-testid="add-first-product">Adicionar primeiro produto</button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
