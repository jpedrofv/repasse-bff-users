export const USERS_SERVICE = Symbol('USERS_SERVICE');

export interface Account {
  agency: string;
  number: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  account: Account;
  createdAt: string;
}

/** O que um usuário pode ver dos outros: o suficiente para escolher quem vai receber. */
export type Recipient = Pick<User, 'id' | 'name' | 'account'>;
