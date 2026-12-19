"use client";
import { useState } from "react";
import toast from "react-hot-toast";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  return (
    <main className="container-shell py-12 grid gap-8 lg:grid-cols-2">
      <div>
        <p className="text-sm font-semibold text-brand">Contact</p>
        <h1 className="mt-2 font-display text-4xl font-bold">We are here to help</h1>
        <p className="mt-4 text-slate-600">Questions about buying, selling, or your account? Send us a message.</p>
        <div className="mt-6 space-y-2 text-sm text-slate-700">
          <p><b>Email:</b> support@bechedaw.com</p>
          <p><b>Phone:</b> +880 1700-000000</p>
          <p><b>Hours:</b> Sat-Thu, 10:00 AM to 6:00 PM</p>
        </div>
      </div>
      <form className="card p-6 space-y-4" onSubmit={(e)=>{e.preventDefault(); toast.success("Message received (demo UI)."); setForm({name:"",email:"",message:""});}}>
        <div><label className="label">Name</label><input className="input" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
        <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
        <div><label className="label">Message</label><textarea className="input min-h-32" required value={form.message} onChange={e=>setForm({...form,message:e.target.value})} /></div>
        <button className="btn-primary">Send Message</button>
      </form>
    </main>
  );
}

