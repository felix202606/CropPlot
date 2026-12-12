import 'dart:io' show Platform;

import 'package:purchases_flutter/purchases_flutter.dart';
import 'package:purchases_ui_flutter/purchases_ui_flutter.dart';

import 'backend.dart';

// RevenueCat public SDK keys. These are meant for the app binary.
const _revenueCatAppleKey = 'appl_NSsZriFExdPmPRbzWphfMGaOgpy';
const _revenueCatGoogleKey = 'goog_hrZgJWakBgCkvrxVYrchLHKDjOV';

/// Entitlement that grants CropPlot Pro. Matches the RevenueCat dashboard.
const proEntitlement = 'cropplot_pro';

Future<void> startPurchases() async {
  await Purchases.setLogLevel(LogLevel.info);
  final key = Platform.isIOS ? _revenueCatAppleKey : _revenueCatGoogleKey;
  await Purchases.configure(PurchasesConfiguration(key));
}

/// Ties purchases to the signed-in Supabase user, so Pro follows the account.
Future<void> syncPurchaseUser() async {
  final user = backend.auth.currentUser;
  if (user != null) {
    await Purchases.logIn(user.id);
  } else if (!await Purchases.isAnonymous) {
    await Purchases.logOut();
  }
}

Future<bool> purchasesProActive() async {
  final info = await Purchases.getCustomerInfo();
  return info.entitlements.active.containsKey(proEntitlement);
}

/// Shows the paywall of the current offering. Affiliate links do not change
/// this price. The app always sells the full-price offering. Web checkout is
/// where an affiliate code applies the 9折 coupon.
Future<PaywallResult> presentCropPlotPaywall() {
  return RevenueCatUI.presentPaywall(displayCloseButton: true);
}

Future<void> restoreCropPlotPurchases() {
  return Purchases.restorePurchases();
}
