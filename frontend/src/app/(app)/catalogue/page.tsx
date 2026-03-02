"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { getCourses } from "@/lib/api/courses";
import { getDomains } from "@/lib/api/domains";
import { CourseList } from "@/features/catalogue/CourseList";
import { DomainFilterBar } from "@/features/catalogue/DomainFilterBar";

export default function CataloguePage() {
  const [selectedDomainIds, setSelectedDomainIds] = useState<string[]>([]);

  const {
    data: courses = [],
    isLoading: isLoadingCourses,
    error,
  } = useQuery({
    queryKey: ["courses"],
    queryFn: getCourses,
  });

  const {
    data: domains = [],
    isLoading: isLoadingDomains,
  } = useQuery({
    queryKey: ["domains"],
    queryFn: getDomains,
  });

  const filteredCourses = useMemo(() => {
    if (!selectedDomainIds.length) return courses;
    return courses.filter((course) =>
      course.domains?.some((d) => selectedDomainIds.includes(d.id))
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

