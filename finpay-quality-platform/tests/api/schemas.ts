import { z } from 'zod';

export const AccountSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['CHECKING', 'SAVINGS']),
  balance: z.number(),
});

export const TransactionSchema = z.object({
  id: z.string(),
  type: z.enum(['DEPOSIT', 'TRANSFER', 'CHECKOUT']),
  fromAccountId: z.string().nullable(),
  toAccountId: z.string().nullable(),
  amount: z.number().positive(),
  description: z.string(),
  status: z.enum(['COMPLETED', 'FAILED']),
  createdAt: z.string(),
});

export const AccountsResponseSchema = z.object({
  accounts: z.array(AccountSchema).min(2),
});

export const TransferResponseSchema = z.object({
  transaction: TransactionSchema,
  accounts: z.array(AccountSchema),
});

export const CheckoutResponseSchema = z.object({
  order: z.object({
    id: z.string(),
    subtotal: z.number(),
    discount: z.number(),
    total: z.number(),
    promoCode: z.string().nullable(),
  }),
  transaction: TransactionSchema,
  accounts: z.array(AccountSchema),
});
