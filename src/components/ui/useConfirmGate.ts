import { useRef, useState, type FormEvent } from "react";

// Holds a form submission until the person confirms in the dialog.
export function useConfirmGate() {
  const [asking, setAsking] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const approved = useRef(false);

  function guard(event: FormEvent<HTMLFormElement>) {
    if (approved.current) return;
    event.preventDefault();
    setAsking(true);
  }

  function cancel() {
    setAsking(false);
  }

  function proceed() {
    setAsking(false);
    const form = formRef.current;
    if (!form) return;
    const confirmation = form.elements.namedItem("confirmed");
    if (confirmation instanceof HTMLInputElement) confirmation.value = "yes";
    approved.current = true;
    try {
      form.requestSubmit();
    } finally {
      approved.current = false;
    }
  }

  return { asking, formRef, guard, cancel, proceed };
}
