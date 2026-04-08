"use client";

import { Music, Search, User, LogOut } from "lucide-react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import NotificationBell from "./NotificationBell";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/search?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full glass border-b border-border/40 transition-all backdrop-blur-xl">
      <div className="container mx-auto px-4 lg:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="bg-gradient-to-br from-primary to-secondary p-2.5 rounded-2xl group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
            <Music className="w-6 h-6 text-white" />
          </div>
          <span className="font-extrabold text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-white/90 to-white/70 group-hover:from-primary group-hover:to-accent transition-all duration-500">
            MusicHub
          </span>
        </Link>
        
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-12">
          <div className="relative w-full group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-white/40 group-focus-within:text-primary transition-colors">
              <Search className="h-5 w-5" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="장르, 아티스트, 곡명으로 검색..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-6 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-white/10 transition-all placeholder:text-white/20 text-white"
            />
          </div>
        </form>

        <div className="flex items-center gap-4 shrink-0">
          {session?.user && <NotificationBell />}
          
          {session?.user ? (
            <div className="flex items-center gap-3">
              <Link href="/profile" className="flex items-center gap-3 group cursor-pointer transition-all hover:bg-white/5 p-1 pr-4 rounded-2xl border border-transparent hover:border-white/10">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary via-accent to-secondary p-[2px] transition-transform group-hover:rotate-12">
                  <div className="w-full h-full rounded-full bg-[#0a0a0c] flex items-center justify-center overflow-hidden">
                    {session.user.image ? (
                      <img src={session.user.image} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-black text-transparent bg-clip-text bg-gradient-to-br from-primary to-accent">{session.user.name?.charAt(0) || "U"}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col hidden lg:flex">
                  <span className="text-xs text-white/40 font-medium leading-none mb-1">Welcome back</span>
                  <span className="text-sm font-bold group-hover:text-primary transition-colors leading-none">{session.user.name}</span>
                </div>
              </Link>
              <button 
                onClick={() => signOut()}
                className="p-3 text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-2xl transition-all active:scale-90"
                title="로그아웃"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link 
                href="/login"
                className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-bold shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all active:scale-95"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

