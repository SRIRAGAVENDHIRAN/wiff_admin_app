import { wiffFetch } from "@/lib/api";

// DTOs based on WiffApi Swagger /api/App schema:
// https://king-prawn-app-6c65g.ondigitalocean.app/swagger/v1/swagger.json

export interface AppHierarchyDto {
  nodeId: number;
  nodeName?: string | null;
  parentNodeId?: number | null;
  levelId: number;
  packageAmt?: number | null;
  pA_CurrencyCode?: string | null;
  createdBy?: string | null;
  createdDate: string;
  updatedBy?: string | null;
  updatedDate?: string | null;
  image?: string | null;
  children?: AppHierarchyDto[] | null;
}

export interface CreateAppNodeDto {
  nodeName: string;
  parentNodeId?: number | null;
  levelId: number;
  packageAmt?: number | null;
  pA_CurrencyCode?: string | null;
  createdBy?: string | null;
  image?: string | null;
}

export interface UpdateAppHierarchyDto {
  nodeId: number;
  nodeName: string;
  parentNodeId?: number | null;
  levelId: number;
  packageAmt?: number | null;
  pA_CurrencyCode: string;
  updatedBy: string;
}

/**
 * Fetch the full app hierarchy (trips tree) from Wiff API.
 * GET /api/admin/appHierarchy -> AppHierarchyDto[]
 */
export async function getAppHierarchy(): Promise<AppHierarchyDto[]> {
  const data = await wiffFetch<AppHierarchyDto[] | null>("/api/admin/appHierarchy", {
    method: "GET",
  });
  return Array.isArray(data) ? data : [];
}

export async function createAppNode(dto: CreateAppNodeDto): Promise<{ nodeId: number }> {
  const data = await wiffFetch<{ message?: string; nodeId?: number } | null>("/api/admin/appHierarchy/node", {
    method: "POST",
    body: JSON.stringify(dto),
  });
  const nodeId = data?.nodeId;
  if (typeof nodeId !== "number") throw new Error("Invalid create response");
  return { nodeId };
}

export async function updateAppNode(nodeId: number, dto: UpdateAppHierarchyDto): Promise<void> {
  await wiffFetch<{ message?: string } | null>(`/api/admin/appHierarchy/node/${nodeId}`, {
    method: "PUT",
    body: JSON.stringify(dto),
  });
}

export async function deleteAppNode(nodeId: number): Promise<void> {
  await wiffFetch<{ message?: string } | null>(`/api/admin/appHierarchy/node/${nodeId}`, {
    method: "DELETE",
  });
}

