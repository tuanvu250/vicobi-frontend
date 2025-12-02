import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  ICognitoUserAttributeData,
  CognitoUserAttribute,
  CognitoRefreshToken,
} from 'amazon-cognito-identity-js'

const poolData = {
  UserPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || '',
  ClientId: process.env.NEXT_PUBLIC_COGNITO_APP_CLIENT_ID || '',
}

export interface CognitoError {
  code: string
  message: string
}

// Lazy initialization to avoid errors during build time
let userPoolInstance: CognitoUserPool | null = null

export const getUserPool = () => {
  if (!userPoolInstance) {
    userPoolInstance = new CognitoUserPool(poolData)
  }
  return userPoolInstance
}

export const userPool = getUserPool()

export const signUp = (
  email: string,
  password: string,
  attributes: ICognitoUserAttributeData[],
) => {
  const defaultRoleAttribute = {
    Name: 'custom:role',
    Value: 'member',
  }

  const roleExists = attributes.some((attr) => attr.Name === 'custom:role')

  const finalAttributes = [...attributes]

  if (!roleExists) {
    finalAttributes.push(defaultRoleAttribute)
  }

  // Convert plain attribute data to CognitoUserAttribute instances required by the SDK
  const cognitoAttributes = finalAttributes.map(
    (attr) => new CognitoUserAttribute(attr),
  )

  return new Promise((resolve, reject) => {
    userPool.signUp(email, password, cognitoAttributes, [], (err, result) => {
      if (err) {
        return reject(err)
      }
      resolve(result)
    })
  })
}

export const confirmOTP = (email: string, code: string) => {
  const cognitoUser = new CognitoUser({
    Username: email,
    Pool: userPool,
  })

  return new Promise((resolve, reject) => {
    cognitoUser.confirmRegistration(code, true, (err, result) => {
      if (err) {
        return reject(err)
      }
      resolve(result)
    })
  })
}

export const resendOTP = (email: string) => {
  const cognitoUser = new CognitoUser({
    Username: email,
    Pool: userPool,
  })

  return new Promise((resolve, reject) => {
    cognitoUser.resendConfirmationCode((err, result) => {
      if (err) {
        return reject(err)
      }
      resolve(result)
    })
  })
}

export const authenticateUser = (email: string, password: string) => {
  const authDetails = new AuthenticationDetails({
    Username: email,
    Password: password,
  })

  const cognitoUser = new CognitoUser({
    Username: email,
    Pool: userPool,
  })

  return new Promise((resolve, reject) => {
    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (session) => {
        resolve({
          idToken: session.getIdToken().getJwtToken(),
          accessToken: session.getAccessToken().getJwtToken(),
          refreshToken: session.getRefreshToken().getToken(),
        })
      },
      onFailure: (err) => {
        reject(err)
      },
    })
  })
}

export const confirmPassword = (
  email: string,
  code: string,
  newPassword: string,
) => {
  const cognitoUser = new CognitoUser({
    Username: email,
    Pool: userPool,
  })

  return new Promise((resolve, reject) => {
    // Gọi hàm SDK để xác nhận mật khẩu mới
    cognitoUser.confirmPassword(code, newPassword, {
      onSuccess: () => {
        resolve('Password confirmed successfully')
      },
      onFailure: (err) => {
        reject(err)
      },
    })
  })
}

export const sendOTPForgotPassword = (email: string) => {
  const cognitoUser = new CognitoUser({
    Username: email,
    Pool: userPool,
  })

  return new Promise((resolve, reject) => {
    cognitoUser.forgotPassword({
      onSuccess: (result) => {
        resolve(result)
      },
      onFailure: (err) => {
        reject(err)
      },
    })
  })
}

export const refreshToken = (email: string, refreshTokenString: string) => {
  const cognitoUser = new CognitoUser({
    Username: email,
    Pool: userPool,
  })

  const refreshTokenObj = new CognitoRefreshToken({
    RefreshToken: refreshTokenString,
  })

  return new Promise((resolve, reject) => {
    cognitoUser.refreshSession(refreshTokenObj, (err, session) => {
      if (err) {
        return reject(err)
      }

      resolve({
        idToken: session.getIdToken().getJwtToken(),
        accessToken: session.getAccessToken().getJwtToken(),
        refreshToken: session.getRefreshToken().getToken(),
      })
    })
  })
}

export const changePassword = (oldPassword: string, newPassword: string) => {
  return new Promise((resolve, reject) => {
    const cognitoUser = userPool.getCurrentUser()

    if (!cognitoUser) {
      return reject(new Error('Không tìm thấy người dùng đang đăng nhập.'))
    }

    cognitoUser.getSession((err: unknown) => {
      if (err) {
        return reject(err)
      }

      cognitoUser.changePassword(oldPassword, newPassword, (err, result) => {
        if (err) {
          return reject(err)
        }
        resolve(result)
      })
    })
  })
}

export const logoutAWS = () => {
  const cognitoUser = userPool.getCurrentUser()
  if (cognitoUser) {
    cognitoUser.signOut()
  }
}
