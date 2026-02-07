const STATUS_MAP: Record<string, string> = {
  pending_paid: "待支付",
  paid: "已支付",
  completed: "已完成",
};

export function orderStatusLabel(status: string): string {
  return STATUS_MAP[status] ?? status;
}
