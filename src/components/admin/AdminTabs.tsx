"use client";

import { useState } from "react";
import { Clapperboard, Users } from "lucide-react";
import UsersManager from "./UsersManager";
import VideosManager from "./VideosManager";

type Tab = "users" | "videos";

export default function AdminTabs() {
  const [tab, setTab] = useState<Tab>("users");

  const tabButton = (key: Tab, label: string, Icon: typeof Users) => (
    <button
      key={key}
      onClick={() => setTab(key)}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
        tab === key
          ? "bg-brand text-white"
          : "border border-zinc-700 bg-panel text-zinc-300 hover:border-zinc-500"
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );

  return (
    <div>
      <div className="mb-6 flex gap-2">
        {tabButton("users", "Usuarios y suscripciones", Users)}
        {tabButton("videos", "Videos", Clapperboard)}
      </div>

      <div key={tab} className="animate-fade-in">
        {tab === "users" ? <UsersManager /> : <VideosManager />}
      </div>
    </div>
  );
}
