"use client";

import React, { useEffect } from "react";
import { notifications } from "@mantine/notifications";
import { Button, Text, Group } from "@mantine/core";
import { Wifi, WifiOff, RefreshCw } from "lucide-react";

export function ConnectivityManager() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOffline = () => {
      notifications.show({
        id: "connectivity-status",
        title: "Koneksi Terputus",
        message: (
          <Text size="sm">
            Periksa koneksi internet Anda. Kami akan mendeteksi otomatis saat koneksi kembali pulih.
          </Text>
        ),
        color: "red",
        autoClose: false,
        withCloseButton: false,
        icon: <WifiOff size={18} />,
        styles: {
          root: {
            border: "1px solid var(--mantine-color-red-light)",
            boxShadow: "var(--mantine-shadow-md)",
          }
        }
      });
    };

    const handleOnline = () => {
      // Update the existing offline notification with success state and action to reload
      notifications.update({
        id: "connectivity-status",
        title: "Koneksi Terhubung Kembali",
        message: (
          <div className="space-y-2 mt-1">
            <Text size="sm">
              Anda kembali online.
            </Text>
            <Group gap="xs" mt="xs">
              <Button
                size="xs"
                variant="light"
                color="teal"
                leftSection={<RefreshCw size={12} />}
                onClick={() => window.location.reload()}
                className="cursor-pointer"
              >
                Reload Halaman
              </Button>
            </Group>
          </div>
        ),
        color: "teal",
        autoClose: 10000, // close after 10s
        withCloseButton: true,
        icon: <Wifi size={18} />,
        styles: {
          root: {
            border: "1px solid var(--mantine-color-teal-light)",
            boxShadow: "var(--mantine-shadow-md)",
          }
        }
      });
    };

    const handleNavigationClick = (e: MouseEvent) => {
      if (!navigator.onLine) {
        const target = e.target as HTMLElement;
        const link = target.closest("a");
        if (link) {
          e.preventDefault();
          notifications.show({
            title: "Navigasi Tertunda",
            message: "Koneksi Anda sedang terputus. Selesaikan pengisian data atau hubungkan kembali internet Anda sebelum berpindah halaman.",
            color: "orange",
            autoClose: 5000,
          });
        }
      }
    };

    // Initial check in case they are already offline when component mounts
    if (!navigator.onLine) {
      handleOffline();
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    window.addEventListener("click", handleNavigationClick, true); // capturing phase

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("click", handleNavigationClick, true);
    };
  }, []);

  return null; // This is a utility manager component, it renders no visible UI elements on its own
}
