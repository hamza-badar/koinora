import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/firebase/auth";
import { adminListAiLogs } from "@/lib/firebase/queries";
import { formatRelative } from "@/lib/utils/dates";
import { humanizeEnum } from "@/lib/utils/labels";

export const instant = false;

export default async function AdminAiActivityPage() {
  await requireAdmin();
  const data = await adminListAiLogs();
  const success = data.filter((d) => d.extraction_status === "SUCCESS").length;
  const failed = data.length - success;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-display text-4xl">AI activity</h1>
        <p className="mt-2 font-medium text-muted-foreground">
          Metadata only — screenshot contents are never shown here.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent className="text-metric text-3xl">{data.length}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Successful</CardTitle>
          </CardHeader>
          <CardContent className="text-metric text-3xl">{success}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Failed</CardTitle>
          </CardHeader>
          <CardContent className="text-metric text-3xl">{failed}</CardContent>
        </Card>
      </div>
      <div className="space-y-3">
        {data.map((log) => (
          <Card key={log.id}>
            <CardContent className="flex items-center justify-between py-4 text-sm">
              <div>
                <p className="font-medium">
                  {humanizeEnum(log.extraction_status)}
                </p>
                <p className="text-muted-foreground">
                  {log.model}
                  {log.error_category ? ` · ${log.error_category}` : ""}
                </p>
              </div>
              <p className="text-muted-foreground">{formatRelative(log.created_at)}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
