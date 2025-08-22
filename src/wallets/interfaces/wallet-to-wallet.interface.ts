import { User } from 'src/users/entities';
import { TransactionCategory } from '../entities';

export interface IWalletToWallet {
  sender: User;
  receiver: User;
  amount: number;
  transaction_category: TransactionCategory;
  sender_description: string;
  receiver_description: string;
  commitment_id?: string;
}
