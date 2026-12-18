"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { checkItemName } from "@/lib/item-name";
import { addItem } from "./actions";

export function AddItemForm() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // 화면이 열리면 바로 칠 수 있게 커서를 둔다.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2000);
    return () => clearTimeout(timer);
  }, [saved]);

  function submit() {
    if (pending) return;
    setSaved(false);
    const checked = checkItemName(name);
    setError(checked.error);
    if (checked.error !== null) return;

    startTransition(async () => {
      try {
        const result = await addItem(checked.name);
        if (result.error) {
          setError(result.error);
          return;
        }
        // 저장하는 동안 새로 친 글자가 있으면 지우지 않는다.
        setName((current) => (current === name ? "" : current));
        setSaved(true);
        inputRef.current?.focus();
      } catch {
        setError("남기지 못했어요. 인터넷 연결을 확인해 주세요.");
      }
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="flex flex-col gap-3"
    >
      <label htmlFor="item-name" className="title">
        떨어진 것, 살 것
      </label>
      <input
        ref={inputRef}
        id="item-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="예: 바디로션"
        autoFocus
        autoComplete="off"
        enterKeyHint="done"
        className="field"
      />
      <button
        disabled={pending}
        className="btn-primary w-full"
      >
        {pending ? "남기는 중…" : "남기기"}
      </button>
      <p role="status" className="mt-1 min-h-5 text-sm">
        {saved ? "남겼어요" : ""}
      </p>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </form>
  );
}
