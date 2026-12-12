import { Suspense, type ReactNode } from "react"
import { DataErrorCard } from "@/components/DataErrorCard"

async function ReportBoxContent<T>({ data, header, children }: {
  data: Promise<T>; header: ReactNode; children: (data: T) => ReactNode
}) {
  let result: T
  try {
    result = await data
  } catch (error) {
    return <>{header}<DataErrorCard title="Report data could not be loaded" message={error instanceof Error ? error.message : "Try loading this report again."} /></>
  }
  return <>{header}{children(result)}</>
}

export function ReportBox<T>({ data, header, fallback, children }: {
  data: Promise<T>; header: ReactNode; fallback: ReactNode; children: (data: T) => ReactNode
}) {
  return <Suspense fallback={fallback}><ReportBoxContent data={data} header={header}>{children}</ReportBoxContent></Suspense>
}
