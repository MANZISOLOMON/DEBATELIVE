import DebateResultsView from '@/components/DebateResultsView';

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DebateResultsView debateId={id} />;
}
