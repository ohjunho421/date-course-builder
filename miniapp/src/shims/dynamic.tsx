// next/dynamic shim — React.lazy + Suspense로 바꿔 끼운다 (CSR 전용이라 ssr:false는 무의미).
import { lazy, Suspense, type ComponentType, type ReactNode } from "react";

interface DynamicOptions {
  ssr?: boolean;
  loading?: () => ReactNode;
}

type Module<T> = { default: ComponentType<T> };

export default function dynamic<P extends object>(
  loader: () => Promise<ComponentType<P> | Module<P>>,
  options?: DynamicOptions
): ComponentType<P> {
  const Lazy = lazy(async () => {
    const mod = await loader();
    if (mod && typeof mod === "object" && "default" in (mod as object)) {
      return mod as Module<P>;
    }
    return { default: mod as ComponentType<P> };
  });

  function DynamicComponent(props: P) {
    const fallback = options?.loading ? options.loading() : null;
    return (
      <Suspense fallback={fallback}>
        <Lazy {...props} />
      </Suspense>
    );
  }

  DynamicComponent.displayName = "Dynamic";
  return DynamicComponent;
}
