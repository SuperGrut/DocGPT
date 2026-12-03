import { Global, Module } from "@nestjs/common";

import { BillingController } from "./billing.controller";
import { BillingEnabledGuard } from "./billing.guard";
import { BillingRepository } from "./billing.repository";
import { BillingService } from "./billing.service";
import { EntitlementsService } from "./entitlements/entitlements.service";
import { PricesService } from "./plans/prices.service";
import { DodoProvider } from "./providers/dodo.provider";
import { PaymentProviderManager } from "./providers/payment-provider.manager";
import { RazorpayProvider } from "./providers/razorpay.provider";
import { StripeProvider } from "./providers/stripe.provider";
import { BillingReconciler } from "./reconciliation/billing-reconciler.service";
import { ProviderRouter } from "./routing/provider-router";
import { SubscriptionSyncService } from "./webhooks/subscription-sync.service";
import { WebhooksController } from "./webhooks/webhooks.controller";
import { WebhooksService } from "./webhooks/webhooks.service";

/** Everything without HTTP. Used by the API (through BillingModule) and by the orchestrator. */
@Global()
@Module({
  providers: [
    BillingRepository,
    EntitlementsService,
    PricesService,
    ProviderRouter,
    PaymentProviderManager,
    StripeProvider, // importing the classes is what runs their @BillingProvider decorators
    RazorpayProvider,
    DodoProvider,
    SubscriptionSyncService,
    BillingReconciler,
  ],
  exports: [
    BillingRepository,
    EntitlementsService,
    PricesService,
    ProviderRouter,
    PaymentProviderManager,
    SubscriptionSyncService,
    BillingReconciler,
  ],
})
export class BillingCoreModule {}

/** The API side: controllers and the services behind them. Import this one in the API's AppModule. */
@Module({
  imports: [BillingCoreModule],
  controllers: [BillingController, WebhooksController],
  providers: [BillingService, WebhooksService, BillingEnabledGuard],
  exports: [BillingService],
})
export class BillingModule {}
