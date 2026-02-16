import { Router, Request, Response } from "express";
import * as resourceRepo from "../repositories/resourceRepository";
import type {
  ResourceInput,
  ListResourcesFilters,
} from "../types/resource";

export const resourcesRouter = Router();

function parseListFilters(req: Request): ListResourcesFilters {
  const limit = req.query.limit != null ? Number(req.query.limit) : 20;
  const offset = req.query.offset != null ? Number(req.query.offset) : 0;
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const sortByRaw = req.query.sortBy;
  const sortBy =
    typeof sortByRaw === "string" && resourceRepo.SORT_BY_VALUES.includes(sortByRaw as (typeof resourceRepo.SORT_BY_VALUES)[number])
      ? (sortByRaw as (typeof resourceRepo.SORT_BY_VALUES)[number])
      : undefined;
  const sortOrder = req.query.sortOrder === "asc" ? "asc" : "desc";
  return { limit, offset, search, sortBy, sortOrder };
}

// Create a resource
resourcesRouter.post("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as ResourceInput;
    if (!body?.name || typeof body.name !== "string") {
      res.status(400).json({ error: "name is required and must be a string" });
      return;
    }
    const resource = await resourceRepo.createResource({
      name: body.name.trim(),
      description: body.description ?? null,
      metadata: body.metadata ?? {},
    });
    res.status(201).json(resource);
  } catch (err) {
    console.error("Create resource error:", err);
    res.status(500).json({ error: "Failed to create resource" });
  }
});

// List resources with filters
resourcesRouter.get("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const filters = parseListFilters(req);
    const { items, total } = await resourceRepo.listResources(filters);
    res.status(200).json({ items, total });
  } catch (err) {
    console.error("List resources error:", err);
    res.status(500).json({ error: "Failed to list resources" });
  }
});

// Get resource by id
resourcesRouter.get("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const resource = await resourceRepo.getResourceById(id);
    if (!resource) {
      res.status(404).json({ error: "Resource not found" });
      return;
    }
    res.status(200).json(resource);
  } catch (err) {
    console.error("Get resource error:", err);
    res.status(500).json({ error: "Failed to get resource" });
  }
});

// Update resource
resourcesRouter.put("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const body = req.body as ResourceInput;
    const resource = await resourceRepo.updateResource(id, {
      name: body.name,
      description: body.description,
      metadata: body.metadata,
    });
    if (!resource) {
      res.status(404).json({ error: "Resource not found" });
      return;
    }
    res.status(200).json(resource);
  } catch (err) {
    console.error("Update resource error:", err);
    res.status(500).json({ error: "Failed to update resource" });
  }
});

// Delete resource
resourcesRouter.delete("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deleted = await resourceRepo.deleteResource(id);
    if (!deleted) {
      res.status(404).json({ error: "Resource not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    console.error("Delete resource error:", err);
    res.status(500).json({ error: "Failed to delete resource" });
  }
});
