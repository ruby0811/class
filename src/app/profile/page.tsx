import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import MusicCard from "@/components/MusicCard";
import ProfileImageEditor from "@/components/ProfileImageEditor";

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      posts: {
        orderBy: { createdAt: "desc" },
        include: {
          user: true,
          likes: true,
          comments: {
            include: { user: true },
            orderBy: { createdAt: "asc" }
          },
          _count: { select: { likes: true, comments: true } }
        }
      },
      _count: { select: { followers: true, following: true, posts: true } }
    }
  });

  if (!user) {
    return <div>User not found</div>;
  }

  const formattedPosts = user.posts.map(post => ({
    id: post.id,
    userId: user.id,
    title: post.title,
    artist: post.artist,
    coverUrl: post.coverUrl,
    youtubeId: post.youtubeId,
    username: post.user.name || "익명",
    userAvatar: post.user.image || `https://i.pravatar.cc/150?u=${post.user.id}`,
    recommendationReason: post.recommendationReason,
    likes: post._count.likes,
    comments: post._count.comments,
    commentsData: post.comments.map(c => ({
      id: c.id,
      text: c.text,
      userName: c.user.name || "익명",
      userAvatar: c.user.image || `https://i.pravatar.cc/150?u=${c.user.id}`,
      createdAt: c.createdAt
    })),
    tags: post.tags.split(",").filter(Boolean),
    isLiked: post.likes.some(like => like.userId === user.id),
    isOwner: true
  }));

  return (
    <main className="flex-1 w-full flex flex-col items-center">
      <Navbar />
      <div className="w-full max-w-5xl mx-auto px-6 lg:px-12 pb-32 animate-fade-in">
        
        {/* Profile Card */}
        <div className="glass rounded-[40px] p-10 mb-20 flex flex-col md:flex-row items-center gap-12 relative overflow-hidden border-white/5 shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-r from-primary/10 via-accent/5 to-secondary/10 opacity-50 blur-3xl -translate-y-1/2"></div>
          
          <ProfileImageEditor currentImage={user.image || `https://i.pravatar.cc/150?u=${user.id}`} />
          
          <div className="relative z-10 flex-1 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-10 w-full">
            <div className="flex-1">
              <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
                <h1 className="text-4xl font-black text-white tracking-tighter">{user.name}</h1>
                <div className="px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-[10px] font-black uppercase tracking-widest text-primary">
                  Master Curator
                </div>
              </div>
              <p className="text-white/30 mb-8 text-sm font-bold uppercase tracking-widest">
                {user.email} • Joined {new Date(user.createdAt).toLocaleDateString("en-US", { month: 'long', year: 'numeric' })}
              </p>
              
              <div className="flex justify-center md:justify-start gap-12">
                <div className="text-center group cursor-default">
                  <p className="text-4xl font-black text-white group-hover:text-primary transition-colors tracking-tighter">{user._count.posts}</p>
                  <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mt-1">Posts</p>
                </div>
                <div className="text-center group cursor-default">
                  <p className="text-4xl font-black text-white group-hover:text-accent transition-colors tracking-tighter">{user._count.followers}</p>
                  <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mt-1">Followers</p>
                </div>
                <div className="text-center group cursor-default">
                  <p className="text-4xl font-black text-white group-hover:text-secondary transition-colors tracking-tighter">{user._count.following}</p>
                  <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mt-1">Following</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* User Posts Section */}
        <h2 className="text-3xl font-black mb-12 flex items-center gap-4 text-white tracking-tight">
          <div className="w-2 h-8 bg-gradient-to-b from-primary to-accent rounded-full" />
          My Curations
        </h2>
        
        <div className="flex flex-col gap-8">
          {formattedPosts.length > 0 ? (
            formattedPosts.map(post => <MusicCard key={post.id} {...post} />)
          ) : (
            <div className="text-center py-32 glass rounded-[32px] border border-white/5">
              <p className="text-white/20 text-xl font-black italic mb-4">You haven't shared any music yet.</p>
              <p className="text-white/10 text-sm font-bold tracking-widest uppercase cursor-pointer hover:text-primary transition-colors" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>Share your first track</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
