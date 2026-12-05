import { LoaderCircle } from "lucide-react";

export default function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-gray-200 ${className}`}
    />
  );
}

export function LoadingSpinner({ className = "" }) {
  return (
    <LoaderCircle
      aria-hidden="true"
      className={`h-4 w-4 animate-spin ${className}`}
    />
  );
}
