"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Edit, LogOut, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/utils";
import type { Martyr } from "@/types/martyr";

type FormState = {
  id?: string;
  name: string;
  image: string;
  location: string;
  latitude: string;
  longitude: string;
  date: string;
  description: string;
};

const blankForm: FormState = {
  name: "",
  image: "",
  location: "",
  latitude: "",
  longitude: "",
  date: "",
  description: ""
};

export function AdminDashboard({ initialMartyrs }: { initialMartyrs: Martyr[] }) {
  const router = useRouter();
  const [martyrs, setMartyrs] = useState(initialMartyrs);
  const [form, setForm] = useState<FormState>(blankForm);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const title = useMemo(() => (form.id ? "Edit martyr" : "Add martyr"), [form.id]);

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openCreate() {
    setForm(blankForm);
    setMessage("");
    setOpen(true);
  }

  function openEdit(martyr: Martyr) {
    setForm({
      id: martyr.id,
      name: martyr.name,
      image: martyr.image,
      location: martyr.location,
      latitude: String(martyr.latitude),
      longitude: String(martyr.longitude),
      date: martyr.date.slice(0, 10),
      description: martyr.description
    });
    setMessage("");
    setOpen(true);
  }

  async function uploadImage(file: File) {
    const data = new FormData();
    data.append("file", file);
    const response = await fetch("/api/upload", { method: "POST", body: data });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Upload failed.");
    updateField("image", payload.url);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const response = await fetch(form.id ? `/api/martyrs/${form.id}` : "/api/martyrs", {
      method: form.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const payload = await response.json();
    setSaving(false);

    if (!response.ok) {
      setMessage(payload.error || "Unable to save.");
      return;
    }

    setMartyrs((current) => (form.id ? current.map((item) => (item.id === payload.id ? payload : item)) : [payload, ...current]));
    setOpen(false);
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this profile?")) return;
    const response = await fetch(`/api/martyrs/${id}`, { method: "DELETE" });
    if (response.ok) {
      setMartyrs((current) => current.filter((item) => item.id !== id));
      router.refresh();
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <main className="container py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">Admin</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">Manage martyrs</h1>
        </div>
        <div className="flex gap-2">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Add martyr
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
              </DialogHeader>
              <form onSubmit={submit} className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name" value={form.name} onChange={(value) => updateField("name", value)} />
                  <Field label="Location" value={form.location} onChange={(value) => updateField("location", value)} />
                  <Field label="Latitude" type="number" step="any" value={form.latitude} onChange={(value) => updateField("latitude", value)} />
                  <Field label="Longitude" type="number" step="any" value={form.longitude} onChange={(value) => updateField("longitude", value)} />
                  <Field label="Date" type="date" value={form.date} onChange={(value) => updateField("date", value)} />
                  <div className="space-y-2">
                    <Label htmlFor="image-upload">Upload image</Label>
                    <Input id="image-upload" type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && uploadImage(event.target.files[0]).catch((error) => setMessage(error.message))} />
                  </div>
                </div>
                <Field label="Image URL" value={form.image} onChange={(value) => updateField("image", value)} />
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" value={form.description} onChange={(event) => updateField("description", event.target.value)} required />
                </div>
                {message && <p className="text-sm text-destructive">{message}</p>}
                <Button disabled={saving}>
                  <Upload className="h-4 w-4" />
                  {saving ? "Saving..." : "Save profile"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={logout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
      <div className="grid gap-4">
        {martyrs.map((martyr) => (
          <Card key={martyr.id} className="bg-white/88 shadow-sm backdrop-blur">
            <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <Image src={martyr.image} alt={martyr.name} width={88} height={88} className="h-20 w-20 rounded-md object-cover" />
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">{martyr.name}</h2>
                <p className="text-sm text-muted-foreground">{martyr.location} · {formatDate(martyr.date)}</p>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{martyr.description}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => openEdit(martyr)} aria-label={`Edit ${martyr.name}`}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="icon" onClick={() => remove(martyr.id)} aria-label={`Delete ${martyr.name}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {!martyrs.length && (
          <Card className="bg-white/88 shadow-soft">
            <CardHeader>
              <CardTitle>No records yet</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">Add the first martyr profile to populate the public archive and map.</CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  step
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  step?: string;
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} step={step} value={value} onChange={(event) => onChange(event.target.value)} required />
    </div>
  );
}
