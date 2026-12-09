import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/firebase/auth";
import { adminListAgreements } from "@/lib/firebase/queries";
import { formatMoney } from "@/lib/utils/currency";
import { formatDisplayDate } from "@/lib/utils/dates";

export const instant = false;

export default async function AdminAgreementsPage() {
  await requireAdmin();
  const data = await adminListAgreements();

  return (
    <div className="space-y-6">
      <h1 className="text-display text-4xl">Agreements</h1>
      <div className="space-y-3">
        {data.map((a) => (
          <Card key={a.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div>
                <CardTitle className="text-base">{a.description}</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">{a.id}</p>
              </div>
              <Badge variant="secondary">{a.status}</Badge>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Principal {formatMoney(Number(a.principal_amount), a.currency)} ·
              Remaining {formatMoney(Number(a.remaining_balance), a.currency)} ·
              Created {formatDisplayDate(a.created_at)}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
