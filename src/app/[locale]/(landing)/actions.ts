'use server';

import { getGames, GameStatus, incrementPlays, incrementLikes, decrementLikes, searchGames } from '@/shared/models/game';

export async function searchGamesAction(query: string) {
  if (!query || query.length < 1) return [];
  
  return await searchGames({
    query,
    status: GameStatus.PUBLISHED,
    limit: 8
  });
}


export async function incrementGamePlays(id: string) {
  try {
    await incrementPlays(id);
    return { success: true };
  } catch (error) {
    console.error('Failed to increment plays:', error);
    return { success: false };
  }
}

export async function incrementGameLikes(id: string) {
  try {
    await incrementLikes(id);
    return { success: true };
  } catch (error) {
    console.error('Failed to increment likes:', error);
    return { success: false };
  }
}

export async function decrementGameLikes(id: string) {
  try {
    await decrementLikes(id);
    return { success: true };
  } catch (error) {
    console.error('Failed to decrement likes:', error);
    return { success: false };
  }
}


export async function fetchMoreGames({
  page,
  limit = 24,
  categoryId,
  orderBy = 'default',
}: {
  page: number;
  limit?: number;
  categoryId?: string;
  orderBy?: 'default' | 'newest';
}) {
  return await getGames({
    page,
    limit,
    categoryId,
    orderBy,
    status: GameStatus.PUBLISHED,
    fields: 'card',
  });
}
