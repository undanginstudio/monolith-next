"use client";

import React, { useState } from "react";
import { 
  Text, 
  Container, 
  Stack, 
  Card, 
  Button, 
  TextInput, 
  Textarea, 
  Badge,
  Notification
} from "@mantine/core";
import { MapPin, CalendarDays, Clock, Heart, Send } from "lucide-react";
import type { Invitation, InvitationDetail, InvitationEvent } from "@/server/schema/invitations";

export interface TemplateProps {
  invitation: Invitation;
  invitation_details: InvitationDetail | null;
  invitation_events: InvitationEvent[];
}

export function WBasic01({ invitation, invitation_details, invitation_events }: TemplateProps) {
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpWish, setRsvpWish] = useState("");
  const [rsvpSent, setRsvpSent] = useState(false);

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName) return;
    setRsvpSent(true);
    setRsvpName("");
    setRsvpWish("");
  };

  const formatDate = (d: string | null | Date) => {
    if (!d) return "—";
    try {
      const dateObj = typeof d === "string" ? new Date(d + "T00:00:00") : d;
      return dateObj.toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return String(d);
    }
  };

  return (
    <div className="font-sans text-[#1E2522] bg-[#F4F7F5] min-h-screen pb-16 selection:bg-[#7A8F81]/30">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[85vh] flex flex-col items-center justify-center p-6 text-center bg-white border-b border-slate-100">
        <Stack gap="xs" align="center" className="max-w-2xl">
          <Text size="xs" className="uppercase text-[#7A8F81] font-bold tracking-[6px] mb-2">
            The Wedding Of
          </Text>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-[#1E2522] leading-tight mb-4">
            {invitation.title}
          </h1>
          <Badge color="#7A8F81" variant="light" size="lg" radius="md">
            Basic Template (W-BASIC-01)
          </Badge>
        </Stack>
      </section>

      {/* 2. GROOM & BRIDE DETAILS */}
      {invitation_details && (
        <Container size="md" className="py-16">
          <Card padding="xl" radius="2xl" className="bg-white border border-slate-100/80 shadow-sm">
            <Stack gap="xl" align="center" className="text-center">
              <Heart size={32} className="text-[#7A8F81]" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                <div className="flex flex-col gap-2 p-4">
                  <Text size="xl" fw={700} className="font-serif text-[#1E2522]">
                    {invitation_details.groomName || "Mempelai Pria"}
                  </Text>
                  {(invitation_details.groomFather || invitation_details.groomMother) && (
                    <Text size="sm" className="text-gray-500 italic">
                      Putra dari: {invitation_details.groomFather ? `Bpk. ${invitation_details.groomFather}` : ""} {invitation_details.groomMother ? `& Ibu ${invitation_details.groomMother}` : ""}
                    </Text>
                  )}
                </div>
                <div className="flex flex-col gap-2 p-4 border-t md:border-t-0 md:border-l border-slate-100">
                  <Text size="xl" fw={700} className="font-serif text-[#1E2522]">
                    {invitation_details.brideName || "Mempelai Wanita"}
                  </Text>
                  {(invitation_details.brideFather || invitation_details.brideMother) && (
                    <Text size="sm" className="text-gray-500 italic">
                      Putri dari: {invitation_details.brideFather ? `Bpk. ${invitation_details.brideFather}` : ""} {invitation_details.brideMother ? `& Ibu ${invitation_details.brideMother}` : ""}
                    </Text>
                  )}
                </div>
              </div>
            </Stack>
          </Card>
        </Container>
      )}

      {/* 3. EVENTS LIST */}
      <Container size="sm" className="py-8">
        <h3 className="text-center font-serif text-2xl font-bold text-[#1E2522] mb-8">
          Waktu & Lokasi Acara
        </h3>
        <Stack gap="lg">
          {invitation_events.map((evt) => (
            <Card key={evt.id} padding="lg" radius="xl" className="bg-white border border-slate-100 shadow-sm">
              <Stack gap="md">
                <div className="flex justify-between items-start">
                  <Badge color="#7A8F81" radius="md">
                    {evt.eventName}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <CalendarDays size={18} className="text-[#7A8F81] shrink-0" />
                  <Text size="sm" fw={600}>
                    {formatDate(evt.date)}
                  </Text>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <Clock size={18} className="text-[#7A8F81] shrink-0" />
                  <Text size="sm">
                    {evt.startTime} {evt.endTime ? `s.d. ${evt.endTime}` : "s.d. Selesai"} {evt.timezone || "WIB"}
                  </Text>
                </div>
                <div className="flex items-start gap-3 text-slate-700">
                  <MapPin size={18} className="text-[#7A8F81] shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <Text size="sm" fw={600}>{evt.placeName}</Text>
                    {evt.address && (
                      <Text size="xs" className="text-gray-500 mt-1">{evt.address}</Text>
                    )}
                  </div>
                </div>
              </Stack>
            </Card>
          ))}
        </Stack>
      </Container>

      {/* 4. RSVP & WISHES FORM */}
      <Container size="sm" className="py-12">
        <Card padding="xl" radius="2xl" className="bg-white border border-slate-100 shadow-sm">
          <h3 className="text-center font-serif text-xl font-bold text-[#1E2522] mb-6">
            Kirimkan Ucapan & Doa Restu
          </h3>
          {rsvpSent && (
            <Notification 
              color="teal" 
              title="Ucapan Terkirim!" 
              onClose={() => setRsvpSent(false)}
              className="mb-4"
            >
              Terima kasih atas ucapan dan konfirmasi kehadiran Anda.
            </Notification>
          )}
          <form onSubmit={handleRsvpSubmit} className="space-y-4">
            <TextInput 
              label="Nama Lengkap" 
              placeholder="Masukkan nama Anda"
              required
              value={rsvpName}
              onChange={(e) => setRsvpName(e.target.value)}
              radius="md"
            />
            <Textarea 
              label="Ucapan Doa Restu" 
              placeholder="Tuliskan ucapan selamat Anda di sini..."
              rows={4}
              value={rsvpWish}
              onChange={(e) => setRsvpWish(e.target.value)}
              radius="md"
            />
            <Button 
              type="submit" 
              fullWidth 
              color="#7A8F81" 
              radius="md"
              leftSection={<Send size={16} />}
            >
              Kirim Ucapan
            </Button>
          </form>
        </Card>
      </Container>
    </div>
  );
}
