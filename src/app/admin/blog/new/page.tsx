import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requirePermission("blog.write");
  return (
    <>
      <p className="kicker">Journal</p>
      <h1>New post</h1>
      <div className="panel">
        <PostForm />
      </div>
    </>
  );
}
