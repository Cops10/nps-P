import type { CourseListItem, CourseResource, Resource } from "./course";

export interface EnrollmentListItem {
  id: string;
  courseId: string;
  course: CourseListItem;
  enrolledAt: string;
  progressPercent: number;
  completedCount: number;
  totalCount: number;
}

export interface CourseResourceWithProgress extends CourseResource {
  isCompleted: boolean;
  completedAt?: string | null;
  score?: number | null;
}

export interface EnrollmentDetail extends Omit<EnrollmentListItem, "course"> {
  course: CourseListItem & {
    items: CourseResourceWithProgress[];
  };
}
