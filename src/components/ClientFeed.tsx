"use client";

import MusicCard from "@/components/MusicCard";
import { Sparkles, TrendingUp, Music2, X, Search, Play, Rocket, Users } from "lucide-react";
import { useState } from "react";
import { createPost, toggleFollow, searchYoutube } from "@/app/actions";
import Link from "next/link";

const GENRES = ["K-Pop", "Jazz", "Lo-fi", "Indie", "R&B", "Classical", "Hip-hop", "City Pop"];

export default function ClientFeed({ 
  initialPosts, 
  userCount, 
  topCurators,
  myFollowing 
}: { 
  initialPosts: any[]; 
  userCount: number;
  topCurators: any[];
  myFollowing: any[];
}) {
  const [activeTab, setActiveTab] = useState("Recommended");
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [reason, setReason] = useState("");
  const [tags, setTags] = useState("");
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);

  const resetForm = () => {
    setTitle(""); setArtist(""); setReason(""); setTags("");
    setSearchQuery(""); setSearchResults([]); setSelectedVideo(null);
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", selectedVideo ? selectedVideo.title : title);
      formData.append("artist", selectedVideo ? selectedVideo.artist : artist);
      formData.append("reason", reason);
      formData.append("tags", tags);
      
      if (selectedVideo) {
        formData.append("youtubeId", selectedVideo.id);
        formData.append("coverUrl", selectedVideo.thumbnail);
      }
      
      await createPost(formData);
      setIsModalOpen(false);
      resetForm();
    } catch (error: any) {
      alert(error.message || "Failed to post. Please ensure you are logged in.");
    } finally {
      setLoading(false);
    }
  };

  const executeSearch = async () => {
    if(!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchResults([]);
    try {
      const results = await searchYoutube(searchQuery);
      setSearchResults(results);
    } catch(err: any) {
      alert(err.message || "An error occurred during search.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleFollow = async (id: string, name: string) => {
    try {
      await toggleFollow(id);
      alert(`Following ${name}!`);
    } catch (e: any) {
      alert(e.message || "An error occurred.");
    }
  };

  const filteredPosts = initialPosts.filter(post => {
    if (activeTab === "Following" && !post.isFromFollowedUser) return false;
    if (activeGenre && !post.tags.includes(activeGenre)) return false;
    return true;
  });

  return (
    <>
      {/* Hero Section */}
      <section className="py-20 md:py-32 flex flex-col items-center text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-primary/10 via-accent/5 to-transparent blur-[120px] pointer-events-none z-[-1]" />
        
        <div className="inline-flex items-center gap-2 px-6 py-2 rounded-2xl glass border-white/10 text-sm font-black text-primary mb-8 animate-fade-in shadow-2xl shadow-primary/10">
          <Sparkles className="w-5 h-5 animate-pulse" />
          <span className="tracking-wide uppercase">Discover your next obsession</span>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.9] text-white">
          Curate. Listen. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary animate-gradient-x">
            Share the Vibe.
          </span>
        </h1>
        
        <p className="text-xl md:text-2xl text-white/50 max-w-3xl mb-12 leading-relaxed font-medium">
          MusicHub is a curated social space for discovering hidden gems and sharing the stories behind the tracks you love.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <button 
            onClick={() => document.getElementById("trending-feed")?.scrollIntoView({ behavior: "smooth" })}
            className="group px-10 py-5 rounded-[24px] bg-white text-black font-black text-lg shadow-2xl shadow-white/10 hover:shadow-white/20 hover:-translate-y-1 active:scale-95 transition-all flex items-center gap-3"
          >
            <Rocket className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            Start Exploring
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-10 py-5 rounded-[24px] glass border-white/10 hover:bg-white/5 font-black text-lg text-white active:scale-95 transition-all flex items-center gap-3 group"
          >
            <Play className="w-6 h-6 fill-accent text-accent group-hover:scale-110 transition-transform" />
            Post on YouTube
          </button>
        </div>

        <div className="mt-16 flex items-center gap-8 text-white/30 font-black text-sm tracking-widest uppercase">
          <div className="flex flex-col items-center">
            <span className="text-white text-2xl mb-1 tracking-tighter">{userCount.toLocaleString()}+</span>
            Curators
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="flex flex-col items-center">
            <span className="text-white text-2xl mb-1 tracking-tighter">{initialPosts.length.toLocaleString()}+</span>
            Tracks
          </div>
        </div>
      </section>

      <div id="trending-feed" className="grid grid-cols-1 lg:grid-cols-4 gap-12 mt-12 pb-32">
        <div className="lg:col-span-3">
          
          {/* Tabs */}
          <div className="flex items-center gap-8 mb-12 px-2">
            {["Recommended", "Following"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-2xl font-black transition-all relative group ${
                  activeTab === tab 
                    ? "text-white" 
                    : "text-white/20 hover:text-white/40"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent rounded-full shadow-[0_0_15px_rgba(157,80,187,0.5)]" />
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-8">
            {filteredPosts.length > 0 ? (
              filteredPosts.map((data) => (
                <MusicCard key={data.id} {...data} />
              ))
            ) : (
              <div className="text-center py-32 glass rounded-[32px] border border-white/5">
                <Music2 className="w-16 h-16 text-white/10 mx-auto mb-6" />
                <p className="text-white/60 text-xl font-black mb-2">No tracks found here.</p>
                <p className="text-white/30 text-base">Be the first to share a masterpiece with the community.</p>
              </div>
            )}
          </div>
        </div>

        <aside className="hidden lg:block space-y-12">
          {/* Genres Section */}
          <div className="glass rounded-[32px] p-8 sticky top-32 border-white/5">
            <h3 className="font-black text-xl mb-6 flex justify-between items-center text-white">
              Trending Genres
              {activeGenre && (
                <button onClick={() => setActiveGenre(null)} className="text-xs text-primary hover:text-accent font-black tracking-widest uppercase transition-colors">
                  Reset
                </button>
              )}
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {GENRES.map((genre) => (
                <button 
                  key={genre} 
                  onClick={() => setActiveGenre(activeGenre === genre ? null : genre)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                    activeGenre === genre 
                      ? "bg-primary text-white border-primary shadow-lg shadow-primary/30"
                      : "bg-white/5 hover:bg-white/10 text-white/40 hover:text-white border-white/5 hover:border-white/20"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
            
            {/* Top Curators */}
            <div className="mt-12">
              <h3 className="font-black text-xl mb-6 text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-accent" />
                Top Curators
              </h3>
              <div className="space-y-6">
                {topCurators.length > 0 ? topCurators.map((curator) => (
                  <div key={curator.id} className="flex items-center gap-4 group">
                    <Link href={`/user/${curator.id}`} className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-accent p-[2px] hover:rotate-12 transition-transform shrink-0">
                      <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#0a0a0c]">
                         <img src={curator.image} alt={curator.name} className="w-full h-full object-cover" />
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/user/${curator.id}`}>
                        <h4 className="font-bold text-sm truncate text-white group-hover:text-primary transition-colors cursor-pointer leading-tight">{curator.name}</h4>
                      </Link>
                      <p className="text-xs text-white/30 font-bold uppercase tracking-widest">{curator.followersCount} Followers</p>
                    </div>
                    <button onClick={() => handleFollow(curator.id, curator.name)} className="text-xs font-black text-primary bg-primary/10 px-4 py-2 rounded-xl hover:bg-primary hover:text-white transition-all active:scale-95">
                      Follow
                    </button>
                  </div>
                )) : <p className="text-xs text-white/20 italic">No curators yet.</p>}
              </div>
            </div>

            {/* Following Section */}
            {myFollowing && myFollowing.length > 0 && (
              <div className="mt-12 pt-10 border-t border-white/5">
                <h3 className="font-black text-lg mb-6 text-white/60">Following</h3>
                <div className="space-y-5">
                  {myFollowing.map((user) => (
                    <div key={user.id} className="flex items-center gap-4 group">
                      <Link href={`/user/${user.id}`} className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-white/10 hover:border-primary transition-colors">
                         <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/user/${user.id}`}>
                          <h4 className="font-bold text-sm truncate text-white group-hover:text-primary transition-colors cursor-pointer">{user.name}</h4>
                        </Link>
                      </div>
                      <button onClick={() => handleFollow(user.id, user.name)} className="opacity-0 group-hover:opacity-100 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-red-400 transition-all">
                        Unfollow
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Post Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in overflow-y-auto">
          <div className="glass rounded-[40px] w-full max-w-2xl border-white/10 relative my-8 shadow-2xl overflow-hidden">
            <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="absolute top-6 right-6 p-3 rounded-2xl hover:bg-white/10 text-white/40 hover:text-white transition-all z-10 border border-transparent hover:border-white/10">
              <X className="w-6 h-6" />
            </button>
            
            <div className="p-10">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-16 h-16 rounded-[24px] bg-red-500/10 flex items-center justify-center border border-red-500/20">
                  <Play className="w-8 h-8 fill-red-500 text-red-500" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-white tracking-tighter">Share on YouTube</h2>
                  <p className="text-white/40 font-medium">Post your favorite tracks to the community feed.</p>
                </div>
              </div>
              
              <form onSubmit={handlePostSubmit} className="space-y-8">
                {!selectedVideo ? (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-widest text-white/30 mb-3 ml-1">Search YouTube</label>
                      <div className="flex gap-3">
                        <div className="relative flex-1 group">
                          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 group-focus-within:text-white transition-colors" />
                          <input 
                            value={searchQuery} onChange={e => setSearchQuery(e.target.value)} 
                            onKeyDown={e => { if(e.key === 'Enter') { e.preventDefault(); executeSearch(); } }}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-white/10 text-white transition-all" 
                            placeholder="Enter song title or artist..." 
                          />
                        </div>
                        <button type="button" onClick={executeSearch} disabled={isSearching} className="px-8 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black transition-all shadow-xl shadow-red-500/20 active:scale-95 disabled:opacity-50">
                          Search
                        </button>
                      </div>
                    </div>
                    
                    {isSearching ? (
                      <div className="flex flex-col items-center py-12 text-white/20 animate-pulse font-black uppercase tracking-widest text-xs">
                        Searching the YouTube cosmos...
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar p-1">
                        {searchResults.map((video, index) => (
                          <div key={`${video.id || ''}-${index}`} onClick={() => setSelectedVideo(video)} className="group cursor-pointer flex flex-col glass border-white/5 hover:border-primary/50 rounded-2xl overflow-hidden transition-all hover:-translate-y-1">
                            <div className="aspect-video relative overflow-hidden">
                              <img src={video.thumbnail} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all duration-500" />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                            </div>
                            <div className="p-4">
                              <p className="text-sm font-black text-white line-clamp-1 group-hover:text-primary transition-colors">{video.title}</p>
                              <p className="text-xs text-white/40 font-bold mt-1 tracking-tight truncate">{video.artist}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    
                    {!isSearching && searchResults.length === 0 && (
                      <div className="pt-6 border-t border-white/5">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mb-6 text-center">Or manual entry</p>
                        <div className="grid grid-cols-2 gap-4">
                          <input value={title} onChange={e => setTitle(e.target.value)} type="text" className="bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/20" placeholder="Song Title" />
                          <input value={artist} onChange={e => setArtist(e.target.value)} type="text" className="bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/20" placeholder="Artist" />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="glass border-primary/30 rounded-3xl p-6 flex gap-6 items-center animate-fade-in relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
                    <div className="relative w-32 h-20 rounded-2xl overflow-hidden shrink-0 shadow-2xl border border-white/10">
                      <img src={selectedVideo.thumbnail} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-2 block">Selected Track</span>
                      <p className="text-lg font-black text-white line-clamp-1 leading-tight tracking-tight">{selectedVideo.title}</p>
                      <p className="text-sm text-white/40 font-bold mt-1 truncate">{selectedVideo.artist}</p>
                    </div>
                    <button type="button" onClick={() => setSelectedVideo(null)} className="p-3 text-white/40 hover:text-red-400 rounded-full hover:bg-white/5 transition-all">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-white/30 mb-3 ml-1">Why do you recommend this?</label>
                    <textarea required value={reason} onChange={e => setReason(e.target.value)} rows={3} className="w-full bg-white/5 border border-white/10 rounded-3xl px-6 py-5 focus:outline-none focus:ring-2 focus:ring-primary/40 text-white resize-none font-medium text-lg leading-relaxed placeholder:text-white/10" placeholder="Share your story or review..." />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-white/30 mb-3 ml-1">Tags (comma separated)</label>
                    <input value={tags} onChange={e => setTags(e.target.value)} type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary/40 text-white font-bold" placeholder="e.g. Dreamy, Evening, Retro" />
                  </div>
                </div>
                
                <button disabled={loading || (!selectedVideo && !title)} type="submit" className="w-full py-6 mt-4 rounded-[28px] bg-gradient-to-r from-primary via-accent to-secondary text-white font-black text-xl shadow-2xl shadow-primary/30 hover:shadow-primary/50 transition-all hover:-translate-y-1 active:scale-[0.98] disabled:opacity-50">
                  {loading ? "Transmitting..." : "Post to Community Feed"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

