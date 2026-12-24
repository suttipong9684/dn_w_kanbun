import { BoardWithCards } from "./board-with-cards";

export default async function BoardPage({ params }: PageProps<"/boards/[boardId]">) {
  const { boardId } = await params;
  return <BoardWithCards boardId={boardId} />;
}
