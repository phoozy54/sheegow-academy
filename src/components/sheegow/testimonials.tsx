"use client";

import { Card } from "@/components/ui/card";
import { Star, Quote } from "lucide-react";
import { TESTIMONIALS } from "@/lib/testimonials-data";

export function Testimonials() {
  if (!TESTIMONIALS || TESTIMONIALS.length === 0) return null;

  return (
    <section className="bg-gradient-to-b from-background to-indigo-50/30 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
            Student Success
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            What Our Learners Say
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Real feedback from students attending live classes at SHEEGOW ACADEMY.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <Card key={item.id} className="relative flex flex-col justify-between p-6">
              <Quote className="absolute right-6 top-6 h-8 w-8 text-indigo-100" />
              <div>
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(item.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t pt-4">
                <p className="text-sm font-bold text-foreground">{item.name}</p>
                <p className="text-xs font-medium text-indigo-600">{item.role}</p>
                <p className="text-xs text-muted-foreground">{item.location}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
