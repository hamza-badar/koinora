import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type PlaceholderPageProps = {
  title: string;
  description: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-muted-foreground">{description}</p>
      </div>
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="text-base">Coming in the next phase</CardTitle>
          <CardDescription>
            This screen is a shell placeholder. Core ledger and agreement flows hook in without changing the
            navigation structure.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}