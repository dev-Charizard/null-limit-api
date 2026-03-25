require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const PACKAGES = {
  starter: {
    priceId: 'price_1TEQNXLwVC7zarkZmaZHZZca',
    credits: 100
  },
  pro: {
    priceId: 'price_1TEQQLLwVC7zarkZ1Jso5sWK',
    credits: 500
  },
  scale: {
    priceId: 'price_1TEQRcLwVC7zarkZ7t2upmMgT',
    credits: 2000
  }
};

async function createStripeCheckout(email, pkg) {
  const packageData = PACKAGES[pkg];
  
  if (!packageData) {
    throw new Error(`Invalid package: ${pkg}. Valid: starter, pro, scale`);
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: email,
    line_items: [
      {
        price: packageData.priceId,
        quantity: 1
      }
    ],
    metadata: {
      email,
      credits: packageData.credits,
      package: pkg
    },
    success_url: `https://api.nulllimit.gg/keys/activated?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: 'https://nulllimit.gg/api'
  });

  return session;
}

async function handleStripeWebhook(rawBody, signature) {
  const event = stripe.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET
  );

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    return {
      email: session.metadata.email,
      credits: parseInt(session.metadata.credits),
      package: session.metadata.package,
      payment_ref: `stripe_${session.id}`
    };
  }

  return null;
}

module.exports = { createStripeCheckout, handleStripeWebhook, PACKAGES };
