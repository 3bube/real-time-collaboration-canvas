"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import BoardsTopBar from "@/components/boards/BoardsTopBar";
import BoardsMobileHeader from "@/components/boards/BoardsMobileHeader";
import BoardCard from "@/components/boards/BoardCard";
import BoardListRow from "@/components/boards/BoardListRow";
import NewBoardTile from "@/components/boards/NewBoardTile";
import ViewToggle, { type BoardsViewMode } from "@/components/boards/ViewToggle";
import { MOCK_BOARDS } from "@/components/boards/constants";
import { LOCAL_USER_AVATAR_URL } from "@/lib/constants";

// Boards dashboard — a grid of the guest's boards, first tile always "New
// board" (see docs/ui-brief.md Block 6, optional/roadmap Phase 5). MOCK_BOARDS
// seeds local state standing in for a real GET/PATCH/DELETE /api/rooms that
// doesn't exist yet — rename/duplicate/delete only affect this session's own
// list, same "local mutation stands in for a backend" pattern as
// ShareDialog's AccessRoleMenu.
export default function BoardsPage() {
  const router = useRouter();
  const [boards, setBoards] = useState(MOCK_BOARDS);
  const [searchValue, setSearchValue] = useState("");
  const [viewMode, setViewMode] = useState<BoardsViewMode>("grid");

  const filteredBoards = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return boards;
    return boards.filter((board) => board.name.toLowerCase().includes(query));
  }, [boards, searchValue]);

  const handleCreateBoard = () => {
    router.push(`/room/${crypto.randomUUID()}`);
  };

  const handleOpenBoard = (boardId: string) => {
    router.push(`/room/${boardId}`);
  };

  const handleCopyLink = (boardId: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/room/${boardId}`);
  };

  const handleRenameBoard = (boardId: string) => {
    const board = boards.find((candidate) => candidate.id === boardId);
    if (!board) return;

    const nextName = window.prompt("Rename board", board.name)?.trim();
    if (!nextName) return;

    setBoards((current) => current.map((candidate) => (candidate.id === boardId ? { ...candidate, name: nextName } : candidate)));
  };

  const handleDuplicateBoard = (boardId: string) => {
    setBoards((current) => {
      const index = current.findIndex((candidate) => candidate.id === boardId);
      if (index === -1) return current;

      const duplicate = { ...current[index], id: crypto.randomUUID(), name: `${current[index].name} (Copy)` };
      return [...current.slice(0, index + 1), duplicate, ...current.slice(index + 1)];
    });
  };

  const handleDeleteBoard = (boardId: string) => {
    const board = boards.find((candidate) => candidate.id === boardId);
    if (!board) return;
    if (!window.confirm(`Delete "${board.name}"? This can't be undone.`)) return;

    setBoards((current) => current.filter((candidate) => candidate.id !== boardId));
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-surface text-on-surface">
      <BoardsMobileHeader currentUserAvatarUrl={LOCAL_USER_AVATAR_URL} />

      <main className="flex-1 flex flex-col min-h-screen bg-background relative pt-16 md:pt-0">
        <BoardsTopBar searchValue={searchValue} onSearchChange={setSearchValue} currentUserAvatarUrl={LOCAL_USER_AVATAR_URL} />

        <div className="flex-1 p-canvas-margin overflow-y-auto">
          <div className="md:hidden relative mb-4">
            <span aria-hidden="true" className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">
              search
            </span>
            <input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search boards..."
              type="text"
              className="w-full bg-surface-container-low border border-surface-variant rounded-full py-2 pl-10 pr-4 text-body-md font-body-md outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all"
            />
          </div>

          <div className="mb-8 flex justify-between items-end">
            <div>
              <h1 className="font-wordmark text-[24px] leading-tight font-bold text-on-surface mb-1">Recent Boards</h1>
              <p className="font-mono-value text-mono-value text-on-surface-variant">
                {searchValue ? `${filteredBoards.length} matching workspaces` : `Viewing ${boards.length} active workspaces`}
              </p>
            </div>
            <ViewToggle mode={viewMode} onChangeMode={setViewMode} />
          </div>

          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-12">
              <NewBoardTile onCreate={handleCreateBoard} />
              {filteredBoards.map((board) => (
                <BoardCard
                  key={board.id}
                  board={board}
                  onOpen={handleOpenBoard}
                  onCopyLink={handleCopyLink}
                  onRename={handleRenameBoard}
                  onDuplicate={handleDuplicateBoard}
                  onDelete={handleDeleteBoard}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3 pb-12">
              {filteredBoards.map((board) => (
                <BoardListRow key={board.id} board={board} onOpen={handleOpenBoard} />
              ))}
              {filteredBoards.length === 0 && (
                <p className="font-body-sm text-body-sm text-outline text-center py-8">No boards match &ldquo;{searchValue}&rdquo;</p>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
