import { useState, type FormEvent } from 'react'
import { getApiError } from '../../api/client'
import { shopApi } from '../../api/shop'
import { useStore } from '../../context/StoreContext'
import { formatPrice, PAYMENT_METHOD_LABEL } from '../../lib/format'
import type { Order } from '../../types'
import FormField from '../FormField'

/** Datos para pagar + formulario para informar el numero de operacion. */
export default function PaymentBox({ order, onUpdated }: { order: Order; onUpdated: (o: Order) => void }) {
  const { info } = useStore()
  const payment = info?.payment
  const [operationNumber, setOperationNumber] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [copied, setCopied] = useState('')

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(text)
      setTimeout(() => setCopied(''), 1500)
    } catch {
      /* si no deja copiar, el dato sigue visible */
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!operationNumber.trim()) {
      setError('Escribe el número de operación que aparece en tu Yape, Plin o banco.')
      return
    }
    setSending(true)
    setError('')
    try {
      onUpdated(await shopApi.submitPayment(order.code, order.customerPhone, operationNumber.trim()))
    } catch (err) {
      setError(getApiError(err).message)
    } finally {
      setSending(false)
    }
  }

  const method = order.paymentMethod
  return (
    <section className="panel space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold">Paga {formatPrice(order.total)} con {PAYMENT_METHOD_LABEL[method]}</h2>
        <p className="mt-1 text-tinta-suave">En el mensaje del pago escribe tu código <strong className="text-tinta">{order.code}</strong>.</p>
      </div>

      {order.rejectionReason && (
        <p className="rounded-xl bg-terracota-claro p-3 text-[15px] text-terracota">
          No pudimos validar tu pago anterior: {order.rejectionReason}. Revisa el número y envíalo de nuevo.
        </p>
      )}

      {payment && (
        <div className="space-y-2">
          {method === 'YAPE' && <CopyRow label="Yape" value={payment.yapeNumber} copied={copied} onCopy={copy} />}
          {method === 'PLIN' && <CopyRow label="Plin" value={payment.plinNumber} copied={copied} onCopy={copy} />}
          {method === 'TRANSFER' && (
            <>
              <CopyRow label={`Cuenta ${payment.bankName}`} value={payment.bankAccount} copied={copied} onCopy={copy} />
              <CopyRow label="CCI" value={payment.bankCci} copied={copied} onCopy={copy} />
            </>
          )}
          <CopyRow label="Monto" value={Number(order.total).toFixed(2)} copied={copied} onCopy={copy} />
          <p className="text-[15px] text-tinta-suave">Titular: <strong className="text-tinta">{payment.accountHolder}</strong></p>
        </div>
      )}

      <form onSubmit={submit} noValidate className="space-y-4 border-t border-arena pt-5">
        <p className="font-semibold">¿Ya pagaste? Envíanos el número de operación</p>
        <FormField label="Número de operación" htmlFor="op" error={error}>
          <input id="op" className="input" inputMode="numeric" autoComplete="off" value={operationNumber} onChange={(e) => setOperationNumber(e.target.value)} placeholder="Ej. 12345678" />
        </FormField>
        <button type="submit" disabled={sending} className="btn-primary w-full">
          {sending ? 'Enviando…' : 'Enviar número de operación'}
        </button>
      </form>
    </section>
  )
}

function CopyRow({ label, value, copied, onCopy }: { label: string; value: string; copied: string; onCopy: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-salvia px-4 py-3">
      <span className="text-[15px] text-tinta-suave">{label}</span>
      <button type="button" onClick={() => onCopy(value)} className="text-right font-semibold tabular-nums">
        {value}
        <span className="ml-2 text-[13px] font-medium text-oliva underline underline-offset-2">{copied === value ? 'Copiado' : 'Copiar'}</span>
      </button>
    </div>
  )
}
