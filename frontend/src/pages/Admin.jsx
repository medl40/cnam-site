import { useCallback, useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { Show, UserButton, useAuth } from "@clerk/react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, RotateCcw, ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { http, authed, asList } from "@/lib/api";

const today = () => new Date().toISOString().slice(0, 10);
const NEWS_EMPTY = { title_ar: "", title_fr: "", title_en: "", body_ar: "", body_fr: "", body_en: "", image: "", video_url: "", date: today() };
const ANN_EMPTY = { title_ar: "", title_fr: "", title_en: "", kind: "tender", link: "", date: today() };
const inp = "w-full rounded-xl border border-[var(--ink)]/15 bg-white px-4 py-3 text-sm outline-none focus:border-[var(--indigo)]";
const btn = "inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-display text-sm font-semibold transition-colors";

const useApi = () => {
  const { getToken } = useAuth();
  return useCallback(async (method, url, data) => {
    const cfg = await authed(getToken);
    return method === "get" || method === "delete" ? http[method](url, cfg) : http[method](url, data, cfg);
  }, [getToken]);
};

const F = ({ label, children }) => <label className="grid gap-1.5 text-xs font-semibold text-[var(--muted-ink)]">{label}{children}</label>;

const EditDialog = ({ open, onClose, title, fields, value, setValue, onSave }) => (
  <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
    <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto" data-testid="admin-edit-dialog">
      <DialogHeader><DialogTitle className="font-display">{title}</DialogTitle></DialogHeader>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
        {fields.map(([k, label, type, opts]) => (
          <div key={k} className={type === "area" || type === "wide" ? "sm:col-span-2" : ""}>
            <F label={label}>
              {type === "area" ? <textarea rows={3} className={inp} value={value[k]} onChange={(e) => setValue({ ...value, [k]: e.target.value })} data-testid={`admin-field-${k}`} dir={k.endsWith("_ar") ? "rtl" : "ltr"} />
                : type === "select" ? <select className={inp} value={value[k]} onChange={(e) => setValue({ ...value, [k]: e.target.value })} data-testid={`admin-field-${k}`}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                : <input type={type === "date" ? "date" : "text"} required={k === "title_ar" || k === "date"} className={inp} value={value[k]} onChange={(e) => setValue({ ...value, [k]: e.target.value })} data-testid={`admin-field-${k}`} dir={k.endsWith("_ar") ? "rtl" : "ltr"} />}
            </F>
          </div>
        ))}
        <button type="submit" className={`${btn} bg-[var(--ink)] text-white hover:bg-[var(--magenta)] sm:col-span-2 sm:w-fit`} data-testid="admin-save-btn">Enregistrer</button>
      </form>
    </DialogContent>
  </Dialog>
);

const NEWS_FIELDS = [
  ["title_ar", "Titre (arabe) *", "wide"], ["title_fr", "Titre (français)", "wide"], ["title_en", "Titre (anglais)", "wide"],
  ["body_ar", "Texte (arabe)", "area"], ["body_fr", "Texte (français)", "area"], ["body_en", "Texte (anglais)", "area"],
  ["image", "Image (URL)", "text"], ["video_url", "Vidéo YouTube (URL)", "text"], ["date", "Date *", "date"],
];
const KINDS = [["tender", "Appel d'offres"], ["notice", "Annonce"], ["recruitment", "Recrutement"]];
const ANN_FIELDS = [
  ["title_ar", "Titre (arabe) *", "wide"], ["title_fr", "Titre (français)", "wide"], ["title_en", "Titre (anglais)", "wide"],
  ["kind", "Type", "select", KINDS], ["date", "Date *", "date"], ["link", "Lien du document (URL)", "wide"],
];

const CrudTab = ({ api, path, adminPath, empty, fields, label, render }) => {
  const [items, setItems] = useState([]);
  const [edit, setEdit] = useState(null);
  const [value, setValue] = useState(empty);
  const load = useCallback(() => { http.get(path).then((r) => setItems(asList(r))).catch(() => setItems([])); }, [path]);
  useEffect(() => { load(); }, [load]);
  const open = (item) => { setEdit(item ? item.id : "new"); setValue(item ? { ...empty, ...item } : empty); };
  const save = async () => {
    try {
      const { id, ...body } = value;
      if (edit === "new") await api("post", adminPath, body); else await api("put", `${adminPath}/${edit}`, body);
      toast.success("Enregistré"); setEdit(null); load();
    } catch { toast.error("Erreur : vérifiez les champs"); }
  };
  const remove = async (id) => {
    if (!window.confirm("Supprimer définitivement ?")) return;
    try { await api("delete", `${adminPath}/${id}`); toast.success("Supprimé"); load(); } catch { toast.error("Erreur"); }
  };
  return (
    <div>
      <button onClick={() => open(null)} className={`${btn} mb-6 bg-[var(--magenta)] text-white hover:bg-[var(--magenta-deep)]`} data-testid={`admin-add-${label}`}><Plus className="h-4 w-4" />Ajouter</button>
      <div className="divide-y divide-[var(--ink)]/10 rounded-2xl bg-white">
        {items.map((it) => (
          <div key={it.id} className="flex items-center gap-4 p-4" data-testid={`admin-row-${it.id}`}>
            <div className="min-w-0 flex-1">{render(it)}</div>
            <button onClick={() => open(it)} className="rounded-full p-2 hover:bg-[var(--sand)]" aria-label="Modifier" data-testid={`admin-edit-${it.id}`}><Pencil className="h-4 w-4" /></button>
            <button onClick={() => remove(it.id)} className="rounded-full p-2 text-red-700 hover:bg-red-50" aria-label="Supprimer" data-testid={`admin-delete-${it.id}`}><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        {items.length === 0 && <p className="p-6 text-sm text-[var(--muted-ink)]">Aucun élément.</p>}
      </div>
      <EditDialog open={!!edit} onClose={() => setEdit(null)} title={edit === "new" ? "Ajouter" : "Modifier"} fields={fields} value={value} setValue={setValue} onSave={save} />
    </div>
  );
};

const MessagesTab = ({ api }) => {
  const [items, setItems] = useState([]);
  const load = useCallback(() => { api("get", "/admin/messages").then((r) => setItems(asList(r))).catch(() => setItems([])); }, [api]);
  useEffect(() => { load(); }, [load]);
  const toggle = async (m) => { await api("patch", `/admin/messages/${m.id}`, { resolved: !m.resolved }); load(); };
  const remove = async (m) => { if (window.confirm("Supprimer ce message ?")) { await api("delete", `/admin/messages/${m.id}`); load(); } };
  return (
    <div className="grid gap-4">
      {items.map((m) => (
        <div key={m.id} className={`rounded-2xl bg-white p-5 ${m.resolved ? "opacity-60" : ""}`} data-testid={`admin-message-${m.id}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-display font-semibold">{m.subject}</div>
            <div className="text-xs text-[var(--muted-ink)]">{new Date(m.created_at).toLocaleString("fr-FR")}</div>
          </div>
          <div className="mt-1 text-sm text-[var(--muted-ink)]">{m.name} · <a className="underline" href={`mailto:${m.email}`}>{m.email}</a>{m.phone && ` · ${m.phone}`}</div>
          <p className="mt-3 whitespace-pre-line text-sm">{m.message}</p>
          <div className="mt-4 flex gap-2">
            <button onClick={() => toggle(m)} className={`${btn} bg-[var(--sand)] hover:bg-[var(--cyan)]`} data-testid={`admin-message-toggle-${m.id}`}>{m.resolved ? <><RotateCcw className="h-4 w-4" />Rouvrir</> : <><Check className="h-4 w-4" />Traité</>}</button>
            <button onClick={() => remove(m)} className={`${btn} text-red-700 hover:bg-red-50`} data-testid={`admin-message-delete-${m.id}`}><Trash2 className="h-4 w-4" />Supprimer</button>
          </div>
        </div>
      ))}
      {items.length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-[var(--muted-ink)]">Aucun message.</p>}
    </div>
  );
};

const UsersTab = ({ api }) => {
  const [data, setData] = useState({ users: [], roles: [] });
  const load = useCallback(() => { api("get", "/users").then((r) => setData({ users: r.data?.users ?? [], roles: r.data?.roles ?? [] })).catch(() => {}); }, [api]);
  useEffect(() => { load(); }, [load]);
  const setRole = async (u, role) => {
    try { await api("patch", `/users/${u.user_id}/role`, { role }); toast.success("Rôle mis à jour"); } catch (e) { toast.error(e?.response?.data?.detail || "Erreur"); }
    load();
  };
  return (
    <div className="divide-y divide-[var(--ink)]/10 rounded-2xl bg-white">
      {data.users.map((u) => (
        <div key={u.user_id} className="flex items-center justify-between gap-4 p-4" data-testid={`admin-user-${u.user_id}`}>
          <span className="truncate text-sm">{u.email || u.user_id}</span>
          <select value={u.role} onChange={(e) => setRole(u, e.target.value)} className="rounded-full border px-3 py-1.5 text-sm" data-testid={`admin-user-role-${u.user_id}`}>
            {data.roles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
};

const Dashboard = () => {
  const api = useApi();
  const [me, setMe] = useState(null);
  const [denied, setDenied] = useState(false);
  useEffect(() => { api("get", "/me").then((r) => setMe(r.data)).catch(() => setDenied(true)); }, [api]);
  if (denied) return <p className="p-10">Erreur de connexion.</p>;
  if (!me) return <p className="p-10 text-[var(--muted-ink)]">Chargement…</p>;
  if (me.role !== "admin") return (
    <div className="mx-auto max-w-lg rounded-3xl bg-white p-10 text-center" data-testid="admin-denied">
      <h1 className="font-display text-2xl font-bold">Accès réservé</h1>
      <p className="mt-3 text-sm text-[var(--muted-ink)]">Le compte {me.email} n'a pas les droits administrateur.</p>
    </div>
  );
  const fmt = (d) => new Date(d).toLocaleDateString("fr-FR");
  return (
    <Tabs defaultValue="news" className="w-full" data-testid="admin-dashboard">
      <TabsList className="mb-8 flex h-auto flex-wrap justify-start gap-1 rounded-full bg-white p-1">
        {[["news", "Actualités"], ["ann", "Annonces"], ["msg", "Messages"], ["users", "Utilisateurs"]].map(([v, l]) => (
          <TabsTrigger key={v} value={v} className="rounded-full px-5 py-2 font-display data-[state=active]:bg-[var(--ink)] data-[state=active]:text-white" data-testid={`admin-tab-${v}`}>{l}</TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="news"><CrudTab api={api} label="news" path="/news" adminPath="/admin/news" empty={NEWS_EMPTY} fields={NEWS_FIELDS}
        render={(n) => <div className="flex items-center gap-4">{n.image && <img src={n.image} alt="" className="h-12 w-16 rounded-lg object-cover" />}<div className="min-w-0"><div className="truncate font-semibold" dir="auto">{n.title_fr || n.title_ar}</div><div className="text-xs text-[var(--muted-ink)]">{fmt(n.date)}</div></div></div>} /></TabsContent>
      <TabsContent value="ann"><CrudTab api={api} label="ann" path="/announcements" adminPath="/admin/announcements" empty={ANN_EMPTY} fields={ANN_FIELDS}
        render={(a) => <div><div className="truncate font-semibold" dir="auto">{a.title_fr || a.title_ar}</div><div className="text-xs text-[var(--muted-ink)]">{fmt(a.date)} · {KINDS.find((k) => k[0] === a.kind)?.[1]}</div></div>} /></TabsContent>
      <TabsContent value="msg"><MessagesTab api={api} /></TabsContent>
      <TabsContent value="users"><UsersTab api={api} /></TabsContent>
    </Tabs>
  );
};

export default function Admin() {
  return (
    <main className="min-h-screen bg-[var(--sand)]" dir="ltr" data-testid="admin-page">
      <div className="flex items-center justify-between bg-[var(--ink)] px-5 py-4 text-white lg:px-10">
        <Link to="/" className="flex items-center gap-3 font-display text-sm font-semibold" data-testid="admin-back-home"><ArrowLeft className="h-4 w-4" />CNAM · Espace admin</Link>
        <Show when="signed-in"><UserButton /></Show>
      </div>
      <div className="mx-auto max-w-5xl px-5 py-10">
        <Show when="signed-in"><Dashboard /></Show>
        <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
      </div>
    </main>
  );
}
