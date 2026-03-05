"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useCourses, useDomains } from "@/hooks";
import { CourseList } from "@/features/catalogue/CourseList";
import { DomainFilterBar } from "@/features/catalogue/DomainFilterBar";

export function CataloguePageClient() {
  const [selectedDomainIds, setSelectedDomainIds] = useState<string[]>([]);

  const { 
    data: courses = [], 
    isLoading: isLoadingCourses, 
    error 
  } = useCourses();

  const { 
    data: domains = [], 
    isLoading: isLoadingDomains 
  } = useDomains();

  const filteredCourses = useMemo(() => {
    if (!selectedDomainIds.length) return courses;
    return courses.filter((course: any) =>
      course.domains?.some((d: any) => selectedDomainIds.includes(d.id))
    );
  }, [courses, selectedDomainIds]);

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">Catalogue</h1>
        <p className="mt-2 text-slate-600">
          Découvrez les formations gratuites et payantes.
        </p>
      </motion.div>

      <DomainFilterBar
        domains={domains}
        selectedIds={selectedDomainIds}
        onChange={setSelectedDomainIds}
        isLoading={isLoadingDomains}
      />

      <CourseList
        courses={filteredCourses}
        isLoading={isLoadingCourses}
        error={error}
      />
    </div>
  );
}
