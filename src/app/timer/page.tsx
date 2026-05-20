"use client";

import { TimerPicker, TimerPickerHeader } from "@/components/TimerPicker";

export default function TimerPage() {
  return (
    <section className="flex flex-col gap-8 px-5 pt-10 pb-6">
      <TimerPickerHeader />
      <TimerPicker />
    </section>
  );
}
