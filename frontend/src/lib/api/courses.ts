import { apiClient } from "./client";
import type {
  CourseListItem,
  CourseDetail,
  CourseResource,
  CreateCoursePayload,
  UpdateCoursePayload,
} from "@/lib/types/course";

export async function getCourses(filters?: string): Promise<CourseListItem[]> {
  const url = filters ? `/courses?filters=${filters}` : "/courses";
  return apiClient<CourseListItem[]>(url);
}

export async function getMyCourses(): Promise<CourseListItem[]> {
  return apiClient<CourseListItem[]>("/courses/my");
}

export async function getMyCourse(id: string): Promise<CourseDetail> {
  return apiClient<CourseDetail>(`/courses/my/${id}`);
}

export async function getCourse(id: string): Promise<CourseDetail> {
  return apiClient<CourseDetail>(`/courses/${id}`);
}

export async function enrollInCourse(courseId: string): Promise<void> {
  await apiClient(`/courses/${courseId}/enroll`, { method: "POST" });
}

export async function getCourseResources(
  courseId: string
): Promise<CourseResource[]> {
  return apiClient<CourseResource[]>(`/courses/${courseId}/resources`);
}

export async function createCourse(
  payload: CreateCoursePayload
): Promise<CourseListItem> {
  return apiClient<CourseListItem>("/courses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateCourse(
  id: string,
  payload: UpdateCoursePayload
): Promise<CourseListItem> {
  return apiClient<CourseListItem>(`/courses/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteCourse(id: string): Promise<void> {
  await apiClient(`/courses/${id}`, { method: "DELETE" });
}

export async function addCourseResource(
  courseId: string,
  resourceId: string,
  orderIndex: number,
  isOptional?: boolean
): Promise<CourseResource> {
  return apiClient<CourseResource>(`/courses/${courseId}/resources`, {
    method: "POST",
    body: JSON.stringify({
      resourceId,
      orderIndex,
      isOptional: isOptional ?? false,
    }),
  });
}

export async function removeCourseResource(
  courseId: string,
  resourceId: string
): Promise<void> {
  await apiClient(`/courses/${courseId}/resources/${resourceId}`, {
    method: "DELETE",
  });
}

export async function reorderCourseResources(
  courseId: string,
  items: { resourceId: string; orderIndex: number }[]
): Promise<CourseResource[]> {
  return apiClient<CourseResource[]>(`/courses/${courseId}/resources/reorder`, {
    method: "PATCH",
    body: JSON.stringify({ items }),
  });
}
