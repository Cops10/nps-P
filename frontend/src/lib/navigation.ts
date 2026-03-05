import { useRouter } from "next/navigation";

/**
 * Hook personnalisé pour la navigation
 */
export const useNavigation = () => {
  const router = useRouter();
  
  return {
    // Navigate to root with query to open auth modal
    login: () => router.push("/?auth=login"),
    
    hub: () => router.push("/hub"),
    
    profile: () => router.push("/profile"),
    
    register: () => router.push("/?auth=register"),
    
    catalogue: () => router.push("/catalogue"),
    
    myCourses: () => router.push("/my-courses"),
    
    studio: () => router.push("/studio"),
    
    resource: (id: string) => router.push(`/learn/${id}`),
    
    editResource: (id: string) => router.push(`/studio/resources/${id}`),
    
    newResource: () => router.push("/studio/resources/new"),
    
    newCourse: () => router.push("/studio/courses/new"),
    
    editCourse: (id: string) => router.push(`/studio/courses/${id}`),
    
    curriculum: (id: string) => router.push(`/studio/courses/${id}/curriculum`),
    
    back: () => router.back(),
    
    // Generic push helper
    push: (path: string) => router.push(path),

    // Replace to open login modal on root (accept optional path)
    replace: (path?: string) => router.replace(path ?? "/?auth=login"),
  };
};
