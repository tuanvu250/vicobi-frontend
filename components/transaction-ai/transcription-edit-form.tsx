import { Button } from '@/components/ui/button'
import { Trash2, Save, X } from 'lucide-react'
import { z } from 'zod'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { CurrencyInput } from '@/components/ui/currency-input'
import { TranscriptionResponse } from '@/lib/api/services/fetchAIService'

const transactionItemSchema = z.object({
  amount: z.coerce.number().gt(0, 'Số tiền phải lớn hơn 0'),
  description: z.string().min(1, 'Mô tả không được để trống'),
  quantity: z.coerce.number().min(1, 'Số lượng phải lớn hơn hoặc bằng 1'),
})

const transcriptionSchema = z.object({
  transactions: z.object({
    expenses: z.array(transactionItemSchema),
    incomes: z.array(transactionItemSchema),
  }),
})

export type TranscriptionFormValues = z.infer<typeof transcriptionSchema>

interface TranscriptionEditFormProps {
  initialData: TranscriptionResponse
  onSave: (values: TranscriptionFormValues) => void
  onCancel: () => void
}

export function TranscriptionEditForm({
  initialData,
  onSave,
  onCancel,
}: TranscriptionEditFormProps) {
  const form = useForm<TranscriptionFormValues>({
    resolver: zodResolver(transcriptionSchema) as never,
    defaultValues: {
      transactions: {
        expenses: initialData.transactions.expenses,
        incomes: initialData.transactions.incomes,
      },
    },
  })

  const {
    fields: expenseFields,
    append: appendExpense,
    remove: removeExpense,
  } = useFieldArray({
    control: form.control,
    name: 'transactions.expenses',
  })

  const {
    fields: incomeFields,
    append: appendIncome,
    remove: removeIncome,
  } = useFieldArray({
    control: form.control,
    name: 'transactions.incomes',
  })

  return (
    <Form {...form}>
      <form
        id="transcription-form"
        onSubmit={form.handleSubmit(onSave)}
        className="w-full space-y-6"
      >
        {initialData.source !== 'bill' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-green-700">Thu nhập</h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  appendIncome({
                    amount: 0,
                    description: '',
                    quantity: 1,
                  })
                }
                className="shadow-none"
              >
                Thêm thu nhập
              </Button>
            </div>
            {incomeFields.map((field, index) => (
              <div
                key={field.id}
                className="flex items-start gap-2 rounded-md border p-3"
              >
                <div className="grid flex-1 gap-2">
                  <FormField
                    control={form.control}
                    name={`transactions.incomes.${index}.description`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder="Mô tả"
                            {...field}
                            className="shadow-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-2">
                    <FormField
                      control={form.control}
                      name={`transactions.incomes.${index}.amount`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <CurrencyInput
                              value={field.value}
                              onValueChange={field.onChange}
                              placeholder="Số tiền"
                              className="shadow-none"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`transactions.incomes.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem className="w-24">
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Số lượng"
                              {...field}
                              className="shadow-none"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-red-500"
                  onClick={() => removeIncome(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-red-700">Chi tiêu</h4>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                appendExpense({
                  amount: 0,
                  description: '',
                  quantity: 1,
                })
              }
              className="shadow-none"
            >
              Thêm chi tiêu
            </Button>
          </div>
          {expenseFields.map((field, index) => (
            <div
              key={field.id}
              className="flex items-start gap-2 rounded-md border p-3"
            >
              <div className="grid flex-1 gap-2">
                <FormField
                  control={form.control}
                  name={`transactions.expenses.${index}.description`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          placeholder="Mô tả"
                          {...field}
                          className="shadow-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2">
                  <FormField
                    control={form.control}
                    name={`transactions.expenses.${index}.amount`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <CurrencyInput
                            value={field.value}
                            onValueChange={field.onChange}
                            placeholder="Số tiền"
                            className="shadow-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`transactions.expenses.${index}.quantity`}
                    render={({ field }) => (
                      <FormItem className="w-24">
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Số lượng"
                            {...field}
                            className="shadow-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-red-500"
                onClick={() => removeExpense(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="shadow-none"
          >
            <X className="mr-2 h-4 w-4" />
            Hủy
          </Button>
          <Button type="submit" className="shadow-none">
            <Save className="mr-2 h-4 w-4" />
            Lưu
          </Button>
        </div>
      </form>
    </Form>
  )
}
