import { type ReactNode, type ButtonHTMLAttributes } from 'react'

// --- Spinner ---
export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <span
      className="spinner"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Ładowanie..."
    />
  )
}

// --- LoadingPage ---
export function LoadingPage() {
  return (
    <div className="loading-page">
      <Spinner size={20} />
      <span>Ładowanie…</span>
    </div>
  )
}

// --- Alert ---
type AlertVariant = 'error' | 'success' | 'info'
export function Alert({ variant, children }: { variant: AlertVariant; children: ReactNode }) {
  const icons: Record<AlertVariant, string> = { error: '✕', success: '✓', info: 'ℹ' }
  return (
    <div className={`alert alert-${variant}`}>
      <span>{icons[variant]}</span>
      <span>{children}</span>
    </div>
  )
}

// --- Badge ---
type BadgeVariant = 'green' | 'red' | 'amber' | 'blue' | 'gray'
export function Badge({ variant, children }: { variant: BadgeVariant; children: ReactNode }) {
  return <span className={`badge badge-${variant}`}>{children}</span>
}

// --- Button ---
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md'
  loading?: boolean
  children: ReactNode
}
export function Btn({
  variant = 'secondary',
  size,
  loading,
  children,
  disabled,
  className = '',
  ...props
}: BtnProps) {
  const cls = [
    'btn',
    `btn-${variant}`,
    size === 'sm' ? 'btn-sm' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <button className={cls} disabled={disabled || loading} {...props}>
      {loading ? <Spinner size={13} /> : null}
      {children}
    </button>
  )
}

// --- Modal ---
interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}
export function Modal({ title, onClose, children, footer }: ModalProps) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

// --- Confirm Dialog ---
interface ConfirmProps {
  message: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}
export function ConfirmDialog({ message, onConfirm, onCancel, loading }: ConfirmProps) {
  return (
    <Modal
      title="Potwierdzenie"
      onClose={onCancel}
      footer={
        <>
          <Btn variant="secondary" onClick={onCancel} disabled={loading}>
            Anuluj
          </Btn>
          <Btn variant="danger" onClick={onConfirm} loading={loading}>
            Usuń
          </Btn>
        </>
      }
    >
      <p style={{ color: 'var(--color-gray-700)' }}>{message}</p>
    </Modal>
  )
}

// --- Empty State ---
export function EmptyState({ message = 'Brak danych.' }: { message?: string }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">📭</div>
      <p className="empty-state-text">{message}</p>
    </div>
  )
}

// --- Amount formatting ---
export function Amount({ value }: { value: number }) {
  const cls =
    value < 0 ? 'amount-negative' : value > 0 ? 'amount-positive' : 'amount-zero'
  return (
    <span className={cls}>
      {value.toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
    </span>
  )
}

// --- Ledger entry type badge ---
export function EntryTypeBadge({ type }: { type: string }) {
  const map: Record<string, { variant: BadgeVariant; label: string }> = {
    NALICZENIE: { variant: 'red', label: 'Naliczenie' },
    PLATNOSC:   { variant: 'green', label: 'Wpłata' },
    KOREKTA:    { variant: 'amber', label: 'Korekta' },
  }
  const item = map[type] ?? { variant: 'gray', label: type }
  return <Badge variant={item.variant}>{item.label}</Badge>
}

// --- Payment status badge ---
export function PaymentStatusBadge({ status }: { status: string }) {
  return status === 'PRZYPISANA' ? (
    <Badge variant="green">Przypisana</Badge>
  ) : (
    <Badge variant="amber">Nieprzypisana</Badge>
  )
}

// --- ChargeType label ---
const chargeTypeLabels: Record<string, string> = {
  UTRZYMANIE: 'Utrzymanie',
  FUNDUSZ_REMONTOWY: 'Fundusz remontowy',
  ZIMNA_WODA: 'Zimna woda',
  SCIEKI: 'Ścieki',
  CIEPLA_WODA: 'Ciepła woda',
  CIEPLO: 'Ciepło',
}
export function chargeTypeLabel(type: string) {
  return chargeTypeLabels[type] ?? type
}

// --- MeterType label ---
const meterTypeLabels: Record<string, string> = {
  ZIMNA_WODA: 'Zimna woda',
  CIEPLA_WODA: 'Ciepła woda',
  CIEPLO: 'Ciepło',
}
export function meterTypeLabel(type: string) {
  return meterTypeLabels[type] ?? type
}

// --- Date formatting ---
export function formatDate(dateStr: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('pl-PL')
}

export function formatDateTime(dateStr: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('pl-PL')
}

export function formatPeriod(from: string, to: string) {
  return `${formatDate(from)} – ${formatDate(to)}`
}

// --- Sortable table header ---
export function SortableTh({
  label,
  sortKey,
  activeKey,
  direction,
  onSort,
  align,
}: {
  label: string
  sortKey: string
  activeKey: string
  direction: 'asc' | 'desc'
  onSort: (key: string) => void
  align?: 'right'
}) {
  const isActive = sortKey === activeKey
  return (
    <th
      className={align === 'right' ? 'text-right' : undefined}
      style={{ cursor: 'pointer', userSelect: 'none' }}
      onClick={() => onSort(sortKey)}
    >
      {label}
      <span style={{ marginLeft: 4, opacity: isActive ? 1 : 0.25 }}>
        {isActive && direction === 'desc' ? '▼' : '▲'}
      </span>
    </th>
  )
}
