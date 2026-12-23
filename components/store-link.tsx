"use client";

import Link from "next/link";
import { createContext, useContext, type ComponentProps } from "react";

export const StoreNavigation = createContext<((href: string) => boolean) | null>(null);
export function useStoreNavigation() {
  return useContext(StoreNavigation);
}

type StoreLinkProps = Omit<ComponentProps<"a">, "href" | "ref"> & { href: string; preview?: boolean };

export function StoreLink({ href, preview, children, onClick, ...props }: StoreLinkProps) {
  const navigate = useStoreNavigation();
  if (preview && navigate) {
    return <button type="button" className={props.className} aria-label={props["aria-label"]}
      onClick={() => navigate(href)}>{children}</button>;
  }
  return <Link {...props} href={href} prefetch={navigate ? false : undefined} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (navigate?.(href)) event.preventDefault();
  }}>{children}</Link>;
}
