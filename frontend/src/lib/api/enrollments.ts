import { apiClient } from "./client";
import type {
  EnrollmentListItem,
  EnrollmentDetail,
} from "@/lib/types/enrollment";

export async function getMyEnrollments(): Promise<EnrollmentListItem[]> {
  return apiClient<EnrollmentListItem[]>("/enrollments");
}

export async function enroll(courseId: string): Promise<EnrollmentDetail> {
  return apiClient<EnrollmentDetail>("/enrollments", {
    method: "POST",
    body: JSON.stringify({ courseId }),
  });
}

export async function getEnrollment(
  id: string
): Promise<EnrollmentDetail> {
  return apiClient<EnrollmentDetail>(`/enrollments/${id}`);
}

export async function markResourceCompleted(
  enrollmentId: string,
  courseResourceId: string,
  score?: number
): Promise<EnrollmentDetail> {
  return apiClient<EnrollmentDetail>(
    `/enrollments/${enrollmentId}/resources/${courseResourceId}/complete`,
    {
      method: "POST",
      body: JSON.stringify(score != null ? { score } : {}),
    }
  );
}
