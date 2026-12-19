import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(private configService: ConfigService) {
    const secretKey = this.configService.getOrThrow<string>('STRIPE_SECRET_KEY');
    
    this.stripe = new Stripe(secretKey, {
      apiVersion: '2025-08-27.basil',
    });
  }

  async createPaymentIntent(params: {
    amount: number;
    currency: string;
    description: string;
  }): Promise<Stripe.PaymentIntent> {
    return await this.stripe.paymentIntents.create({
      amount: params.amount,
      currency: params.currency,
      description: params.description,
      automatic_payment_methods: {
        enabled: true,
      },
    });
  }

  async refundPayment(paymentIntentId: string): Promise<Stripe.Refund> {
    const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
    return await this.stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: paymentIntent.amount,
    });
  }

  async createCustomer(params: {
    email: string;
    name: string;
  }): Promise<Stripe.Customer> {
    return await this.stripe.customers.create({
      email: params.email,
      name: params.name,
    });
  }

  async attachPaymentMethod(customerId: string, paymentMethodId: string): Promise<Stripe.PaymentMethod> {
    return await this.stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });
  }

  async listPaymentMethods(customerId: string): Promise<Stripe.ApiList<Stripe.PaymentMethod>> {
    return await this.stripe.customers.listPaymentMethods(customerId, {
      type: 'card',
    });
  }
} 