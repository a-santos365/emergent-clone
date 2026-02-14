import { useEffect, useState } from "react";
import { api, formatBRL } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Globe, Trash2, Sparkles, Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export default function MarketResearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [allResults, setAllResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [compForm, setCompForm] = useState({ product_name: "", competitor_name: "", price: "", url: "" });
  const [aiForm, setAiForm] = useState({ product_name: "", category: "Roupas", cost_price: "" });
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => { loadResults(); }, []);

  const loadResults = async () => {
    try { const res = await api.getResearch(); setAllResults(res.data); } catch { /* silent */ }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await api.searchMarket({ query: searchQuery });
      setSearchResults(res.data.results);
      loadResults();
      toast[res.data.count > 0 ? "success" : "info"](`${res.data.count} resultados encontrados`);
    } catch { toast.error("Erro na pesquisa"); }
    finally { setSearching(false); }
  };

  const handleAddCompetitor = async () => {
    if (!compForm.product_name || !compForm.competitor_name || !compForm.price) {
      toast.error("Preencha os campos obrigatorios"); return;
    }
    try {
      await api.addCompetitor({ ...compForm, price: parseFloat(compForm.price) });
      toast.success("Preco adicionado");
      setCompForm({ product_name: "", competitor_name: "", price: "", url: "" });
      loadResults();
    } catch { toast.error("Erro ao adicionar"); }
  };

  const handleAIResearch = async () => {
    if (!aiForm.product_name || !aiForm.cost_price) { toast.error("Preencha nome e custo"); return; }
    setAiLoading(true);
    try {
      const prices = allResults.filter((r) => r.price > 0).map((r) => r.price);
      const res = await api.aiSuggest({
        product_name: aiForm.product_name,
        category: aiForm.category,
        cost_price: parseFloat(aiForm.cost_price),
        competitor_prices: prices.slice(0, 10),
      });
      setAiResult(res.data);
      toast.success("Analise concluida");
    } catch { toast.error("Erro na analise IA"); }
    finally { setAiLoading(false); }
  };

  const handleDeleteResult = async (id) => {
    try { await api.deleteResearch(id); loadResults(); } catch { toast.error("Erro ao remover"); }
  };

  const handleClearAll = async () => {
    try { await api.clearResearch(); setAllResults([]); setSearchResults([]); toast.success("Resultados limpos"); } catch { toast.error("Erro"); }
  };

  const avgPrice = allResults.length > 0 ? allResults.reduce((s, r) => s + r.price, 0) / allResults.length : 0;

  return (
    <div data-testid="market-research-page" className="space-y-6">
      <div>
        <h1 className="font-outfit text-2xl md:text-3xl font-bold text-white">Pesquisa de Mercado</h1>
        <p className="text-zinc-500 text-sm mt-1">Compare precos com a concorrencia e obtenha insights</p>
      </div>

      {allResults.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="glass-card rounded-xl">
            <CardContent className="p-4">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Precos Coletados</p>
              <p className="font-mono text-2xl text-white mt-1">{allResults.length}</p>
            </CardContent>
          </Card>
          <Card className="glass-card rounded-xl">
            <CardContent className="p-4">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Preco Medio</p>
              <p className="font-mono text-2xl text-indigo-400 mt-1">{formatBRL(avgPrice)}</p>
            </CardContent>
          </Card>
          <Card className="glass-card rounded-xl">
            <CardContent className="p-4">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Faixa de Preco</p>
              <p className="font-mono text-lg text-white mt-1">
                {formatBRL(Math.min(...allResults.map((r) => r.price)))} - {formatBRL(Math.max(...allResults.map((r) => r.price)))}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="search" className="space-y-4">
        <TabsList className="bg-zinc-900 border border-white/10">
          <TabsTrigger value="search" className="data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-400" data-testid="tab-search">
            <Globe className="h-3 w-3 mr-1.5" />Web Search
          </TabsTrigger>
          <TabsTrigger value="manual" className="data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-400" data-testid="tab-manual">
            <Plus className="h-3 w-3 mr-1.5" />Manual
          </TabsTrigger>
          <TabsTrigger value="ai" className="data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-400" data-testid="tab-ai">
            <Sparkles className="h-3 w-3 mr-1.5" />Analise IA
          </TabsTrigger>
        </TabsList>

        <TabsContent value="search">
          <Card className="glass-card rounded-xl">
            <CardContent className="p-5 space-y-4">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                  <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearch()} placeholder="Ex: vestido midi feminino, camiseta basica..." className="pl-9 bg-zinc-950 border-zinc-800 text-white" data-testid="market-search-input" />
                </div>
                <Button onClick={handleSearch} disabled={searching} className="bg-white text-black hover:bg-zinc-200 font-medium active:scale-95" data-testid="market-search-btn">
                  {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Search className="h-4 w-4 mr-2" />Pesquisar</>}
                </Button>
              </div>
              {searchResults.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-zinc-500">{searchResults.length} resultados encontrados</p>
                  {searchResults.map((r) => (
                    <div key={r.id} className="bg-zinc-950 border border-white/5 rounded-lg p-3 flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm truncate">{r.product_name}</p>
                        <p className="text-zinc-500 text-xs truncate">{r.source}</p>
                      </div>
                      <span className="font-mono text-indigo-400 font-medium ml-3">{formatBRL(r.price)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manual">
          <Card className="glass-card rounded-xl">
            <CardContent className="p-5 space-y-4">
              <p className="text-sm text-zinc-400">Adicione manualmente precos de concorrentes para comparacao.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-sm">Produto *</Label>
                  <Input value={compForm.product_name} onChange={(e) => setCompForm({ ...compForm, product_name: e.target.value })} placeholder="Ex: Calca Jeans Skinny" className="bg-zinc-950 border-zinc-800 text-white" data-testid="comp-product" />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-sm">Concorrente *</Label>
                  <Input value={compForm.competitor_name} onChange={(e) => setCompForm({ ...compForm, competitor_name: e.target.value })} placeholder="Ex: Renner, C&A, Zara..." className="bg-zinc-950 border-zinc-800 text-white" data-testid="comp-name" />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-sm">Preco (R$) *</Label>
                  <Input type="number" step="0.01" value={compForm.price} onChange={(e) => setCompForm({ ...compForm, price: e.target.value })} placeholder="0.00" className="bg-zinc-950 border-zinc-800 text-white font-mono" data-testid="comp-price" />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-sm">URL (opcional)</Label>
                  <Input value={compForm.url} onChange={(e) => setCompForm({ ...compForm, url: e.target.value })} placeholder="https://..." className="bg-zinc-950 border-zinc-800 text-white" data-testid="comp-url" />
                </div>
              </div>
              <Button onClick={handleAddCompetitor} className="bg-white text-black hover:bg-zinc-200 font-medium active:scale-95" data-testid="add-competitor-btn">
                <Plus className="h-4 w-4 mr-2" />Adicionar Preco
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai">
          <Card className="glass-card rounded-xl border-indigo-500/20">
            <CardContent className="p-5 space-y-4">
              <p className="text-sm text-zinc-400">Use IA para analisar o mercado e sugerir o markup ideal com base nos dados coletados.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-sm">Produto *</Label>
                  <Input value={aiForm.product_name} onChange={(e) => setAiForm({ ...aiForm, product_name: e.target.value })} placeholder="Ex: Blusa Feminina" className="bg-zinc-950 border-zinc-800 text-white" data-testid="ai-product" />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-sm">Categoria</Label>
                  <Input value={aiForm.category} onChange={(e) => setAiForm({ ...aiForm, category: e.target.value })} placeholder="Blusas" className="bg-zinc-950 border-zinc-800 text-white" data-testid="ai-category" />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-400 text-sm">Custo (R$) *</Label>
                  <Input type="number" step="0.01" value={aiForm.cost_price} onChange={(e) => setAiForm({ ...aiForm, cost_price: e.target.value })} placeholder="0.00" className="bg-zinc-950 border-zinc-800 text-white font-mono" data-testid="ai-cost" />
                </div>
              </div>
              <Button onClick={handleAIResearch} disabled={aiLoading} className="bg-indigo-500 text-white hover:bg-indigo-600 font-medium active:scale-95" data-testid="ai-research-btn">
                {aiLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                Analisar com IA
              </Button>
              {aiResult && (
                <div className="mt-4 bg-zinc-950 border border-indigo-500/20 rounded-lg p-5 animate-fade-in-up">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-indigo-400" />
                    <h3 className="font-outfit text-sm font-semibold text-white">Analise: {aiResult.product_name}</h3>
                  </div>
                  <div className="ai-response text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap" data-testid="ai-market-result">{aiResult.analysis_text}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {allResults.length > 0 && (
        <Card className="glass-card rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-outfit text-sm font-semibold text-white">Todos os Precos Coletados ({allResults.length})</CardTitle>
            <Button variant="ghost" size="sm" onClick={handleClearAll} className="text-zinc-500 hover:text-rose-400 text-xs" data-testid="clear-results-btn">
              <Trash2 className="h-3 w-3 mr-1" />Limpar
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Produto</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Fonte</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Preco</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Tipo</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {allResults.map((r) => (
                  <TableRow key={r.id} className="border-white/5 hover:bg-white/[0.03] transition-colors">
                    <TableCell className="text-white text-sm truncate max-w-[200px]">{r.product_name}</TableCell>
                    <TableCell className="text-zinc-400 text-sm truncate max-w-[150px]">{r.source}</TableCell>
                    <TableCell className="text-right font-mono text-indigo-400 text-sm">{formatBRL(r.price)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`text-xs ${r.manual ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-zinc-800 text-zinc-400 border-zinc-700"}`}>
                        {r.manual ? "Manual" : "Web"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <button onClick={() => handleDeleteResult(r.id)} className="p-1 hover:bg-white/10 rounded transition-colors" data-testid={`delete-result-${r.id}`}>
                        <Trash2 className="h-3 w-3 text-zinc-500 hover:text-rose-400" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
