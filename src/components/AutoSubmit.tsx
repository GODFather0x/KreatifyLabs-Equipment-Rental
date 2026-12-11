"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";

interface FilterFormProps {
  action: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * A plain GET form that still works with scripts off. With scripts on, changing any control
 * updates the URL straight away so the results follow the filters without a submit press.
 */
export function FilterForm({ action, className, children }: FilterFormProps) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  const apply = () => {
    const form = ref.current;
    if (!form || !form.checkValidity()) return;
    const query = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (typeof value === "string" && value) query.set(key, value);
    }
    startTransition(() => router.replace(`${action}?${query.toString()}`, { scroll: false }));
  };

  return (
    <form
      ref={ref}
      action={action}
      className={className}
      aria-busy={pending}
      onChange={apply}
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
    >
      {children}
    </form>
  );
}
