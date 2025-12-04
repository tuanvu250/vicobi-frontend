'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Image from 'next/image'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  EnumJarType,
  EnumJarPurpose,
  EnumJarDuration,
  Jar,
} from '@/lib/api/services/fetchJars'
import { useCreateNewJar } from '@/hooks/useJars'
import { toast } from 'sonner'
import { CurrencyInput } from '@/components/ui/currency-input'
import { ArrowLeft, Loader2 } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useMyWallet } from '@/hooks/useWallet'
import { DatePicker } from '@/components/ui/date-picker'
import { Switch } from '@/components/ui/switch'
import { Plus, Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { addMonths, addYears, addWeeks } from 'date-fns'
import { Picker, EmojiType } from 'ms-3d-emoji-picker'

// --- Types & Constants ---

const STEPS = {
  TYPE_SELECTION: 1,
  TEMPLATE_SELECTION: 2,
  CUSTOMIZATION: 3,
}

const JAR_COLORS = [
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Green', value: '#22C55E' },
  { name: 'Purple', value: '#A855F7' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Yellow', value: '#EAB308' },
  { name: 'Teal', value: '#14B8A6' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Cyan', value: '#06B6D4' },
]

interface JarTemplate {
  name: string
  purpose: EnumJarPurpose
  icon: string
  color: string
  description: string
  type: EnumJarType
}

const EXPENSE_TEMPLATES: JarTemplate[] = [
  {
    name: 'Du Lịch',
    purpose: EnumJarPurpose.Travel,
    icon: 'https://cdn.emoji.yajihum.dev/travel-and-place/126.png',
    color: '#EDB886',
    description: 'Tạo mục tiêu nhanh chóng',
    type: EnumJarType.Expense,
  },
  {
    name: 'Mua Sắm',
    purpose: EnumJarPurpose.Shopping,
    icon: 'https://cdn.emoji.yajihum.dev/objects/252.png',
    color: '#699091',
    description: 'Tạo mục tiêu nhanh chóng',
    type: EnumJarType.Expense,
  },
  {
    name: 'Học Tập',
    purpose: EnumJarPurpose.Education,
    icon: 'https://cdn.emoji.yajihum.dev/objects/40.png',
    color: '#005FAA',
    description: 'Tạo mục tiêu nhanh chóng',
    type: EnumJarType.Expense,
  },
  {
    name: 'Sức Khỏe',
    purpose: EnumJarPurpose.Health,
    icon: 'https://cdn.emoji.yajihum.dev/smilieys/138.png',
    color: '#DC7783',
    description: 'Tạo mục tiêu nhanh chóng',
    type: EnumJarType.Expense,
  },
  {
    name: 'Giải Trí',
    purpose: EnumJarPurpose.Entertainment,
    icon: 'https://cdn.emoji.yajihum.dev/activity/64.png',
    color: '#AE78AB',
    description: 'Tạo mục tiêu nhanh chóng',
    type: EnumJarType.Expense,
  },
  {
    name: 'Chi Tiêu Hàng Ngày',
    purpose: EnumJarPurpose.Daily,
    icon: 'https://cdn.emoji.yajihum.dev/objects/130.png',
    color: '#E4E594',
    description: 'Tạo mục tiêu nhanh chóng',
    type: EnumJarType.Expense,
  },
]

const INCOME_TEMPLATES: JarTemplate[] = [
  {
    name: 'Tiết Kiệm',
    purpose: EnumJarPurpose.Savings,
    icon: 'https://cdn.emoji.yajihum.dev/symbols/2.png',
    color: '#EAB308',
    description: 'Tạo mục tiêu nhanh chóng',
    type: EnumJarType.Income,
  },
  {
    name: 'Khẩn Cấp',
    purpose: EnumJarPurpose.Emergency,
    icon: 'https://cdn.emoji.yajihum.dev/symbols/128.png',
    color: '#F97316',
    description: 'Tạo mục tiêu nhanh chóng',
    type: EnumJarType.Income,
  },
]

// --- Schema ---

const createJarSchema = z
  .object({
    name: z.string().min(1, 'Vui lòng nhập tên hũ'),
    allocatedAmount: z.number().min(0, 'Số tiền không hợp lệ').optional(),
    targetAmount: z.number().min(0, 'Mục tiêu không hợp lệ').optional(),
    icon: z.string(),
    color: z.string(),
    jarType: z.nativeEnum(EnumJarType),
    purpose: z.nativeEnum(EnumJarPurpose),
    duration: z.nativeEnum(EnumJarDuration),
    startDate: z.date(),
    endDate: z.date().optional(),
    budgetThresholds: z
      .array(
        z.object({
          amount: z.number().min(0, 'Số tiền không hợp lệ'),
        }),
      )
      .optional(),
    autoReturnUnused: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const { jarType, allocatedAmount, targetAmount, budgetThresholds } = data

    // Validate required amounts based on type
    if (jarType === EnumJarType.Expense) {
      if (allocatedAmount === undefined || allocatedAmount <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Vui lòng nhập số tiền ban đầu',
          path: ['allocatedAmount'],
        })
      }
    } else {
      if (targetAmount === undefined || targetAmount <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Vui lòng nhập mục tiêu',
          path: ['targetAmount'],
        })
      }
    }

    // Validate thresholds
    const limit =
      jarType === EnumJarType.Expense ? allocatedAmount : targetAmount

    if (budgetThresholds && limit !== undefined && limit > 0) {
      budgetThresholds.forEach((threshold, index) => {
        if (threshold.amount > limit) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Ngưỡng không được lớn hơn ${jarType === EnumJarType.Expense ? 'số tiền ban đầu' : 'mục tiêu'}`,
            path: ['budgetThresholds', index, 'amount'],
          })
        }
      })
    }
  })

type CreateJarFormValues = z.infer<typeof createJarSchema>

// --- Component ---

interface CreateJarModalProps {
  children: React.ReactNode
  existingJars: Jar[]
  onSuccess?: () => void
}

export function CreateJarModal({
  children,
  existingJars,
  onSuccess,
}: CreateJarModalProps) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(STEPS.TYPE_SELECTION)
  const [selectedType, setSelectedType] = useState<EnumJarType | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedTemplate, setSelectedTemplate] = useState<JarTemplate | null>(
    null,
  )
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false)

  const { mutate: createJar, isPending } = useCreateNewJar()
  const { data: walletData } = useMyWallet()

  const form = useForm<CreateJarFormValues>({
    resolver: zodResolver(createJarSchema),
    defaultValues: {
      name: '',
      allocatedAmount: 0,
      targetAmount: 0,
      icon: '',
      color: '#EC4899',
      jarType: EnumJarType.Expense,
      purpose: EnumJarPurpose.Custom,
      duration: EnumJarDuration.OneMonth,
      startDate: new Date(),
      budgetThresholds: [],
      autoReturnUnused: false,
    },
  })

  const { watch, setValue } = form
  const duration = watch('duration')
  const startDate = watch('startDate')
  const jarType = watch('jarType')
  const budgetThresholds = watch('budgetThresholds')

  // Auto-calculate endDate
  useEffect(() => {
    if (!startDate) return
    if (duration === EnumJarDuration.Custom) return

    let newEndDate: Date | undefined
    switch (duration) {
      case EnumJarDuration.OneWeek:
        newEndDate = addWeeks(startDate, 1)
        break
      case EnumJarDuration.OneMonth:
        newEndDate = addMonths(startDate, 1)
        break
      case EnumJarDuration.SixMonths:
        newEndDate = addMonths(startDate, 6)
        break
      case EnumJarDuration.OneYear:
        newEndDate = addYears(startDate, 1)
        break
    }
    if (newEndDate) {
      setValue('endDate', newEndDate)
    }
  }, [duration, startDate, setValue])

  // Reset amounts based on type
  useEffect(() => {
    if (jarType === EnumJarType.Expense) {
      setValue('targetAmount', 0)
    } else {
      setValue('allocatedAmount', 0)
    }
  }, [jarType, setValue])

  const addThreshold = () => {
    const current = form.getValues('budgetThresholds') || []
    setValue('budgetThresholds', [...current, { amount: 0 }])
  }

  const removeThreshold = (index: number) => {
    const current = form.getValues('budgetThresholds') || []
    setValue(
      'budgetThresholds',
      current.filter((_, i) => i !== index),
    )
  }

  // Reset state when modal closes
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      setTimeout(() => {
        setStep(STEPS.TYPE_SELECTION)
        setSelectedType(null)
        setSelectedTemplate(null)
        form.reset()
      }, 300)
    }
  }

  const handleTypeSelect = (type: EnumJarType) => {
    setSelectedType(type)
    setStep(STEPS.TEMPLATE_SELECTION)
  }

  const handleTemplateSelect = (template: JarTemplate | null) => {
    setSelectedTemplate(template)
    if (template) {
      form.setValue('name', template.name)
      form.setValue('icon', template.icon)
      form.setValue('color', template.color)
      form.setValue('purpose', template.purpose)
      form.setValue('jarType', template.type)
    } else {
      // Custom Jar
      form.setValue('name', '')
      form.setValue('icon', '')
      form.setValue('color', '')
      form.setValue('purpose', EnumJarPurpose.Custom)
      form.setValue('jarType', selectedType!)
    }
    setStep(STEPS.CUSTOMIZATION)
  }

  const onSubmit = (values: CreateJarFormValues) => {
    createJar(
      {
        ...values,
        walletId: walletData?.walletData.id || '',
        startDate: values.startDate.toISOString().split('T')[0],
        endDate: values.endDate?.toISOString().split('T')[0] || null,
        icon: values.icon || 'https://cdn.emoji.yajihum.dev/smilieys/12.png',
        allocatedAmount: values.allocatedAmount || 0,
        targetAmount: values.targetAmount || 0,
        budgetThresholds: values.budgetThresholds || [],
      },
      {
        onSuccess: () => {
          toast.success('Tạo hũ thành công')
          onSuccess?.()
          handleOpenChange(false)
        },
        onError: (error) => {
          toast.error('Tạo hũ thất bại', { description: error.message })
        },
      },
    )
  }

  const getAvailableTemplates = () => {
    if (selectedType === EnumJarType.Income) {
      return INCOME_TEMPLATES.filter(
        (t) =>
          !existingJars.some(
            (j) => j.purpose === t.purpose && j.jarType === t.type,
          ),
      )
    }
    return EXPENSE_TEMPLATES.filter(
      (t) =>
        !existingJars.some(
          (j) => j.purpose === t.purpose && j.jarType === t.type,
        ),
    )
  }

  const renderStepContent = () => {
    switch (step) {
      case STEPS.TYPE_SELECTION:
        return (
          <div className="grid grid-cols-2 gap-4 py-4">
            <button
              onClick={() => handleTypeSelect(EnumJarType.Income)}
              className="flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-gray-200 p-6 transition-all hover:border-pink-500 hover:bg-pink-50"
            >
              <div className="rounded-full bg-green-100 p-4">
                <Image
                  src="https://cdn.emoji.yajihum.dev/travel-and-place/32.png"
                  alt="Bank"
                  width={48}
                  height={48}
                  className="h-12 w-12"
                  unoptimized
                />
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-gray-900">Thu Nhập</h3>
                <p className="text-sm text-gray-500">
                  Tạo hũ cho các nguồn thu
                </p>
              </div>
            </button>

            <button
              onClick={() => handleTypeSelect(EnumJarType.Expense)}
              className="flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-gray-200 p-6 transition-all hover:border-pink-500 hover:bg-pink-50"
            >
              <div className="rounded-full bg-red-100 p-4">
                <Image
                  src="https://cdn.emoji.yajihum.dev/objects/130.png"
                  alt="Shopping Cart"
                  width={48}
                  height={48}
                  className="h-12 w-12"
                  unoptimized
                />
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-gray-900">Chi Tiêu</h3>
                <p className="text-sm text-gray-500">
                  Tạo hũ cho các khoản chi
                </p>
              </div>
            </button>
          </div>
        )

      case STEPS.TEMPLATE_SELECTION:
        const templates = getAvailableTemplates()
        return (
          <div className="space-y-4">
            <div className="grid gap-2">
              {templates.map((template) => {
                return (
                  <button
                    key={template.name}
                    onClick={() => handleTemplateSelect(template)}
                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-none transition-all hover:border-border"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="flex items-center justify-center rounded-lg p-2"
                        style={{
                          backgroundColor: `${template.color}1A`, // 10% opacity
                          color: template.color,
                        }}
                      >
                        <Image
                          src={template.icon}
                          alt={template.name}
                          width={24}
                          height={24}
                          className="h-6 w-6"
                          unoptimized
                        />
                      </div>
                      <div className="text-left">
                        <h4 className="font-medium text-gray-900">
                          {template.name}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {template.description}
                        </p>
                      </div>
                    </div>
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: template.color }}
                    ></div>
                  </button>
                )
              })}
              <button
                onClick={() => handleTemplateSelect(null)}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 p-4 text-sm text-pink-600 transition-all hover:border-pink-500 hover:bg-pink-50"
              >
                <Plus className="h-4 w-4" />
                Tạo Hũ Tùy Chỉnh
              </button>
            </div>
          </div>
        )

      case STEPS.CUSTOMIZATION:
        return (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Emoji Picker */}
              {!selectedTemplate && (
                <FormField
                  control={form.control}
                  name="icon"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Biểu Tượng</FormLabel>
                      <FormControl className="flex w-full items-center justify-center">
                        <div className="flex items-center gap-3">
                          <Button
                            type="button"
                            variant="outline"
                            className="h-16 w-16 rounded-full p-2 shadow-none hover:border-border"
                            onClick={() =>
                              setIsEmojiPickerOpen(!isEmojiPickerOpen)
                            }
                          >
                            {field.value ? (
                              <Image
                                src={field.value}
                                alt="Selected emoji"
                                className="h-full w-full object-contain"
                                width={64}
                                height={64}
                                unoptimized
                              />
                            ) : (
                              <span className="text-2xl">😊</span>
                            )}
                          </Button>
                          <div className="relative">
                            <Picker
                              isOpen={isEmojiPickerOpen}
                              handleEmojiSelect={(emoji: EmojiType) => {
                                field.onChange(emoji.url)
                                setIsEmojiPickerOpen(false)
                              }}
                            />
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Name */}
              {!selectedTemplate && (
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên Hũ</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nhập tên hũ"
                          className="shadow-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <div className="grid grid-cols-2 gap-4">
                {jarType === EnumJarType.Expense ? (
                  <FormField
                    control={form.control}
                    name="allocatedAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số Tiền Ban Đầu</FormLabel>
                        <FormControl>
                          <CurrencyInput
                            value={field.value || 0}
                            onValueChange={field.onChange}
                            className="shadow-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <FormField
                    control={form.control}
                    name="targetAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mục Tiêu</FormLabel>
                        <FormControl>
                          <CurrencyInput
                            value={field.value || 0}
                            onValueChange={field.onChange}
                            className="shadow-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thời Hạn</FormLabel>
                      <Select
                        onValueChange={(val) =>
                          field.onChange(Number(val) as EnumJarDuration)
                        }
                        defaultValue={String(field.value)}
                      >
                        <FormControl>
                          <SelectTrigger className="shadow-none">
                            <SelectValue placeholder="Chọn thời hạn" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={String(EnumJarDuration.OneWeek)}>
                            1 Tuần
                          </SelectItem>
                          <SelectItem value={String(EnumJarDuration.OneMonth)}>
                            1 Tháng
                          </SelectItem>
                          <SelectItem value={String(EnumJarDuration.SixMonths)}>
                            6 Tháng
                          </SelectItem>
                          <SelectItem value={String(EnumJarDuration.OneYear)}>
                            1 Năm
                          </SelectItem>
                          <SelectItem value={String(EnumJarDuration.Custom)}>
                            Tùy Chỉnh
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Start Date */}
              {form.watch('duration') === EnumJarDuration.Custom && (
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ngày Bắt Đầu</FormLabel>
                        <FormControl>
                          <DatePicker
                            date={field.value}
                            setDate={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ngày Kết Thúc</FormLabel>
                        <FormControl>
                          <div
                            className={cn(
                              duration !== EnumJarDuration.Custom &&
                                'pointer-events-none opacity-60',
                            )}
                          >
                            <DatePicker
                              date={field.value}
                              setDate={field.onChange}
                              minDate={startDate}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              <div
                className={cn(
                  'grid gap-4',
                  !selectedTemplate ? 'grid-cols-2' : 'grid-cols-1',
                )}
              >
                {/* Color Picker */}
                {!selectedTemplate && (
                  <FormField
                    control={form.control}
                    name="color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Màu Sắc</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="h-[50px] shadow-none">
                              <SelectValue placeholder="Chọn màu sắc" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {JAR_COLORS.map((color) => (
                              <SelectItem key={color.value} value={color.value}>
                                <div className="flex items-center gap-2">
                                  <div
                                    className="h-4 w-4 rounded-full"
                                    style={{ backgroundColor: color.value }}
                                  />
                                  <span>{color.name}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="autoReturnUnused"
                  render={({ field }) => (
                    <FormItem
                      className={cn(
                        'flex flex-row items-center justify-between rounded-lg border p-2',
                        !selectedTemplate && 'mt-8',
                      )}
                    >
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm">
                          Tự Động Hoàn Tiền
                        </FormLabel>
                      </div>
                      <FormControl>
                        <Switch
                          className="shadow-none"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Budget Thresholds */}
              <div className="space-y-4 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">Ngưỡng Cảnh Báo</div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shadow-none"
                    onClick={addThreshold}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Thêm
                  </Button>
                </div>
                <div className="space-y-2">
                  {budgetThresholds?.map((_, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <FormField
                        control={form.control}
                        name={`budgetThresholds.${index}.amount`}
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl>
                              <CurrencyInput
                                value={field.value || 0}
                                onValueChange={field.onChange}
                                placeholder="0"
                                className="shadow-none"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:bg-red-50 hover:text-red-600"
                        onClick={() => removeThreshold(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {(!budgetThresholds || budgetThresholds.length === 0) && (
                    <p className="text-sm italic text-muted-foreground">
                      Chưa có ngưỡng cảnh báo nào
                    </p>
                  )}
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="submit"
                  className="w-full bg-pink-500 hover:bg-pink-600"
                  disabled={isPending}
                >
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Tạo Hũ Ngay
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )
    }
  }

  const getTitle = () => {
    switch (step) {
      case STEPS.TYPE_SELECTION:
        return 'Chọn Loại Hũ'
      case STEPS.TEMPLATE_SELECTION:
        return 'Chọn Mẫu Hũ'
      case STEPS.CUSTOMIZATION:
        return 'Tùy Chỉnh Hũ'
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[100vh] max-w-[350px] overflow-y-auto rounded-lg sm:max-w-[500px]">
        <DialogHeader className="mb-[-1rem]">
          <div className="flex items-center gap-2">
            {step > 1 && (
              <Button
                variant="ghost"
                size="icon"
                className="-ml-2 h-8 w-8"
                onClick={() => setStep(step - 1)}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <DialogTitle>{getTitle()}</DialogTitle>
          </div>
          <DialogDescription>
            {step === STEPS.TYPE_SELECTION &&
              'Bạn muốn tạo hũ cho mục đích gì?'}
            {step === STEPS.CUSTOMIZATION &&
              'Điền thông tin chi tiết cho hũ của bạn.'}
          </DialogDescription>
        </DialogHeader>

        {renderStepContent()}
      </DialogContent>
    </Dialog>
  )
}
