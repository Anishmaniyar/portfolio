import type { Metadata } from "next";
import Link from "next/link";
import ProjectList from "../../components/ProjectList";
import SiteFooter from "../../components/SiteFooter";

export const metadata: Metadata = {
  title: "Work",
  alternates: {
    canonical: "/work",
  },
};

export default function AllWorkPage() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-background">
      <main className="flex w-full flex-1 flex-col px-6">
        <div className="pt-16 pb-16">
          <Link href="/" className="cs-back" data-cuelume-navigate="">
            <span aria-hidden="true">←</span> Back to home
          </Link>
          <section aria-labelledby="all-work-heading">
            <h2 id="all-work-heading">Work</h2>
            <ProjectList showFilters />
          </section>
        </div>
        <SiteFooter />
      </main>
    </div>
  );
}
