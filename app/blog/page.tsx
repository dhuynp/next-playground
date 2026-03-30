import { posts } from "@/lib/data";
import { sleep } from "@/lib/fetcher";
import { log } from "console";
log("server", posts);
export const revalidate = 60;

export default async function BlogPage() {
  log("client", posts);
  await sleep(2000); // delay để trigger loading

  return (
    <ul>
      {posts.map((p) => (
        <li key={p.id}>{p.title}</li>
      ))}
    </ul>
  );
}