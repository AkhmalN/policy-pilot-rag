import { LoadingState } from "../../../components/common/loading";
import { useWorkspaceStore } from "../../../stores/workspace.store";
import { useChatContext } from "../context/chat-context";
import { useRooms } from "../hooks/use-rooms";
import type { ChatRoomRecord } from "../types/chat.types";

export function HistoryPanel() {
  const { rooms: data, isLoading } = useRooms();
  const { setRooms, reset, setContinueRoom } = useChatContext();
  const setTab = useWorkspaceStore((s) => s.setTab);

  const handleOnClick = (room: ChatRoomRecord) => {
    reset();
    setRooms(room);
    setTab("chat");
    setContinueRoom(true);
  };

  return (
    <div className="no-scrollbar flex h-full flex-col gap-4 overflow-y-auto">
      {isLoading ? (
        <section>
          <LoadingState />
        </section>
      ) : (
        <section className="p-1">
          <ul className="mt-1 flex flex-col gap-1">
            {data.map((room: ChatRoomRecord) => (
              <li key={room.id} onClick={() => handleOnClick(room)}>
                <button className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] text-txt-secondary transition-colors hover:bg-bg-elevated hover:text-txt cursor-pointer">
                  <span className="truncate">{room.title}</span>
                </button>
              </li>
            ))}
            {data.length === 0 && (
              <li className="px-1 py-1.5 text-[13px] text-txt-muted">
                Belum ada percakapan
              </li>
            )}
          </ul>
        </section>
      )}
    </div>
  );
}
