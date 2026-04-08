import Navbar from "@/components/Navbar";
import ClientFeed from "@/components/ClientFeed";
import { getFeedPosts, getTopCurators, getMyFollowing } from "@/app/actions";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const posts = await getFeedPosts();
  const userCount = await prisma.user.count();
  const topCurators = await getTopCurators();
  const myFollowing = await getMyFollowing();

  return (
    <main className="flex-1 w-full flex flex-col items-center">
      <Navbar />
      <div className="w-full max-w-7xl mx-auto px-6 lg:px-12">
        <ClientFeed 
          initialPosts={posts} 
          userCount={userCount} 
          topCurators={topCurators} 
          myFollowing={myFollowing}
        />
      </div>
    </main>
  );
}
