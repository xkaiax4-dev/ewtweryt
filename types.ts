
export interface ImageState {
  original: string | null;
  edited: string | null;
  loading: boolean;
  error: string | null;
}

export interface CatalogItem {
  id: string;
  original: string;
  edited: string;
  prompt: string;
  timestamp: number;
}

export interface EditRequest {
  image: string;
  prompt: string;
}
