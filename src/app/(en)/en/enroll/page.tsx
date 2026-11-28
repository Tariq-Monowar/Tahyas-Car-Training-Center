import { PageShell } from "@/components/layout/PageShell";
import EnrollForm from "@/app/(bn)/enroll/EnrollForm";
import styles from "@/app/(bn)/enroll/enroll.module.css";

export const metadata = { title: "Enrol | Tahyas Car Training Center" };

/** Enrolment form → "/en/enroll" */
export default function EnrollPage() {
  return (
    <PageShell lang="en" altHref="/enroll">
      <div className={styles.section}>
        <EnrollForm lang="en" />
      </div>
    </PageShell>
  );
}
