import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  authenticateUser,
  changePassword,
  CognitoError,
  confirmOTP,
  confirmPassword,
  logoutAWS,
  resendOTP,
  sendOTPForgotPassword,
  signUp,
} from '@/lib/api/services/authService'
import { useAuthStore } from '@/lib/store/authStore'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { ICognitoUserAttributeData } from 'amazon-cognito-identity-js'
import { getAuthCookieConfig } from '@/lib/utils/cookieConfig'
import { deleteCookie } from 'cookies-next'

interface LoginCredentials {
  email: string
  password: string
}

interface RegisterCredentials {
  email: string
  password: string
  attributes?: ICognitoUserAttributeData[]
}

interface VerifyOTPCredentials {
  email: string
  code: string
}

interface ResetPasswordCredentials {
  email: string
  code: string
  newPassword: string
}

interface forgotPasswordCredentials {
  email: string
}

interface ChangePasswordCredentials {
  oldPassword: string
  newPassword: string
}

export function useLogin() {
  const { login: setLogin } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  const { mutate: login, isPending: isLoading } = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const response = (await authenticateUser(
        credentials.email,
        credentials.password,
      )) as {
        idToken: string
        accessToken: string
        refreshToken: string
      }
      return response
    },
    onSuccess: async (response) => {
      // Lưu token vào store
      setLogin(response.idToken, response.refreshToken)

      setError(null)
      toast.success('Đăng nhập thành công!')
    },
    onError: (error: CognitoError) => {
      const errorMessage = getLoginErrorMessage(error.code)
      setError(errorMessage)
      toast.error(errorMessage)
      console.error('Login error:', error)
    },
  })

  return {
    login,
    isLoading,
    error,
    clearError: () => setError(null),
  }
}

function getLoginErrorMessage(code?: string): string {
  switch (code) {
    case 'NotAuthorizedException':
      return 'Email hoặc mật khẩu không đúng'
    case 'UserNotFoundException':
      return 'Tài khoản không tồn tại'
    case 'UserNotConfirmedException':
      return 'Tài khoản chưa được xác thực. Vui lòng kiểm tra email.'
    case 'PasswordResetRequiredException':
      return 'Bạn cần đặt lại mật khẩu'
    case 'NetworkError':
      return 'Lỗi kết nối. Vui lòng kiểm tra internet.'
    default:
      return 'Đăng nhập thất bại. Vui lòng thử lại.'
  }
}

export function useRegister() {
  const [error, setError] = useState<string | null>(null)
  const [registerSuccess, setRegisterSuccess] = useState(false)
  const [keyVariable, setKeyVariable] = useState<string | null>(null)

  const { mutate: register, isPending: isLoading } = useMutation({
    mutationFn: async (credentials: RegisterCredentials) => {
      const response = await signUp(
        credentials.email,
        credentials.password,
        credentials.attributes || [],
      )
      return response
    },
    onSuccess: (response, variables) => {
      setError(null)
      setRegisterSuccess(true)
      setKeyVariable(variables.email)
      toast.success('Đăng ký thành công!', {
        description:
          'Vui lòng kiểm tra email để nhận mã OTP xác thực tài khoản.',
      })
    },

    onError: (error: CognitoError) => {
      const errorMessage = getRegisterErrorMessage(error.code)
      setError(errorMessage)
      toast.error(errorMessage)
      console.error('Register error:', error)
    },
  })

  const resetRegisterState = () => {
    setError(null)
    setRegisterSuccess(false)
    setKeyVariable(null)
  }

  return {
    register,
    isLoading,
    error,
    registerSuccess,
    keyVariable,
    clearError: () => setError(null),
    resetRegisterState,
  }
}

function getRegisterErrorMessage(code?: string): string {
  switch (code) {
    case 'UsernameExistsException':
      return 'Email đã được sử dụng'
    case 'InvalidPasswordException':
      return 'Mật khẩu không đủ mạnh (tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường, số)'
    case 'InvalidParameterException':
      return 'Thông tin không hợp lệ'
    case 'NetworkError':
      return 'Lỗi kết nối. Vui lòng kiểm tra internet.'
    default:
      return 'Đăng ký thất bại. Vui lòng thử lại.'
  }
}

export function useVerifyOTP() {
  const [error, setError] = useState<string | null>(null)

  const { mutate: verifyOtp, isPending: isLoading } = useMutation({
    mutationFn: async (credentials: VerifyOTPCredentials) => {
      const response = await confirmOTP(credentials.email, credentials.code)
      return response
    },
    onSuccess: () => {
      setError(null)
      toast.success('Xác thực thành công!.', {
        description: 'Bạn có thể đăng nhập ngay bây giờ.',
      })
    },
    onError: (error: CognitoError) => {
      const errorMessage = getOTPErrorMessage(error.code)
      console.error('OTP verification error:', error)
      setError(errorMessage)
      toast.error(errorMessage)
      console.error('Verify OTP error:', error)
    },
  })

  return {
    verifyOtp,
    isLoading,
    error,
    clearError: () => setError(null),
  }
}

function getOTPErrorMessage(code?: string): string {
  switch (code) {
    case 'CodeMismatchException':
      return 'Mã OTP không đúng'
    case 'ExpiredCodeException':
      return 'Mã OTP đã hết hạn'
    case 'LimitExceededException':
      return 'Quá nhiều lần thử. Vui lòng thử lại sau.'
    case 'NetworkError':
      return 'Lỗi kết nối. Vui lòng kiểm tra internet.'
    default:
      return 'Xác thực thất bại. Vui lòng thử lại.'
  }
}

export function useResendOTP() {
  const [error, setError] = useState<string | null>(null)

  const { mutate: requestOtp, isPending: isLoading } = useMutation({
    mutationFn: async (email: string) => {
      const response = await resendOTP(email)
      return response
    },
    onSuccess: () => {
      setError(null)
      toast.success('Mã OTP đã được gửi lại')
    },
    onError: (error: CognitoError) => {
      const errorMessage = 'Không thể gửi lại OTP. Vui lòng thử lại sau.'
      setError(errorMessage)
      toast.error(errorMessage)
      console.error('Resend OTP error:', error)
    },
  })

  return {
    requestOtp,
    isLoading,
    error,
    clearError: () => setError(null),
  }
}

export function useResetPassword() {
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const { mutate: renewPassword, isPending: isLoading } = useMutation({
    mutationFn: async (credentials: ResetPasswordCredentials) => {
      const response = await confirmPassword(
        credentials.email,
        credentials.code,
        credentials.newPassword,
      )
      return response
    },
    onSuccess: () => {
      setError(null)
      toast.success('Đặt lại mật khẩu thành công!', {
        description: 'Bạn có thể đăng nhập với mật khẩu mới.',
      })
      router.push('/auth/login')
    },
    onError: (error: CognitoError) => {
      const errorMessage = getResetPasswordErrorMessage(error.code)
      setError(errorMessage)
      toast.error(errorMessage)
      console.error('Reset password error:', error)
    },
  })

  return {
    renewPassword,
    isLoading,
    error,
    clearError: () => setError(null),
  }
}

function getResetPasswordErrorMessage(code?: string): string {
  switch (code) {
    case 'CodeMismatchException':
      return 'Mã xác thực không đúng'
    case 'ExpiredCodeException':
      return 'Mã xác thực đã hết hạn'
    case 'InvalidPasswordException':
      return 'Mật khẩu không đủ mạnh'
    case 'LimitExceededException':
      return 'Quá nhiều lần thử. Vui lòng thử lại sau.'
    case 'UserNotFoundException':
      return 'Tài khoản không tồn tại'
    case 'NetworkError':
      return 'Lỗi kết nối. Vui lòng kiểm tra internet.'
    default:
      return 'Đặt lại mật khẩu thất bại. Vui lòng thử lại.'
  }
}

export function useForgotPassword() {
  const [error, setError] = useState<string | null>(null)

  const { mutate: forgotPassword, isPending: isLoading } = useMutation({
    mutationFn: async (credentials: forgotPasswordCredentials) => {
      const response = await sendOTPForgotPassword(credentials.email)
      return response
    },
    onSuccess: () => {
      setError(null)
      toast.success('Mã OTP đã được gửi đến email của bạn.')
    },
    onError: (error: CognitoError) => {
      const errorMessage = getForgotPasswordErrorMessage(error.code)
      setError(errorMessage)
      toast.error(errorMessage)
      console.error('Forgot password error:', error)
    },
  })
  return {
    forgotPassword,
    isLoading,
    error,
    clearError: () => setError(null),
  }
}

function getForgotPasswordErrorMessage(code?: string): string {
  switch (code) {
    case 'UserNotFoundException':
      return 'Email không tồn tại trong hệ thống'
    case 'LimitExceededException':
      return 'Quá nhiều yêu cầu. Vui lòng thử lại sau.'
    case 'InvalidParameterException':
      return 'Email không hợp lệ'
    case 'NetworkError':
      return 'Lỗi kết nối. Vui lòng kiểm tra internet.'
    default:
      return 'Gửi mã OTP thất bại. Vui lòng thử lại.'
  }
}

export function useChangePassword() {
  const [error, setError] = useState<string | null>(null)

  const { mutate: changePasswordAWS, isPending: isLoading } = useMutation({
    mutationFn: async (credentials: ChangePasswordCredentials) => {
      const response = await changePassword(
        credentials.oldPassword,
        credentials.newPassword,
      )
      return response
    },
    onSuccess: () => {
      setError(null)
      toast.success('Đổi mật khẩu thành công!')
    },
    onError: (error: CognitoError) => {
      const errorMessage = getChangePasswordErrorMessage(error.code)
      setError(errorMessage)
      toast.error(errorMessage)
      console.error('Change password error:', error)
    },
  })
  return {
    changePassword: changePasswordAWS,
    isLoading,
    error,
    clearError: () => setError(null),
  }
}

function getChangePasswordErrorMessage(code?: string): string {
  switch (code) {
    case 'NotAuthorizedException':
      return 'Mật khẩu cũ không đúng'
    case 'InvalidParameterException':
      return 'Mật khẩu mới không hợp lệ'
    case 'NetworkError':
      return 'Lỗi kết nối. Vui lòng kiểm tra internet.'
    default:
      return 'Đổi mật khẩu thất bại. Vui lòng thử lại.'
  }
}

export function useAuth() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const {
    logout: storeLogout,
    token,
    isAuthenticated,
    user,
    isInitialized,
  } = useAuthStore()

  // Import all auth hooks
  const loginHook = useLogin()
  const registerHook = useRegister()
  const verifyOtpHook = useVerifyOTP()
  const requestOtpHook = useResendOTP()
  const resetPasswordHook = useResetPassword()
  const forgotPasswordHook = useForgotPassword()
  const changePasswordHook = useChangePassword()

  // Logout mutation
  const { mutate: logout, isPending: isLoggingOut } = useMutation({
    mutationFn: async () => {
      // Nếu có API logout thì gọi ở đây
      await logoutAWS()
      return Promise.resolve()
    },
    onSuccess: () => {
      // Clear zustand store
      storeLogout()

      // Clear cookies
      const cookieConfig = getAuthCookieConfig()
      deleteCookie('auth-token', {
        path: cookieConfig.path,
        domain: cookieConfig.domain,
        secure: cookieConfig.secure,
      })

      // Clear localStorage
      localStorage.removeItem('chat_conversation')

      // Dispatch logout event
      window.dispatchEvent(new Event('logout'))

      // Clear all cached data
      queryClient.clear()
      queryClient.removeQueries()

      router.push('/auth/login')
      toast.success('Đã đăng xuất')
    },
    onError: (error: Error) => {
      console.error('Logout failed:', error)

      // Still logout locally even if API call fails
      storeLogout()
      const cookieConfig = getAuthCookieConfig()
      deleteCookie('auth-token', {
        path: cookieConfig.path,
        domain: cookieConfig.domain,
        secure: cookieConfig.secure,
      })

      localStorage.removeItem('chat_conversation')
      queryClient.clear()
      queryClient.removeQueries()

      router.push('/auth/login')
      toast.success('Đã đăng xuất')
    },
  })

  return {
    // Global state
    user,
    token,
    isAuthenticated,
    isInitialized: user ? true : isAuthenticated ? true : isInitialized,

    // Combined loading state
    isLoading:
      loginHook.isLoading ||
      registerHook.isLoading ||
      isLoggingOut ||
      verifyOtpHook.isLoading ||
      requestOtpHook.isLoading ||
      resetPasswordHook.isLoading ||
      forgotPasswordHook.isLoading ||
      changePasswordHook.isLoading,

    // Combined error state
    error:
      loginHook.error ||
      registerHook.error ||
      verifyOtpHook.error ||
      requestOtpHook.error ||
      resetPasswordHook.error ||
      forgotPasswordHook.error ||
      changePasswordHook.error,

    // Actions
    login: loginHook.login,
    logout,
    register: registerHook.register,
    verifyOtp: verifyOtpHook.verifyOtp,
    requestOtp: requestOtpHook.requestOtp,
    renewPassword: resetPasswordHook.renewPassword,
    forgotPassword: forgotPasswordHook.forgotPassword,
    changePassword: changePasswordHook.changePassword,

    // Individual loading states
    isLoggingIn: loginHook.isLoading,
    isRegistering: registerHook.isLoading,
    isLoggingOut,
    isVerifyingOTP: verifyOtpHook.isLoading,
    isResendingOTP: requestOtpHook.isLoading,
    isResettingPassword: resetPasswordHook.isLoading,
    isRequestingOTP: forgotPasswordHook.isLoading,
    isChangingPassword: changePasswordHook.isLoading,

    // Individual error states
    loginError: loginHook.error,
    registerError: registerHook.error,
    verifyOTPError: verifyOtpHook.error,
    resendOTPError: requestOtpHook.error,
    resetPasswordError: resetPasswordHook.error,
    forgotPasswordError: forgotPasswordHook.error,
    changePasswordError: changePasswordHook.error,

    // Register specific states
    registerSuccess: registerHook.registerSuccess,
    keyVariable: registerHook.keyVariable,
    resetRegisterState: registerHook.resetRegisterState,

    // Clear all errors
    clearError: () => {
      loginHook.clearError()
      registerHook.clearError()
      verifyOtpHook.clearError()
      requestOtpHook.clearError()
      resetPasswordHook.clearError()
      forgotPasswordHook.clearError()
      changePasswordHook.clearError()
    },
  }
}
