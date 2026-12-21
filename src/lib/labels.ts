// Labels shared by server and client components.
export type JobTypeKey = "full_time" | "part_time" | "internship";

export const JOB_TYPE_LABEL: Record<JobTypeKey, string> = {
  full_time: "Full time",
  part_time: "Part time",
  internship: "Internship",
};

/** Notice types from Grandthum management. */
export const NOTICE_TYPE_LABEL: Record<string, string> = {
  maintenance: "Maintenance",
  parking: "Parking",
  security: "Security",
  community: "Community",
  general: "Notice",
};
