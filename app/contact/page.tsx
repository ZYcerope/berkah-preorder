import { MessageCircleMore, Mail, PhoneCall } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { contactChannels } from "@/content/site-content";
import { PublicPageShell } from "@/features/content/components/public-page-shell";

const icons = [MessageCircleMore, Mail, PhoneCall] as const;

export default function ContactPage() {
  return (
    <PublicPageShell
      badge="Kontak"
      eyebrow="Support & escalation"
      title="Saat ada kendala, pengguna harus tahu harus menghubungi siapa."
      description="Halaman kontak ini disediakan agar buyer, seller, dan partner tidak terhenti saat ada pertanyaan tentang order, legal, atau operasional."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {contactChannels.map((channel, index) => {
          const Icon = icons[index] ?? PhoneCall;

          return (
            <Card key={channel.title} className="overflow-hidden">
              <CardHeader className="space-y-3">
                <span className="bg-primary/10 text-primary inline-flex size-11 items-center justify-center rounded-2xl">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <CardTitle>{channel.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-muted-foreground text-sm leading-7">
                  {channel.description}
                </p>
                <a
                  href={channel.href}
                  className="text-primary inline-flex items-center font-semibold underline-offset-4 hover:underline"
                >
                  {channel.value}
                </a>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card variant="muted">
        <CardHeader className="space-y-2">
          <Badge className="w-fit">Response guidance</Badge>
          <CardTitle>Jalur dukungan yang disarankan</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <div className="surface-card rounded-[1.35rem] p-4 text-sm leading-6">
            Gunakan WhatsApp untuk kendala pickup, order pending, atau validasi
            flow demo yang butuh respon cepat.
          </div>
          <div className="surface-card rounded-[1.35rem] p-4 text-sm leading-6">
            Gunakan email untuk pertanyaan legal, privasi, atau permintaan yang
            perlu dokumentasi tertulis.
          </div>
          <div className="surface-card rounded-[1.35rem] p-4 text-sm leading-6">
            Cek status sistem lebih dulu bila dugaan masalah berasal dari
            layanan, bukan dari input pengguna.
          </div>
        </CardContent>
      </Card>
    </PublicPageShell>
  );
}
