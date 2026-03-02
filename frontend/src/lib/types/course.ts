/** Types alignés backend Prisma */

export type CourseType = "PAID_CREATOR" | "FREE_UNIVERSITY";
export type ResourceType = "VIDEO" | "PDF" | "QUIZ";

export interface Domain {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
}

export interface Resource {
  id: string;
  title: string;
  description?: string | null;
  type: ResourceType;
  url: string;
  durationSeconds?: number | null;
  thumbnailUrl?: string | null;
  domains?: Domain[];
}

export interface CourseResource {
  id: string;
  courseId: string;
  resourceId: string;
  orderIndex: number;
  isOptional: boolean;
  resource: Resource;
}

export interface CourseListItem {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  type: CourseType;
  priceCents?: number | null;
  currency?: string | null;
  isPublished: boolean;
  domains: Domain[];
  createdAt: string;
}

export interface CourseDetail extends CourseListItem {
  items: CourseResource[];
}

export interface CreateCoursePayload {
  slug: string;
  title: string;
  description?: string;
  type: CourseType;
  priceCents?: number;
  currency?: string;
  isPublished?: boolean;
  domainIds?: string[];
}

export interface UpdateCoursePayload
  extends Partial<Omit<CreateCoursePayload, "type">> {}
