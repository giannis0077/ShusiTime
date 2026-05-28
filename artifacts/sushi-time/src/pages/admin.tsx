import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Trash2, Pencil, Plus, LogOut, ChevronRight, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API = "/api";

type Category = {
  id: number;
  name: string;
  description: string;
  imagePath: string;
  displayOrder: number;
};

type MenuItem = {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  price: string;
  displayOrder: number;
};

function useAdminApi(password: string) {
  const headers = { "Content-Type": "application/json", "x-admin-password": password };

  async function apiFetch(path: string, options?: RequestInit) {
    const res = await fetch(`${API}${path}`, { ...options, headers: { ...headers, ...(options?.headers ?? {}) } });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? `HTTP ${res.status}`);
    }
    return res.json();
  }

  return {
    login: () => apiFetch("/admin/login", { method: "POST" }),
    getCategories: (): Promise<Category[]> => apiFetch("/admin/categories"),
    createCategory: (data: Omit<Category, "id" | "displayOrder">) =>
      apiFetch("/admin/categories", { method: "POST", body: JSON.stringify({ ...data, displayOrder: 0 }) }),
    updateCategory: (id: number, data: Partial<Category>) =>
      apiFetch(`/admin/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deleteCategory: (id: number) =>
      apiFetch(`/admin/categories/${id}`, { method: "DELETE" }),
    getItems: (): Promise<MenuItem[]> => apiFetch("/admin/items"),
    createItem: (data: Omit<MenuItem, "id" | "displayOrder">) =>
      apiFetch("/admin/items", { method: "POST", body: JSON.stringify({ ...data, displayOrder: 0 }) }),
    updateItem: (id: number, data: Partial<MenuItem>) =>
      apiFetch(`/admin/items/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    deleteItem: (id: number) =>
      apiFetch(`/admin/items/${id}`, { method: "DELETE" }),
  };
}

function LoginScreen({ onLogin }: { onLogin: (pw: string) => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/admin/login`, {
        method: "POST",
        headers: { "x-admin-password": pw, "Content-Type": "application/json" },
      });
      if (!res.ok) { setError("Wrong password"); return; }
      onLogin(pw);
    } catch {
      setError("Could not reach server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm bg-card border border-border rounded-2xl p-8 shadow-xl"
      >
        <div className="mb-8 text-center">
          <h1 className="font-serif text-3xl text-foreground mb-1">Sushi Time</h1>
          <p className="text-muted-foreground text-sm">Admin Panel</p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password" className="text-foreground">Password</Label>
            <Input
              id="password"
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Enter admin password"
              className="bg-background border-border"
              data-testid="input-admin-password"
              autoFocus
            />
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
          <Button type="submit" disabled={loading || !pw} className="rounded-full mt-2" data-testid="button-admin-login">
            {loading ? "Checking..." : "Sign In"}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}

type ItemForm = { name: string; description: string; price: string };
type CategoryForm = { name: string; description: string; imagePath: string };

function ItemDialog({
  open,
  onClose,
  onSave,
  initial,
  title,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (data: ItemForm) => Promise<void>;
  initial?: ItemForm;
  title: string;
}) {
  const [form, setForm] = useState<ItemForm>(initial ?? { name: "", description: "", price: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { setForm(initial ?? { name: "", description: "", price: "" }); setError(""); }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.price) { setError("Name and price are required"); return; }
    setSaving(true);
    try { await onSave(form); onClose(); } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally { setSaving(false); }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="bg-card border-border text-foreground">
        <DialogHeader><DialogTitle className="font-serif text-xl">{title}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-1.5">
            <Label>Name *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background border-border" placeholder="e.g. Dragon Roll" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Description</Label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-background border-border" placeholder="Short description" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Price *</Label>
            <Input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="bg-background border-border" placeholder="e.g. $14" />
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
          <DialogFooter className="gap-2 mt-2">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving} className="rounded-full">{saving ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CategoryDialog({
  open,
  onClose,
  onSave,
  initial,
  title,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (data: CategoryForm) => Promise<void>;
  initial?: CategoryForm;
  title: string;
}) {
  const [form, setForm] = useState<CategoryForm>(initial ?? { name: "", description: "", imagePath: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { setForm(initial ?? { name: "", description: "", imagePath: "" }); setError(""); }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) { setError("Name is required"); return; }
    setSaving(true);
    try { await onSave(form); onClose(); } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally { setSaving(false); }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="bg-card border-border text-foreground">
        <DialogHeader><DialogTitle className="font-serif text-xl">{title}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4 mt-2">
          <div className="flex flex-col gap-1.5">
            <Label>Category Name *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background border-border" placeholder="e.g. Rolls" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Description</Label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-background border-border" placeholder="Short description" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Image path</Label>
            <Input value={form.imagePath} onChange={(e) => setForm({ ...form, imagePath: e.target.value })} className="bg-background border-border" placeholder="e.g. /rolls.png" />
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
          <DialogFooter className="gap-2 mt-2">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving} className="rounded-full">{saving ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminPage() {
  const [password, setPassword] = useState(() => sessionStorage.getItem("admin_pw") ?? "");
  const [authed, setAuthed] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCatId, setActiveCatId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const [itemDialog, setItemDialog] = useState<{ open: boolean; item?: MenuItem }>({ open: false });
  const [catDialog, setCatDialog] = useState<{ open: boolean; cat?: Category }>({ open: false });

  const api = useAdminApi(password);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, its] = await Promise.all([api.getCategories(), api.getItems()]);
      setCategories(cats);
      setItems(its);
      if (!activeCatId && cats.length > 0) setActiveCatId(cats[0].id);
    } finally {
      setLoading(false);
    }
  }, [password]);

  function handleLogin(pw: string) {
    setPassword(pw);
    sessionStorage.setItem("admin_pw", pw);
    setAuthed(true);
  }

  function handleLogout() {
    sessionStorage.removeItem("admin_pw");
    setAuthed(false);
    setPassword("");
  }

  useEffect(() => {
    if (authed) refresh();
  }, [authed]);

  if (!authed) return <LoginScreen onLogin={handleLogin} />;

  const activeCategory = categories.find((c) => c.id === activeCatId);
  const activeItems = items.filter((i) => i.categoryId === activeCatId).sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <a href="/" className="font-serif text-xl font-bold text-primary">Sushi Time</a>
          <span className="text-muted-foreground text-sm font-sans">/ Admin</span>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-muted-foreground hover:text-foreground" data-testid="button-logout">
          <LogOut className="w-4 h-4" /> Sign out
        </Button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — categories */}
        <aside className="w-64 shrink-0 border-r border-border bg-card flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground font-sans">Categories</span>
            <Button
              size="icon"
              variant="ghost"
              className="w-7 h-7 text-primary hover:bg-primary/10"
              onClick={() => setCatDialog({ open: true })}
              data-testid="button-add-category"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <nav className="flex-1 overflow-y-auto py-2">
            {loading && categories.length === 0 && (
              <p className="text-muted-foreground text-sm px-4 py-3">Loading...</p>
            )}
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCatId(cat.id)}
                data-testid={`sidebar-cat-${cat.id}`}
                className={`w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-sm font-sans transition-colors
                  ${activeCatId === cat.id ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted/40"}`}
              >
                <span className="truncate">{cat.name}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-xs text-muted-foreground/60">
                    {items.filter((i) => i.categoryId === cat.id).length}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                </div>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content — items */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeCategory ? (
            <>
              {/* Category header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="font-serif text-2xl text-foreground">{activeCategory.name}</h2>
                  <p className="text-muted-foreground text-sm mt-0.5">{activeCategory.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 border-border text-muted-foreground hover:text-foreground"
                    onClick={() => setCatDialog({ open: true, cat: activeCategory })}
                    data-testid="button-edit-category"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit category
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="gap-1.5"
                    onClick={async () => {
                      if (!confirm(`Delete "${activeCategory.name}" and all its items?`)) return;
                      await api.deleteCategory(activeCategory.id);
                      setActiveCatId(null);
                      await refresh();
                    }}
                    data-testid="button-delete-category"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </Button>
                </div>
              </div>

              {/* Add item button */}
              <Button
                className="gap-2 mb-6 rounded-full"
                onClick={() => setItemDialog({ open: true })}
                data-testid="button-add-item"
              >
                <Plus className="w-4 h-4" /> Add Item
              </Button>

              {/* Items grid */}
              <AnimatePresence>
                {activeItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-muted-foreground text-sm gap-2">
                    <p>No items yet.</p>
                    <Button variant="outline" size="sm" onClick={() => setItemDialog({ open: true })} className="gap-1.5">
                      <Plus className="w-3.5 h-3.5" /> Add first item
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {activeItems.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-card border border-border rounded-xl p-4 flex flex-col gap-2"
                        data-testid={`item-card-${item.id}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-serif text-base text-foreground font-semibold leading-snug">{item.name}</h4>
                          <span className="font-sans font-bold text-primary text-sm shrink-0">{item.price}</span>
                        </div>
                        <p className="text-muted-foreground text-xs leading-relaxed flex-1">{item.description}</p>
                        <div className="flex gap-2 mt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1 flex-1 border-border text-muted-foreground hover:text-foreground text-xs"
                            onClick={() => setItemDialog({ open: true, item })}
                            data-testid={`button-edit-item-${item.id}`}
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="gap-1 text-destructive hover:bg-destructive/10 text-xs"
                            onClick={async () => {
                              if (!confirm(`Delete "${item.name}"?`)) return;
                              await api.deleteItem(item.id);
                              await refresh();
                            }}
                            data-testid={`button-delete-item-${item.id}`}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
              {categories.length === 0 ? "Add a category to get started." : "Select a category."}
            </div>
          )}
        </main>
      </div>

      {/* Item dialog */}
      <ItemDialog
        open={itemDialog.open}
        title={itemDialog.item ? "Edit Item" : "Add Item"}
        initial={itemDialog.item}
        onClose={() => setItemDialog({ open: false })}
        onSave={async (data) => {
          if (itemDialog.item) {
            await api.updateItem(itemDialog.item.id, data);
          } else {
            await api.createItem({ ...data, categoryId: activeCatId! });
          }
          await refresh();
        }}
      />

      {/* Category dialog */}
      <CategoryDialog
        open={catDialog.open}
        title={catDialog.cat ? "Edit Category" : "Add Category"}
        initial={catDialog.cat}
        onClose={() => setCatDialog({ open: false })}
        onSave={async (data) => {
          if (catDialog.cat) {
            await api.updateCategory(catDialog.cat.id, data);
          } else {
            const created = await api.createCategory(data);
            setActiveCatId(created.id);
          }
          await refresh();
        }}
      />
    </div>
  );
}
