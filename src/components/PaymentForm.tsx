import React, { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { CountryCode, PaymentMethod, Payment } from '../types'
import { DataStore } from '../store/data'

const baseSchema = z.object({
	amountMinor: z.number().int().positive(),
	currency: z.string().length(3),
	country: z.custom<CountryCode>(),
	method: z.custom<PaymentMethod>(),
	beneficiaryName: z.string().min(2),
	reference: z.string().max(35).optional(),
})

const fieldSchemas: Record<string, z.ZodTypeAny> = {
	GB_bank_transfer: z.object({ beneficiaryAccount: z.string().min(8), sortCode: z.string().regex(/^\d{6}$/) }),
	US_ach: z.object({ beneficiaryAccount: z.string().min(6), routingNumber: z.string().regex(/^\d{9}$/) }),
	DE_sepa: z.object({ iban: z.string().regex(/^[A-Z]{2}[0-9A-Z]{13,30}$/) }),
	FR_sepa: z.object({ iban: z.string().regex(/^[A-Z]{2}[0-9A-Z]{13,30}$/) }),
	ES_sepa: z.object({ iban: z.string().regex(/^[A-Z]{2}[0-9A-Z]{13,30}$/) }),
	default: z.object({ beneficiaryAccount: z.string().min(6) })
}

const defaultCurrencyByCountry: Record<CountryCode, string> = {
	GB: 'GBP', US: 'USD', DE: 'EUR', FR: 'EUR', ES: 'EUR'
}

const methodsByCountry: Record<CountryCode, PaymentMethod[]> = {
	GB: ['bank_transfer', 'sepa'],
	US: ['ach', 'wire'],
	DE: ['sepa', 'wire'],
	FR: ['sepa', 'wire'],
	ES: ['sepa', 'wire'],
}

export function PaymentForm() {
	const [country, setCountry] = useState<CountryCode>('GB')
	const [method, setMethod] = useState<PaymentMethod>('bank_transfer')
	const [form, setForm] = useState<Record<string, any>>({
		amountMinor: 1000,
		currency: defaultCurrencyByCountry['GB'],
		country: 'GB',
		method: 'bank_transfer',
		beneficiaryName: 'John Doe',
		beneficiaryAccount: '',
		sortCode: '',
		routingNumber: '',
		iban: '',
		reference: 'Invoice 123',
	})
	const [errors, setErrors] = useState<Record<string, string>>({})
	const [submitting, setSubmitting] = useState(false)

	useEffect(() => {
		setForm(prev => ({ ...prev, currency: defaultCurrencyByCountry[country], country }))
		const allowed = methodsByCountry[country]
		if (!allowed.includes(method)) setMethod(allowed[0])
	}, [country])

	useEffect(() => {
		setForm(prev => ({ ...prev, method }))
	}, [method])

	const dynamicSchema = useMemo(() => {
		const key = `${country}_${method}`
		const specific = fieldSchemas[key] ?? fieldSchemas.default
		return baseSchema.and(specific)
	}, [country, method])

	function onChange<K extends string>(key: K, value: any) {
		setForm(prev => ({ ...prev, [key]: value }))
	}

	function validate(): boolean {
		const parse = dynamicSchema.safeParse({ ...form, amountMinor: Number(form.amountMinor) })
		if (!parse.success) {
			const errs: Record<string, string> = {}
			for (const issue of parse.error.issues) {
				const path = issue.path[0] as string
				errs[path] = issue.message
			}
			setErrors(errs)
			return false
		}
		setErrors({})
		return true
	}

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		if (!validate()) return
		setSubmitting(true)
		try {
			const input: Omit<Payment, 'id' | 'status' | 'createdAt'> = {
				amountMinor: Number(form.amountMinor),
				currency: form.currency,
				country: country,
				method: method,
				beneficiaryName: form.beneficiaryName,
				beneficiaryAccount: form.beneficiaryAccount || undefined,
				sortCode: form.sortCode || undefined,
				routingNumber: form.routingNumber || undefined,
				iban: form.iban || undefined,
				reference: form.reference || undefined,
			}
			await DataStore.createPayment(input)
			setForm(prev => ({ ...prev, beneficiaryAccount: '', sortCode: '', routingNumber: '', iban: '', reference: '' }))
		} finally {
			setSubmitting(false)
		}
	}

	const availableMethods = methodsByCountry[country]
	// Field visibility rules by country/method (avoid relying on Zod internals like .shape)
	const show = {
		beneficiaryAccount: method === 'bank_transfer' || method === 'ach' || method === 'wire',
		sortCode: country === 'GB' && method === 'bank_transfer',
		routingNumber: country === 'US' && method === 'ach',
		iban: ['DE', 'FR', 'ES'].includes(country) && method === 'sepa',
	}

	return (
		<div className="card">
			<h2>Create Payment</h2>
			<form onSubmit={onSubmit} className="grid">
				<div className="grid cols-2">
					<div>
						<label>Country</label>
						<select value={country} onChange={e => setCountry(e.target.value as CountryCode)}>
							<option value="GB">United Kingdom</option>
							<option value="US">United States</option>
							<option value="DE">Germany</option>
							<option value="FR">France</option>
							<option value="ES">Spain</option>
						</select>
					</div>
					<div>
						<label>Method</label>
						<select value={method} onChange={e => setMethod(e.target.value as PaymentMethod)}>
							{availableMethods.map(m => <option key={m} value={m}>{m}</option>)}
						</select>
					</div>
				</div>

				<div className="grid cols-2">
					<div>
						<label>Amount (minor units)</label>
						<input type="number" value={form.amountMinor} onChange={e => onChange('amountMinor', e.target.value)} />
						{errors.amountMinor && <div className="error">{errors.amountMinor}</div>}
					</div>
					<div>
						<label>Currency</label>
						<input value={form.currency} onChange={e => onChange('currency', e.target.value.toUpperCase())} />
						{errors.currency && <div className="error">{errors.currency}</div>}
					</div>
				</div>

				<div>
					<label>Beneficiary name</label>
					<input value={form.beneficiaryName} onChange={e => onChange('beneficiaryName', e.target.value)} />
					{errors.beneficiaryName && <div className="error">{errors.beneficiaryName}</div>}
				</div>

				{show.beneficiaryAccount && (
					<div>
						<label>Account number</label>
						<input value={form.beneficiaryAccount} onChange={e => onChange('beneficiaryAccount', e.target.value)} />
						{errors.beneficiaryAccount && <div className="error">{errors.beneficiaryAccount}</div>}
					</div>
				)}

				{show.sortCode && (
					<div>
						<label>Sort code</label>
						<input value={form.sortCode} onChange={e => onChange('sortCode', e.target.value)} placeholder="e.g. 200000" />
						{errors.sortCode && <div className="error">{errors.sortCode}</div>}
					</div>
				)}

				{show.routingNumber && (
					<div>
						<label>Routing number</label>
						<input value={form.routingNumber} onChange={e => onChange('routingNumber', e.target.value)} placeholder="9 digits" />
						{errors.routingNumber && <div className="error">{errors.routingNumber}</div>}
					</div>
				)}

				{show.iban && (
					<div>
						<label>IBAN</label>
						<input value={form.iban} onChange={e => onChange('iban', e.target.value.toUpperCase())} placeholder="DE.. / FR.. / ES.." />
						{errors.iban && <div className="error">{errors.iban}</div>}
					</div>
				)}

				<div>
					<label>Reference</label>
					<input value={form.reference} onChange={e => onChange('reference', e.target.value)} />
					{errors.reference && <div className="error">{errors.reference}</div>}
				</div>

				<div>
					<button className="primary" disabled={submitting}>
						{submitting ? 'Creating...' : 'Create Payment'}
					</button>
				</div>
			</form>
		</div>
	)
}
