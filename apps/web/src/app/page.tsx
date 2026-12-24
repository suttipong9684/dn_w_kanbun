import { SignedInUser } from "@/features/auth/signed-in-user";
import { BoardList } from "@/features/board/board-list";

export default function BoardsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between gap-6">
        <h1 className="font-heading text-4xl">Boards</h1>
        <SignedInUser />
      </div>
      <BoardList />
    </main>
  );
}
