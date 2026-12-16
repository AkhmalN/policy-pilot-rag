import { useQuery } from "@tanstack/react-query";
import { getRoomById, getRooms } from "../services/chat.service";

export const ROOMS_QUERY_KEY = ["rooms"] as const;
export const ROOM_BY_ID_QUERY_KEY = (id: string | null) => [
  ROOMS_QUERY_KEY,
  id,
];

export function useRooms() {
  const query = useQuery({
    queryKey: ROOMS_QUERY_KEY,
    queryFn: getRooms,
  });

  return {
    rooms: query.data ?? [],
    isLoading: query.isLoading,
  };
}

export function useRoomsById(id: string | null, enabled: boolean = true) {
  const query = useQuery({
    queryKey: ROOM_BY_ID_QUERY_KEY(id),
    queryFn: () => getRoomById(id as string),
    enabled: enabled && !!id,
  });

  return {
    room: query.data?.room ?? null,
    chats: query.data?.chats ?? [],
    isLoading: query.isLoading,
  };
}
