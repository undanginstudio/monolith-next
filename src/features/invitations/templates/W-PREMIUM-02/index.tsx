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
import { MapPin, CalendarDays, Clock, Heart, Send, Sparkles } from "lucide-react";
import type { Invitation, InvitationDetail, InvitationEvent } from "@/server/schema/invitations";

export interface TemplateProps {
  invitation: Invitation;
  invitation_details: InvitationDetail | null;
  invitation_events: InvitationEvent[];
}

export function WPremium02({ invitation, invitation_details, invitation_events }: TemplateProps) {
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
    <div className="font-serif text-[#F4F7F5] bg-[#0F1210] min-h-screen pb-16 selection:bg-[#C5A880]/30">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#161B18] to-[#0F1210] border-b border-[#C5A880]/15">
        <div className="absolute inset-0 pointer-events-none opacity-5 mix-blend-screen bg-[radial-gradient(#C5A880_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <Stack gap="sm" align="center" className="max-w-2xl z-10">
          <Sparkles size={28} className="text-[#C5A880] animate-pulse mb-2" />
          <Text size="xs" className="uppercase text-[#C5A880] font-sans font-bold tracking-[8px] mb-2">
            The Golden Wedding Of
          </Text>
          <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight mb-4 italic tracking-wide">
            {invitation.title}
          </h1>
          <Badge color="#C5A880" variant="filled" size="lg" radius="md" className="text-slate-900 font-sans font-bold tracking-wider">
            PREMIUM DESIGN (W-PREMIUM-01)
          </Badge>
        </Stack>
      </section>

      {/* 2. GROOM & BRIDE DETAILS (Glassmorphism layout) */}
      {invitation_details && (
        <Container size="md" className="py-20">
          <Card 
            padding="xl" 
            radius="3xl" 
            className="bg-[#161B18]/60 backdrop-blur-md border border-[#C5A880]/20 shadow-[0_4px_30px_rgba(0,0,0,0.4)]"
          >
            <Stack gap="xl" align="center" className="text-center">
              <Heart size={36} className="text-[#C5A880] fill-[#C5A880]/10" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full">
                <div className="flex flex-col gap-3 p-4">
                  <Text size="2xl" fw={700} className="text-white tracking-wide">
                    {invitation_details.groomName || "Mempelai Pria"}
                  </Text>
                  {(invitation_details.groomFather || invitation_details.groomMother) && (
                    <Text size="sm" className="text-gray-400 font-sans italic">
                      Putra dari: {invitation_details.groomFather ? `Bpk. ${invitation_details.groomFather}` : ""} {invitation_details.groomMother ? `& Ibu ${invitation_details.groomMother}` : ""}
                    </Text>
                  )}
                </div>
                <div className="flex flex-col gap-3 p-4 border-t md:border-t-0 md:border-l border-[#C5A880]/20">
                  <Text size="2xl" fw={700} className="text-white tracking-wide">
                    {invitation_details.brideName || "Mempelai Wanita"}
                  </Text>
                  {(invitation_details.brideFather || invitation_details.brideMother) && (
                    <Text size="sm" className="text-gray-400 font-sans italic">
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
      <Container size="sm" className="py-8 font-sans">
        <h3 className="text-center font-serif text-3xl font-bold text-white mb-12 italic tracking-wide">
          Agenda Kebahagiaan
        </h3>
        <Stack gap="xl">
          {invitation_events.map((evt) => (
            <Card 
              key={evt.id} 
              padding="xl" 
              radius="2xl" 
              className="bg-[#161B18]/40 backdrop-blur-sm border border-[#C5A880]/10 hover:border-[#C5A880]/30 transition-all duration-300 shadow-md"
            >
              <Stack gap="md">
                <div className="flex justify-between items-start">
                  <Badge color="#C5A880" radius="md" size="lg" className="text-slate-900 font-bold">
                    {evt.eventName}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-slate-300">
                  <CalendarDays size={20} className="text-[#C5A880] shrink-0" />
                  <Text size="md" fw={600} className="text-white">
                    {formatDate(evt.date)}
                  </Text>
                </div>
                <div className="flex items-center gap-4 text-slate-300">
                  <Clock size={20} className="text-[#C5A880] shrink-0" />
                  <Text size="md">
                    {evt.startTime} {evt.endTime ? `s.d. ${evt.endTime}` : "s.d. Selesai"} {evt.timezone || "WIB"}
                  </Text>
                </div>
                <div className="flex items-start gap-4 text-slate-300">
                  <MapPin size={20} className="text-[#C5A880] shrink-0 mt-0.5" />
                  <div className="flex flex-col">
                    <Text size="md" fw={600} className="text-white">{evt.placeName}</Text>
                    {evt.address && (
                      <Text size="sm" className="text-gray-400 mt-1">{evt.address}</Text>
                    )}
                  </div>
                </div>
              </Stack>
            </Card>
          ))}
        </Stack>
      </Container>

      {/* 4. RSVP & WISHES FORM */}
      <Container size="sm" className="py-12 font-sans">
        <Card 
          padding="xl" 
          radius="2xl" 
          className="bg-[#161B18]/60 border border-[#C5A880]/20 shadow-xl"
        >
          <h3 className="text-center font-serif text-2xl font-bold text-white mb-8 italic tracking-wide">
            Kirimkan Doa Restu
          </h3>
          {rsvpSent && (
            <Notification 
              color="amber" 
              title="Ucapan Kehormatan Terkirim!" 
              onClose={() => setRsvpSent(false)}
              className="mb-4 bg-[#161B18] text-white border border-[#C5A880]/30"
            >
              Terima kasih yang tulus atas ucapan dan doa restu Anda.
            </Notification>
          )}
          <form onSubmit={handleRsvpSubmit} className="space-y-5">
            <TextInput 
              label={<span className="text-[#C5A880] font-semibold">Nama Lengkap</span>}
              placeholder="Masukkan nama Anda"
              required
              value={rsvpName}
              onChange={(e) => setRsvpName(e.target.value)}
              radius="md"
              styles={{
                input: { backgroundColor: "#0F1210", border: "1px solid rgba(197, 168, 128, 0.2)", color: "#white" }
              }}
            />
            <Textarea 
              label={<span className="text-[#C5A880] font-semibold">Ucapan Restu</span>}
              placeholder="Tuliskan harapan dan doa mulia Anda di sini..."
              rows={4}
              value={rsvpWish}
              onChange={(e) => setRsvpWish(e.target.value)}
              radius="md"
              styles={{
                input: { backgroundColor: "#0F1210", border: "1px solid rgba(197, 168, 128, 0.2)", color: "#white" }
              }}
            />
            <Button 
              type="submit" 
              fullWidth 
              color="#C5A880" 
              radius="md"
              className="text-slate-900 font-bold"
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
