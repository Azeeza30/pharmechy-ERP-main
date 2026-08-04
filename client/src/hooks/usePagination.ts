import { useState } from 'react';

interface PaginationResult {
  page: number;
  limit: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  nextPage: () => void;
  prevPage: () => void;
}

export const usePagination = (initialPage = 1, initialLimit = 10): PaginationResult => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const nextPage = () => setPage(p => p + 1);
  const prevPage = () => setPage(p => Math.max(1, p - 1));

  return {
    page,
    limit,
    setPage,
    setLimit,
    nextPage,
    prevPage
  };
};
