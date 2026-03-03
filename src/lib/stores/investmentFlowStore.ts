import { create } from "zustand";
import { PaymentMethod } from "@/lib/types";

interface InvestmentFlowState {
  step: number;
  campaignId: string | null;
  amount: number;
  paymentMethod: PaymentMethod | null;
  riskAcknowledged: boolean;
  phoneNumber: string;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setCampaignId: (id: string) => void;
  setAmount: (amount: number) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setRiskAcknowledged: (acknowledged: boolean) => void;
  setPhoneNumber: (phone: string) => void;
  reset: () => void;
}

export const useInvestmentFlowStore = create<InvestmentFlowState>()((set) => ({
  step: 0,
  campaignId: null,
  amount: 0,
  paymentMethod: null,
  riskAcknowledged: false,
  phoneNumber: "",
  setStep: (step) => set({ step }),
  nextStep: () => set((state) => ({ step: state.step + 1 })),
  prevStep: () => set((state) => ({ step: Math.max(0, state.step - 1) })),
  setCampaignId: (campaignId) => set({ campaignId }),
  setAmount: (amount) => set({ amount }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setRiskAcknowledged: (riskAcknowledged) => set({ riskAcknowledged }),
  setPhoneNumber: (phoneNumber) => set({ phoneNumber }),
  reset: () => set({
    step: 0, campaignId: null, amount: 0,
    paymentMethod: null, riskAcknowledged: false, phoneNumber: "",
  }),
}));
