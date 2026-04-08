"use client";

import { Heart, MessageCircle, Bookmark, Share2, Play, Trash2, Music } from "lucide-react";
import { useState } from "react";
import { toggleLike, addComment, deletePost } from "@/app/actions";
import Link from "next/link";

interface MusicCardProps {
  id: string;
  userId: string;
  title: string;
  artist: string;
  coverUrl: string;
  youtubeId?: string | null;
  username: string;
  userAvatar: string;
  recommendationReason: string;
  likes: number;
  comments: number;
  tags: string[];
  isLiked?: boolean;
  isOwner?: boolean;
  commentsData?: Array<{
    id: string;
    text: string;
    userName: string;
    userAvatar: string;
    createdAt: Date;
  }>;
}

export default function MusicCard({
  id,
  userId,
  title,
  artist,
  coverUrl,
  youtubeId,
  username,
  userAvatar,
  recommendationReason,
  likes,
  comments,
  tags,
  isLiked = false,
  isOwner = false,
  commentsData = [],
}: MusicCardProps) {
  const [liked, setLiked] = useState(isLiked);
  const [likeCount, setLikeCount] = useState(likes);
  const [bookmarked, setBookmarked] = useState(false);
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commentCount, setCommentCount] = useState(comments);
  const [isPlaying, setIsPlaying] = useState(false);
  const [localComments, setLocalComments] = useState(commentsData);

  const isValidYoutubeId = youtubeId && youtubeId !== "undefined" && youtubeId !== "null";

  const handleLike = async () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    try {
      await toggleLike(id);
    } catch(err: any) {
      alert(err.message || "오류가 발생했습니다");
      setLiked(liked);
      setLikeCount(liked ? likeCount : likeCount - 1);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    
    setIsSubmitting(true);
    try {
      const newComment = await addComment(id, commentText);
      setLocalComments([...localComments, newComment]);
      setCommentText("");
      setCommentCount(c => c + 1);
    } catch(err: any) {
      alert(err.message || "오류가 발생했습니다");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("정말 이 게시물을 삭제하시겠습니까?")) return;
    try {
      await deletePost(id);
      alert("게시물이 삭제되었습니다.");
    } catch(err: any) {
      alert(err.message || "삭제에 실패했습니다.");
    }
  };

  return (
    <article className="glass glass-hover rounded-[32px] overflow-hidden group flex flex-col mb-8 animate-fade-in border border-white/5 hover:border-white/20">
      {/* Header */}
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/user/${userId}`} className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 ring-2 ring-primary/20 hover:ring-primary/50 transition-all p-[1px] bg-gradient-to-tr from-primary/30 to-accent/30">
            <div className="w-full h-full rounded-full overflow-hidden bg-[#0a0a0c]">
              <img src={userAvatar} alt={username} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500" />
            </div>
          </Link>
          <div>
            <Link href={`/user/${userId}`}>
              <h4 className="font-bold text-base hover:text-primary transition-colors">{username}</h4>
            </Link>
            <p className="text-xs text-white/40 font-medium">Recently curated</p>
          </div>
        </div>
        {isOwner && (
          <button 
            onClick={handleDelete}
            className="p-2 text-white/20 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="px-6 pb-4 flex-1">
        <div className="relative mb-6">
          <div className="absolute -left-2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-accent rounded-full opacity-60" />
          <p className="text-base text-white/80 leading-relaxed italic pl-4">
            "{recommendationReason}"
          </p>
        </div>
        
        {/* Music Display */}
        {isValidYoutubeId && isPlaying ? (
          <div className="relative w-full aspect-video rounded-3xl overflow-hidden mb-4 bg-black shadow-2xl shadow-primary/20 border border-white/10">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute top-0 left-0 w-full h-full border-0"
            />
          </div>
        ) : (
          <div 
            onClick={() => isValidYoutubeId ? setIsPlaying(true) : null} 
            className={`relative group/music rounded-3xl overflow-hidden bg-white/5 p-4 flex gap-5 items-center border border-white/5 transition-all duration-500 ${isValidYoutubeId ? "cursor-pointer hover:bg-white/10 hover:border-primary/40 hover:-translate-y-1 shadow-inner" : ""}`}
          >
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 shadow-lg bg-black">
              <img src={coverUrl} alt={title} className="object-cover w-full h-full opacity-80 group-hover/music:scale-110 group-hover/music:opacity-100 transition-all duration-700" />
              {isValidYoutubeId && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/music:opacity-100 transition-opacity">
                  <Play className="w-10 h-10 fill-white text-white group-hover/music:scale-125 transition-transform" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-black text-xl truncate tracking-tight text-white mb-1">{title}</h3>
              <p className="text-base text-white/50 font-medium truncate">{artist}</p>
            </div>
            {isValidYoutubeId && !isPlaying && (
              <div className="hidden sm:flex w-12 h-12 rounded-full border border-white/20 items-center justify-center group-hover/music:border-primary group-hover/music:bg-primary transition-all">
                <Music className="w-5 h-5 text-white" />
              </div>
            )}
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mt-6">
          {tags.map((tag, idx) => (
            <span key={idx} className="px-4 py-1.5 rounded-xl text-xs font-bold bg-white/5 text-white/60 border border-white/10 hover:border-primary hover:text-primary transition-colors cursor-default">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer / Actions */}
      <div className="px-6 py-5 flex items-center justify-between mt-2">
        <div className="flex items-center gap-6">
          <button 
            onClick={handleLike}
            className={`flex items-center gap-2.5 transition-all group/btn ${liked ? "text-accent" : "text-white/40 hover:text-accent"}`}
          >
            <Heart className={`w-6 h-6 transition-all active:scale-75 ${liked ? "fill-accent text-accent" : "group-hover/btn:scale-110"}`} />
            <span className="text-sm font-black">{likeCount.toLocaleString()}</span>
          </button>
          
          <button 
            onClick={() => setShowCommentBox(!showCommentBox)}
            className={`flex items-center gap-2.5 transition-all ${showCommentBox ? "text-primary" : "text-white/40 hover:text-primary"}`}
          >
            <MessageCircle className={`w-6 h-6 transition-all ${showCommentBox ? "fill-primary/20 text-primary" : "hover:scale-110"}`} />
            <span className="text-sm font-black">{commentCount.toLocaleString()}</span>
          </button>
          
          <button 
            onClick={() => {
              navigator.clipboard.writeText(window.location.origin + `/user/${userId}`);
              alert("Link copied!");
            }}
            className="text-white/40 hover:text-white transition-all hover:scale-110"
          >
            <Share2 className="w-6 h-6" />
          </button>
        </div>
        
        <button 
          onClick={() => setBookmarked(!bookmarked)}
          className={`transition-all active:scale-75 ${bookmarked ? "text-primary shadow-glow" : "text-white/40 hover:text-primary"}`}
        >
          <Bookmark className={`w-6 h-6 ${bookmarked ? "fill-primary text-primary" : "hover:scale-110"}`} />
        </button>
      </div>

      {showCommentBox && (
        <div className="px-6 pb-6 pt-4 border-t border-white/5 bg-white/[0.02]">
          <div className="max-h-60 overflow-y-auto mb-6 space-y-4 pr-2 custom-scrollbar">
            {localComments.map(comment => (
              <div key={comment.id} className="flex gap-4 animate-fade-in">
                <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-white/10">
                  <img src={comment.userAvatar} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 bg-white/[0.04] rounded-2xl rounded-tl-none p-4 border border-white/5">
                  <div className="flex justify-between items-center mb-1">
                    <h5 className="font-bold text-xs text-primary">{comment.userName}</h5>
                  </div>
                  <p className="text-sm text-white/80 leading-relaxed">{comment.text}</p>
                </div>
              </div>
            ))}
            {localComments.length === 0 && (
              <p className="text-center text-xs text-white/20 py-4">Be the first to share your thoughts.</p>
            )}
          </div>
          <form onSubmit={submitComment} className="flex gap-3">
            <input 
              type="text" 
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..." 
              className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-white placeholder:text-white/20"
              required
            />
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-3 rounded-2xl text-sm font-black active:scale-95 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

