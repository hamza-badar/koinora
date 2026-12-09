import type {
  AccountStatus,
  AgreementStatus,
  ApprovalStatus,
  CurrencyCode,
  InterestType,
  NotificationType,
  PaymentMethod,
  RepaymentFrequency,
  TransactionType,
  UserRole,
} from "@/types/enums";

export type {
  AccountStatus,
  AgreementStatus,
  ApprovalStatus,
  CurrencyCode,
  InterestType,
  NotificationType,
  PaymentMethod,
  RepaymentFrequency,
  TransactionType,
  UserRole,
};

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: UserRole;
  account_status: AccountStatus;
  preferred_currency: CurrencyCode;
  email_notifications: boolean;
  in_app_notifications: boolean;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
};

export type LendingAgreement = {
  id: string;
  lender_id: string;
  borrower_id: string | null;
  principal_amount: number;
  currency: CurrencyCode;
  interest_type: InterestType;
  interest_value: number | null;
  total_payable: number;
  confirmed_paid: number;
  remaining_balance: number;
  description: string;
  notes: string | null;
  start_date: string;
  expected_repayment_date: string | null;
  repayment_frequency: RepaymentFrequency;
  status: AgreementStatus;
  accepted_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AgreementInvitation = {
  id: string;
  agreement_id: string;
  token_hash: string;
  invitation_code_hash: string;
  invited_email: string | null;
  created_by: string;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  created_at: string;
};

export type TransactionExtractionSnapshot = {
  transaction_status?: string | null;
  amount?: number | null;
  currency?: string | null;
  transaction_date?: string | null;
  transaction_time?: string | null;
  transaction_id?: string | null;
  utr_number?: string | null;
  payment_method?: string | null;
  sender_name?: string | null;
  receiver_name?: string | null;
  sender_account_masked?: string | null;
  receiver_account_masked?: string | null;
  bank_name?: string | null;
  upi_id?: string | null;
  reference_number?: string | null;
  description?: string | null;
  confidence_score?: number;
  missing_fields?: string[];
  warnings?: string[];
};

export type Transaction = {
  id: string;
  agreement_id: string;
  created_by: string;
  amount: number;
  currency: CurrencyCode;
  transaction_type: TransactionType;
  transaction_date: string;
  payment_method: PaymentMethod;
  transaction_reference: string | null;
  utr_number: string | null;
  sender_name: string | null;
  receiver_name: string | null;
  sender_account_masked: string | null;
  receiver_account_masked: string | null;
  bank_name: string | null;
  upi_id: string | null;
  external_transaction_id: string | null;
  receipt_status: string | null;
  description: string | null;
  extraction_snapshot: TransactionExtractionSnapshot | null;
  approval_status: ApprovalStatus;
  confirmed_by: string | null;
  confirmed_at: string | null;
  rejection_reason: string | null;
  idempotency_key: string | null;
  created_at: string;
};

export type TransactionAttachment = {
  id: string;
  transaction_id: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  uploaded_by: string;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  related_agreement_id: string | null;
  related_transaction_id: string | null;
  read_at: string | null;
  created_at: string;
};

export type AuditLog = {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  previous_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  reason: string | null;
  created_at: string;
};

export type AiExtractionLog = {
  id: string;
  user_id: string;
  transaction_id: string | null;
  model: string;
  extraction_status: "SUCCESS" | "FAILED" | "INVALID_RESPONSE";
  confidence_score: number | null;
  processing_duration: number | null;
  error_category: string | null;
  created_at: string;
};

export type IdempotencyKey = {
  id: string;
  user_id: string;
  key: string;
  operation: string;
  response_reference: string | null;
  created_at: string;
};

type TableDef<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<
        Profile,
        {
          id: string;
          full_name: string;
          email: string;
          avatar_url?: string | null;
          role?: UserRole;
          account_status?: AccountStatus;
          preferred_currency?: CurrencyCode;
          email_notifications?: boolean;
          in_app_notifications?: boolean;
          last_login_at?: string | null;
        }
      >;
      lending_agreements: TableDef<
        LendingAgreement,
        {
          id?: string;
          lender_id: string;
          borrower_id?: string | null;
          principal_amount: number;
          currency?: CurrencyCode;
          interest_type?: InterestType;
          interest_value?: number | null;
          total_payable: number;
          confirmed_paid?: number;
          remaining_balance: number;
          description: string;
          notes?: string | null;
          start_date: string;
          expected_repayment_date?: string | null;
          repayment_frequency?: RepaymentFrequency;
          status?: AgreementStatus;
        }
      >;
      agreement_invitations: TableDef<
        AgreementInvitation,
        {
          id?: string;
          agreement_id: string;
          token_hash: string;
          invitation_code_hash: string;
          invited_email?: string | null;
          created_by: string;
          expires_at: string;
        }
      >;
      transactions: TableDef<
        Transaction,
        {
          id?: string;
          agreement_id: string;
          created_by: string;
          amount: number;
          currency: CurrencyCode;
          transaction_type: TransactionType;
          transaction_date: string;
          payment_method: PaymentMethod;
          transaction_reference?: string | null;
          utr_number?: string | null;
          sender_name?: string | null;
          receiver_name?: string | null;
          description?: string | null;
          approval_status?: ApprovalStatus;
          idempotency_key?: string | null;
        }
      >;
      transaction_attachments: TableDef<
        TransactionAttachment,
        {
          id?: string;
          transaction_id: string;
          storage_path: string;
          mime_type: string;
          file_size: number;
          uploaded_by: string;
        }
      >;
      notifications: TableDef<
        Notification,
        {
          id?: string;
          user_id: string;
          type: NotificationType;
          title: string;
          message: string;
          related_agreement_id?: string | null;
          related_transaction_id?: string | null;
        }
      >;
      audit_logs: TableDef<
        AuditLog,
        {
          id?: string;
          actor_id?: string | null;
          action: string;
          entity_type: string;
          entity_id: string;
          previous_values?: Record<string, unknown> | null;
          new_values?: Record<string, unknown> | null;
          reason?: string | null;
        }
      >;
      ai_extraction_logs: TableDef<
        AiExtractionLog,
        {
          id?: string;
          user_id: string;
          transaction_id?: string | null;
          model: string;
          extraction_status: "SUCCESS" | "FAILED" | "INVALID_RESPONSE";
          confidence_score?: number | null;
          processing_duration?: number | null;
          error_category?: string | null;
        }
      >;
      idempotency_keys: TableDef<
        IdempotencyKey,
        {
          id?: string;
          user_id: string;
          key: string;
          operation: string;
          response_reference?: string | null;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      confirm_transaction: {
        Args: { p_transaction_id: string; p_idempotency_key: string };
        Returns: LendingAgreement;
      };
      reject_transaction: {
        Args: { p_transaction_id: string; p_reason: string };
        Returns: Transaction;
      };
      accept_agreement_invitation: {
        Args: { p_token_hash: string };
        Returns: LendingAgreement;
      };
      decline_agreement_invitation: {
        Args: { p_token_hash: string };
        Returns: LendingAgreement;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
