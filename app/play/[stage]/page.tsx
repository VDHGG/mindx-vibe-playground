import { notFound } from "next/navigation";
import { SoftGateDesktop } from "@/components/SoftGateDesktop";
import { PlaySession } from "@/components/PlaySession";
import { isStageId, STAGES } from "@/lib/typing/stages";

export function generateStaticParams() {
  return STAGES.map((s) => ({ stage: s.id }));
}

type PageProps = {
  params: Promise<{ stage: string }>;
};

export default async function PlayPage({ params }: PageProps) {
  const { stage } = await params;
  if (!isStageId(stage)) notFound();

  return (
    <SoftGateDesktop>
      <div className="min-h-screen bg-void">
        <PlaySession stageId={stage} />
      </div>
    </SoftGateDesktop>
  );
}
