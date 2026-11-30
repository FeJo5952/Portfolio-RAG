import { Chat } from "@/components/chat";
import { config } from "@/lib/config";
import { loadIndex } from "@/lib/index-store";

export const dynamic = "force-dynamic";

export default function Home() {
  const index = loadIndex();
  const chatReady = config.chatEnabled && !!config.groqKey && !!config.geminiKey && !!index.manifest.embedding;
  return (
    <main className="home-page">
      <Chat chatReady={chatReady} questionLimit={config.questionChars} historyLimit={config.historyMessages} />
    </main>
  );
}
