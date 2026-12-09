import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/firebase/auth";
import { adminListAuditLogs } from "@/lib/firebase/queries";
import { formatRelative } from "@/lib/utils/dates";

export const instant = false;

export default async function AdminAuditLogsPage() {
  await requireAdmin();
  const data = await adminListAuditLogs();

  return (
    <div className="space-y-6">
      <h1 className="text-display text-4xl">Audit logs</h1>
      <div className="space-y-3">
        {data.map((log) => (
          <Card key={log.id}>
            <CardHeader className="space-y-1">
              <CardTitle className="text-base">{log.action}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {log.entity_type} · {log.entity_id}
              </p>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {formatRelative(log.created_at)}
              {log.reason ? ` · ${log.reason}` : ""}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
