import {
  addColumn,
  deleteColumn,
  getBoard,
  updateColumn,
  type RouteRequest,
} from "@kanbun/contracts";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { useChange } from "@/shared/api/use-change";

export const boardKey = (boardId: string) => ["boards", boardId];

export type ColumnChanges = RouteRequest<typeof updateColumn>["body"];

export const useBoard = (boardId: string) =>
  useQuery({
    queryKey: boardKey(boardId),
    queryFn: () => api(getBoard, { params: { boardId } }),
  });

export const useAddColumn = (boardId: string) =>
  useChange({
    change: (name: string) => api(addColumn, { params: { boardId }, body: { name } }),
    refresh: boardKey(boardId),
  });

export const useUpdateColumn = (boardId: string, columnId: string) =>
  useChange({
    change: (changes: ColumnChanges) =>
      api(updateColumn, { params: { columnId }, body: changes }),
    refresh: boardKey(boardId),
  });

export const useDeleteColumn = (boardId: string, columnId: string) =>
  useChange({
    change: () => api(deleteColumn, { params: { columnId } }),
    refresh: boardKey(boardId),
  });
