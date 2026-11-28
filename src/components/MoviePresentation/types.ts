export interface Movie {
  _id: string;
  title: string;
  description: string;
  duration: number;
  genre: string;
  ageRating: string;
  posterUrl: string;
  releaseDate?: string;
  mvpImageUrl?: string;
}

export interface Session {
  _id: string;
  startTime: string;
  room?: { name?: string };
}

export type LoadState = "loading" | "ready" | "error";

