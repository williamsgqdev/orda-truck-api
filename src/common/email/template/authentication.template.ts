export class AuthenticationTemplate {
  static emailVerification(otp: string) {
    return `
        <!DOCTYPE html>
            <html>
                <head>
                    <title>Verify Your Email</title>
                </head>
                <body>
                    <h1>Verify Your Email</h1>
                    <p>Hi,</p>

                    <p>Thanks for signing up for SaferTruck! To complete your registration, please verify you
                     email address by entering the following OTP (One-Time Password) into the verification field on the app:</p>

                    <p><strong>OTP:</strong> ${otp}</p>

                    <p>This OTP is valid for 10 mins.</p>

                    <p>If you didn't request this verification, please ignore this email.</p>

                    <p>Best regards,</p>
                    <p>The SaferTruck Team</p>
                    </body>
            </html>
    `;
  }

  static resetPassword(otp: string) {
    return `<!DOCTYPE html>
                <html>
                  <head>
                     <title>Reset Your Password</title>
                  </head>
                  <body>
                    <h1>Reset Your Password</h1>
                    <p>Hi,</p>

                    <p>We received a request to reset your password for your SaferTruck account. Please use the following OTP (One-Time Password) to reset your password:</p>

                    <p><strong>OTP:</strong> ${otp}</p>

                     <p>This OTP is valid for 10 minutes. If you did not request a password reset, please ignore this email or contact support immediately.</p>

                    <p>Best regards,</p>
                   <p>The SaferTruck Team</p>
                 </body>
                </html>
`;
  }
}
