"use client";

import { useState } from "react";
import { Camera, X } from "lucide-react";
import { updateProfileImage } from "@/app/actions";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function ProfileImageEditor({ currentImage }: { currentImage: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const { update } = useSession();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfileImage(url);
      await update({ image: url }); // update NextAuth JWT token internally
      setIsOpen(false);
      setUrl("");
      alert("프로필 이미지가 변경되었습니다.");
      router.refresh();
    } catch (err: any) {
      alert(err.message || "변경 실패");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div 
        onClick={() => setIsOpen(true)}
        className="relative z-10 w-40 h-40 rounded-full overflow-hidden p-1 bg-gradient-to-tr from-primary to-accent shadow-2xl shrink-0 cursor-pointer group"
      >
        <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#0a0a0c]">
          <img src={currentImage} alt="profile" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
          <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/60 backdrop-blur-[4px]">
            <Camera className="w-10 h-10 text-white mb-2 animate-bounce" />
            <span className="text-white text-[10px] font-black uppercase tracking-widest">Update Photo</span>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="glass rounded-[40px] w-full max-w-md shadow-2xl border-white/10 relative p-10 overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-accent to-secondary" />
            
            <button onClick={() => setIsOpen(false)} className="absolute top-6 right-6 p-3 rounded-2xl hover:bg-white/10 text-white/40 hover:text-white transition-all">
              <X className="w-6 h-6" />
            </button>
            
            <div className="flex items-center gap-4 mb-10">
              <div className="w-14 h-14 rounded-[20px] bg-primary/10 flex items-center justify-center border border-primary/20">
                <Camera className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-2xl font-black text-white tracking-tighter">Edit Profile Photo</h3>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-3 ml-1">New Image URL</label>
                <input 
                  type="url" 
                  value={url} 
                  onChange={e => setUrl(e.target.value)} 
                  placeholder="https://..." 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-white/10 transition-all placeholder:text-white/10 font-medium" 
                  required
                />
                <p className="text-[10px] text-white/20 mt-4 leading-relaxed font-bold uppercase tracking-widest text-center">
                  Paste a direct link to an image.
                </p>
              </div>
              <button disabled={loading} type="submit" className="w-full py-5 rounded-[24px] bg-gradient-to-r from-primary to-accent text-white font-black text-lg shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:-translate-y-1 active:scale-[0.98] disabled:opacity-50">
                {loading ? "Transmitting..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
