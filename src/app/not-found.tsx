import { ButtonLink } from "@/components/shared/button-link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-lg flex-1 flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-medium tracking-[0.18em] text-teal-700 uppercase dark:text-teal-300">
        404
      </p>
      <h1 className="font-heading mt-3 text-3xl tracking-tight">
        Page not found
      </h1>
      <p className="text-muted-foreground mt-3 text-pretty">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <ButtonLink href="/" className="mt-8">
        Back home
      </ButtonLink>
    </div>
  );
}
