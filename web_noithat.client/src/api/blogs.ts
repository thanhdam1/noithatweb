// src/api/blogs.ts
import apiClient from './client';

export interface BlogPostSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl?: string;
  type: string; // "Blog" | "Lookbook"
  createdAt: string;
}

export interface BlogPostDetail extends BlogPostSummary {
  content: string;
}

export interface PaginatedBlogPosts {
  total: number;
  page: number;
  pageSize: number;
  items: BlogPostSummary[];
}

export const blogApi = {
  /** Lấy danh sách bài viết đã xuất bản */
  getAll: (params?: { type?: string; page?: number; pageSize?: number }) =>
    apiClient
      .get<PaginatedBlogPosts>('/blog', { params })
      .then((r) => r.data),

  /** Chi tiết bài viết theo slug */
  getBySlug: (slug: string) =>
    apiClient.get<BlogPostDetail>(`/blog/${slug}`).then((r) => r.data),
};
