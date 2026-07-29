import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
    phoneNumber: z
      .string()
      .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number')
      .optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
  }),
  params: z.object({
    token: z.string().min(1, 'Token is required'),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100).optional(),
    phoneNumber: z
      .string()
      .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number')
      .optional(),
    dateOfBirth: z.string().optional(),
    address: z
      .object({
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
        postalCode: z.string().optional(),
      })
      .optional(),
  }),
});

export const depositSchema = z.object({
  body: z.object({
    amount: z.number().min(1, 'Amount must be at least 1').max(1000000, 'Amount exceeds maximum'),
    description: z.string().max(500, 'Description too long').optional(),
    reference: z.string().optional(),
  }),
});

export const withdrawSchema = z.object({
  body: z.object({
    amount: z.number().min(1, 'Amount must be at least 1').max(1000000, 'Amount exceeds maximum'),
    description: z.string().max(500, 'Description too long').optional(),
    reference: z.string().optional(),
  }),
});

export const transferSchema = z.object({
  body: z.object({
    amount: z.number().min(1, 'Amount must be at least 1').max(1000000, 'Amount exceeds maximum'),
    receiverPhone: z
      .string()
      .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number')
      .optional(),
    receiverEmail: z.string().email('Invalid email address').optional(),
    receiverName: z.string().min(2, 'Receiver name is required').max(100),
    description: z.string().max(500, 'Description too long').optional(),
    reference: z.string().optional(),
  }),
});

export const transactionQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(20),
    type: z
      .enum(['deposit', 'withdrawal', 'transfer', 'refund', 'request'])
      .optional(),
    status: z
      .enum(['pending', 'completed', 'failed', 'cancelled', 'reversed'])
      .optional(),
    search: z.string().optional(),
    sortBy: z.enum(['createdAt', 'amount', 'type']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
});

export const transactionIdSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Transaction ID is required'),
  }),
});

export const beneficiarySchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name is required').max(100),
    phoneNumber: z
      .string()
      .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number')
      .optional(),
    email: z.string().email('Invalid email address').optional(),
    isFavorite: z.boolean().optional(),
  }),
});

export const beneficiaryIdSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Beneficiary ID is required'),
  }),
});

export const notificationQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(20),
    isRead: z.coerce.boolean().optional(),
    type: z.enum(['transaction', 'security', 'promotion', 'system', 'request']).optional(),
  }),
});

export const bankQuerySchema = z.object({
  query: z.object({
    isActive: z.coerce.boolean().optional(),
    search: z.string().optional(),
  }),
});

export const merchantQuerySchema = z.object({
  query: z.object({
    isActive: z.coerce.boolean().optional(),
    category: z.string().optional(),
    search: z.string().optional(),
  }),
});

export const paginationSchema = z.object({
  query: z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(20),
    search: z.string().optional(),
    sortBy: z.string().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});
