import { Suspense } from "react";
import { LoginPanel } from "./login-panel";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Card className="w-full max-w-md border-primary/15">
          <CardHeader className="space-y-3">
            <Skeleton className="mx-auto h-8 w-48" />
            <Skeleton className="mx-auto h-4 w-full max-w-xs" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-11 w-full" />
          </CardContent>
        </Card>
      }
    >
      <LoginPanel />
    </Suspense>
  );
}