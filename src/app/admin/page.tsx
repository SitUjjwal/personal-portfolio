import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminUploadPanel } from "@/components/admin/admin-upload-panel";
import { listProjects } from "@/lib/projects/repository";
import { getActiveResume, listCertificates } from "@/lib/media/repository";
import { getSiteContent } from "@/lib/site-content/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin panel",
  robots: {
    index: false,
    follow: false,
  },
};

type AdminPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = searchParams ? await searchParams : {};
  if (Object.keys(params).length > 0) {
    redirect("/admin");
  }

  const [resume, certificates, projectsResult, content] = await Promise.all([
    getActiveResume().catch(() => null),
    listCertificates().catch(
      () => [] as Awaited<ReturnType<typeof listCertificates>>,
    ),
    listProjects().catch(() => ({
      projects: [] as Awaited<ReturnType<typeof listProjects>>["projects"],
      technologies: [] as string[],
      total: 0,
    })),
    Promise.resolve(getSiteContent()),
  ]);

  return (
    <AdminUploadPanel
      initialResume={resume}
      initialCertificates={certificates}
      initialProjects={projectsResult.projects}
      initialContent={content}
    />
  );
}
