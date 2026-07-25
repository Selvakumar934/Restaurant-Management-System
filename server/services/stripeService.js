const Stripe = require('stripe');
const logger = require('../config/logger');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const createPaymentIntent = async (amount, currency = 'usd', metadata = {}) => {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata,
      automatic_payment_methods: {
        enabled: true,
      },
    });
    return paymentIntent;
  } catch (error) {
    logger.error('Stripe payment intent creation failed:', error);
    throw new Error('Payment processing failed');
  }
};

const confirmPayment = async (paymentIntentId) => {
  try {
    const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId);
    return paymentIntent;
  } catch (error) {
    logger.error('Stripe payment confirmation failed:', error);
    throw new Error('Payment confirmation failed');
  }
};

const retrievePayment = async (paymentIntentId) => {
  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    return paymentIntent;
  } catch (error) {
    logger.error('Stripe payment retrieval failed:', error);
    throw new Error('Payment retrieval failed');
  }
};

const createRefund = async (paymentIntentId, amount = null) => {
  try {
    const refundParams = { payment_intent: paymentIntentId };
    if (amount) {
      refundParams.amount = Math.round(amount * 100);
    }
    const refund = await stripe.refunds.create(refundParams);
    return refund;
  } catch (error) {
    logger.error('Stripe refund failed:', error);
    throw new Error('Refund processing failed');
  }
};

const createCustomer = async (email, name) => {
  try {
    const customer = await stripe.customers.create({ email, name });
    return customer;
  } catch (error) {
    logger.error('Stripe customer creation failed:', error);
    throw new Error('Customer creation failed');
  }
};

const handleWebhook = (payload, signature) => {
  try {
    const event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
    return event;
  } catch (error) {
    logger.error('Stripe webhook verification failed:', error);
    throw new Error('Webhook verification failed');
  }
};

module.exports = {
  createPaymentIntent,
  confirmPayment,
  retrievePayment,
  createRefund,
  createCustomer,
  handleWebhook,
};
