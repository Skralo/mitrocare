"use client";

import { put } from "@vercel/blob/client";
import { Check, ChevronRight, FileImage, Film, LoaderCircle, LockKeyhole, UploadCloud, X } from "lucide-react";
import { DragEvent, FormEvent, useEffect, useRef, useState } from "react";

type UploadItem = { file: File; progress: number; state: "waiting" | "uploading" | "done" | "error" };

const formatSize = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

export default function Home() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [items, setItems] = useState<UploadItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/assets").then((response) => setAuthorized(response.ok)).catch(() => setAuthorized(false));
  }, []);

  async function login(event: FormEvent) {
    event.preventDefault();
    setAuthError("");
    const response = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (response.ok) setAuthorized(true);
    else setAuthError("Geslo ni pravilno. Poskusi ponovno.");
  }

  function addFiles(files: FileList | File[]) {
    const valid = Array.from(files).filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"));
    setItems((current) => [...current, ...valid.map((file) => ({ file, progress: 0, state: "waiting" as const }))]);
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  }

  async function uploadAll() {
    const waiting = items.map((item, index) => ({ item, index })).filter(({ item }) => item.state === "waiting" || item.state === "error");
    for (const { item, index } of waiting) {
      setItems((current) => current.map((value, i) => i === index ? { ...value, state: "uploading", progress: 3 } : value));
      try {
        await put(item.file.name, item.file, {
          access: "public",
          handleUploadUrl: "/api/upload",
          multipart: item.file.size > 10 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => setItems((current) => current.map((value, i) => i === index ? { ...value, progress: percentage } : value)),
        });
        setItems((current) => current.map((value, i) => i === index ? { ...value, state: "done", progress: 100 } : value));
      } catch {
        setItems((current) => current.map((value, i) => i === index ? { ...value, state: "error" } : value));
      }
    }
  }

  if (authorized === null) return <main className="center"><LoaderCircle className="spinner" /></main>;

  if (!authorized) return (
    <main className="login-shell">
      <div className="brand"><span className="brand-mark">M</span><span>MITROCARE</span></div>
      <section className="login-card">
        <div className="lock"><LockKeyhole size={23} /></div>
        <p className="eyebrow">ZASEBNA POVEZAVA</p>
        <h1>Dobrodošli.</h1>
        <p className="lede">Za varno predajo materialov vnesite geslo, ki ste ga prejeli.</p>
        <form onSubmit={login}>
          <label htmlFor="password">Geslo za dostop</label>
          <div className="password-row">
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoFocus />
            <button aria-label="Nadaljuj"><ChevronRight size={20} /></button>
          </div>
          {authError && <p className="error-text">{authError}</p>}
        </form>
      </section>
      <p className="privacy"><LockKeyhole size={12} /> Vaše datoteke so varno shranjene in dostopne samo projektni ekipi.</p>
    </main>
  );

  const done = items.length > 0 && items.every((item) => item.state === "done");
  return (
    <main className="app-shell">
      <header><div className="brand"><span className="brand-mark">M</span><span>MITROCARE</span></div><span className="secure"><LockKeyhole size={13} /> VARNA PREDAJA</span></header>
      <section className="hero">
        <p className="eyebrow">PROJEKTNI MATERIALI</p>
        <h1>Pošljite nam svoje<br /><em>fotografije in videe.</em></h1>
        <p className="lede">Preprosto povlecite datoteke v spodnje polje. Za kakovosten končni izdelek prosimo pošljite originale.</p>
      </section>

      {done ? <section className="success-card"><div className="success-icon"><Check /></div><p className="eyebrow">USPEŠNO POSLANO</p><h2>Hvala za materiale.</h2><p>Vse datoteke so varno prispele. Okno lahko zaprete ali pa dodate še kaj.</p><button className="secondary" onClick={() => setItems([])}>Dodaj še datoteke</button></section> : <>
        <section className={`dropzone ${dragging ? "dragging" : ""}`} onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop} onClick={() => inputRef.current?.click()}>
          <input ref={inputRef} type="file" multiple accept="image/*,video/*" onChange={(e) => e.target.files && addFiles(e.target.files)} />
          <div className="upload-icon"><UploadCloud /></div>
          <h2>Povlecite datoteke sem</h2>
          <p>ali kliknite za izbiro iz naprave</p>
          <span>JPG, PNG, HEIC, MP4, MOV in druge slike ali videi</span>
        </section>

        {items.length > 0 && <section className="file-panel">
          <div className="file-heading"><strong>Izbrane datoteke</strong><span>{items.length} {items.length === 1 ? "datoteka" : "datotek"}</span></div>
          <div className="file-list">{items.map((item, index) => <div className="file" key={`${item.file.name}-${index}`}>
            <div className="file-type">{item.file.type.startsWith("video/") ? <Film /> : <FileImage />}</div>
            <div className="file-info"><strong>{item.file.name}</strong><span>{formatSize(item.file.size)}{item.state === "error" && " · Napaka — poskusi ponovno"}</span>{item.state === "uploading" && <div className="progress"><i style={{ width: `${item.progress}%` }} /></div>}</div>
            {item.state === "done" ? <span className="done"><Check /></span> : item.state === "uploading" ? <span className="percent">{Math.round(item.progress)}%</span> : <button className="remove" aria-label="Odstrani" onClick={() => setItems((current) => current.filter((_, i) => i !== index))}><X /></button>}
          </div>)}</div>
          <button className="primary" onClick={uploadAll} disabled={items.some((item) => item.state === "uploading")}><UploadCloud size={18} /> Pošlji vse datoteke</button>
        </section>}
      </>}
      <footer><p><LockKeyhole size={13} /> Varen prenos neposredno v projektno mapo.</p><p>Potrebujete pomoč? <a href="mailto:hello@mitrocare.si">Pišite nam</a></p></footer>
    </main>
  );
}
