import { createBoard, deleteBoard, listBoards, renameBoard } from "@kanbun/contracts";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { useChange } from "@/shared/api/use-change";

const boardsKey = ["boards"];

export const useBoards = () =>
  useQuery({ queryKey: boardsKey, queryFn: () => api(listBoards, {}) });

export const useCreateBoard = () =>
  useChange({
    change: (name: string) => api(createBoard, { body: { name } }),
    refresh: boardsKey,
  });

export const useRenameBoard = (boardId: string) =>
  useChange({
    change: (name: string) => api(renameBoard, { params: { boardId }, body: { name } }),
    refresh: boardsKey,
  });

export const useDeleteBoard = (boardId: string) =>
  useChange({
    change: () => api(deleteBoard, { params: { boardId } }),
    refresh: boardsKey,
  });
