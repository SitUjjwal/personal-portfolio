import { CertificatesSection } from "@/components/sections/certificates-section";
import { ResumeSection } from "@/components/sections/resume-section";
import { listCertificates, getActiveResume } from "@/lib/media/repository";

export async function MediaSections() {
  const [resume, certificates] = await Promise.all([
    getActiveResume(),
    listCertificates(),
  ]);

  return (
    <>
      <ResumeSection resume={resume} />
      <CertificatesSection certificates={certificates} />
    </>
  );
}
