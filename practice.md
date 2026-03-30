## mục tiêu

- có **1 playground duy nhất** cover đủ 6 core value
- chạy trong 1–2h → hiểu toàn flow
- mỗi phần map rõ: rendering / server / routing / data / cache / optimization

## 1. chọn mini project (không phân vân)

- **"blog + dashboard" (read + write + cache)**
  - lý do:
    _ có seo (blog) → ssg/isr
    _ có realtime (dashboard) → ssr
    _ có interaction → client component
    _ có write → api route
    → đủ 100% case cơ bản

## 2. cấu trúc project (copy dùng)

```
/app
  layout.tsx
  page.tsx
  /blog
    page.tsx
    [slug]/page.tsx
    loading.tsx
  /dashboard
    page.tsx
  /api
    /posts/route.ts
/components
/lib
  fetcher.ts
  data.ts
```

## 3. flow triển khai (đi theo thứ tự, không nhảy)

### thực hiện

#### bước 1: khởi tạo

- action:
  ```
  npx create-next-app@latest next-playground
  cd next-playground
  npm run dev
  ```

#### bước 2: data giả (tránh phụ thuộc ngoài)

- `/lib/data.ts`

```ts
export const posts = [
  { id: "1", title: "hello nextjs", content: "..." },
  { id: "2", title: "server component", content: "..." },
];
```

#### bước 3: blog list (SSG + cache)

- `/app/blog/page.tsx`

```tsx
import { posts } from "@/lib/data";
export const revalidate = 60;
export default function BlogPage() {
  return (
    <ul>
      {posts.map((p) => (
        <li key={p.id}>{p.title}</li>
      ))}
    </ul>
  );
}
```

- đạt:
  - rendering strategy
  - caching

#### bước 4: blog detail (dynamic route)

- `/app/blog/[slug]/page.tsx`

```tsx
import { posts } from "@/lib/data"
export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = posts.find((p) => p.id === slug)
  return <div>{post?.title ?? "not found"}</div>
}
```

- đạt:
  - routing

#### bước 5: dashboard realtime (SSR)

- `/app/dashboard/page.tsx`

```tsx
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const time = new Date().toISOString();
  return <div>{time}</div>;
}
```

- đạt:
  - SSR
  - no cache

#### bước 6: client component (interaction)

- `/components/counter.tsx`

```tsx
"use client";
import { useState } from "react";
export default function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
```

- import vào dashboard
```tsx
import Counter from "@/components/counter";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const time = new Date().toISOString();
  return (
    <div>
      <p>{time}</p>
      <Counter />
    </div>
  );
}
```
- đạt:
  - server vs client boundary

#### bước 7: api route (write)

- `/app/api/posts/route.ts`

```ts
export async function POST(req: Request) {
  const body = await req.json();
  return Response.json({ ok: true, data: body });
}
```
- bật git bash và chạy lệnh:

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"test","content":"hello"}'
```
- đạt:
  - fullstack integration

#### bước 8: loading state
1. file
- `/app/blog/loading.tsx`

```tsx
export default function Loading() {
  return <p>loading...</p>;
}
```
2. thêm delay (bắt buộc để trigger)
- `/lib/fetcher.ts`
```ts
export async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
```
3. áp dụng vào blog page
- `/app/blog/page.tsx`
```tsx
import { posts } from "@/lib/data";
import { sleep } from "@/lib/fetcher";
export const revalidate = 60;
export default async function BlogPage() {
  await sleep(2000); // delay để trigger loading
  return (
    <ul>
      {posts.map((p) => (
        <li key={p.id}>{p.title}</li>
      ))}
    </ul>
  );
}
```

- đạt:
    - streaming ux (react suspense)
    - hiểu điều kiện trigger: **async + delay**
    - kiểm soát được thời điểm render server

### kiểm tra

### bước 1: khởi tạo

- action: `npx create-next-app@latest next-playground && npm run dev`
- **check**:
  - trang `http://localhost:3000` mở được → [done] dev server chạy
  - file `package.json` có `"next"` → đúng phiên bản
- **đạt gì**: project setup + dev server → sẵn sàng code

### bước 2: data giả

- action: tạo `/lib/data.ts` với array posts
- **check**:
  - import `posts` trong bất kỳ component → không lỗi TS/JS
  - console.log(posts) → hiện đúng data
- **đạt gì**: không phụ thuộc external API → kiểm soát flow dữ liệu

### bước 3: blog list (SSG + cache)

- action: `/app/blog/page.tsx` với `export const revalidate = 60`
- **check**:
  - truy cập `/blog` → list hiển thị đúng
  - xem HTML source → content đã render (SSG) → [done]
  - chỉnh sửa data, reload → 60s sau mới cập nhật → cache + ISR hoạt động
- **đạt gì**: rendering strategy + caching

### bước 4: blog detail (dynamic route)

- action: `/app/blog/[slug]/page.tsx`
- **check**:
  - truy cập `/blog/1` → hiển thị đúng post id=1
  - thay slug → page hiển thị đúng post tương ứng
  - inspect network → route được Next.js generate → [done]
- **đạt gì**: dynamic routing hoạt động

### bước 5: dashboard realtime (SSR)

- action: `/app/dashboard/page.tsx` + `export const dynamic = "force-dynamic"`
- **check**:
  - reload `/dashboard` nhiều lần → thời gian hiển thị khác nhau (không cache)
  - view source → không có HTML tĩnh cũ → [done] server-side render
- **đạt gì**: SSR + no cache

### bước 6: client component (interaction)

- action: `/components/counter.tsx` + import vào dashboard
- **check**:
  - button hiển thị → click tăng số → state thay đổi ngay
  - inspect element → `"use client"` tồn tại, khác server component → [done]
- **đạt gì**: client vs server boundary, interaction

### bước 7: api route (write)

- action: `/app/api/posts/route.ts` với POST
- **check**:
  - gửi POST request qua `fetch("/api/posts", { method: "POST", body: JSON.stringify(...) })` → nhận `{ok:true}` → [done]
  - response đúng JSON → integration fullstack
- **đạt gì**: fullstack flow, write API

### bước 8: loading state

- action: `/app/blog/loading.tsx`
- **check**:
  - truy cập `/blog`
    - thấy `"loading..."` xuất hiện → [done] streaming hoạt động
    - sau ~2s → list render → [done] server resolve xong
    - tăng `sleep(5000)`
        - loading giữ lâu hơn → [done] kiểm soát được
    - xóa `await sleep`
        - loading không xuất hiện → [fail] (expected)
- **đạt gì**: streaming/loading UX

### tổng kết

- mỗi bước có **checkable output rõ ràng** → có thể tick [done]
- nếu **all 8 bước pass** → bạn đã cover đủ **6 core value Next.js**
- **tip**: dùng console.log, view source, network tab, click test → xác nhận từng phần

## 4. mapping → bạn đã cover gì

- blog list → **SSG + cache**
- blog detail → **dynamic routing**
- dashboard → **SSR**
- counter → **client component**
- api → **write flow**
- loading → **streaming**
  → đủ 6 core value

## 5. tài liệu chính thức (đúng nguồn, không nhiễu)

- Next.js Documentation
  - đọc:
    - app router
    - data fetching
    - caching
- Vercel Learn
  - làm:
    - blog tutorial (chuẩn authors)
- React Documentation
  - đọc:
    - server components

## 6. rule học (tránh lan man)

- không đọc hết docs → chỉ đọc phần đang dùng
- mỗi bước:
  - code
  - break
  - sửa
- không hiểu:
  - đổi cache → xem output khác gì

## 7. mở rộng (chỉ khi xong core)

- thêm db (prisma)
- thêm auth
- deploy vercel

## 8. chốt hành động

- tạo project
- làm đủ 8 bước trên (≤2h)
- mỗi bước:
  - map vào core value
    → xong → bạn hiểu nextjs ở mức “triển khai được”, không còn mơ hồ
