import { Routes } from '@angular/router';
import { AccountsApi } from './application/ports/accounts-api';
import { GetAccountUseCase } from './application/use-cases/get-account.use-case';
import { DeleteMyPhotoUseCase } from './application/use-cases/delete-my-photo.use-case';
import { GetMyProfileUseCase } from './application/use-cases/get-my-profile.use-case';
import { ListAccountsUseCase } from './application/use-cases/list-accounts.use-case';
import { LoadPhotoUseCase } from './application/use-cases/load-photo.use-case';
import { UpdateMyProfileUseCase } from './application/use-cases/update-my-profile.use-case';
import { UploadMyPhotoUseCase } from './application/use-cases/upload-my-photo.use-case';
import { HttpAccountsApi } from './infrastructure/api/http-accounts-api';

/** /admin/accounts/**: port -> adapter, use cases and pages of the context (adminGuard on the parent). */
export const ACCOUNTS_ROUTES: Routes = [
  {
    path: '',
    providers: [
      { provide: AccountsApi, useClass: HttpAccountsApi },
      GetMyProfileUseCase,
      UpdateMyProfileUseCase,
      UploadMyPhotoUseCase,
      DeleteMyPhotoUseCase,
      LoadPhotoUseCase,
      ListAccountsUseCase,
      GetAccountUseCase,
    ],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./presentation/pages/accounts-list/accounts-list.page').then(
            (m) => m.AccountsListPage,
          ),
      },
      {
        path: 'me',
        loadComponent: () =>
          import('./presentation/pages/profile/profile.page').then((m) => m.ProfilePage),
      },
    ],
  },
];
