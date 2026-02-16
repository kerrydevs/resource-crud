export interface Resource {
  id: string;
  name: string;
  description: string | null;
  metadata: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

export interface ResourceInput {
  name: string;
  description?: string | null;
  metadata?: Record<string, unknown>;
}

export interface ListResourcesFilters {
  limit?: number;
  offset?: number;
  search?: string;
  sortBy?: "name" | "created_at" | "updated_at";
  sortOrder?: "asc" | "desc";
}
