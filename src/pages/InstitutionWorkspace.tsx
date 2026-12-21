import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Landmark, Trash2 } from "lucide-react";
import { formatGar, purposeError, researchAction } from "@/lib/researchAccess";
import { AcademyStudentsCard } from "@/components/research/AcademyStudentsCard";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { fetchMyInstitution, hasStudentLink, institutionWording, parseInstitutionKind, type InstitutionKind } from "@/lib/institutionKind";

const PAGE = 25;

function RegisterForm({ onDone }: { onDone: () => void }) {
  const [params] = useSearchParams();
  const [kind, setKind] = useState<InstitutionKind>(parseInstitutionKind(params.get("kind")));
  const [form, setForm] = useState({ name: "", city: "", country: "", website: "" });
  const w = institutionWording(kind);
  const register = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("register_institution", { _name: form.name, _city: form.city, _country: form.country, _website: form.website, _kind: kind });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Registered. GARF will review it."); onDone(); },
    onError: (e: Error) => toast.error(e.message || "Could not register the institution"),
  });
  const field = (key: keyof typeof form, label: string, placeholder: string) => (
    <div className="space-y-1">
      <Label htmlFor={`inst-${key}`}>{label}</Label>
      <Input id={`inst-${key}`} autoComplete="off" placeholder={placeholder} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </div>
  );
  return (
    <form className="border border-border rounded-sm p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); register.mutate(); }}>
      <h2 className="text-lg font-medium">Register your {w.the}</h2>
      <div className="space-y-2">
        <Label>Type of institution</Label>
        <RadioGroup value={kind} onValueChange={(v) => setKind(parseInstitutionKind(v))} className="flex flex-wrap gap-6">
          <div className="flex items-center gap-2"><RadioGroupItem value="academy" id="kind-academy" /><Label htmlFor="kind-academy" className="font-normal">Art academy or university</Label></div>
          <div className="flex items-center gap-2"><RadioGroupItem value="museum" id="kind-museum" /><Label htmlFor="kind-museum" className="font-normal">Museum</Label></div>
        </RadioGroup>
      </div>
      <p className="text-sm text-muted-foreground">
        Register once for the whole institution, then add your colleagues. GARF reviews each registration before access begins.
        If your {w.the} is already registered, ask the colleague who registered it to add your email address.
      </p>
      {field("name", `Name of the ${w.the}`, w.example)}
      <div className="grid sm:grid-cols-2 gap-4">
        {field("city", "City", w.city)}
        {field("country", "Country", w.country)}
      </div>
      {field("website", "Website", "https://")}
      <Button type="submit" disabled={register.isPending || form.name.trim().length < 2}>{register.isPending ? "Registering…" : `Register ${w.the}`}</Button>
    </form>
  );
}

function StaffCard({ institutionId }: { institutionId: string }) {
  const client = useQueryClient();
  const [email, setEmail] = useState("");
  const { data, isLoading, error } = useQuery({
    queryKey: ["institution-staff", institutionId],
    queryFn: async () => {
      const { data, error } = await supabase.from("institution_members").select("id, email, added_at").eq("institution_id", institutionId).order("email").order("id");
      if (error) throw error;
      return data ?? [];
    },
  });
  const done = () => client.invalidateQueries({ queryKey: ["institution-staff", institutionId] });
  const add = useMutation({
    mutationFn: async () => { const { error } = await supabase.rpc("add_institution_member", { _email: email }); if (error) throw error; },
    onSuccess: () => { toast.success("Employee added"); setEmail(""); done(); },
    onError: (e: Error) => toast.error(e.message || "Could not add the employee"),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.rpc("remove_institution_member", { _member_id: id }); if (error) throw error; },
    onSuccess: () => { toast.success("Employee removed"); done(); },
    onError: (e: Error) => toast.error(e.message || "Could not remove the employee"),
  });
  return (
    <section className="border border-border rounded-sm p-6 space-y-4">
      <h2 className="text-lg font-medium">Employees</h2>
      <p className="text-sm text-muted-foreground">Add colleagues by the email address of their GARF account. Removing an employee ends their access to every artist at once.</p>
      <form className="flex flex-wrap gap-2 items-end" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
        <div className="space-y-1 flex-1 min-w-[220px]">
          <Label htmlFor="staff-email">Employee's email address</Label>
          <Input id="staff-email" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Button type="submit" disabled={add.isPending || !email.trim()}>Add employee</Button>
      </form>
      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">Could not load employees.</p>}
      {!isLoading && !error && data?.length === 0 && <p className="text-sm text-muted-foreground">No employees added yet.</p>}
      <ul className="divide-y divide-border">
        {data?.map((m) => (
          <li key={m.id} className="flex items-center justify-between py-2">
            <span className="text-sm">{m.email}</span>
            <Button variant="ghost" size="sm" aria-label={`Remove ${m.email}`} disabled={remove.isPending} onClick={() => remove.mutate(m.id)}><Trash2 className="h-4 w-4" /></Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ArtistSearch() {
  const client = useQueryClient();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const mine = params.get("mine") === "1";
  const page = Math.max(0, Number.parseInt(params.get("p") ?? "0", 10) || 0);
  const [asking, setAsking] = useState<{ id: string; name: string } | null>(null);
  const [purpose, setPurpose] = useState("");
  const set = (key: string, value: string) => setParams((prev) => { const next = new URLSearchParams(prev); if (value) next.set(key, value); else next.delete(key); if (key !== "p") next.delete("p"); return next; }, { replace: true });

  const { data, isLoading, error } = useQuery({
    queryKey: ["research-artists", q, mine, page],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_research_artists", { _search: q, _only_mine: mine, _limit: PAGE, _offset: page * PAGE });
      if (error) throw error;
      return data ?? [];
    },
  });
  const refresh = () => client.invalidateQueries({ queryKey: ["research-artists"] });
  const ask = useMutation({
    mutationFn: async () => { const { error } = await supabase.rpc("request_research_access", { _artist_id: asking!.id, _purpose: purpose }); if (error) throw error; },
    onSuccess: () => { toast.success("Request sent to the artist"); setAsking(null); setPurpose(""); refresh(); },
    onError: (e: Error) => toast.error(e.message || "Could not send the request"),
  });
  const withdraw = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.rpc("revoke_research_access", { _request_id: id }); if (error) throw error; },
    onSuccess: () => { toast.success("Request withdrawn"); refresh(); },
    onError: (e: Error) => toast.error(e.message || "Could not withdraw the request"),
  });
  const problem = purposeError(purpose);

  return (
    <section className="border border-border rounded-sm p-6 space-y-4">
      <h2 className="text-lg font-medium">Artists</h2>
      <p className="text-sm text-muted-foreground">Find an artist and ask for access to read their catalogue for research. Each artist decides, and may withdraw access later.</p>
      <div className="flex flex-wrap items-center gap-4">
        <Input className="max-w-sm" autoComplete="off" placeholder="Search artists by name" aria-label="Search artists by name" value={q} onChange={(e) => set("q", e.target.value)} />
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={mine} onCheckedChange={(v) => set("mine", v === true ? "1" : "")} />
          Only artists I have asked
        </label>
      </div>
      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {error && <p className="text-sm text-destructive">Could not load artists.</p>}
      {!isLoading && !error && data?.length === 0 && <p className="text-sm text-muted-foreground">{mine ? "You have not asked any artist yet." : "No artist found."}</p>}
      <ul className="divide-y divide-border">
        {data?.map((a) => {
          const action = researchAction(a.request_status);
          return (
            <li key={a.artist_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium notranslate" translate="no">{a.full_name}</p>
                <p className="text-sm text-muted-foreground">{[formatGar(a.global_artist_id), a.country].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="flex items-center gap-2">
                {action === "open" && <Button asChild size="sm"><Link to={`/institution/artist/${a.artist_id}`}>View works</Link></Button>}
                {action === "waiting" && (<><Badge variant="secondary">Awaiting the artist</Badge><Button size="sm" variant="ghost" disabled={withdraw.isPending} onClick={() => withdraw.mutate(a.request_id!)}>Withdraw</Button></>)}
                {action === "ask" && (<>{a.request_status === "declined" && <Badge variant="outline">Declined</Badge>}{a.request_status === "revoked" && <Badge variant="outline">Access ended</Badge>}<Button size="sm" variant="outline" onClick={() => setAsking({ id: a.artist_id, name: a.full_name })}>Ask for access</Button></>)}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex justify-between">
        <Button variant="outline" size="sm" disabled={page === 0} onClick={() => set("p", page > 1 ? String(page - 1) : "")}>Previous</Button>
        <Button variant="outline" size="sm" disabled={(data?.length ?? 0) < PAGE} onClick={() => set("p", String(page + 1))}>Next</Button>
      </div>

      <Dialog open={!!asking} onOpenChange={(open) => { if (!open) { setAsking(null); setPurpose(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ask {asking?.name} for research access</DialogTitle>
            <DialogDescription>The artist sees your name, email address, institution and the purpose below. You can read the catalogue only after the artist approves.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1">
            <Label htmlFor="research-purpose">Research purpose</Label>
            <Textarea id="research-purpose" rows={5} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="What are you researching, and how will the records be used?" />
            {purpose.length > 0 && problem && <p className="text-sm text-muted-foreground">{problem}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setAsking(null); setPurpose(""); }}>Cancel</Button>
            <Button disabled={!!problem || ask.isPending} onClick={() => ask.mutate()}>{ask.isPending ? "Sending…" : "Send request"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

const InstitutionWorkspace = () => {
  const navigate = useNavigate();
  const client = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => { if (!user) navigate("/login"); else setUserId(user.id); });
  }, [navigate]);

  const { data: institution, isLoading, error } = useQuery({
    queryKey: ["my-institution", userId],
    enabled: !!userId,
    queryFn: () => fetchMyInstitution(userId!),
  });
  const [params] = useSearchParams();
  const title = institution ? institutionWording(institution.kind).plural : parseInstitutionKind(params.get("kind")) === "museum" ? "Museums" : "Art Academies, Universities & Museums";
  const isOwner = !!institution && institution.owner_id === userId;

  return (
    <AppLayout title={title}>
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {(!userId || isLoading) && <p className="text-sm text-muted-foreground">Loading…</p>}
        {error && <p className="text-sm text-destructive">Could not load your institution.</p>}
        {userId && !isLoading && !error && !institution && <RegisterForm onDone={() => client.invalidateQueries({ queryKey: ["my-institution"] })} />}
        {institution && (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <Landmark className="h-7 w-7" />
              <h2 className="text-2xl">{institution.name}</h2>
              <Badge variant={institution.status === "approved" ? "default" : "secondary"}>
                {institution.status === "approved" ? "Approved by GARF" : institution.status === "pending" ? "Awaiting GARF approval" : "Not approved"}
              </Badge>
            </div>
            {institution.status === "pending" && <p className="text-sm text-muted-foreground">GARF is reviewing this registration. The artist list opens once it is approved{isOwner ? "; you can already add your colleagues below" : ""}.</p>}
            {institution.status === "declined" && <p className="text-sm text-muted-foreground">GARF has not approved this registration, so research access is not available.</p>}
            {institution.status === "approved" && hasStudentLink(institution.kind) && <AcademyStudentsCard code={institution.student_link_code} />}
            {institution.status === "approved" && <ArtistSearch />}
            {isOwner && <StaffCard institutionId={institution.id} />}
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default InstitutionWorkspace;
