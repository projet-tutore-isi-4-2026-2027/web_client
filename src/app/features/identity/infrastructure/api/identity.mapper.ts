import { AdminCredentials } from '../../application/ports/admin-credentials';
import { PasswordChange } from '../../application/ports/password-change';
import { AdminLoginRequestDto, ChangePasswordRequestDto } from './identity.dto';

export class IdentityMapper {
  static toLoginRequest(credentials: AdminCredentials): AdminLoginRequestDto {
    return credentials.deviceName
      ? {
          email: credentials.email,
          password: credentials.password,
          deviceName: credentials.deviceName,
        }
      : { email: credentials.email, password: credentials.password };
  }

  static toChangePasswordRequest(change: PasswordChange): ChangePasswordRequestDto {
    return { currentPassword: change.currentPassword, newPassword: change.newPassword };
  }
}
