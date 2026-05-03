import { ElysiaCustomStatusResponse, status, StatusMap } from "elysia";
import { api_error_schema, pagination_meta_schema } from "./types";

// Tipos base
export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
  timestamp: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  timestamp: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: Pagination;
}

// ✅ SUCCESS NORMAL
export function handler_success_api<T, C extends keyof typeof StatusMap>({
  data,
  message,
  code,
}: {
  data: T;
  message?: string;
  code: C;
}): ElysiaCustomStatusResponse<C, {
  success: true;
  data: T
  message?: string;
  timestamp: string;
}> {

  return status(code, {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
  });
}

// ❌ ERROR
export function handler_error_api<C extends keyof typeof StatusMap>({
  httpCode,
  error,
  message
}: {
  httpCode: C;
  error?: Record<string, any>
  message?: string;
}) {
  return status(httpCode, {
    success: false,
    error: {
      message_error: error?.message ?? "Error interno do servidor",
      code: httpCode,
      message: message ?? StatusMap[httpCode],
    },
    timestamp: new Date().toISOString(),
  });
}

export function handler_success_paginated_api<T, C extends keyof typeof StatusMap>({
  items,
  code,
  pagination,
  message
}: {
  items: T[];
  code: C;
  pagination: typeof pagination_meta_schema.static
  message?: string;
}): ElysiaCustomStatusResponse<C, {
  success: true;
  data: {
    items: T[];
    pagination: typeof pagination_meta_schema.static;
  };
  message?: string;
  timestamp: string;
}> {
  return status(code, {
    success: true,
    message,
    data: {
      items,
      pagination
    },
    timestamp: new Date().toISOString(),
  })
}