import Link from "next/link";
import { formatDay } from "@/lib/dates";
import { prisma } from "@/lib/db";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Journal</p>
      <h1>Notes from the ward desk</h1>
      <div className="fields">
        {posts.map((post) => (
          <article key={post.id} className="panel">
            <p className="muted">{formatDay(post.publishedAt)} · {post.authorName}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
        {posts.length === 0 ? <p>No journal posts are published yet.</p> : null}
      </div>
    </div>
  );
}
