import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { one } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal admin" };

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <p className="kicker">Journal</p>
      <h1>Ward journal</h1>
      <SavedNote flag={one(query.saved)} text="Post removed." />
      <p>
        <Link className="btn" href="/admin/blog/new">
          New post
        </Link>
      </p>
      <table className="ledger">
        <thead>
          <tr>
            <th>Title</th>
            <th>Published</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>
                <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
              </td>
              <td>{post.published ? "Yes" : "Draft"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
