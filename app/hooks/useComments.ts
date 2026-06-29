import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export type Comment = {
  id: number;
  taskId: number;
  authorId: number;
  authorName: string;
  content: string;
  createdAt: string;
};

const STORAGE_KEY = 'comments';

const fetchComments = async (): Promise<Comment[]> => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

const saveComments = (comments: Comment[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
};

export const useComments = () => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['comments'],
    queryFn: fetchComments,
    staleTime: 1000 * 60 * 5,
  });

  const addComment = useMutation({
    mutationFn: async (data: {
      taskId: number;
      authorId: number;
      authorName: string;
      content: string;
    }) => {
      const comments = await fetchComments();
      const newComment: Comment = {
        id: Date.now(),
        taskId: data.taskId,
        authorId: data.authorId,
        authorName: data.authorName,
        content: data.content,
        createdAt: new Date().toISOString(),
      };
      const updated = [...comments, newComment];
      saveComments(updated);
      return newComment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });

  const deleteComment = useMutation({
    mutationFn: async (id: number) => {
      const comments = await fetchComments();
      const updated = comments.filter((c) => c.id !== id);
      saveComments(updated);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
    },
  });

  return {
    comments: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
    addComment: addComment.mutateAsync,
    deleteComment: deleteComment.mutateAsync,
  };
};
