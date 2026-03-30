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