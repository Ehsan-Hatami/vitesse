import { Payment } from '../types'

// Static demo data used for the prototype view and initial in-memory seed.
// Notes:
// - Amounts are in minor units (e.g., cents)
// - Statuses are pre-set to demonstrate dashboard filters
// - Methods/countries illustrate dynamic field variations
export const STATIC_PAYMENTS_SEED: Payment[] = [
	{
		id: 'pay_seed_1',
		amountMinor: 125000,
		currency: 'EUR',
		country: 'DE',
		method: 'sepa',
		beneficiaryName: 'Acme GmbH',
		iban: 'DE75512108001245126199',
		reference: 'Invoice DE-1001',
		createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
		status: 'succeeded',
	},
	{
		id: 'pay_seed_2',
		amountMinor: 4999,
		currency: 'GBP',
		country: 'GB',
		method: 'bank_transfer',
		beneficiaryName: 'Widgets Ltd',
		beneficiaryAccount: '12345678',
		sortCode: '200000',
		reference: 'Order 842',
		createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
		status: 'pending',
	},
	{
		id: 'pay_seed_3',
		amountMinor: 2599,
		currency: 'USD',
		country: 'US',
		method: 'ach',
		beneficiaryName: 'Northwind Co',
		beneficiaryAccount: '0123456789',
		routingNumber: '021000021',
		reference: 'Subscription Oct',
		createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
		status: 'failed',
	},
	{
		id: 'pay_seed_4',
		amountMinor: 9900,
		currency: 'EUR',
		country: 'FR',
		method: 'sepa',
		beneficiaryName: 'Bonjour SARL',
		iban: 'FR7630006000011234567890189',
		reference: 'FR-INV-204',
		createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
		status: 'pending',
	},
]
