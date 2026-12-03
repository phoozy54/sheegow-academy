"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Laptop, Wifi, Clock, Globe, MessageCircle } from "lucide-react";

export function LiveClassGuide() {
  return (
    <section className="border-t bg-background py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
            Live Learning Guide
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            How to Join a Live Class & Requirements
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Everything you need to know about joining our live online English sessions from anywhere in the world.
          </p>
        </div>

        <div className="mb-12 grid gap-8 lg:grid-cols-3">
          {/* Device requirements */}
          <Card className="p-6">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Laptop className="h-6 w-6" />
            </div>
            <h3 className="mb-3 text-lg font-bold text-foreground">Device & Connection</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Laptop className="h-4 w-4 shrink-0 text-indigo-500" />
                <span>Laptop, tablet, or smartphone</span>
              </li>
              <li className="flex items-center gap-2">
                <Video className="h-4 w-4 shrink-0 text-indigo-500" />
                <span>Working camera & microphone for speaking</span>
              </li>
              <li className="flex items-center gap-2">
                <Wifi className="h-4 w-4 shrink-0 text-indigo-500" />
                <span>Stable internet connection (3G/4G or Wi-Fi)</span>
              </li>
            </ul>
          </Card>

          {/* Schedule & Timezone */}
          <Card className="p-6">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="mb-3 text-lg font-bold text-foreground">Schedule & Timezone</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-amber-500" />
                <span>Classes held daily in morning and evening slots</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe className="h-4 w-4 shrink-0 text-amber-500" />
                <span>Times listed in East Africa Time (EAT, UTC+3)</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe className="h-4 w-4 shrink-0 text-amber-500" />
                <span>International students: check local timezone offset against EAT</span>
              </li>
            </ul>
          </Card>

          {/* Trial & WhatsApp */}
          <Card className="bg-gradient-to-br from-indigo-50/50 to-amber-50/30 p-6">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white">
              <MessageCircle className="h-6 w-6" />
            </div>
            <h3 className="mb-3 text-lg font-bold text-foreground">Trial Request & Reply Time</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Request a trial class or ask questions via WhatsApp. We respond within <span className="font-semibold text-foreground">2 hours</span> guaranteed!
            </p>
            <Button asChild className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700">
              <a
                href="https://wa.me/252634085151?text=Hello,%20I%20would%20like%20to%20request%20a%20trial%20class%20at%20SHEEGOW%20ACADEMY."
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" /> Request Trial on WhatsApp
              </a>
            </Button>
          </Card>
        </div>
      </div>
    </section>
  );
}
