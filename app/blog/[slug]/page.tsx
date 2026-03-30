import { posts } from "@/lib/data"

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  console.log("slug:", slug)

  const post = posts.find((p) => p.id === slug)
  return <div>{post?.title ?? "not found"}</div>
}