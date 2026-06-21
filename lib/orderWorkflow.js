/** @deprecated Import from lib/orders/workflow.js — re-exports for backward compatibility. */
export {
  ORDER_STATUSES,
  FILTER_TABS,
  PAYMENT_TIMING,
  STATUS_RANK,
  getPaymentTiming,
  isDeliveryOrder,
  canTransition,
  getPrimaryAction,
  getSecondaryActions,
  getAllowedTransitions,
  orderMatchesFilter,
  getWorkflowSteps,
  getStepIndex,
  sortOrders,
  isInboxOrder,
  requiresConfirm,
} from "./orders/workflow";
