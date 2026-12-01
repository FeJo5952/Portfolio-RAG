import { Chat } from "@/components/chat";
import { AmbientEdges } from "@/components/ambient-edges";

export default function Home() {
  return (
    <main className="home-page">
      <AmbientEdges />
      <Chat />
    </main>
  );
}
