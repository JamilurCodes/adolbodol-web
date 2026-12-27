"use client";
import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, Store, UserRound } from "lucide-react";
import { PasswordChecklist } from "@/components/auth/password-checklist";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth.client";
import { getSafeCallbackURL } from "@/lib/navigation";
import { isPasswordValid } from "@/lib/password";
import { isHttpUrl } from "@/lib/url";
import { cn } from "@/lib/utils";

type Role = "user" | "seller";
const roles = [
  { value: "user" as const, label: "I want to buy", description: "Browse, save and purchase items.", icon: UserRound },
  { value: "seller" as const, label: "I want to sell", description: "Apply to list items after approval.", icon: Store },
];
export default function SignUpPage() {
  const router = useRouter(); const [role, setRole] = useState<Role>("user"); const [password, setPassword] = useState(""); const [visible, setVisible] = useState(false); const [submitting, setSubmitting] = useState(false);
  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = new FormData(event.currentTarget); const name = String(data.get("name") ?? "").trim(); const email = String(data.get("email") ?? "").trim().toLowerCase(); const image = String(data.get("image") ?? "").trim();
    if (name.length < 2 || !email) { toast.add({ type: "error", title: "Check your details", description: "Enter your name and a valid email address." }); return; }
    if (!isPasswordValid(password)) { toast.add({ type: "error", title: "Password needs work", description: "Use at least 6 characters with one uppercase and one lowercase letter." }); return; }
    if (image && !isHttpUrl(image)) { toast.add({ type: "error", title: "Invalid profile image", description: "Use a full http(s) image URL, or leave it empty." }); return; }
    setSubmitting(true); const callbackURL = getSafeCallbackURL("/dashboard");
    const { error } = await authClient.signUp.email({ name, email, password, image: image || undefined, role, callbackURL });
    if (error) { setSubmitting(false); toast.add({ type: "error", title: "Could not create your account", description: error.message ?? "Please check your details and try again." }); return; }
    toast.add({ type: "success", title: "Welcome to AdolBodol", description: role === "seller" ? "Your seller account is created and is waiting for approval." : "Your buyer account is ready." }); router.push(callbackURL); router.refresh();
  };
  return <div><div className="mb-7"><p className="text-[11px] font-black uppercase tracking-[.18em] text-brand">Join the community</p><h1 className="mt-3 text-3xl font-black tracking-[-.045em] sm:text-4xl">Create your AdolBodol account</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">One account to discover better finds or give your own items a second life.</p></div><Card className="rounded-3xl border-border py-0 shadow-xl shadow-black/5"><CardContent className="p-6 sm:p-8"><form onSubmit={submit} noValidate><FieldGroup className="gap-4"><Field><FieldLabel htmlFor="name">Full name</FieldLabel><Input id="name" name="name" className="h-11" placeholder="Your name" autoComplete="name" minLength={2} required /></Field><Field><FieldLabel htmlFor="email">Email address</FieldLabel><div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="email" name="email" type="email" className="h-11 pl-9" placeholder="you@example.com" autoComplete="email" required /></div></Field><Field><FieldLabel htmlFor="password">Password</FieldLabel><div className="relative"><LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="password" name="password" type={visible ? "text" : "password"} className="h-11 pl-9 pr-10" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a strong password" autoComplete="new-password" minLength={6} required /><button type="button" onClick={() => setVisible((x) => !x)} aria-label={visible ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:text-foreground">{visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div><PasswordChecklist password={password} /></Field><Field><FieldLabel htmlFor="image">Profile image URL <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel><Input id="image" name="image" type="url" className="h-11" placeholder="https://example.com/photo.jpg" maxLength={2048} /></Field><Field><FieldLabel>How would you like to use AdolBodol?</FieldLabel><div className="grid gap-3 sm:grid-cols-2">{roles.map((option) => { const Icon = option.icon; const selected = role === option.value; return <button key={option.value} type="button" onClick={() => setRole(option.value)} aria-pressed={selected} className={cn("relative rounded-xl border p-4 text-left transition", selected ? "border-brand bg-brand/5 ring-2 ring-brand/10" : "border-border hover:border-brand/40")}><span className="flex items-center justify-between"><Icon className="size-5 text-brand" />{selected && <Check className="size-4 text-brand" />}</span><span className="mt-3 block text-sm font-extrabold">{option.label}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{option.description}</span></button>; })}</div></Field><p className="rounded-xl bg-secondary/70 px-3.5 py-3 text-xs leading-5 text-muted-foreground">{role === "seller" ? "Seller accounts start with pending approval. You can still browse and buy while your seller access is reviewed." : "Buyer accounts are active immediately. You can apply to become a seller later from your dashboard."}</p><Button type="submit" disabled={submitting} className="mt-1 h-12 w-full rounded-xl text-sm font-extrabold">{submitting ? "Creating account…" : "Create account"}{!submitting && <ArrowRight className="size-4" />}</Button></FieldGroup></form></CardContent></Card><p className="mt-6 text-center text-sm text-muted-foreground">Already part of the community? <Link href="/sign-in" className="font-bold text-brand hover:underline">Sign in</Link></p></div>;
}
