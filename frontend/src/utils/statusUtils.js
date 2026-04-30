export const STATUS_CLASS_MAP = {
  CHECKED_IN: 'checked-in',
  WAITING_FOR_ADVISOR: 'waiting',
  ADVISOR_ASSIGNED: 'assigned',
  IN_SERVICE: 'in-service',
  QC_PENDING: 'qc-pending',
  READY_FOR_DELIVERY: 'ready',
  DELIVERED: 'delivered',
};

export const STATUS_LABEL_MAP = {
  CHECKED_IN: 'Checked In',
  WAITING_FOR_ADVISOR: 'Waiting',
  ADVISOR_ASSIGNED: 'Assigned',
  IN_SERVICE: 'In Service',
  QC_PENDING: 'QC Pending',
  READY_FOR_DELIVERY: 'Ready',
  DELIVERED: 'Delivered',
};

export function getStatusClass(status) {
  return STATUS_CLASS_MAP[status] || 'checked-in';
}

export function getStatusLabel(status) {
  return STATUS_LABEL_MAP[status] || status;
}
