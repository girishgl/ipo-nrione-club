import { Suspense } from "react";

import { IpoDetailPage } from "@/components/ipo-detail-page";
import { LoadingState } from "@/components/page-state";

export default function IpoPage() {
  return (
    <Suspense fallback={<LoadingState title="Loading IPO details" body="Preparing the live detail view." />}>
      <IpoDetailPage />
    </Suspense>
  );
}
