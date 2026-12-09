import { Badge } from "@/components/ui/badge";
import {
  agreementStatusLabel,
  agreementStatusTone,
  approvalStatusLabel,
  approvalStatusTone,
  type StatusTone,
} from "@/lib/utils/labels";
import { cn } from "@/lib/utils/cn";

const toneClass: Record<StatusTone, string> = {
  default: "",
  secondary: "",
  success: "",
  warning: "",
  destructive: "",
};

export function AgreementStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const tone = agreementStatusTone(status);
  return (
    <Badge
      variant={tone}
      className={cn(toneClass[tone], className)}
    >
      {agreementStatusLabel(status)}
    </Badge>
  );
}

export function ApprovalStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const tone = approvalStatusTone(status);
  return (
    <Badge variant={tone} className={cn(toneClass[tone], className)}>
      {approvalStatusLabel(status)}
    </Badge>
  );
}
