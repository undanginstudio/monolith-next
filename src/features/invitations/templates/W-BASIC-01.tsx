"use client";

import React, { useState } from "react";
import { 
  Text, 
  Container, 
  Stack, 
  Grid, 
  Card, 
  Button, 
  TextInput, 
  Textarea, 
  Select, 
  Badge,
  NumberInput,
  Notification
} from "@mantine/core";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, CalendarDays, Clock, Heart, Send, Check } from "lucide-react";
import type { InvitationTree } from "../services/invitation.service";
import { submitRsvpAction } from "../actions/rsvp.actions";
import { RsvpSubmissionSchema, type RsvpSubmissionInput } from "../validation";
import type { z } from "zod";

interface TemplateProps {
  data: InvitationTree;
}

export function WBasic01({ data }: TemplateProps) {
  const { invitation, events, galleries } = data;
  
  const [rsvpSent, setRsvpSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof RsvpSubmissionSchema>>({
    resolver: zodResolver(RsvpSubmissionSchema),
    defaultValues: {
      name: "",
      isAttending: "present",
      totalGuestsBringing: 1,
      wishesText: "",
    },
  });

  const onSubmitRsvp = async (formData: z.input<typeof RsvpSubmissionSchema>) => {
    setErrorMsg(null);
    const result = await submitRsvpAction(invitation.id, formData as RsvpSubmissionInput);
    
    if (result.success) {
      setRsvpSent(true);
      reset();
    } else {
      setErrorMsg(result.error || "Gagal mengirim RSVP.");
    }
  };

  const formatDate = (d: string | null) => {
    if (!d) return "—";
    try {
      return new Date(d + "T00:00:00").toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return d;
    }
  };

  return (
    <div className="font-sans text-[#1E2522]">
      
      {/* ── 1. HERO COVER SECTION ── */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center p-6 text-center overflow-hidden bg-gradient-to-b from-[#F4F7F5] to-white">
        <div className="absolute inset-0 pointer-events-none opacity-10 mix-blend-multiply">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="floral" width="100" height="100" patternUnits="userSpaceOnUse">
                <path d="M50 0 C60 20 80 40 100 50 C80 60 60 80 50 100 C40 80 20 60 0 50 C20 40 40 20 50 0 Z" fill="currentColor"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#floral)" />
          </svg>
        </div>

        <div className="z-10 max-w-2xl mx-auto flex flex-col items-center">
          <Text size="sm" className="uppercase text-[#7A8F81] font-semibold mb-6 tracking-[4px]">
            The Wedding Of
          </Text>
          <h1 className="text-5xl md:text-7xl font-serif mb-6 text-[#1E2522] italic">
            {invitation.title || "Romeo & Juliet"}
          </h1>
          <Text size="md" className="text-secondary max-w-md">
            Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara pernikahan kami.
          </Text>
        </div>
      </section>

      {/* ── 2. MEMPELAI SECTION ── */}
      <section className="py-24 px-6 bg-white text-center">
        <Container size="md">
          <Heart size={32} className="text-[#7A8F81] mx-auto mb-10 opacity-60" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
            {/* Groom */}
            <div className="flex flex-col items-center">
              <div className="w-40 h-40 rounded-full bg-slate-100 mb-6 border border-slate-200 shadow-sm" />
              <h2 className="text-2xl font-serif text-[#1E2522] mb-2">Nama Pria</h2>
              <Text size="sm" className="text-secondary">Putra dari Bpk. Fulan & Ibu Fulanah</Text>
            </div>

            <div className="text-4xl font-serif text-[#7A8F81] opacity-50">&amp;</div>

            {/* Bride */}
            <div className="flex flex-col items-center">
              <div className="w-40 h-40 rounded-full bg-slate-100 mb-6 border border-slate-200 shadow-sm" />
              <h2 className="text-2xl font-serif text-[#1E2522] mb-2">Nama Wanita</h2>
              <Text size="sm" className="text-secondary">Putri dari Bpk. Fulan & Ibu Fulanah</Text>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 3. ACARA SECTION ── */}
      <section className="py-24 px-6 bg-slate-50">
        <Container size="lg">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-serif text-[#1E2522] mb-4">Rangkaian Acara</h2>
            <Text className="text-secondary">Merupakan suatu kehormatan bagi kami apabila Anda berkenan hadir.</Text>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {events.length === 0 ? (
              <div className="col-span-1 md:col-span-2 text-center text-secondary italic">
                Belum ada jadwal acara.
              </div>
            ) : (
              events.map((ev, i) => (
                <Card 
                  key={ev.id} 
                  radius="xl" 
                  p="xl" 
                  className="border border-slate-200 bg-white shadow-sm transition-transform hover:-translate-y-1"
                >
                  <Badge color="sage" variant="light" size="lg" mb="lg">
                    {ev.eventName}
                  </Badge>
                  
                  <Stack gap="md">
                    <div className="flex items-start gap-4">
                      <CalendarDays size={20} className="text-[#7A8F81] shrink-0 mt-1" />
                      <div>
                        <Text fw={600} className="text-[#1E2522]">{formatDate(ev.date ? String(ev.date) : null)}</Text>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <Clock size={20} className="text-[#7A8F81] shrink-0 mt-1" />
                      <div>
                        <Text className="text-[#1E2522]">
                          {ev.startTime} {ev.endTime ? `- ${ev.endTime}` : "Selesai"} {ev.timezone}
                        </Text>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <MapPin size={20} className="text-[#7A8F81] shrink-0 mt-1" />
                      <div>
                        <Text fw={600} className="text-[#1E2522]">{ev.placeName}</Text>
                        <Text size="sm" className="text-secondary mt-1">{ev.address}</Text>
                      </div>
                    </div>
                  </Stack>

                  {ev.mapsUrl && (
                    <Button 
                      component="a" 
                      href={ev.mapsUrl} 
                      target="_blank" 
                      variant="outline" 
                      color="sage" 
                      radius="md" 
                      mt="xl"
                      fullWidth
                    >
                      Buka Google Maps
                    </Button>
                  )}
                </Card>
              ))
            )}
          </div>
        </Container>
      </section>

      {/* ── 4. GALLERY GRID SECTION ── */}
      {galleries.length > 0 && (
        <section className="py-24 px-6 bg-white">
          <Container size="lg">
            <h2 className="text-3xl font-serif text-[#1E2522] text-center mb-16">Galeri Momen</h2>
            
            <div className="columns-1 sm:columns-2 md:columns-3 gap-4 space-y-4">
              {galleries.map((gal) => (
                <div 
                  key={gal.id} 
                  className="relative break-inside-avoid rounded-xl overflow-hidden bg-slate-100 border border-slate-200"
                >
                  {gal.mediaType === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img 
                      src={gal.mediaUrl} 
                      alt="Gallery Item" 
                      className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500" 
                      loading="lazy"
                    />
                  ) : (
                    <div className="aspect-video bg-neutral-800 flex items-center justify-center p-4">
                      <Text size="xs" c="dimmed">Video Placeholder</Text>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ── 5. RSVP FORM SECTION ── */}
      <section className="py-24 px-6 bg-slate-50">
        <Container size="sm">
          <Card radius="xl" p="xl" className="border-t-4 border-t-[#7A8F81] bg-white shadow-md">
            <h2 className="text-2xl font-serif text-center mb-2">Konfirmasi Kehadiran</h2>
            <Text size="sm" className="text-secondary text-center mb-8">
              Beri tahu kami jika Anda dapat menghadiri momen spesial ini.
            </Text>

            {rsvpSent ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-[#7A8F81]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check size={32} className="text-[#7A8F81]" />
                </div>
                <Text fw={600} size="lg">Terima Kasih!</Text>
                <Text size="sm" className="text-secondary">RSVP Anda telah kami terima.</Text>
                <Button variant="subtle" color="sage" mt="md" onClick={() => setRsvpSent(false)}>
                  Kirim RSVP Lain
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmitRsvp)}>
                <Stack gap="md">
                  {errorMsg && (
                    <Notification color="red" onClose={() => setErrorMsg(null)} title="Gagal">
                      {errorMsg}
                    </Notification>
                  )}
                  <TextInput 
                    label="Nama Lengkap" 
                    placeholder="Masukkan nama Anda" 
                    required 
                    radius="md"
                    {...register("name")}
                    error={errors.name?.message}
                  />
                  <Controller
                    control={control}
                    name="isAttending"
                    render={({ field }) => (
                      <Select 
                        label="Kehadiran" 
                        placeholder="Pilih status" 
                        required 
                        radius="md"
                        data={[
                          { value: "present", label: "Ya, Saya akan hadir" },
                          { value: "absent", label: "Maaf, Saya tidak bisa hadir" },
                          { value: "maybe", label: "Mungkin hadir" }
                        ]}
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.isAttending?.message}
                      />
                    )}
                  />
                  <Controller
                    control={control}
                    name="totalGuestsBringing"
                    render={({ field }) => (
                      <NumberInput 
                        label="Jumlah Tamu" 
                        placeholder="Berapa orang yang akan hadir?" 
                        required 
                        radius="md"
                        min={1}
                        max={10}
                        value={field.value}
                        onChange={field.onChange}
                        error={errors.totalGuestsBringing?.message}
                      />
                    )}
                  />
                  <Textarea 
                    label="Pesan & Doa" 
                    placeholder="Berikan ucapan untuk mempelai" 
                    minRows={3} 
                    radius="md"
                    {...register("wishesText")}
                    error={errors.wishesText?.message}
                  />
                  <Button 
                    type="submit" 
                    color="sage" 
                    radius="md" 
                    mt="md"
                    loading={isSubmitting}
                    rightSection={<Send size={16} />}
                  >
                    Kirim RSVP
                  </Button>
                </Stack>
              </form>
            )}
          </Card>
        </Container>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-secondary bg-white border-t border-slate-100">
        <p>Built with ❤️ by Undangin.studio</p>
      </footer>
    </div>
  );
}


