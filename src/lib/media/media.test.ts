import { beforeEach, describe, expect, it } from "vitest";

import { optimizedCloudinaryImage } from "@/lib/cloudinary";
import { memoryMediaRepository } from "@/lib/media/memory-repository";
import {
  certificateCreateSchema,
  resumeMetaSchema,
} from "@/lib/validations/media";
import { GET as getResume } from "@/app/api/resume/route";
import { GET as downloadResume } from "@/app/api/resume/download/route";
import { POST as uploadResume } from "@/app/api/resume/upload/route";
import {
  GET as listCertificates,
  POST as uploadCertificate,
} from "@/app/api/certificates/route";
import { DELETE as deleteCertificate } from "@/app/api/certificates/[id]/route";

describe("media validation", () => {
  it("validates resume and certificate metadata", () => {
    expect(resumeMetaSchema.safeParse({ title: "Resume" }).success).toBe(true);
    expect(
      certificateCreateSchema.safeParse({
        title: "AWS Cloud Practitioner",
        issuer: "Amazon",
        issuedOn: "2024-01-01",
      }).success,
    ).toBe(true);
  });
});

describe("cloudinary helpers", () => {
  it("injects image optimization transforms", () => {
    const optimized = optimizedCloudinaryImage(
      "https://res.cloudinary.com/demo/image/upload/v1/sample.jpg",
      800,
    );
    expect(optimized).toContain("/upload/f_auto,q_auto,c_limit,w_800/");
  });
});

describe("media memory repository", () => {
  beforeEach(() => {
    memoryMediaRepository.reset();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    delete process.env.ADMIN_TOKEN;
    delete process.env.PROJECTS_ADMIN_TOKEN;
  });

  it("returns seeded resume and certificates", async () => {
    const resume = await memoryMediaRepository.getActiveResume();
    const certificates = await memoryMediaRepository.listCertificates();
    expect(resume?.mimeType).toBe("application/pdf");
    expect(certificates.length).toBeGreaterThan(0);
  });
});

describe("media API routes", () => {
  beforeEach(() => {
    memoryMediaRepository.reset();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.ADMIN_TOKEN;
    delete process.env.PROJECTS_ADMIN_TOKEN;
  });

  it("GET resume and download PDF with attachment headers", async () => {
    const meta = await getResume();
    expect(meta.status).toBe(200);

    const download = await downloadResume();
    expect(download.status).toBe(200);
    expect(download.headers.get("content-type")).toContain("pdf");
    expect(download.headers.get("content-disposition")).toContain("attachment");
  });

  it("uploads resume and certificate without cloudinary using local fallback", async () => {
    const pdfBytes = Buffer.from("%PDF-1.4 test resume");
    const resumeForm = new FormData();
    resumeForm.set("title", "Test Resume");
    resumeForm.set(
      "file",
      new File([pdfBytes], "resume.pdf", { type: "application/pdf" }),
    );

    const resumeResponse = await uploadResume(
      new Request("http://localhost/api/resume/upload", {
        method: "POST",
        body: resumeForm,
      }),
    );
    expect(resumeResponse.status).toBe(201);

    const imageBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    const certForm = new FormData();
    certForm.set("title", "Test Certificate");
    certForm.set("issuer", "Exam Org");
    certForm.set("issuedOn", "2024-05-01");
    certForm.set(
      "file",
      new File([imageBytes], "cert.png", { type: "image/png" }),
    );

    const certResponse = await uploadCertificate(
      new Request("http://localhost/api/certificates", {
        method: "POST",
        body: certForm,
      }),
    );
    const certBody = await certResponse.json();
    expect(certResponse.status).toBe(201);
    expect(certBody.certificate.title).toBe("Test Certificate");

    const list = await listCertificates();
    const listed = await list.json();
    expect(
      listed.certificates.some(
        (item: { title: string }) => item.title === "Test Certificate",
      ),
    ).toBe(true);

    const deleted = await deleteCertificate(
      new Request(
        `http://localhost/api/certificates/${certBody.certificate.id}`,
        {
          method: "DELETE",
        },
      ),
      { params: Promise.resolve({ id: certBody.certificate.id }) },
    );
    expect(deleted.status).toBe(200);
  });
});
