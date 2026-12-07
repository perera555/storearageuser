import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pollDeployment } from "@/app/actions/deploy";
import { LiveDeployment } from "./live";

export const metadata: Metadata = { title: "Deployment" };

export default async function DeploymentPage({ params }: PageProps<"/dashboard/deployments/[id]">) {
  const { id } = await params;
  const first = await pollDeployment(id, 0);
  if (!first.ok) notFound();
  return <LiveDeployment initial={first} />;
}
