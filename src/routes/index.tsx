import { createFileRoute } from "@tanstack/react-router";
import { MazaciApp } from "@/components/plan/mazaci-app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <MazaciApp />;
}
