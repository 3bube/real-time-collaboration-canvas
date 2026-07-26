"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import BoardsSideNav from "@/components/boards/BoardsSideNav";
import BoardsTopBar from "@/components/boards/BoardsTopBar";
import BoardsMobileHeader from "@/components/boards/BoardsMobileHeader";
import BoardsMobileNav from "@/components/boards/BoardsMobileNav";
import BoardCard from "@/components/boards/BoardCard";
import BoardListRow from "@/components/boards/BoardListRow";
import NewBoardTile from "@/components/boards/NewBoardTile";
import ViewToggle, { type BoardsViewMode } from "@/components/boards/ViewToggle";
import { MOCK_BOARDS } from "@/components/boards/constants";
import { LOCAL_USER_AVATAR_URL } from "@/lib/constants";

const DEFAULT_NAV_ITEM_ID = "layers";

// Boards dashboard — a grid of the guest's boards, first tile always "New
// board" (see docs/ui-brief.md Block 6, optional/roadmap Phase 5). MOCK_BOARDS
// stands in for a real GET /api/rooms that doesn't exist yet, same "local
// mock data" pattern as RoomCanvas's MOCK_COLLABORATORS.
export default function BoardsPage() {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState("");
  const [viewMode, setViewMode] = useState<BoardsViewMode>("grid");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [activeNavItemId, setActiveNavItemId] = useState(DEFAULT_NAV_ITEM_ID);

  const filteredBoards = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return MOCK_BOARDS;
    return MOCK_BOARDS.filter((board) => board.name.toLowerCase().includes(query));
  }, [searchValue]);

  const handleCreateBoard = () => {
    router.push(`/room/${crypto.randomUUID()}`);
  };

  const handleOpenBoard = (boardId: string) => {
    router.push(`/room/${boardId}`);
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col md:flex-row bg-surface text-on-surface">
      <BoardsSideNav activeItemId={activeNavItemId} onSelectItem={setActiveNavItemId} ownerAvatarUrl={LOCAL_USER_AVATAR_URL} />
      <BoardsMobileHeader currentUserAvatarUrl={LOCAL_USER_AVATAR_URL} />

      <main className="flex-1 flex flex-col md:ml-70 min-h-screen bg-background relative pt-16 pb-24 md:pt-0 md:pb-0">
        <BoardsTopBar searchValue={searchValue} onSearchChange={setSearchValue} currentUserAvatarUrl={LOCAL_USER_AVATAR_URL} />

        <div className="flex-1 p-canvas-margin overflow-y-auto">
          {isMobileSearchOpen && (
            <div className="md:hidden relative mb-4">
              <span aria-hidden="true" className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">
                search
              </span>
              <input
                autoFocus
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search boards..."
                type="text"
                className="w-full bg-surface-container-low border border-surface-variant rounded-full py-2 pl-10 pr-4 text-body-md font-body-md outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all"
              />
            </div>
          )}

          <div className="mb-8 flex justify-between items-end">
            <div>
              <h1 className="font-wordmark text-[24px] leading-tight font-bold text-on-surface mb-1">Recent Boards</h1>
              <p className="font-mono-value text-mono-value text-on-surface-variant">
                {searchValue ? `${filteredBoards.length} matching workspaces` : `Viewing ${MOCK_BOARDS.length} active workspaces`}
              </p>
            </div>
            <ViewToggle mode={viewMode} onChangeMode={setViewMode} />
          </div>

          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-24">
              <NewBoardTile onCreate={handleCreateBoard} />
              {filteredBoards.map((board) => (
                <BoardCard key={board.id} board={board} onOpen={handleOpenBoard} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3 pb-24">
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

      <BoardsMobileNav isSearchOpen={isMobileSearchOpen} onToggleSearch={() => setIsMobileSearchOpen((open) => !open)} onCreate={handleCreateBoard} />
    </div>
  );
}
