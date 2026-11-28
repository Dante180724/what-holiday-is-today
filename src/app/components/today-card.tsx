"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { MONTHS } from "../../utils/dates";

function subscribe(callback: () => void) {
  window.addEventListener("focus", callback);
  return () => window.removeEventListener("focus", callback);
}

function dateKey() {
  const now = new Date();
  return `${now.getDate()}-${now.getMonth()}-${now.getFullYear()}`;
}

function getServerSnapshot() {
  return null;
}

export function TodayCard() {
  const key = useSyncExternalStore(subscribe, dateKey, getServerSnapshot);

  if (key === null) {
    return (
      <div className="mt-6 rounded-xl bg-[#39ac31]/10 px-4 py-6">
        <p className="animate-pulse text-2xl font-semibold text-[#2f8f29] opacity-60">
          Заглядываем в календарь...
        </p>
      </div>
    );
  }

  const today = new Date();

  return (
    <div className="mt-6 rounded-xl bg-[#39ac31]/10 px-4 py-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-neutral-500">
        Сегодня
      </p>
      <p className="mt-1 text-2xl font-semibold text-[#2f8f29]">
        {today.getDate()} {MONTHS[today.getMonth()].genitive} {today.getFullYear()}
      </p>
      <Link
        href={`/${today.getDate()}/${MONTHS[today.getMonth()].genitive}/${today.getFullYear()}`}
        className="mt-4 inline-block rounded-full bg-[#39ac31] px-6 py-2.5 text-white transition-colors hover:bg-[#2f8f29]"
      >
        Узнать праздник
      </Link>
    </div>
  );
}
