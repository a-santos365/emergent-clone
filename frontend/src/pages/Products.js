import { useEffect, useState } from "react";
import { api, formatBRL } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, MoreVertical, Pencil, Trash2, Search, Package } from "lucide-react";
import { toast } from "sonner";

const emptyForm = { name: "", category_id: "", cost_price: "", fixed_expenses: "0", variable_expenses: "0", markup_percentage: "", notes: "" };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [p, c] = await Promise.all([api.getProducts(), api.getCategories()]);
      setProducts(p.data);
      setCategories(c.data);
    } catch { toast.error("Erro ao carregar dados"); }
  };

  const openNew = () => { setForm(emptyForm); setEditing(null); setDialogOpen(true); };
  const openEdit = (p) => {
    setForm({ name: p.name, category_id: p.category_id, cost_price: String(p.cost_price), fixed_expenses: String(p.fixed_expenses), variable_expenses: String(p.variable_expenses), markup_percentage: String(p.markup_percentage), notes: p.notes || "" });
    setEditing(p);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.category_id || !form.cost_price || !form.markup_percentage) {
      toast.error("Preencha os campos obrigatorios"); return;
    }
    setSaving(true);
    try {
      const data = { ...form, cost_price: parseFloat(form.cost_price), fixed_expenses: parseFloat(form.fixed_expenses || 0), variable_expenses: parseFloat(form.variable_expenses || 0), markup_percentage: parseFloat(form.markup_percentage) };
      if (editing) { await api.updateProduct(editing.id, data); toast.success("Produto atualizado"); }
      else { await api.createProduct(data); toast.success("Produto criado"); }
      setDialogOpen(false);
      loadData();
    } catch { toast.error("Erro ao salvar"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await api.deleteProduct(id); toast.success("Produto removido"); loadData(); }
    catch { toast.error("Erro ao remover"); }
  };

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "all" || p.category_id === filterCat;
    return matchSearch && matchCat;
  });

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  // Preview calculation
  const previewCalc = () => {
    const cost = parseFloat(form.cost_price || 0);
    const fixed = parseFloat(form.fixed_expenses || 0);
    const variable = parseFloat(form.variable_expenses || 0);
    const markup = parseFloat(form.markup_percentage || 0);
    const total = cost + fixed + variable;
    const selling = total * (1 + markup / 100);
    const profit = selling - total;
    const margin = selling > 0 ? (profit / selling) * 100 : 0;
    return { total, selling, profit, margin };
  };

  const preview = previewCalc();

  return (
    <div data-testid="products-page" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-outfit text-2xl md:text-3xl font-bold text-white">Produtos</h1>
          <p className="text-zinc-500 text-sm mt-1">{products.length} produtos cadastrados</p>
        </div>
        <Button onClick={openNew} className="bg-white text-black hover:bg-zinc-200 font-medium active:scale-95 transition-all" data-testid="add-product-btn">
          <Plus className="h-4 w-4 mr-2" /> Novo Produto
        </Button>
      </div>

      <Card className="glass-card rounded-xl">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input placeholder="Buscar produto..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-600" data-testid="search-products" />
            </div>
            <Select value={filterCat} onValueChange={setFilterCat}>
              <SelectTrigger className="w-full sm:w-48 bg-zinc-950 border-zinc-800 text-white" data-testid="filter-category">
                <SelectValue placeholder="Todas categorias" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all" className="text-white">Todas categorias</SelectItem>
                {categories.map((c) => (<SelectItem key={c.id} value={c.id} className="text-white">{c.name}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card rounded-xl">
        <CardContent className="p-0">
          {filtered.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Produto</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Categoria</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Custo</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Venda</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Markup</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Margem</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider text-right">Lucro</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id} className="border-white/5 hover:bg-white/[0.03] transition-colors">
                    <TableCell className="text-white font-medium">{p.name}</TableCell>
                    <TableCell><Badge variant="secondary" className="bg-zinc-800 text-zinc-300 border-zinc-700 text-xs">{p.category_name}</Badge></TableCell>
                    <TableCell className="text-right font-mono text-zinc-400 text-sm">{formatBRL(p.total_cost)}</TableCell>
                    <TableCell className="text-right font-mono text-white text-sm">{formatBRL(p.selling_price)}</TableCell>
                    <TableCell className="text-right font-mono text-indigo-400 text-sm">{p.markup_percentage}%</TableCell>
                    <TableCell className={`text-right font-mono text-sm ${p.profit_margin > 0 ? "text-emerald-400" : "text-rose-400"}`}>{p.profit_margin}%</TableCell>
                    <TableCell className={`text-right font-mono text-sm ${p.profit_per_unit > 0 ? "text-emerald-400" : "text-rose-400"}`}>{formatBRL(p.profit_per_unit)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-1 hover:bg-white/10 rounded transition-colors" data-testid={`product-menu-${p.id}`}><MoreVertical className="h-4 w-4 text-zinc-400" /></button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-zinc-900 border-zinc-800">
                          <DropdownMenuItem onClick={() => openEdit(p)} className="text-white cursor-pointer" data-testid={`edit-product-${p.id}`}><Pencil className="h-3 w-3 mr-2" />Editar</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDelete(p.id)} className="text-rose-400 cursor-pointer" data-testid={`delete-product-${p.id}`}><Trash2 className="h-3 w-3 mr-2" />Excluir</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-zinc-600">
              <Package className="h-12 w-12 mb-3" />
              <p className="text-sm">Nenhum produto encontrado</p>
              <Button onClick={openNew} variant="link" className="text-indigo-400 mt-2" data-testid="add-product-empty">Adicionar produto</Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg" data-testid="product-dialog">
          <DialogHeader>
            <DialogTitle className="font-outfit text-white">{editing ? "Editar Produto" : "Novo Produto"}</DialogTitle>
            <DialogDescription className="text-zinc-500">Preencha os dados do produto para calcular o markup</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            <div className="space-y-2">
              <Label className="text-zinc-300 text-sm">Nome do Produto *</Label>
              <Input value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Ex: Camiseta Basica" className="bg-zinc-950 border-zinc-800 text-white" data-testid="product-name-input" />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300 text-sm">Categoria *</Label>
              <Select value={form.category_id} onValueChange={(v) => updateField("category_id", v)}>
                <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white" data-testid="product-category-select">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  {categories.map((c) => (<SelectItem key={c.id} value={c.id} className="text-white">{c.name}</SelectItem>))}
                </SelectContent>
              </Select>
              {categories.length === 0 && <p className="text-xs text-amber-400">Crie categorias primeiro na aba Categorias</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-zinc-300 text-sm">Custo (R$) *</Label>
                <Input type="number" step="0.01" value={form.cost_price} onChange={(e) => updateField("cost_price", e.target.value)} placeholder="0.00" className="bg-zinc-950 border-zinc-800 text-white font-mono" data-testid="product-cost-input" />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300 text-sm">Markup (%) *</Label>
                <Input type="number" step="0.1" value={form.markup_percentage} onChange={(e) => updateField("markup_percentage", e.target.value)} placeholder="100" className="bg-zinc-950 border-zinc-800 text-white font-mono" data-testid="product-markup-input" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-zinc-300 text-sm">Desp. Fixas (R$)</Label>
                <Input type="number" step="0.01" value={form.fixed_expenses} onChange={(e) => updateField("fixed_expenses", e.target.value)} placeholder="0.00" className="bg-zinc-950 border-zinc-800 text-white font-mono" data-testid="product-fixed-input" />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300 text-sm">Desp. Variaveis (R$)</Label>
                <Input type="number" step="0.01" value={form.variable_expenses} onChange={(e) => updateField("variable_expenses", e.target.value)} placeholder="0.00" className="bg-zinc-950 border-zinc-800 text-white font-mono" data-testid="product-variable-input" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300 text-sm">Observacoes</Label>
              <Textarea value={form.notes} onChange={(e) => updateField("notes", e.target.value)} placeholder="Notas sobre o produto..." className="bg-zinc-950 border-zinc-800 text-white min-h-[60px]" data-testid="product-notes-input" />
            </div>

            {form.cost_price && form.markup_percentage && (
              <div className="bg-zinc-950 rounded-lg p-4 border border-white/5 space-y-2">
                <p className="text-xs text-zinc-500 uppercase tracking-wider font-medium">Preview do Calculo</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-zinc-400">Custo Total:</span><span className="font-mono text-white text-right">{formatBRL(preview.total)}</span>
                  <span className="text-zinc-400">Preco de Venda:</span><span className="font-mono text-white text-right">{formatBRL(preview.selling)}</span>
                  <span className="text-zinc-400">Lucro/Unidade:</span><span className={`font-mono text-right ${preview.profit >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{formatBRL(preview.profit)}</span>
                  <span className="text-zinc-400">Margem:</span><span className={`font-mono text-right ${preview.margin >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{preview.margin.toFixed(1)}%</span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)} className="text-zinc-400 hover:text-white" data-testid="cancel-product-btn">Cancelar</Button>
            <Button onClick={handleSubmit} disabled={saving} className="bg-white text-black hover:bg-zinc-200 font-medium active:scale-95" data-testid="save-product-btn">
              {saving ? "Salvando..." : editing ? "Atualizar" : "Criar Produto"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
