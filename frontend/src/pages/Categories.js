import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Tags } from "lucide-react";
import { toast } from "sonner";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadCategories(); }, []);

  const loadCategories = async () => {
    try { const res = await api.getCategories(); setCategories(res.data); } catch { /* silent */ }
  };

  const openNew = () => { setForm({ name: "", description: "" }); setEditing(null); setDialogOpen(true); };
  const openEdit = (c) => { setForm({ name: c.name, description: c.description || "" }); setEditing(c); setDialogOpen(true); };

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error("Informe o nome da categoria"); return; }
    setSaving(true);
    try {
      if (editing) { await api.updateCategory(editing.id, form); toast.success("Categoria atualizada"); }
      else { await api.createCategory(form); toast.success("Categoria criada"); }
      setDialogOpen(false);
      loadCategories();
    } catch { toast.error("Erro ao salvar"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await api.deleteCategory(id); toast.success("Categoria removida"); loadCategories(); }
    catch { toast.error("Erro ao remover"); }
  };

  const presets = ["Camisetas", "Calcas", "Vestidos", "Saias", "Blusas", "Jaquetas", "Shorts", "Moda Intima", "Acessorios", "Calcados"];

  const addPreset = async (name) => {
    if (categories.find((c) => c.name.toLowerCase() === name.toLowerCase())) {
      toast.info("Categoria ja existe"); return;
    }
    try { await api.createCategory({ name, description: `Categoria de ${name.toLowerCase()}` }); toast.success(`"${name}" adicionada`); loadCategories(); }
    catch { toast.error("Erro"); }
  };

  return (
    <div data-testid="categories-page" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-outfit text-2xl md:text-3xl font-bold text-white">Categorias</h1>
          <p className="text-zinc-500 text-sm mt-1">Organize seus produtos por categoria</p>
        </div>
        <Button onClick={openNew} className="bg-white text-black hover:bg-zinc-200 font-medium active:scale-95" data-testid="add-category-btn">
          <Plus className="h-4 w-4 mr-2" /> Nova Categoria
        </Button>
      </div>

      <Card className="glass-card rounded-xl">
        <CardHeader>
          <CardTitle className="font-outfit text-sm font-semibold text-white">Categorias Sugeridas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button key={p} onClick={() => addPreset(p)} className={`px-3 py-1.5 text-xs rounded-md border transition-all active:scale-95 ${categories.find((c) => c.name.toLowerCase() === p.toLowerCase()) ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10 cursor-default" : "border-zinc-700 text-zinc-400 hover:border-indigo-500/30 hover:text-indigo-400 hover:bg-indigo-500/10"}`} data-testid={`preset-${p.toLowerCase()}`}>
                {categories.find((c) => c.name.toLowerCase() === p.toLowerCase()) ? "+" : "+"} {p}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card rounded-xl">
        <CardContent className="p-0">
          {categories.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Nome</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Descricao</TableHead>
                  <TableHead className="text-zinc-500 text-xs uppercase tracking-wider">Criada em</TableHead>
                  <TableHead className="w-20" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((c) => (
                  <TableRow key={c.id} className="border-white/5 hover:bg-white/[0.03] transition-colors">
                    <TableCell className="text-white font-medium">{c.name}</TableCell>
                    <TableCell className="text-zinc-400 text-sm">{c.description || "-"}</TableCell>
                    <TableCell className="text-zinc-500 text-sm font-mono">{c.created_at ? new Date(c.created_at).toLocaleDateString("pt-BR") : "-"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(c)} className="p-1.5 hover:bg-white/10 rounded transition-colors" data-testid={`edit-category-${c.id}`}>
                          <Pencil className="h-3 w-3 text-zinc-400" />
                        </button>
                        <button onClick={() => handleDelete(c.id)} className="p-1.5 hover:bg-white/10 rounded transition-colors" data-testid={`delete-category-${c.id}`}>
                          <Trash2 className="h-3 w-3 text-zinc-500 hover:text-rose-400" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-zinc-600">
              <Tags className="h-12 w-12 mb-3" />
              <p className="text-sm">Nenhuma categoria criada</p>
              <p className="text-xs text-zinc-700 mt-1">Use as sugestoes acima ou crie uma nova</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-md" data-testid="category-dialog">
          <DialogHeader>
            <DialogTitle className="font-outfit text-white">{editing ? "Editar Categoria" : "Nova Categoria"}</DialogTitle>
            <DialogDescription className="text-zinc-500">Defina o nome e descricao da categoria</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-zinc-300 text-sm">Nome *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Vestidos" className="bg-zinc-950 border-zinc-800 text-white" data-testid="category-name-input" />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300 text-sm">Descricao</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descricao da categoria..." className="bg-zinc-950 border-zinc-800 text-white min-h-[60px]" data-testid="category-desc-input" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)} className="text-zinc-400 hover:text-white" data-testid="cancel-category-btn">Cancelar</Button>
            <Button onClick={handleSubmit} disabled={saving} className="bg-white text-black hover:bg-zinc-200 font-medium active:scale-95" data-testid="save-category-btn">
              {saving ? "Salvando..." : editing ? "Atualizar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
