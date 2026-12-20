import { useState } from "react";
import { toast } from "sonner";
import { Phone, Mail, Send, Facebook, Youtube } from "lucide-react";
import { useLang } from "@/i18n";
import { http, STATIC_PREVIEW } from "@/lib/api";
import { Eyebrow, Reveal, Star } from "@/components/Primitives";

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };
const inputCls = "w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-5 py-4 text-sm text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--muted-ink)] focus:border-[var(--indigo)]";

const Field = ({ name, form, setForm, label, type = "text", area = false, required = true }) => {
  const props = { id: `c-${name}`, value: form[name], required, placeholder: label, "aria-label": label,
    onChange: (e) => setForm({ ...form, [name]: e.target.value }), className: inputCls, "data-testid": `contact-${name}-input` };
  return area ? <textarea rows={5} {...props} /> : <input type={type} {...props} />;
};

const ContactForm = () => {
  const { t } = useLang();
  const [form, setForm] = useState(EMPTY);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  if (STATIC_PREVIEW) {
    return <p className="rounded-2xl bg-[var(--sand)] p-5 text-sm text-[var(--muted-ink)]">{t.contact.preview}</p>;
  }
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await http.post("/messages", form);
      toast.success(t.contact.ok);
      setForm(EMPTY);
      setAgree(false);
    } catch {
      toast.error(t.contact.err);
    } finally {
      setBusy(false);
    }
  };
  const c = t.contact;
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" data-testid="contact-form">
      <Field name="name" label={c.name} form={form} setForm={setForm} />
      <Field name="email" type="email" label={c.email} form={form} setForm={setForm} />
      <Field name="phone" type="tel" label={c.phone} form={form} setForm={setForm} required={false} />
      <Field name="subject" label={c.subject} form={form} setForm={setForm} />
      <div className="sm:col-span-2"><Field name="message" area label={c.message} form={form} setForm={setForm} /></div>
      <label className="flex items-center gap-3 text-sm text-[var(--muted-ink)] sm:col-span-2">
        <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="h-4 w-4 accent-[var(--magenta)]" data-testid="contact-consent-checkbox" />
        {c.consent}
      </label>
      <button type="submit" disabled={busy} data-testid="contact-form-submit"
        className="group flex items-center justify-center gap-3 rounded-full bg-[var(--ink)] px-8 py-4 font-display text-sm font-semibold text-white transition-colors duration-300 hover:bg-[var(--magenta)] disabled:opacity-60 sm:col-span-2 sm:w-fit">
        {busy ? c.sending : c.send}<Send className="flip-rtl h-4 w-4 transition-transform group-hover:translate-x-1" />
      </button>
    </form>
  );
};

export const Contact = () => {
  const { t } = useLang();
  return (
    <section id="contact" className="mx-auto max-w-[1400px] px-5 pb-24 md:pb-32 lg:px-10" data-testid="contact-section">
      <div className="grid gap-6 lg:grid-cols-12">
        <Reveal className="rounded-[32px] bg-white p-7 md:p-12 lg:col-span-7">
          <Eyebrow>{t.contact.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display text-3xl font-bold text-[var(--ink)] md:text-4xl">{t.contact.title}</h2>
          <p className="mb-10 mt-3 text-[var(--muted-ink)]">{t.contact.sub}</p>
          <ContactForm />
        </Reveal>
        <Reveal delay={0.1} className="grain relative flex flex-col overflow-hidden rounded-[32px] bg-[var(--indigo)] p-7 text-white md:p-12 lg:col-span-5">
          <Star color="var(--magenta)" className="absolute -end-10 -top-10 h-48 w-48 opacity-50" />
          <div className="eyebrow relative text-white/85">{t.contact.info}</div>
          <a href="tel:1919" className="relative mt-10 block" data-testid="contact-callcenter">
            <div className="text-sm text-white/80">{t.contact.callcenter}</div>
            <div className="font-display text-7xl font-extrabold tracking-tight md:text-8xl">1919</div>
          </a>
          <div className="relative mt-auto space-y-4 pt-12 text-sm">
            <a href="mailto:info@cnam.mr" className="flex items-center gap-3 hover:text-[var(--cyan)]" data-testid="contact-email"><Mail className="h-4 w-4" />info@cnam.mr</a>
            <a href="tel:1919" className="flex items-center gap-3 hover:text-[var(--cyan)]"><Phone className="h-4 w-4" />Call Center : 1919</a>
            <div className="flex gap-3 pt-2">
              <a href="https://www.facebook.com/cnam.mauritanie" target="_blank" rel="noreferrer" className="rounded-full bg-white/15 p-3 transition-colors hover:bg-white hover:text-[var(--indigo)]" data-testid="contact-facebook" aria-label="Facebook"><Facebook className="h-4 w-4" /></a>
              <a href="http://www.youtube.com/@cnammauritanie3743" target="_blank" rel="noreferrer" className="rounded-full bg-white/15 p-3 transition-colors hover:bg-white hover:text-[var(--indigo)]" data-testid="contact-youtube" aria-label="YouTube"><Youtube className="h-4 w-4" /></a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
