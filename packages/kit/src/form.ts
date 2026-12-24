'use client'
// Form logic for demo forms: validation, touched/dirty tracking, and the four states
// (idle, submitting, success, error). It NEVER sends anything anywhere — by design.
// Each site builds and styles its own fields.
import { useCallback, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'

export type Validator<V> = (value: string, values: V) => string | null
export type FormStatus = 'idle' | 'submitting' | 'success' | 'error'

export const rules = {
  required:
    (msg = 'This is required'): Validator<unknown> =>
    (v) =>
      v.trim() ? null : msg,
  email:
    (msg = 'Enter a valid email address'): Validator<unknown> =>
    (v) =>
      !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : msg,
  /** Indian mobile number: 10 digits starting 6–9, with optional +91 / 0 prefix and spaces. */
  phoneIN:
    (msg = 'Enter a 10-digit mobile number'): Validator<unknown> =>
    (v) => {
      if (!v.trim()) return null
      const d = v.replace(/[\s\-()]/g, '').replace(/^(\+?91|0)/, '')
      return /^[6-9]\d{9}$/.test(d) ? null : msg
    },
  minLength:
    (n: number, msg?: string): Validator<unknown> =>
    (v) =>
      !v.trim() || v.trim().length >= n ? null : (msg ?? `Use at least ${n} characters`),
  maxLength:
    (n: number, msg?: string): Validator<unknown> =>
    (v) =>
      v.length <= n ? null : (msg ?? `Keep it under ${n} characters`),
  pattern:
    (re: RegExp, msg: string): Validator<unknown> =>
    (v) =>
      !v.trim() || re.test(v.trim()) ? null : msg,
  number:
    (o: { min?: number; max?: number; integer?: boolean } = {}, msg?: string): Validator<unknown> =>
    (v) => {
      if (!v.trim()) return null
      const n = Number(v)
      if (!Number.isFinite(n) || (o.integer && !Number.isInteger(n))) return msg ?? 'Enter a number'
      if (o.min != null && n < o.min) return msg ?? `Minimum is ${o.min}`
      if (o.max != null && n > o.max) return msg ?? `Maximum is ${o.max}`
      return null
    },
  /** yyyy-mm-dd value that is today or later (local time). */
  notPast:
    (msg = 'Choose today or a later date'): Validator<unknown> =>
    (v) => {
      if (!v) return null
      const t = new Date()
      const today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
      return v >= today ? null : msg
    },
}

/** Run validators in order; the first message wins. */
export function all<V>(...vs: Validator<V>[]): Validator<V> {
  return (value, values) => {
    for (const v of vs) {
      const m = v(value, values)
      if (m) return m
    }
    return null
  }
}

export interface DemoFormOptions<V extends Record<string, string>> {
  initial: V
  validators?: Partial<Record<keyof V, Validator<V>>>
  /** Pretend-latency so the submitting state is visible. */
  delay?: number
  /** Return a message to show the error state (e.g. a slot that just got taken). */
  failWhen?: (values: V) => string | null
  onSuccess?: (values: V) => void
}

export function useDemoForm<V extends Record<string, string>>(opts: DemoFormOptions<V>) {
  const { initial, validators = {} as Partial<Record<keyof V, Validator<V>>>, delay = 900, failWhen, onSuccess } = opts
  const [values, setValues] = useState<V>(initial)
  const [touched, setTouched] = useState<Partial<Record<keyof V, boolean>>>({})
  const [status, setStatus] = useState<FormStatus>('idle')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef<HTMLFormElement | null>(null)

  const validate = useCallback(
    (vals: V) => {
      const out: Partial<Record<keyof V, string>> = {}
      for (const key of Object.keys(vals) as (keyof V)[]) {
        const fn = validators[key]
        const msg = fn ? fn(vals[key], vals) : null
        if (msg) out[key] = msg
      }
      return out
    },
    [validators],
  )

  const allErrors = useMemo(() => validate(values), [validate, values])
  /** Errors the visitor should see now: only fields they have left, or all after a submit attempt. */
  const errors = useMemo(() => {
    const out: Partial<Record<keyof V, string>> = {}
    for (const key of Object.keys(allErrors) as (keyof V)[]) {
      if (submitted || touched[key]) out[key] = allErrors[key]
    }
    return out
  }, [allErrors, submitted, touched])

  const set = useCallback((name: keyof V, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }))
    setStatus((s) => (s === 'error' ? 'idle' : s))
    setFormError(null)
  }, [])
  const blur = useCallback((name: keyof V) => setTouched((t) => ({ ...t, [name]: true })), [])

  /** Spread onto an <input>, <select> or <textarea>. Pair with <label htmlFor={id}> and an error element with id `${id}-error`. */
  const field = useCallback(
    (name: keyof V & string, idPrefix = 'f') => {
      const id = `${idPrefix}-${name}`
      const error = errors[name]
      return {
        id,
        name,
        value: values[name],
        onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(name, e.target.value),
        onBlur: () => blur(name),
        'aria-invalid': error ? (true as const) : undefined,
        'aria-describedby': error ? `${id}-error` : undefined,
      }
    },
    [blur, errors, set, values],
  )

  const submit = useCallback(
    (e?: FormEvent) => {
      e?.preventDefault()
      if (status === 'submitting') return
      setSubmitted(true)
      const errs = validate(values)
      const firstBad = Object.keys(errs)[0]
      if (firstBad) {
        const el = formRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)
        el?.focus()
        return
      }
      setStatus('submitting')
      setFormError(null)
      window.setTimeout(() => {
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false
        const failure = offline ? 'You seem to be offline. Check your connection and try again.' : (failWhen?.(values) ?? null)
        if (failure) {
          setFormError(failure)
          setStatus('error')
          return
        }
        setStatus('success')
        onSuccess?.(values)
      }, delay)
    },
    [delay, failWhen, onSuccess, status, validate, values],
  )

  const reset = useCallback(() => {
    setValues(initial)
    setTouched({})
    setSubmitted(false)
    setStatus('idle')
    setFormError(null)
  }, [initial])

  return { values, errors, allErrors, touched, status, formError, set, blur, field, submit, reset, formRef, isValid: Object.keys(allErrors).length === 0 }
}
